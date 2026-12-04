import type { Locale } from '../i18n/translations';
import type { CounterOfferItem, CounterOfferTone } from '../types';

export interface BuildClauseCounterOfferParams {
  clauseTitle: string;
  clauseReference: string;
  explanation: string;
  impact?: string;
  counterOfferStrategy?: CounterOfferItem[];
  tone: CounterOfferTone;
  locale: Locale;
}

export function findMatchingStrategy(
  clauseTitle: string,
  clauseReference: string,
  explanation: string,
  strategy?: CounterOfferItem[]
): CounterOfferItem | undefined {
  if (!strategy || strategy.length === 0) return undefined;
  const targetTokens = `${clauseTitle} ${clauseReference} ${explanation}`
    .toLowerCase()
    .split(/[^a-z0-9\u0E00-\u0E7F\u4E00-\u9FFF]+/)
    .filter((w) => w.length >= 3);

  let bestItem: CounterOfferItem | undefined;
  let bestScore = 0;

  for (const item of strategy) {
    const haystack = `${item.topic} ${item.currentTerm} ${item.recommendedCounter}`.toLowerCase();
    let score = 0;
    for (const token of targetTokens) {
      if (haystack.includes(token)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  return bestScore > 0 ? bestItem : undefined;
}

const IGNORED_VALUES = new Set([
  '-',
  '—',
  'n/a',
  'ไม่ระบุข้อสัญญา',
  'clause not specified',
  '未注明具体条款',
]);

function cleanField(value?: string): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || IGNORED_VALUES.has(trimmed.toLowerCase())) return '';
  return trimmed;
}

export function buildClauseCounterOffer({
  clauseTitle,
  clauseReference,
  explanation,
  impact,
  counterOfferStrategy,
  tone,
  locale,
}: BuildClauseCounterOfferParams): string {
  const cleanTitle = cleanField(clauseTitle);
  const cleanRef = cleanField(clauseReference);
  const cleanExplanation = cleanField(explanation);
  const cleanImpact = cleanField(impact);

  const matched = findMatchingStrategy(
    cleanTitle,
    cleanRef,
    cleanExplanation,
    counterOfferStrategy
  );
  const strategyLine = cleanField(matched?.recommendedCounter);

  const displayTitle =
    cleanTitle ||
    (locale === 'en'
      ? 'this clause'
      : locale === 'zh'
      ? '该条款'
      : 'ข้อสัญญานี้');

  const refSuffix =
    cleanRef && cleanRef.toLowerCase() !== cleanTitle.toLowerCase()
      ? locale === 'zh'
        ? `（${cleanRef}）`
        : ` (${cleanRef})`
      : '';

  if (locale === 'en') {
    const header = cleanTitle
      ? `Regarding "${displayTitle}"${refSuffix}:`
      : cleanRef
      ? `Regarding ${cleanRef}:`
      : `Regarding ${displayTitle}:`;

    if (tone === 'compromise') {
      const reasonSentence = cleanExplanation
        ? `Because the current wording leaves too much open-ended risk (${cleanExplanation}), could we adjust it with clearer boundaries, mutual written approval, and a reasonable fixed timeframe?`
        : `Because the current wording leaves too much open-ended risk on my side, could we adjust it with clearer boundaries, mutual written approval, and a reasonable fixed timeframe?`;

      return [
        header,
        `I appreciate the overall direction of this agreement and would like to suggest a balanced middle-ground tweak here.`,
        strategyLine
          ? `Specifically, I suggest updating this clause to: ${strategyLine}`
          : reasonSentence,
        `That keeps everything moving smoothly while giving both sides clear expectations before signing.`,
      ].join('\n\n');
    }

    if (tone === 'protective') {
      const impactClause = cleanImpact ? ` (${cleanImpact})` : '';
      return [
        header,
        `As currently written, I cannot sign off on this clause as-is because it creates serious exposure for my rights and income${impactClause}.`,
        strategyLine
          ? `To move forward, I need this section revised to: ${strategyLine}`
          : `I need perpetual or unilateral terms removed here and replaced with mutual written consent, transparent accounting, and clearly capped limits.`,
        `Please send over an updated draft with this revision so I can review and move ahead.`,
      ].join('\n\n');
    }

    const mpHeader = cleanTitle
      ? `Regarding "${displayTitle}"${refSuffix} — Master & Publishing Revision:`
      : cleanRef
      ? `Regarding ${cleanRef} — Master & Publishing Revision:`
      : `Master & Publishing Revision:`;

    return [
      mpHeader,
      `Before signing, I need to clarify and rebalance the Master Recording and Publishing ownership splits in this section.`,
      strategyLine
        ? `Here is the structure I propose: ${strategyLine}`
        : `Underlying Publishing (lyrics and melody) should stay 100% with the songwriters unless separately agreed in a signed Split Sheet, and any Master rights should be time-limited (for example, 5–7 years with reversion) or structured as a fair 50/50 net-receipts split rather than a perpetual buyout.`,
      `Please update the Master & Publishing terms in the agreement to match our agreed Split Sheet before execution.`,
    ].join('\n\n');
  }

  if (locale === 'zh') {
    const header = cleanTitle
      ? `关于“${displayTitle}”${refSuffix}：`
      : cleanRef
      ? `关于${cleanRef}：`
      : `关于${displayTitle}：`;

    if (tone === 'compromise') {
      const reasonSentence = cleanExplanation
        ? `由于目前表述对创作者的风险边界不够清晰（${cleanExplanation}），希望能补充双方书面确认机制以及明确的期限或上限。`
        : `由于目前表述对创作者的风险边界不够清晰，希望能补充双方书面确认机制以及明确的期限与上限。`;

      return [
        header,
        `我很认可这次合作的整体方向，希望就这一条提出一个兼顾双方利益的折中调整方案。`,
        strategyLine
          ? `具体建议将该条款微调为：${strategyLine}`
          : reasonSentence,
        `这样既不影响合作推进，也能让双方在签署前都更安心。`,
      ].join('\n\n');
    }

    if (tone === 'protective') {
      const impactClause = cleanImpact ? `（${cleanImpact}）` : '';
      return [
        header,
        `按目前的文本表述，这一条会直接影响我的核心版权与实际收益${impactClause}，暂时无法按原条款签署。`,
        strategyLine
          ? `为了能够顺利签约，麻烦将该条款修改为：${strategyLine}`
          : `我需要删去其中的永久买断、单方面决定或模糊扣费表述，改为需双方书面同意、结算透明且设有明确期限与责任上限的条款。`,
        `麻烦协助调整后发送新版文本过来，我确认无误后即可继续签约流程。`,
      ].join('\n\n');
    }

    const mpHeader = cleanTitle
      ? `关于“${displayTitle}”${refSuffix}—— Master 与 Publishing 比例建议：`
      : cleanRef
      ? `关于${cleanRef}—— Master 与 Publishing 比例建议：`
      : `关于 Master 与 Publishing 比例建议：`;

    return [
      mpHeader,
      `在正式签署前，我希望先明确并调整本条款中关于录音母带 (Master) 与词曲版权 (Publishing) 的归属与分成比例。`,
      strategyLine
        ? `我方建议调整为：${strategyLine}`
        : `词曲版权 (Publishing) 原则上应 100% 保留给词曲作者（除非另有书面协议）；录音母带 (Master) 建议避免永久买断，改为限时授权（例如 5–7 年后归还）或按净收益 50/50 公平分配。`,
      `请将该条款中的 Master 与 Publishing 比例同步修改为与确认版 Split Sheet 一致。`,
    ].join('\n\n');
  }

  // Thai default
  const header = cleanTitle
    ? `ประเด็น "${displayTitle}"${refSuffix}:`
    : cleanRef
    ? `ประเด็น (${cleanRef}):`
    : `ประเด็น${displayTitle}:`;

  if (tone === 'compromise') {
    const reasonSentence = cleanExplanation
      ? `เนื่องจากข้อความเดิมยังเปิดช่องให้ฝั่งศิลปินรับความเสี่ยงค่อนข้างมาก (${cleanExplanation}) เลยอยากขอปรับให้มีขอบเขตเวลาชัดเจนและตกลงร่วมกันเป็นลายลักษณ์อักษรแทนครับ/ค่ะ`
      : `เนื่องจากข้อความเดิมยังเปิดช่องให้ฝั่งศิลปินรับความเสี่ยงมากเกินจำเป็น เลยอยากขอปรับให้มีกรอบเวลาชัดเจนและขอความยินยอมร่วมกันเป็นลายลักษณ์อักษรแทนครับ/ค่ะ`;

    return [
      header,
      `ยินดีมากๆ ที่จะได้ร่วมงานกันครับ/ค่ะ แต่อยากขอปรับเงื่อนไขในข้อนี้แบบพบกันครึ่งทาง เพื่อให้ทั้งสองฝ่ายทำงานร่วมกันได้อย่างสบายใจ`,
      strategyLine
        ? `ข้อเสนอที่อยากปรับคือ: ${strategyLine}`
        : reasonSentence,
      `หากปรับตามแนวทางนี้ได้ ก็พร้อมเดินหน้าเซ็นสัญญาต่อทันทีครับ/ค่ะ`,
    ].join('\n\n');
  }

  if (tone === 'protective') {
    const impactClause = cleanImpact ? ` (${cleanImpact})` : '';
    return [
      header,
      `สำหรับข้อสัญญานี้ ยังไม่สามารถลงนามตามข้อความเดิมได้ครับ/ค่ะ เพราะกระทบต่อสิทธิ์และผลตอบแทนของผม/ฉันโดยตรง${impactClause}`,
      strategyLine
        ? `รบกวนขอปรับข้อความในข้อนี้เป็น: ${strategyLine}`
        : `ขอให้ตัดเงื่อนไขที่ผูกมัดตลอดกาล หรือการหักค่าใช้จ่ายและตัดสิทธิ์ฝ่ายเดียวออกทั้งหมด แล้วระบุให้ชัดเจนว่าต้องได้รับความยินยอมเป็นลายลักษณ์อักษร พร้อมกำหนดเพดานความรับผิดและวันสิ้นสุดสัญญาครับ/ค่ะ`,
      `รบกวนช่วยปรับข้อความข้อนี้แล้วส่งร่างอัปเดตกลับมาให้ดูอีกครั้งนะครับ/คะ`,
    ].join('\n\n');
  }

  const mpHeader = cleanTitle
    ? `ประเด็น "${displayTitle}"${refSuffix} — ขอปรับสัดส่วนสิทธิ์ Master & Publishing:`
    : cleanRef
    ? `ประเด็น (${cleanRef}) — ขอปรับสัดส่วนสิทธิ์ Master & Publishing:`
    : `ขอปรับสัดส่วนสิทธิ์ Master & Publishing:`;

  return [
    mpHeader,
    `ก่อนลงนาม อยากขอคุยปรับสัดส่วนความเป็นเจ้าของและส่วนแบ่งรายได้ฝั่ง Master และ Publishing ให้ชัดเจนและแฟร์กับทั้งสองฝ่ายมากขึ้นครับ/ค่ะ`,
    strategyLine
      ? `แนวทางที่ขอเสนอคือ: ${strategyLine}`
      : `ขอให้สิทธิ์ Publishing (คำร้อง/ทำนอง) 100% ยังคงเป็นของผู้แต่งเพลงตามใบ Split Sheet ที่ตกลงกันไว้ ส่วนสิทธิ์ Master (ไฟล์เสียงบันทึก) ขอปรับจากการโอนสิทธิ์ตลอดกาลเป็นสัญญาอนุญาตใช้สิทธิ์แบบมีระยะเวลา (เช่น 5–7 ปีแล้วคืนสิทธิ์) หรือแบ่งรายได้สุทธิ 50/50 อย่างชัดเจนครับ/ค่ะ`,
    `รบกวนปรับเงื่อนไข Master และ Publishing ในสัญญานี้ให้ตรงกับใบ Split Sheet ที่คุยกันไว้ก่อนเซ็นสัญญาครับ/ค่ะ`,
  ].join('\n\n');
}
