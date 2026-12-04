import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_ANALYZE_TEXT_CHARS = 28_000;
const MAX_ANALYZE_FILE_BASE64_CHARS = 20_500_000;
const MAX_CHAT_HISTORY_MESSAGES = 6;
const MAX_CHAT_HISTORY_CHARS = 600;
const MAX_COUNTER_FIELD_CHARS = 800;
const MAX_SPLIT_TEXT_CHARS = 16_000;
const CACHE_TTL_MS = 30 * 60 * 1000;
const CACHE_MAX_ENTRIES = 120;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class BoundedTtlCache<T> {
  private store = new Map<string, CacheEntry<T>>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = CACHE_MAX_ENTRIES, ttlMs = CACHE_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  set(key: string, value: T): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }
}

const serverResponseCache = new BoundedTtlCache<unknown>(CACHE_MAX_ENTRIES, CACHE_TTL_MS);
const inFlightRequests = new Map<string, Promise<unknown>>();

function sha256(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

function clampContractText(raw: string, maxChars: number): string {
  const trimmed = raw.trim();
  if (trimmed.length <= maxChars) return trimmed;
  const headLen = Math.floor(maxChars * 0.78);
  const tailLen = maxChars - headLen - 64;
  return `${trimmed.slice(0, headLen)}\n\n[...omitted middle section (${trimmed.length - headLen - Math.max(0, tailLen)} chars) for token efficiency...]\n\n${trimmed.slice(-Math.max(0, tailLen))}`;
}

async function runCoalescedCached<T>(
  cacheKey: string,
  allowCache: boolean,
  producer: () => Promise<T>
): Promise<{ data: T; cacheStatus: 'HIT' | 'COALESCED' | 'MISS' }> {
  if (allowCache) {
    const cached = serverResponseCache.get(cacheKey) as T | undefined;
    if (cached !== undefined) {
      return { data: cached, cacheStatus: 'HIT' };
    }
    const existingFlight = inFlightRequests.get(cacheKey) as Promise<T> | undefined;
    if (existingFlight) {
      const data = await existingFlight;
      return { data, cacheStatus: 'COALESCED' };
    }
  }

  const flight = producer()
    .then((result) => {
      if (allowCache) {
        serverResponseCache.set(cacheKey, result);
      }
      return result;
    })
    .finally(() => {
      if (allowCache) {
        inFlightRequests.delete(cacheKey);
      }
    });

  if (allowCache) {
    inFlightRequests.set(cacheKey, flight);
  }

  const data = await flight;
  return { data, cacheStatus: 'MISS' };
}

type AppLanguage = 'th' | 'en' | 'zh';

function normalizeLanguage(raw: unknown): AppLanguage {
  if (raw === 'en' || raw === 'zh') return raw;
  return 'th';
}

const LANGUAGE_OUTPUT_GUIDANCE: Record<
  AppLanguage,
  {
    name: string;
    riskLevels: string;
    promptDirective: string;
    emailGuidance: string;
  }
> = {
  th: {
    name: 'Thai',
    riskLevels: 'ปลอดภัย, ควรระวัง, or อันตราย',
    promptDirective:
      'วิเคราะห์สัญญาฉบับนี้อย่างละเอียดตามหลัก 4 Pillars และสรุปผลเป็นภาษาไทยทั้งหมด (ยกเว้นศัพท์กฎหมาย/ธุรกิจเพลงสากลที่วงการนิยมใช้ทับศัพท์ ให้วงเล็บอธิบายให้เข้าใจง่าย)',
    emailGuidance:
      'Write the negotiation draft email in polite, calm, practical Thai from the direct first-person perspective of an independent artist/producer/creator negotiating directly (never claim a legal team, attorney, or business affairs team reviewed it unless stated in the contract; avoid clunky bracket placeholders like [ชื่อ...] or [บริษัท]).',
  },
  en: {
    name: 'English',
    riskLevels: 'Safe, Caution, or High Risk',
    promptDirective:
      'Analyze this contract thoroughly through the 4 Pillars and write ALL output fields strictly in clear, sharp, plain-English (keeping standard music-business terms like Master, Publishing, In Perpetuity, Net-90, Kill Fee clear and actionable).',
    emailGuidance:
      'Write the negotiation draft email in natural, polite, firm English from the direct first-person perspective ("I") of an independent artist/producer/creator (never invent or claim that a "legal team", "attorney", or "business affairs team" reviewed it unless explicitly present in the contract; avoid clunky bracket placeholders like [Recipient Name] or [Your Name]).',
  },
  zh: {
    name: 'Simplified Chinese (简体中文)',
    riskLevels: '安全, 需注意, or 高风险',
    promptDirective:
      '请严格按照四大支柱深入分析本合约，并将所有输出字段完全使用自然、专业、通俗易懂的简体中文撰写（关键国际音乐/版权术语如 Master、Publishing、In Perpetuity、Net-90、Kill Fee 可在括号内保留英文对照）。',
    emailGuidance:
      'Write the negotiation draft email in natural, polite, firm Simplified Chinese (简体中文) from the direct first-person perspective of an independent artist/producer/creator (never invent claims that a legal team or lawyer reviewed it unless explicitly stated in the contract; avoid bracket placeholders like [对方称呼] or [您的名字]).',
  },
};

function getAnalysisSystemInstruction(lang: AppLanguage): string {
  const cfg = LANGUAGE_OUTPUT_GUIDANCE[lang];
  return `You are an elite, street-smart Music Business & Creator Deal Strategist ('The Deal Guardian'). Analyze contracts strictly through 4 pillars: 1. Fairness Score (0-10), 2. Ownership & Rights (Master/Publishing/In Perpetuity traps), 3. Money & Hidden Deductions (Net-90, Kill fees), 4. Control & Lock-in (Exclusivity). Output EVERY text field strictly in ${cfg.name}, using riskLevel values from (${cfg.riskLevels}). Include: VERDICT & SCORE, RED FLAGS, YELLOW FLAGS, COUNTER-OFFER STRATEGY, and a ready-to-send NEGOTIATION DRAFT email written in a real independent creator's direct voice without fabricated legal-team claims or bracket placeholders. ${cfg.emailGuidance}`;
}

const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    fairnessScore: {
      type: Type.NUMBER,
      description: 'Fairness score from 0 to 10 (can have 1 decimal like 4.5).',
    },
    verdictLabel: {
      type: Type.STRING,
      description: 'Short, punchy verdict headline in the requested language summarizing deal safety.',
    },
    verdictSummary: {
      type: Type.STRING,
      description: 'Concise VERDICT & SCORE summary in the requested language.',
    },
    pillars: {
      type: Type.OBJECT,
      properties: {
        ownershipAndRights: {
          type: Type.OBJECT,
          properties: {
            riskLevel: {
              type: Type.STRING,
              description: 'Risk level matching requested language: ปลอดภัย/ควรระวัง/อันตราย (th), Safe/Caution/High Risk (en), or 安全/需注意/高风险 (zh).',
            },
            summary: {
              type: Type.STRING,
              description: 'Analysis of Master, Publishing, Work-for-hire, and In Perpetuity traps in the requested language.',
            },
          },
          required: ['riskLevel', 'summary'],
        },
        moneyAndDeductions: {
          type: Type.OBJECT,
          properties: {
            riskLevel: {
              type: Type.STRING,
              description: 'Risk level matching requested language: ปลอดภัย/ควรระวัง/อันตราย (th), Safe/Caution/High Risk (en), or 安全/需注意/高风险 (zh).',
            },
            summary: {
              type: Type.STRING,
              description: 'Analysis of royalties, Net-90 terms, recoupment, hidden deductions, and kill fees in the requested language.',
            },
          },
          required: ['riskLevel', 'summary'],
        },
        controlAndLockIn: {
          type: Type.OBJECT,
          properties: {
            riskLevel: {
              type: Type.STRING,
              description: 'Risk level matching requested language: ปลอดภัย/ควรระวัง/อันตราย (th), Safe/Caution/High Risk (en), or 安全/需注意/高风险 (zh).',
            },
            summary: {
              type: Type.STRING,
              description: 'Analysis of exclusivity, lock-in period, auto-renewal, and creative approval in the requested language.',
            },
          },
          required: ['riskLevel', 'summary'],
        },
      },
      required: ['ownershipAndRights', 'moneyAndDeductions', 'controlAndLockIn'],
    },
    redFlags: {
      type: Type.ARRAY,
      description: 'Critical danger clauses (RED FLAGS) in the requested language.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Short headline of the danger clause in the requested language.' },
          clauseReference: { type: Type.STRING, description: 'Specific clause name, number, or quoted phrase from the contract.' },
          explanation: { type: Type.STRING, description: 'Clear explanation of why this is unfair in the requested language.' },
          impact: { type: Type.STRING, description: 'Real-world impact on the artist/creator in the requested language.' },
        },
        required: ['title', 'clauseReference', 'explanation', 'impact'],
      },
    },
    yellowFlags: {
      type: Type.ARRAY,
      description: 'Moderate caution items or ambiguous terms (YELLOW FLAGS) in the requested language.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Short headline of the caution item in the requested language.' },
          clauseReference: { type: Type.STRING, description: 'Specific clause reference or phrase.' },
          explanation: { type: Type.STRING, description: 'Clear explanation of what to clarify before signing in the requested language.' },
        },
        required: ['title', 'clauseReference', 'explanation'],
      },
    },
    counterOfferStrategy: {
      type: Type.ARRAY,
      description: 'Actionable COUNTER-OFFER STRATEGY points in the requested language.',
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING, description: 'Negotiation point topic in the requested language.' },
          currentTerm: { type: Type.STRING, description: 'What the contract currently states in the requested language.' },
          recommendedCounter: { type: Type.STRING, description: 'Exact counter-proposal to ask for in the requested language.' },
          rationale: { type: Type.STRING, description: 'Street-smart business reasoning in the requested language.' },
        },
        required: ['topic', 'currentTerm', 'recommendedCounter', 'rationale'],
      },
    },
    negotiationDraft: {
      type: Type.OBJECT,
      description: 'Natural NEGOTIATION DRAFT email written in a direct creator voice ready to copy-paste and send immediately in the requested language.',
      properties: {
        subject: { type: Type.STRING, description: 'Natural email subject line ready to send without bracket placeholders.' },
        body: { type: Type.STRING, description: 'Natural, polite, direct creator-to-counterparty email body ready to copy-paste immediately. Never claim a legal or business affairs team reviewed it; avoid [Name] or [Company] bracket placeholders.' },
      },
      required: ['subject', 'body'],
    },
  },
  required: [
    'fairnessScore',
    'verdictLabel',
    'verdictSummary',
    'pillars',
    'redFlags',
    'yellowFlags',
    'counterOfferStrategy',
    'negotiationDraft',
  ],
};

const ANALYSIS_FALLBACKS: Record<
  AppLanguage,
  {
    riskLevel: string;
    pillarSummary: string;
    redTitle: string;
    clauseRef: string;
    yellowTitle: string;
    counterTopic: string;
    verdictLabel: string;
    verdictSummary: string;
    draftSubject: string;
    draftBody: string;
  }
> = {
  th: {
    riskLevel: 'ควรระวัง',
    pillarSummary: 'ไม่มีข้อมูลเพิ่มเติมในส่วนนี้',
    redTitle: 'เงื่อนไขความเสี่ยงสูง',
    clauseRef: 'ไม่ระบุข้อสัญญา',
    yellowTitle: 'ข้อควรระวัง',
    counterTopic: 'ประเด็นที่ควรต่อรอง',
    verdictLabel: 'ผลการวิเคราะห์สัญญา',
    verdictSummary: 'กรุณาตรวจสอบรายละเอียดแต่ละข้อด้านล่าง',
    draftSubject: 'ขอหารือปรับแก้เงื่อนไขสัญญาเพิ่มเติม',
    draftBody:
      'สวัสดีครับ/ค่ะ\n\nขอบคุณสำหรับร่างสัญญาฉบับนี้นะครับ/คะ ก่อนลงนาม อยากขอหารือปรับแก้เงื่อนไขบางจุดเพื่อให้สัดส่วนสิทธิ์และรายละเอียดการทำงานชัดเจนและสบายใจกันทั้งสองฝ่ายครับ/ค่ะ',
  },
  en: {
    riskLevel: 'Caution',
    pillarSummary: 'No additional details noted in this section.',
    redTitle: 'High-Risk Clause',
    clauseRef: 'Clause not specified',
    yellowTitle: 'Caution Item',
    counterTopic: 'Negotiation Point',
    verdictLabel: 'Contract Analysis Summary',
    verdictSummary: 'Please review the detailed clause breakdown below.',
    draftSubject: 'Proposed Revisions to Draft Agreement',
    draftBody:
      'Hello,\n\nThank you for sharing the draft agreement. Before signing, I would like to discuss a few adjustments so the terms are clear and fair for both sides.',
  },
  zh: {
    riskLevel: '需注意',
    pillarSummary: '该维度暂未发现额外说明。',
    redTitle: '高风险条款',
    clauseRef: '未注明具体条款',
    yellowTitle: '注意事项',
    counterTopic: '建议谈判事项',
    verdictLabel: '合约分析摘要',
    verdictSummary: '请查看下方各条款的详细解析与建议。',
    draftSubject: '关于合约草案条款微调的沟通',
    draftBody:
      '您好：\n\n感谢发来合约草案。在正式签署前，希望能就其中几项条款沟通微调，让双方的合作条件更清晰、对等。',
  },
};

function normalizeAnalysisPayload(raw: any, lang: AppLanguage) {
  const fb = ANALYSIS_FALLBACKS[lang];
  const safeStr = (val: unknown, fallback = ''): string =>
    typeof val === 'string' && val.trim() ? val.trim() : fallback;

  const safePillar = (p: any) => ({
    riskLevel: safeStr(p?.riskLevel, fb.riskLevel),
    summary: safeStr(p?.summary, fb.pillarSummary),
  });

  const rawScore = Number(raw?.fairnessScore);
  const fairnessScore = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(10, Number(rawScore.toFixed(1))))
    : 5;

  const redFlags = Array.isArray(raw?.redFlags)
    ? raw.redFlags.map((item: any) => ({
        title: safeStr(item?.title, fb.redTitle),
        clauseReference: safeStr(item?.clauseReference, fb.clauseRef),
        explanation: safeStr(item?.explanation, '-'),
        impact: safeStr(item?.impact, '-'),
      }))
    : [];

  const yellowFlags = Array.isArray(raw?.yellowFlags)
    ? raw.yellowFlags.map((item: any) => ({
        title: safeStr(item?.title, fb.yellowTitle),
        clauseReference: safeStr(item?.clauseReference, fb.clauseRef),
        explanation: safeStr(item?.explanation, '-'),
      }))
    : [];

  const counterOfferStrategy = Array.isArray(raw?.counterOfferStrategy)
    ? raw.counterOfferStrategy.map((item: any) => ({
        topic: safeStr(item?.topic, fb.counterTopic),
        currentTerm: safeStr(item?.currentTerm, '-'),
        recommendedCounter: safeStr(item?.recommendedCounter, '-'),
        rationale: safeStr(item?.rationale, '-'),
      }))
    : [];

  return {
    fairnessScore,
    verdictLabel: safeStr(raw?.verdictLabel, fb.verdictLabel),
    verdictSummary: safeStr(raw?.verdictSummary, fb.verdictSummary),
    pillars: {
      ownershipAndRights: safePillar(raw?.pillars?.ownershipAndRights),
      moneyAndDeductions: safePillar(raw?.pillars?.moneyAndDeductions),
      controlAndLockIn: safePillar(raw?.pillars?.controlAndLockIn),
    },
    redFlags,
    yellowFlags,
    counterOfferStrategy,
    negotiationDraft: {
      subject: safeStr(raw?.negotiationDraft?.subject, fb.draftSubject),
      body: safeStr(raw?.negotiationDraft?.body, fb.draftBody),
    },
  };
}

const API_ERROR_TEXT: Record<
  AppLanguage,
  {
    missingInput: string;
    missingApiKey: string;
    emptyModel: string;
    badJson: string;
    timeoutAnalyze: string;
    invalidKey: string;
    paymentRequired: string;
    forbidden: string;
    modelNotFound: string;
    quota: string;
    unavailable: string;
    genericAnalyze: string;
    chatEmpty: string;
    chatTooLong: string;
    chatNoKey: string;
    chatEmptyReply: string;
    chatTimeout: string;
    chatQuota: string;
    chatUnavailable: string;
    chatGeneric: string;
    counterEmpty: string;
    splitCheckMissing: string;
    fileTooLarge: string;
  }
> = {
  th: {
    missingInput: 'กรุณาอัปโหลดไฟล์สัญญา PDF หรือวางข้อความสัญญาอย่างน้อย 1 ช่องทางก่อนสแกน',
    missingApiKey: 'ไม่พบ GEMINI_API_KEY ในระบบ กรุณาตรวจสอบการตั้งค่า Secrets ใน AI Studio',
    emptyModel: 'โมเดลไม่ส่งข้อมูลกลับมา กรุณาลองกดสแกนใหม่อีกครั้ง',
    badJson: 'ผลลัพธ์จาก AI ไม่ใช่รูปแบบ JSON ที่ถูกต้อง กรุณาลองสแกนใหม่อีกครั้ง',
    timeoutAnalyze: 'การเชื่อมต่อ Gemini API ใช้เวลานานเกินกำหนด (Timeout 45 วินาที) กรุณาลองใหม่อีกครั้งหรือลดขนาดไฟล์ PDF',
    invalidKey: 'API Key ไม่ถูกต้อง หรือคำขอไม่สมบูรณ์ กรุณาตรวจสอบ GEMINI_API_KEY ใน Settings > Secrets',
    paymentRequired: 'เครดิตการเรียกใช้งาน Gemini API แบบเติมเงินหมดลงชั่วคราว (402) กรุณาตรวจสอบ Billing / Prepayment ของโปรเจกต์',
    forbidden: 'ไม่มีสิทธิ์ใช้งานโมเดล กรุณาตรวจสอบ GEMINI_API_KEY ใน Settings > Secrets',
    modelNotFound: 'ไม่พบโมเดล AI หรือชื่อโมเดลไม่ถูกต้อง / ยังไม่รองรับการใช้งาน (404)',
    quota:
      'โควตาการใช้งานเต็มชั่วคราว (429) ระบบได้ลองเปลี่ยนโมเดลสำรองแล้วแต่ยังไม่สำเร็จ กรุณารอสักครู่แล้วกดสแกนใหม่อีกครั้ง (ข้อความสัญญาของคุณยังอยู่ครบ)',
    unavailable: 'ระบบ AI กำลังมีผู้ใช้งานหนาแน่นชั่วคราว (503) กรุณารอสักครู่แล้วกดสแกนใหม่อีกครั้ง',
    genericAnalyze: 'เกิดข้อผิดพลาดในการวิเคราะห์สัญญา',
    chatEmpty: 'กรุณาพิมพ์คำถามที่ต้องการสอบถามก่อนส่ง',
    chatTooLong: 'ข้อความยาวเกินไป (จำกัดไม่เกิน 1,500 ตัวอักษร)',
    chatNoKey: 'ระบบแชทบอทยังไม่พร้อมใช้งาน เนื่องจากไม่พบ GEMINI_API_KEY ในระบบ',
    chatEmptyReply: 'ผู้ช่วยไม่สามารถสร้างคำตอบได้ในขณะนี้ กรุณาลองถามใหม่อีกครั้ง',
    chatTimeout: 'การตอบกลับใช้เวลานานเกินไป กรุณาลองส่งคำถามใหม่อีกครั้ง',
    chatQuota: 'มีผู้ใช้งานจำนวนมากชั่วคราว กรุณารอสักครู่แล้วลองใหม่อีกครั้ง',
    chatUnavailable: 'ระบบผู้ช่วยกำลังหนาแน่นชั่วคราว กรุณาลองใหม่อีกครั้ง',
    chatGeneric: 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบผู้ช่วย กรุณาลองใหม่อีกครั้ง',
    counterEmpty: 'ไม่พบข้อมูลข้อสัญญาสำหรับสร้างข้อความแย้งกลับ',
    splitCheckMissing: 'กรุณาสแกนสัญญาหรือวางข้อความสัญญาอย่างน้อย 1 ช่องทางก่อนเปรียบเทียบกับ Split Sheet',
    fileTooLarge: 'ขนาดไฟล์เกินกำหนด (สูงสุด 15 MB) กรุณาลดขนาดไฟล์ PDF แล้วลองใหม่อีกครั้ง',
  },
  en: {
    missingInput: 'Please upload a PDF contract or paste contract text before analyzing.',
    missingApiKey: 'GEMINI_API_KEY is missing on the server. Please check AI Studio Secrets.',
    emptyModel: 'The model returned an empty response. Please try scanning again.',
    badJson: 'The AI response was not valid JSON. Please try scanning again.',
    timeoutAnalyze: 'Analysis timed out after 45 seconds. Please try again or use a smaller PDF.',
    invalidKey: 'Invalid API key or malformed request. Please check GEMINI_API_KEY in Settings > Secrets.',
    paymentRequired: 'Gemini API prepayment/billing credits are depleted (402). Please check project billing.',
    forbidden: 'Permission denied for the AI model. Please verify GEMINI_API_KEY in Settings > Secrets.',
    modelNotFound: 'AI model not found or invalid/unsupported model name (404).',
    quota:
      'API quota limit reached (429), including after retrying the backup Flash model. Please wait and try again—your contract text is still preserved.',
    unavailable: 'The AI service is temporarily busy (503). Please try again shortly.',
    genericAnalyze: 'An error occurred while analyzing the contract',
    chatEmpty: 'Please type a question before sending.',
    chatTooLong: 'Message is too long (maximum 1,500 characters).',
    chatNoKey: 'The help assistant is unavailable because GEMINI_API_KEY is missing.',
    chatEmptyReply: 'The assistant could not generate a reply right now. Please try again.',
    chatTimeout: 'The assistant took too long to respond. Please try sending your question again.',
    chatQuota: 'High demand right now. Please wait a moment and try again.',
    chatUnavailable: 'The help assistant is temporarily busy. Please try again.',
    chatGeneric: 'Unable to connect to the help assistant. Please try again.',
    counterEmpty: 'Missing clause details to generate a counter-offer.',
    splitCheckMissing: 'Please scan a contract or paste contract text before comparing against your Split Sheet.',
    fileTooLarge: 'File exceeds the 15 MB limit. Please upload a smaller PDF.',
  },
  zh: {
    missingInput: '请先上传合约 PDF 文件或粘贴合约正文后再开始扫描。',
    missingApiKey: '服务器未配置 GEMINI_API_KEY，请检查 AI Studio Secrets 设置。',
    emptyModel: '模型未返回任何内容，请重新点击扫描。',
    badJson: 'AI 返回的数据格式有误，请重新扫描尝试。',
    timeoutAnalyze: '连接 Gemini API 超时（超过 45 秒），请重试或减小 PDF 文件体积。',
    invalidKey: 'API Key 无效或请求参数有误，请检查 Settings > Secrets 中的 GEMINI_API_KEY。',
    paymentRequired: 'Gemini API 预付费额度已用尽 (402)，请检查项目账单设置。',
    forbidden: '无权调用模型，请检查 Settings > Secrets 中的 GEMINI_API_KEY。',
    modelNotFound: '未找到指定的 AI 模型或模型名称无效/不受支持 (404)。',
    quota:
      'API 配额已达上限 (429)，系统已自动尝试备用 Flash 模型但仍受限。请稍后再试，您输入的合约内容仍已保留。',
    unavailable: 'AI 服务当前繁忙 (503)，请稍候重试。',
    genericAnalyze: '分析合约时发生错误',
    chatEmpty: '请先输入您想咨询的问题后再发送。',
    chatTooLong: '输入内容过长（最多 1,500 个字符）。',
    chatNoKey: '缺少 GEMINI_API_KEY，使用助手暂不可用。',
    chatEmptyReply: '助手暂时未能生成回复，请稍后重试。',
    chatTimeout: '回复超时，请重新发送您的问题。',
    chatQuota: '当前使用人数较多，请稍候片刻再试。',
    chatUnavailable: '助手服务当前繁忙，请稍后重试。',
    chatGeneric: '连接助手服务时出错，请重试。',
    counterEmpty: '缺少生成谈判反制文本所需的条款内容。',
    splitCheckMissing: '请先扫描合约或粘贴合约正文，再与分成表进行比对。',
    fileTooLarge: '文件超出 15 MB 限制，请压缩 PDF 后重试。',
  },
};

function extractApiErrorInfo(err: unknown): { status?: number; message: string } {
  const anyErr = err as {
    status?: unknown;
    code?: unknown;
    message?: unknown;
    error?: { code?: unknown; message?: unknown };
  } | null;
  const statusCandidate = Number(anyErr?.status ?? anyErr?.code ?? anyErr?.error?.code);
  const status = Number.isFinite(statusCandidate) ? statusCandidate : undefined;
  const message =
    err instanceof Error
      ? err.message
      : typeof anyErr?.message === 'string'
      ? anyErr.message
      : typeof anyErr?.error?.message === 'string'
      ? anyErr.error.message
      : String(err ?? '');
  return { status, message };
}

function appendApiErrorDetail(base: string, rawMessage: string, lang: AppLanguage): string {
  const cleaned = rawMessage.trim();
  if (!cleaned) return base;
  const label =
    lang === 'en'
      ? 'System error'
      : lang === 'zh'
      ? '系统错误信息'
      : 'รายละเอียดจากระบบ';
  return `${base} (${label}: ${cleaned})`;
}

function isPaymentOrPermanentError(err: unknown): boolean {
  const { status, message } = extractApiErrorInfo(err);
  if (status === 400 || status === 401 || status === 402 || status === 403 || status === 404) {
    return true;
  }
  return /402|prepayment|credits?\s+are\s+depleted|billing|API_KEY_INVALID|INVALID_ARGUMENT|PERMISSION_DENIED|NOT_FOUND|is not found|not supported for generateContent/i.test(
    message
  );
}

function isRateLimitError(err: unknown): boolean {
  if (isPaymentOrPermanentError(err)) return false;
  const { status, message } = extractApiErrorInfo(err);
  if (status === 429) return true;
  return /429|RESOURCE_EXHAUSTED|rate[\s_-]*limit|too many requests|quota/i.test(message);
}

function isServiceUnavailableError(err: unknown): boolean {
  if (isPaymentOrPermanentError(err)) return false;
  const { status, message } = extractApiErrorInfo(err);
  if (status === 503) return true;
  return /503|UNAVAILABLE|overloaded|temporarily busy/i.test(message);
}

function isPaymentDepletedError(err: unknown): boolean {
  const { status, message } = extractApiErrorInfo(err);
  return status === 402 || /402|prepayment|credits?\s+are\s+depleted/i.test(message);
}

class HttpMappedError extends Error {
  readonly httpStatus: number;

  constructor(httpStatus: number, message: string) {
    super(message);
    this.httpStatus = httpStatus;
    this.name = 'HttpMappedError';
  }
}

async function waitBeforeRetry(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) {
    const abortErr = new Error('The operation was aborted.');
    abortErr.name = 'AbortError';
    throw abortErr;
  }
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      const abortErr = new Error('The operation was aborted.');
      abortErr.name = 'AbortError';
      reject(abortErr);
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getHelpChatSystemInstruction(lang: AppLanguage): string {
  const languageRule =
    lang === 'en'
      ? 'Respond strictly in clear, friendly, concise English (3-6 lines unless the user asks for detailed steps).'
      : lang === 'zh'
      ? '请严格使用礼貌、友好、简洁清晰的简体中文回答（通常 3–6 行，除非用户明确要求详细步骤）。'
      : 'ตอบเป็นภาษาไทยที่สุภาพ เป็นมิตร ชัดเจน กระชับ (ความยาวพอดีอ่านง่ายบนหน้าต่างแชท ประมาณ 3-6 บรรทัด ยกเว้นเมื่อผู้ใช้ขอขั้นตอนละเอียด)';

  return `You are the "Help Assistant" for The Deal Guardian web app, designed for independent artists, songwriters, producers, and creators.

Your responsibilities:
1. Answer questions about how to use any screen or tool in The Deal Guardian and explain analysis results or basic music/creator contract terms in plain language.
2. ${languageRule}
3. Only reference real features that actually exist in the app. Never invent nonexistent features.

Real features of The Deal Guardian:
- **Language Switcher (Top-right)**: Users can switch the entire app and AI output between ไทย / Eng / 简体中文 anytime.
- **Welcome Tab**: Displays the TDG emblem ("The Deal Guardian"), tagline ("Built for Artists' Best Interests"), and a "Get Started" CTA button leading to the Home tab.
- **Top Navigation Bar**:
  1. **Home**: Explains why the app exists, common contract traps (In Perpetuity, Net-90 / Kill Fee, missing split agreements), and an interactive **User Guide** with UI previews.
  2. **Contract Scanner**:
     - How to use: Upload a PDF or TXT file (max 15 MB), paste contract text, or test 5 Fair Deals ("Good") and 5 Risky Deals ("Bad") from the sample buttons, then click **Analyze Contract**. Takes ~3–5 seconds.
     - Results: **Fairness Score (0–10)** (0–4.5 Red high risk, 4.6–7.4 Gold moderate/renegotiate, 7.5–10 Green fair), **3 Pillars** (Ownership & Rights, Money & Deductions, Control & Lock-in), **Red Flags**, **Yellow Flags**, **Counter-Offer Strategy**, and a ready-to-send **Negotiation Draft** email with a **Copy Email** button.
     - Privacy: Files and text are analyzed in real time and never stored on the server.
  3. **Split Sheet Generator**:
     - How to use: Enter track title, primary artist, agreement date, optional ISRC -> add collaborators & roles -> click **Split Equally** or enter **Publishing %** and **Master %** so both total **100%** (turns green when valid).
     - Export: Click **Copy Confirmation Summary** to send in LINE/WhatsApp/email, or **Print / PDF** to export a printable sheet with signature lines and "The Deal Guardian" background watermark.
  4. **User Guide**: Jumps straight to step-by-step instructions and contract glossary tips.
  5. **Analytics**: Founder-only usage analytics, GA4 settings, and donation tracking.
  6. **Support / Donation (Bottom-left button)**: Lets supporters transfer via SCB Account 4058454859 and upload a transaction slip with donor name.
  7. **Contact Us (Top-right)**: Direct founder Instagram link https://www.instagram.com/gothboikev/ (Kevin, Founder) and official YouTube channel https://www.youtube.com/@TDGapp.

Basic Contract Glossary you can explain:
- **Master Rights**: Ownership of the final sound recording (streaming, sales).
- **Publishing Rights**: Ownership of the underlying lyrics and melody (live, covers, sync).
- **In Perpetuity**: Perpetual, forever rights with no expiration date (negotiate down to 3–7 years).
- **Net-90**: Waiting 90 days after delivery to be paid (negotiate for Net-30).
- **Kill Fee**: Compensation owed if a client cancels mid-project after work has started.
- **Exclusivity**: Restrictions preventing you from working with competitors or releasing elsewhere.

Disclaimer: If the user asks for binding legal advice on a specific lawsuit or dispute, clarify that The Deal Guardian helps prepare deal reviews and negotiation points, and does not replace a licensed attorney.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.post('/api/analyze', async (req, res) => {
    const lang = normalizeLanguage(req.body?.language);
    const errText = API_ERROR_TEXT[lang];

    try {
      const { contractText, fileBase64, fileName, mimeType } = req.body ?? {};
      const hasText = typeof contractText === 'string' && contractText.trim().length > 0;
      const hasFile = typeof fileBase64 === 'string' && fileBase64.trim().length > 0;

      if (!hasText && !hasFile) {
        return res.status(400).json({ error: errText.missingInput });
      }

      if (hasFile && fileBase64.length > MAX_ANALYZE_FILE_BASE64_CHARS) {
        return res.status(413).json({ error: errText.fileTooLarge });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(500).json({ error: errText.missingApiKey });
      }

      const clampedText = hasText ? clampContractText(contractText, MAX_ANALYZE_TEXT_CHARS) : '';
      const safeMime = typeof mimeType === 'string' && mimeType ? mimeType : 'application/pdf';
      const cacheKey = sha256(
        `analyze:${lang}:${clampedText}:${hasFile ? sha256(fileBase64) : ''}:${safeMime}`
      );

      const { data: normalized, cacheStatus } = await runCoalescedCached(
        cacheKey,
        true,
        async () => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 45_000);
          try {
            const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

            if (hasFile) {
              parts.push({
                inlineData: {
                  mimeType: safeMime,
                  data: fileBase64,
                },
              });
            }

            const guidance = LANGUAGE_OUTPUT_GUIDANCE[lang];
            const promptLines = [
              guidance.promptDirective,
              fileName ? `Uploaded file name: ${String(fileName).slice(0, 120)}` : '',
              clampedText ? `Contract text provided by user:\n---\n${clampedText}\n---` : '',
              `Output valid, concise JSON matching the schema in ${guidance.name}, including VERDICT & SCORE, 3 Pillars, RED FLAGS, YELLOW FLAGS, COUNTER-OFFER STRATEGY, and a ready-to-send NEGOTIATION DRAFT email. Keep wording crisp and non-repetitive. For negotiationDraft: write naturally as the creator/artist speaking directly (do not mention a "legal team", "lawyer", or "business affairs team" unless explicitly stated in the contract), use any real project/party names from the contract if present, and avoid awkward bracket placeholders like [Name] or [Company] by using clean direct greetings and closings.`,
            ].filter(Boolean);

            parts.push({ text: promptLines.join('\n\n') });

            const GEMINI_MODEL = 'gemini-3.5-flash-lite';

            const runModel = async (modelName: string) =>
              ai.models.generateContent({
                model: modelName,
                contents: { parts },
                config: {
                  systemInstruction: getAnalysisSystemInstruction(lang),
                  responseMimeType: 'application/json',
                  responseSchema: analysisResponseSchema,
                  maxOutputTokens: 3072,
                  abortSignal: controller.signal,
                },
              });

            let response;
            try {
              response = await runModel(GEMINI_MODEL);
            } catch (primaryErr: unknown) {
              const shouldRetry =
                (isRateLimitError(primaryErr) || isServiceUnavailableError(primaryErr)) &&
                !controller.signal.aborted;
              if (shouldRetry) {
                console.warn(
                  `[/api/analyze] Primary model (${GEMINI_MODEL}) hit transient 429/503, retrying once...`
                );
                try {
                  await waitBeforeRetry(700, controller.signal);
                  response = await runModel(GEMINI_MODEL);
                } catch (fallbackErr: unknown) {
                  if (fallbackErr instanceof Error && fallbackErr.name === 'AbortError') {
                    throw fallbackErr;
                  }
                  const primaryInfo = extractApiErrorInfo(primaryErr);
                  const fallbackInfo = extractApiErrorInfo(fallbackErr);
                  const combinedMsg =
                    primaryInfo.message && primaryInfo.message !== fallbackInfo.message
                      ? `${GEMINI_MODEL} (primary): ${primaryInfo.message} | ${GEMINI_MODEL} (retry): ${fallbackInfo.message}`
                      : fallbackInfo.message || primaryInfo.message;
                  const enrichedErr = new Error(combinedMsg) as Error & { status?: number };
                  enrichedErr.status = fallbackInfo.status ?? primaryInfo.status;
                  throw enrichedErr;
                }
              } else {
                throw primaryErr;
              }
            }

            const rawText = (response.text ?? '')
              .trim()
              .replace(/^```json\s*/i, '')
              .replace(/^```\s*/i, '')
              .replace(/```$/i, '')
              .trim();

            if (!rawText) {
              throw new HttpMappedError(502, errText.emptyModel);
            }

            let parsed: unknown;
            try {
              parsed = JSON.parse(rawText);
            } catch {
              throw new HttpMappedError(502, errText.badJson);
            }

            return normalizeAnalysisPayload(parsed, lang);
          } finally {
            clearTimeout(timeoutId);
          }
        }
      );

      res.setHeader('X-TDG-Cache', cacheStatus);
      return res.json(normalized);
    } catch (err: unknown) {
      if (err instanceof HttpMappedError) {
        return res.status(err.httpStatus).json({ error: err.message });
      }
      const isAbort = err instanceof Error && err.name === 'AbortError';
      const { status: errStatus, message: rawMessage } = extractApiErrorInfo(err);
      console.error('[/api/analyze] Error:', err);

      if (isAbort) {
        return res
          .status(504)
          .json({ error: appendApiErrorDetail(errText.timeoutAnalyze, rawMessage, lang) });
      }
      if (isPaymentDepletedError(err)) {
        return res
          .status(402)
          .json({ error: appendApiErrorDetail(errText.paymentRequired, rawMessage, lang) });
      }
      if (errStatus === 400 || /API_KEY_INVALID|INVALID_ARGUMENT/i.test(rawMessage)) {
        return res
          .status(400)
          .json({ error: appendApiErrorDetail(errText.invalidKey, rawMessage, lang) });
      }
      if (errStatus === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
        return res
          .status(403)
          .json({ error: appendApiErrorDetail(errText.forbidden, rawMessage, lang) });
      }
      if (
        errStatus === 404 ||
        /NOT_FOUND|is not found|not supported for generateContent/i.test(rawMessage)
      ) {
        return res
          .status(404)
          .json({ error: appendApiErrorDetail(errText.modelNotFound, rawMessage, lang) });
      }
      if (isRateLimitError(err)) {
        return res
          .status(429)
          .json({ error: appendApiErrorDetail(errText.quota, rawMessage, lang) });
      }
      if (isServiceUnavailableError(err)) {
        return res
          .status(503)
          .json({ error: appendApiErrorDetail(errText.unavailable, rawMessage, lang) });
      }

      return res.status(500).json({
        error: appendApiErrorDetail(errText.genericAnalyze, rawMessage, lang),
      });
    }
  });

  app.post('/api/chat', async (req, res) => {
    const lang = normalizeLanguage(req.body?.language);
    const errText = API_ERROR_TEXT[lang];

    try {
      const { message, history, currentTab } = req.body ?? {};
      const cleanMessage = typeof message === 'string' ? message.trim() : '';

      if (!cleanMessage) {
        return res.status(400).json({ error: errText.chatEmpty });
      }

      if (cleanMessage.length > 1500) {
        return res.status(400).json({ error: errText.chatTooLong });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(500).json({ error: errText.chatNoKey });
      }

      const allowedTabs = new Set(['welcome', 'home', 'scanner', 'split-sheet', 'dashboard']);
      const safeTab =
        typeof currentTab === 'string' && allowedTabs.has(currentTab) ? currentTab : 'home';

      const sanitizedHistory: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
      if (Array.isArray(history)) {
        for (const item of history.slice(-MAX_CHAT_HISTORY_MESSAGES)) {
          if (!item || typeof item !== 'object') continue;
          const role = item.role === 'model' ? 'model' : item.role === 'user' ? 'user' : null;
          const text =
            typeof item.text === 'string' ? item.text.trim().slice(0, MAX_CHAT_HISTORY_CHARS) : '';
          if (role && text) {
            sanitizedHistory.push({ role, parts: [{ text }] });
          }
        }
      }

      const tabLabelMap: Record<string, string> = {
        welcome: 'Welcome Screen',
        home: 'Home & User Guide',
        scanner: 'Contract Scanner',
        'split-sheet': 'Split Sheet Generator',
        dashboard: 'Analytics Dashboard',
      };

      const isSingleTurnFaq = sanitizedHistory.length === 0;
      const cacheKey = sha256(`chat:${lang}:${safeTab}:${cleanMessage}`);

      const { data: result, cacheStatus } = await runCoalescedCached(
        cacheKey,
        isSingleTurnFaq,
        async () => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 25_000);
          try {
            const contents = [
              ...sanitizedHistory,
              {
                role: 'user' as const,
                parts: [
                  {
                    text: `[Context: User is on "${tabLabelMap[safeTab] || 'Home'}" | Selected UI language: ${LANGUAGE_OUTPUT_GUIDANCE[lang].name}]\n\nUser question: ${cleanMessage}`,
                  },
                ],
              },
            ];

            const GEMINI_MODEL = 'gemini-3.5-flash-lite';

            const runChatModel = async (modelName: string) =>
              ai.models.generateContent({
                model: modelName,
                contents,
                config: {
                  systemInstruction: getHelpChatSystemInstruction(lang),
                  maxOutputTokens: 600,
                  abortSignal: controller.signal,
                },
              });

            let response;
            try {
              response = await runChatModel(GEMINI_MODEL);
            } catch (primaryErr: unknown) {
              const isTransient =
                (isRateLimitError(primaryErr) || isServiceUnavailableError(primaryErr)) &&
                !controller.signal.aborted;
              if (isTransient) {
                await waitBeforeRetry(600, controller.signal);
                response = await runChatModel(GEMINI_MODEL);
              } else {
                throw primaryErr;
              }
            }

            const reply = (response.text ?? '').trim();
            if (!reply) {
              throw new HttpMappedError(502, errText.chatEmptyReply);
            }
            return { reply };
          } finally {
            clearTimeout(timeoutId);
          }
        }
      );

      res.setHeader('X-TDG-Cache', cacheStatus);
      return res.json(result);
    } catch (err: unknown) {
      if (err instanceof HttpMappedError) {
        return res.status(err.httpStatus).json({ error: err.message });
      }
      const isAbort = err instanceof Error && err.name === 'AbortError';
      const { status: errStatus, message: rawMessage } = extractApiErrorInfo(err);
      console.error('[/api/chat] Error:', err);

      if (isAbort) {
        return res
          .status(504)
          .json({ error: appendApiErrorDetail(errText.chatTimeout, rawMessage, lang) });
      }
      if (isPaymentDepletedError(err)) {
        return res
          .status(402)
          .json({ error: appendApiErrorDetail(errText.paymentRequired, rawMessage, lang) });
      }
      if (errStatus === 400 || /API_KEY_INVALID|INVALID_ARGUMENT/i.test(rawMessage)) {
        return res
          .status(400)
          .json({ error: appendApiErrorDetail(errText.invalidKey, rawMessage, lang) });
      }
      if (errStatus === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
        return res
          .status(403)
          .json({ error: appendApiErrorDetail(errText.forbidden, rawMessage, lang) });
      }
      if (
        errStatus === 404 ||
        /NOT_FOUND|is not found|not supported for generateContent/i.test(rawMessage)
      ) {
        return res
          .status(404)
          .json({ error: appendApiErrorDetail(errText.modelNotFound, rawMessage, lang) });
      }
      if (isRateLimitError(err)) {
        return res
          .status(429)
          .json({ error: appendApiErrorDetail(errText.chatQuota, rawMessage, lang) });
      }
      if (isServiceUnavailableError(err)) {
        return res
          .status(503)
          .json({ error: appendApiErrorDetail(errText.chatUnavailable, rawMessage, lang) });
      }

      return res
        .status(500)
        .json({ error: appendApiErrorDetail(errText.chatGeneric, rawMessage, lang) });
    }
  });

  app.post('/api/counter-offer', async (req, res) => {
    const lang = normalizeLanguage(req.body?.language);
    const errText = API_ERROR_TEXT[lang];

    try {
      const { clauseTitle, clauseReference, explanation, impact, strategyHint, tone } =
        req.body ?? {};
      const cleanTitle =
        typeof clauseTitle === 'string'
          ? clauseTitle.trim().slice(0, MAX_COUNTER_FIELD_CHARS)
          : '';
      const cleanRef =
        typeof clauseReference === 'string'
          ? clauseReference.trim().slice(0, MAX_COUNTER_FIELD_CHARS)
          : '';
      const cleanExplanation =
        typeof explanation === 'string'
          ? explanation.trim().slice(0, MAX_COUNTER_FIELD_CHARS)
          : '';
      const cleanImpact =
        typeof impact === 'string' ? impact.trim().slice(0, MAX_COUNTER_FIELD_CHARS) : '';
      const cleanStrategyHint =
        typeof strategyHint === 'string'
          ? strategyHint.trim().slice(0, MAX_COUNTER_FIELD_CHARS)
          : '';

      if (!cleanTitle && !cleanExplanation) {
        return res.status(400).json({ error: errText.counterEmpty });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(500).json({ error: errText.missingApiKey });
      }

      const safeTone =
        tone === 'protective' || tone === 'master_publishing' ? tone : 'compromise';
      const toneGuidance: Record<string, string> = {
        compromise:
          'Tone: Collaborative, diplomatic middle-ground compromise that preserves the deal while adding balanced mutual boundaries.',
        protective:
          'Tone: Firm, uncompromising maximum artist/creator protection — insist on removing perpetuity, hidden deductions, or unilateral lock-in.',
        master_publishing:
          'Tone: Focused specifically on Master Recording & Publishing rights/split revisions (preserving songwriter Publishing splits, limiting Master license term or converting buyout to fair revenue share).',
      };

      const cacheKey = sha256(
        `counter:${lang}:${safeTone}:${cleanTitle}:${cleanRef}:${cleanExplanation}:${cleanImpact}:${cleanStrategyHint}`
      );

      const { data: result, cacheStatus } = await runCoalescedCached(cacheKey, true, async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 25_000);
        try {
          const guidance = LANGUAGE_OUTPUT_GUIDANCE[lang];
          const prompt = [
            `Write a concise, natural, ready-to-copy negotiation reply strictly in ${guidance.name}.`,
            toneGuidance[safeTone],
            `Clause Title: ${cleanTitle || '-'}`,
            cleanRef ? `Clause Reference: ${cleanRef}` : '',
            cleanExplanation ? `Why it is risky: ${cleanExplanation}` : '',
            cleanImpact ? `Impact on creator: ${cleanImpact}` : '',
            cleanStrategyHint ? `Existing strategy hint: ${cleanStrategyHint}` : '',
            'Rules: Write directly in the natural first-person voice of an independent artist/producer/creator. Do NOT claim that a legal team, attorney, or business affairs team reviewed it. Do NOT use bracketed placeholders like [Name] or [Company]. Output ONLY the ready-to-send counter-offer message text (3-5 clear sentences max, no markdown headers or JSON).',
          ]
            .filter(Boolean)
            .join('\n');

          const GEMINI_MODEL = 'gemini-3.5-flash-lite';

          const runModel = async (modelName: string) =>
            ai.models.generateContent({
              model: modelName,
              contents: prompt,
              config: {
                systemInstruction:
                  "You are 'The Deal Guardian', a sharp Music Business Deal Strategist writing natural, direct, copy-pasteable clause negotiation replies in the independent creator's own voice (never inventing legal-team reviews or awkward bracket placeholders).",
                maxOutputTokens: 350,
                abortSignal: controller.signal,
              },
            });

          let response;
          try {
            response = await runModel(GEMINI_MODEL);
          } catch (primaryErr: unknown) {
            const isTransient =
              (isRateLimitError(primaryErr) || isServiceUnavailableError(primaryErr)) &&
              !controller.signal.aborted;
            if (isTransient) {
              await waitBeforeRetry(600, controller.signal);
              response = await runModel(GEMINI_MODEL);
            } else {
              throw primaryErr;
            }
          }

          const message = (response.text ?? '').trim();
          if (!message) {
            throw new HttpMappedError(502, errText.emptyModel);
          }
          return { message };
        } finally {
          clearTimeout(timeoutId);
        }
      });

      res.setHeader('X-TDG-Cache', cacheStatus);
      return res.json(result);
    } catch (err: unknown) {
      if (err instanceof HttpMappedError) {
        return res.status(err.httpStatus).json({ error: err.message });
      }
      const isAbort = err instanceof Error && err.name === 'AbortError';
      const { status: errStatus, message: rawMessage } = extractApiErrorInfo(err);
      console.error('[/api/counter-offer] Error:', err);
      if (isAbort) {
        return res
          .status(504)
          .json({ error: appendApiErrorDetail(errText.chatTimeout, rawMessage, lang) });
      }
      if (isPaymentDepletedError(err)) {
        return res
          .status(402)
          .json({ error: appendApiErrorDetail(errText.paymentRequired, rawMessage, lang) });
      }
      if (errStatus === 400 || /API_KEY_INVALID|INVALID_ARGUMENT/i.test(rawMessage)) {
        return res
          .status(400)
          .json({ error: appendApiErrorDetail(errText.invalidKey, rawMessage, lang) });
      }
      if (errStatus === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
        return res
          .status(403)
          .json({ error: appendApiErrorDetail(errText.forbidden, rawMessage, lang) });
      }
      if (
        errStatus === 404 ||
        /NOT_FOUND|is not found|not supported for generateContent/i.test(rawMessage)
      ) {
        return res
          .status(404)
          .json({ error: appendApiErrorDetail(errText.modelNotFound, rawMessage, lang) });
      }
      if (isRateLimitError(err)) {
        return res
          .status(429)
          .json({ error: appendApiErrorDetail(errText.quota, rawMessage, lang) });
      }
      if (isServiceUnavailableError(err)) {
        return res
          .status(503)
          .json({ error: appendApiErrorDetail(errText.unavailable, rawMessage, lang) });
      }
      return res
        .status(500)
        .json({ error: appendApiErrorDetail(errText.chatGeneric, rawMessage, lang) });
    }
  });

  const splitCheckSchema = {
    type: Type.OBJECT,
    properties: {
      overallStatus: {
        type: Type.STRING,
        description: "Must be one of: 'aligned', 'warning', or 'conflict'.",
      },
      summary: {
        type: Type.STRING,
        description: 'Concise overall verdict comparing the Split Sheet against the contract.',
      },
      findings: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            status: {
              type: Type.STRING,
              description: "Must be one of: 'aligned', 'warning', or 'conflict'.",
            },
            title: { type: Type.STRING },
            contractClause: { type: Type.STRING },
            splitComparison: { type: Type.STRING },
            recommendation: { type: Type.STRING },
          },
          required: ['status', 'title', 'contractClause', 'splitComparison', 'recommendation'],
        },
      },
    },
    required: ['overallStatus', 'summary', 'findings'],
  };

  app.post('/api/check-split-contract', async (req, res) => {
    const lang = normalizeLanguage(req.body?.language);
    const errText = API_ERROR_TEXT[lang];

    try {
      const { splitSheet, totalPublishing, totalMaster, contractText, fileBase64, mimeType, analysis } =
        req.body ?? {};

      const hasText = typeof contractText === 'string' && contractText.trim().length > 0;
      const hasFile = typeof fileBase64 === 'string' && fileBase64.trim().length > 0;
      const hasAnalysis = Boolean(analysis && typeof analysis === 'object');

      if (!hasText && !hasFile && !hasAnalysis) {
        return res.status(400).json({ error: errText.splitCheckMissing });
      }

      if (hasFile && fileBase64.length > MAX_ANALYZE_FILE_BASE64_CHARS) {
        return res.status(413).json({ error: errText.fileTooLarge });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(500).json({ error: errText.missingApiKey });
      }

      const splitSummaryText = JSON.stringify({
        songTitle: String(splitSheet?.songTitle || '').slice(0, 120),
        artistProject: String(splitSheet?.artistProject || '').slice(0, 120),
        totalPublishing,
        totalMaster,
        collaborators: Array.isArray(splitSheet?.collaborators)
          ? splitSheet.collaborators.slice(0, 20).map((c: any) => ({
              name: String(c?.name || '').slice(0, 80),
              role: String(c?.role || '').slice(0, 80),
              publishingShare: c?.publishingShare ?? 0,
              masterShare: c?.masterShare ?? 0,
            }))
          : [],
        notes: String(splitSheet?.notes || '').slice(0, 400),
      });

      const compactAnalysisText = hasAnalysis
        ? JSON.stringify({
            fairnessScore: analysis.fairnessScore,
            verdictLabel: analysis.verdictLabel,
            pillars: analysis.pillars,
            redFlags: Array.isArray(analysis.redFlags)
              ? analysis.redFlags.slice(0, 6).map((f: any) => ({
                  title: f?.title,
                  clauseReference: f?.clauseReference,
                  impact: f?.impact,
                }))
              : [],
            yellowFlags: Array.isArray(analysis.yellowFlags)
              ? analysis.yellowFlags.slice(0, 6).map((f: any) => ({
                  title: f?.title,
                  clauseReference: f?.clauseReference,
                }))
              : [],
          })
        : '';

      const clampedContractText = hasText
        ? clampContractText(contractText, MAX_SPLIT_TEXT_CHARS)
        : '';
      const includeInlinePdf = hasFile && !hasText;
      const safeMime = typeof mimeType === 'string' && mimeType ? mimeType : 'application/pdf';

      const cacheKey = sha256(
        `splitcheck:${lang}:${splitSummaryText}:${clampedContractText}:${includeInlinePdf ? sha256(fileBase64) : ''}:${compactAnalysisText}`
      );

      const { data: result, cacheStatus } = await runCoalescedCached(cacheKey, true, async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 35_000);
        try {
          const guidance = LANGUAGE_OUTPUT_GUIDANCE[lang];
          const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

          if (includeInlinePdf) {
            parts.push({
              inlineData: {
                mimeType: safeMime,
                data: fileBase64,
              },
            });
          }

          const promptLines = [
            `Compare the user's Music Split Sheet percentages (Publishing % and Master %) and collaborator roles against the contract terms below. Output concise valid JSON strictly in ${guidance.name}.`,
            `Split Sheet Data:\n${splitSummaryText}`,
            clampedContractText ? `Contract Text:\n---\n${clampedContractText}\n---` : '',
            compactAnalysisText ? `Scanned Contract Analysis Summary:\n${compactAnalysisText}` : '',
            'Check: (1) Whether Publishing % and Master % totals equal 100%, (2) Whether contract buyout / Work-for-Hire / In Perpetuity / label Master ownership conflicts with collaborator Master % or Publishing % shares, (3) Any producer/vocalist/writer royalty caps or deductions that contradict the Split Sheet, and provide concise actionable recommendations.',
          ].filter(Boolean);

          parts.push({ text: promptLines.join('\n\n') });

          const GEMINI_MODEL = 'gemini-3.5-flash-lite';

          const runModel = async (modelName: string) =>
            ai.models.generateContent({
              model: modelName,
              contents: { parts },
              config: {
                systemInstruction:
                  "You are 'The Deal Guardian'. Compare Music Split Sheets against recording/publishing/brand contracts to catch ownership and royalty conflicts.",
                responseMimeType: 'application/json',
                responseSchema: splitCheckSchema,
                maxOutputTokens: 1200,
                abortSignal: controller.signal,
              },
            });

          let response;
          try {
            response = await runModel(GEMINI_MODEL);
          } catch (primaryErr: unknown) {
            const isTransient =
              (isRateLimitError(primaryErr) || isServiceUnavailableError(primaryErr)) &&
              !controller.signal.aborted;
            if (isTransient) {
              await waitBeforeRetry(600, controller.signal);
              response = await runModel(GEMINI_MODEL);
            } else {
              throw primaryErr;
            }
          }

          const rawText = (response.text ?? '')
            .trim()
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```$/i, '')
            .trim();

          if (!rawText) {
            throw new HttpMappedError(502, errText.emptyModel);
          }

          let parsed: any;
          try {
            parsed = JSON.parse(rawText);
          } catch {
            throw new HttpMappedError(502, errText.badJson);
          }

          const safeStatus = (val: unknown): 'aligned' | 'warning' | 'conflict' =>
            val === 'aligned' || val === 'conflict' ? val : 'warning';

          return {
            overallStatus: safeStatus(parsed?.overallStatus),
            summary: typeof parsed?.summary === 'string' ? parsed.summary.trim() : '',
            findings: Array.isArray(parsed?.findings)
              ? parsed.findings.map((f: any) => ({
                  status: safeStatus(f?.status),
                  title: typeof f?.title === 'string' ? f.title.trim() : '-',
                  contractClause:
                    typeof f?.contractClause === 'string' ? f.contractClause.trim() : '-',
                  splitComparison:
                    typeof f?.splitComparison === 'string' ? f.splitComparison.trim() : '-',
                  recommendation:
                    typeof f?.recommendation === 'string' ? f.recommendation.trim() : '-',
                }))
              : [],
          };
        } finally {
          clearTimeout(timeoutId);
        }
      });

      res.setHeader('X-TDG-Cache', cacheStatus);
      return res.json(result);
    } catch (err: unknown) {
      if (err instanceof HttpMappedError) {
        return res.status(err.httpStatus).json({ error: err.message });
      }
      const isAbort = err instanceof Error && err.name === 'AbortError';
      const { status: errStatus, message: rawMessage } = extractApiErrorInfo(err);
      console.error('[/api/check-split-contract] Error:', err);
      if (isAbort) {
        return res
          .status(504)
          .json({ error: appendApiErrorDetail(errText.timeoutAnalyze, rawMessage, lang) });
      }
      if (isPaymentDepletedError(err)) {
        return res
          .status(402)
          .json({ error: appendApiErrorDetail(errText.paymentRequired, rawMessage, lang) });
      }
      if (errStatus === 400 || /API_KEY_INVALID|INVALID_ARGUMENT/i.test(rawMessage)) {
        return res
          .status(400)
          .json({ error: appendApiErrorDetail(errText.invalidKey, rawMessage, lang) });
      }
      if (errStatus === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
        return res
          .status(403)
          .json({ error: appendApiErrorDetail(errText.forbidden, rawMessage, lang) });
      }
      if (
        errStatus === 404 ||
        /NOT_FOUND|is not found|not supported for generateContent/i.test(rawMessage)
      ) {
        return res
          .status(404)
          .json({ error: appendApiErrorDetail(errText.modelNotFound, rawMessage, lang) });
      }
      if (isRateLimitError(err)) {
        return res
          .status(429)
          .json({ error: appendApiErrorDetail(errText.quota, rawMessage, lang) });
      }
      if (isServiceUnavailableError(err)) {
        return res
          .status(503)
          .json({ error: appendApiErrorDetail(errText.unavailable, rawMessage, lang) });
      }
      return res
        .status(500)
        .json({ error: appendApiErrorDetail(errText.genericAnalyze, rawMessage, lang) });
    }
  });

  app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({
        error: 'ขนาดไฟล์หรือข้อความใหญ่เกินไป (จำกัดไม่เกิน 25 MB) กรุณาลดขนาดไฟล์แล้วลองใหม่',
      });
    }
    if (err) {
      return res.status(err.status || 500).json({
        error: err.message || 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์',
      });
    }
    next();
  });

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=604800');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`The Deal Guardian server running at http://0.0.0.0:${port}`);
  });
}

startServer();
