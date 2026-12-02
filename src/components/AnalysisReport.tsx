import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Copy,
  Check,
  RotateCcw,
  Swords,
  Mail,
  FileWarning,
  ArrowRight,
  BookOpen,
  Sparkles,
  Loader2,
  ChevronUp,
} from 'lucide-react';
import { ContractAnalysis, CounterOfferTone } from '../types';
import { trackUsageEvent } from '../services/analytics';
import { useLanguage } from '../i18n/LanguageContext';
import type { TranslationBundle } from '../i18n/translations';
import { FairnessGaugeGraphic, StudioPillarEmblem } from './LuxuryInfographics';
import { buildClauseCounterOffer } from '../utils/counterOfferBuilder';

interface AnalysisReportProps {
  analysis: ContractAnalysis;
  fileName?: string;
  onReset: () => void;
  onOpenGuide?: () => void;
}

function getScorePresentation(score: number, r: TranslationBundle['report']) {
  if (score <= 4.5) {
    return {
      scoreColor: 'text-red-400',
      borderAccent: 'border-red-900/60',
      surfaceBg: 'bg-[#15090B]',
      statusText: r.statusHighRisk,
      Icon: ShieldAlert,
    };
  }
  if (score < 7.5) {
    return {
      scoreColor: 'text-[#D4AF37]',
      borderAccent: 'border-[#D4AF37]/40',
      surfaceBg: 'bg-[#13110B]',
      statusText: r.statusMediumRisk,
      Icon: AlertTriangle,
    };
  }
  return {
    scoreColor: 'text-emerald-400',
    borderAccent: 'border-emerald-900/60',
    surfaceBg: 'bg-[#0B1410]',
    statusText: r.statusLowRisk,
    Icon: ShieldCheck,
  };
}

function getRiskStyle(riskLevel: string) {
  const normalized = riskLevel.trim().toLowerCase();
  if (
    normalized.includes('อันตราย') ||
    normalized.includes('สูง') ||
    normalized.includes('high') ||
    normalized.includes('danger') ||
    normalized.includes('高风险') ||
    normalized.includes('危险')
  ) {
    return { textClass: 'text-red-400', Icon: ShieldAlert };
  }
  if (
    normalized.includes('ระวัง') ||
    normalized.includes('กลาง') ||
    normalized.includes('caution') ||
    normalized.includes('medium') ||
    normalized.includes('moderate') ||
    normalized.includes('注意') ||
    normalized.includes('谨慎')
  ) {
    return { textClass: 'text-[#D4AF37]', Icon: AlertTriangle };
  }
  return { textClass: 'text-emerald-400', Icon: ShieldCheck };
}

const TONE_ORDER: CounterOfferTone[] = [
  'compromise',
  'protective',
  'master_publishing',
];

interface ClauseCounterState {
  isOpen: boolean;
  tone: CounterOfferTone;
  drafts: Partial<Record<CounterOfferTone, string>>;
  isRefining: boolean;
  copied: boolean;
  refineError: string | null;
}

export const AnalysisReport: React.FC<AnalysisReportProps> = ({
  analysis,
  fileName,
  onReset,
  onOpenGuide,
}) => {
  const { locale, t } = useLanguage();
  const r = t.report;
  const cco = r.clauseCounterOffer;
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [clauseStates, setClauseStates] = useState<Record<string, ClauseCounterState>>({});

  const scoreInfo = getScorePresentation(analysis.fairnessScore, r);
  const ScoreIcon = scoreInfo.Icon;

  const getClauseDraft = (
    key: string,
    tone: CounterOfferTone,
    clauseTitle: string,
    clauseReference: string,
    explanation: string,
    impact?: string
  ) => {
    const existing = clauseStates[key]?.drafts?.[tone];
    if (typeof existing === 'string') return existing;
    return buildClauseCounterOffer({
      clauseTitle,
      clauseReference,
      explanation,
      impact,
      counterOfferStrategy: analysis.counterOfferStrategy,
      tone,
      locale,
    });
  };

  const toggleClauseCounter = (
    key: string,
    clauseTitle: string,
    clauseReference: string,
    explanation: string,
    impact?: string
  ) => {
    setClauseStates((prev) => {
      const cur = prev[key];
      const nextOpen = !cur?.isOpen;
      const tone: CounterOfferTone = cur?.tone ?? 'compromise';
      const existingDraft = cur?.drafts?.[tone];
      const initialDraft =
        typeof existingDraft === 'string'
          ? existingDraft
          : buildClauseCounterOffer({
              clauseTitle,
              clauseReference,
              explanation,
              impact,
              counterOfferStrategy: analysis.counterOfferStrategy,
              tone,
              locale,
            });
      return {
        ...prev,
        [key]: {
          isOpen: nextOpen,
          tone,
          drafts: { ...(cur?.drafts ?? {}), [tone]: initialDraft },
          isRefining: false,
          copied: false,
          refineError: null,
        },
      };
    });
  };

  const selectClauseTone = (
    key: string,
    tone: CounterOfferTone,
    clauseTitle: string,
    clauseReference: string,
    explanation: string,
    impact?: string
  ) => {
    setClauseStates((prev) => {
      const cur = prev[key];
      const existingDraft = cur?.drafts?.[tone];
      const draftText =
        typeof existingDraft === 'string'
          ? existingDraft
          : buildClauseCounterOffer({
              clauseTitle,
              clauseReference,
              explanation,
              impact,
              counterOfferStrategy: analysis.counterOfferStrategy,
              tone,
              locale,
            });
      return {
        ...prev,
        [key]: {
          isOpen: true,
          tone,
          drafts: { ...(cur?.drafts ?? {}), [tone]: draftText },
          isRefining: false,
          copied: false,
          refineError: null,
        },
      };
    });
  };

  const updateClauseDraft = (key: string, tone: CounterOfferTone, value: string) => {
    setClauseStates((prev) => {
      const cur = prev[key];
      if (!cur) return prev;
      return {
        ...prev,
        [key]: {
          ...cur,
          drafts: { ...cur.drafts, [tone]: value },
        },
      };
    });
  };

  const handleCopyClauseCounter = async (
    key: string,
    text: string,
    tone: CounterOfferTone
  ) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setClauseStates((prev) => {
      const cur = prev[key];
      if (!cur) return prev;
      return { ...prev, [key]: { ...cur, copied: true } };
    });
    window.setTimeout(() => {
      setClauseStates((prev) => {
        const cur = prev[key];
        if (!cur) return prev;
        return { ...prev, [key]: { ...cur, copied: false } };
      });
    }, 2200);
    void trackUsageEvent('email_copy', 'scanner', `counter_offer:${tone}:${key}`);
  };

  const handleAiRefineClause = async (
    key: string,
    tone: CounterOfferTone,
    clauseTitle: string,
    clauseReference: string,
    explanation: string,
    impact?: string
  ) => {
    setClauseStates((prev) => {
      const cur = prev[key];
      if (!cur) return prev;
      return { ...prev, [key]: { ...cur, isRefining: true, refineError: null } };
    });

    try {
      const response = await fetch('/api/counter-offer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clauseTitle,
          clauseReference,
          explanation,
          impact,
          tone,
          language: locale,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload || typeof payload.message !== 'string') {
        const msg =
          payload && typeof payload.error === 'string'
            ? payload.error
            : t.apiErrors.networkError;
        setClauseStates((prev) => {
          const cur = prev[key];
          if (!cur) return prev;
          return { ...prev, [key]: { ...cur, isRefining: false, refineError: msg } };
        });
        return;
      }

      setClauseStates((prev) => {
        const cur = prev[key];
        if (!cur) return prev;
        return {
          ...prev,
          [key]: {
            ...cur,
            isRefining: false,
            refineError: null,
            drafts: { ...cur.drafts, [tone]: payload.message },
          },
        };
      });
    } catch {
      setClauseStates((prev) => {
        const cur = prev[key];
        if (!cur) return prev;
        return {
          ...prev,
          [key]: { ...cur, isRefining: false, refineError: t.apiErrors.networkError },
        };
      });
    }
  };

  const renderClauseCounterPanel = (
    key: string,
    clauseTitle: string,
    clauseReference: string,
    explanation: string,
    impact?: string
  ) => {
    const state = clauseStates[key];
    const isOpen = Boolean(state?.isOpen);
    const activeTone: CounterOfferTone = state?.tone ?? 'compromise';
    const currentText = isOpen
      ? getClauseDraft(key, activeTone, clauseTitle, clauseReference, explanation, impact)
      : '';

    return (
      <div className="pt-2 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              toggleClauseCounter(key, clauseTitle, clauseReference, explanation, impact)
            }
            aria-expanded={isOpen}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap ${
              isOpen
                ? 'border-[#D4AF37] bg-[#1E1A10] text-[#D4AF37]'
                : 'border-[#D4AF37]/45 bg-[#13110B] text-[#E5C158] hover:border-[#D4AF37] hover:bg-[#1E1A10]'
            }`}
          >
            {isOpen ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Swords className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isOpen ? cco.closeBtn : cco.triggerBtn}</span>
          </button>
        </div>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="rounded-lg border border-[#D4AF37]/35 bg-[#0B0B0E] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-zinc-400">
                    {cco.toneLabel}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {TONE_ORDER.map((tone) => {
                      const active = activeTone === tone;
                      return (
                        <button
                          key={tone}
                          type="button"
                          onClick={() =>
                            selectClauseTone(
                              key,
                              tone,
                              clauseTitle,
                              clauseReference,
                              explanation,
                              impact
                            )
                          }
                          aria-pressed={active}
                          className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37] text-zinc-950 font-semibold'
                              : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:text-white'
                          }`}
                        >
                          {cco.tones[tone]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <textarea
                  rows={4}
                  value={currentText}
                  onChange={(e) => updateClauseDraft(key, activeTone, e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-3 text-xs leading-relaxed text-zinc-100 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                />

                {state?.refineError && (
                  <p className="text-[11px] text-red-300" role="alert">
                    {state.refineError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] text-zinc-500">{cco.hintText}</p>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={state?.isRefining}
                      onClick={() =>
                        void handleAiRefineClause(
                          key,
                          activeTone,
                          clauseTitle,
                          clauseReference,
                          explanation,
                          impact
                        )
                      }
                      className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:opacity-60 whitespace-nowrap"
                    >
                      {state?.isRefining ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D4AF37]" aria-hidden="true" />
                          <span>{cco.aiRefiningBtn}</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                          <span>{cco.aiRefineBtn}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyClauseCounter(key, currentText, activeTone)
                      }
                      className={`studio-cta inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap ${
                        state?.copied
                          ? 'bg-emerald-500 text-zinc-950'
                          : 'bg-[#D4AF37] text-zinc-950 hover:bg-[#E5C158]'
                      }`}
                    >
                      {state?.copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{cco.copiedBtn}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{cco.copyBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const fullEmailText = `Subject: ${analysis.negotiationDraft.subject}\n\n${analysis.negotiationDraft.body}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(fullEmailText);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullEmailText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    }
    void trackUsageEvent(
      'email_copy',
      'scanner',
      `score:${Number(analysis.fairnessScore).toFixed(1)}`
    );
  };

  const pillarList = [
    {
      number: '02',
      title: r.pillarTitles.ownership,
      data: analysis.pillars.ownershipAndRights,
    },
    {
      number: '03',
      title: r.pillarTitles.money,
      data: analysis.pillars.moneyAndDeductions,
    },
    {
      number: '04',
      title: r.pillarTitles.control,
      data: analysis.pillars.controlAndLockIn,
    },
  ];

  return (
    <section className="mx-auto max-w-[1060px] space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <span>{r.topLabel}</span>
            {fileName && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[260px] text-zinc-300">{fileName}</span>
              </>
            )}
          </div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            {r.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenGuide && (
            <button
              type="button"
              onClick={onOpenGuide}
              className="studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{r.guideBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{r.newScanBtn}</span>
          </button>
        </div>
      </div>

      {/* CARD 1: Top Fairness Score & Verdict Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`rounded-xl border ${scoreInfo.borderAccent} ${scoreInfo.surfaceBg} p-6 sm:p-8`}
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3 md:max-w-2xl">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ScoreIcon className={`h-5 w-5 shrink-0 ${scoreInfo.scoreColor}`} aria-hidden="true" />
              <span className={scoreInfo.scoreColor}>{scoreInfo.statusText}</span>
            </div>

            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              {analysis.verdictLabel}
            </h2>

            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
              {analysis.verdictSummary}
            </p>
          </div>

          {/* Dominant Luxury Watch-Dial Fairness Gauge */}
          <FairnessGaugeGraphic
            score={analysis.fairnessScore}
            scoreColorClass={scoreInfo.scoreColor}
          />
        </div>

        {/* 3 Pillars Summary Separated by Hairline Divider (no nested cards) */}
        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-zinc-800/90 pt-6 md:grid-cols-3">
          {pillarList.map((pillar, idx) => {
            const risk = getRiskStyle(pillar.data.riskLevel);
            const RiskIcon = risk.Icon;
            return (
              <div key={pillar.number} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StudioPillarEmblem variant={(idx % 3) as 0 | 1 | 2} compact />
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">
                      {pillar.number}.
                    </span>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${risk.textClass}`}>
                    <RiskIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{pillar.data.riskLevel}</span>
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-zinc-100">{pillar.title}</h3>
                <p className="text-xs leading-relaxed text-zinc-400">{pillar.data.summary}</p>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* CARD 2: Deep Crimson Red Flags Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.14 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-xl border border-red-900/70 bg-[#18080A] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-950/80 pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-red-400" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-red-100">
              {r.redFlagsTitle}
            </h2>
          </div>
          <span className="font-mono text-xs font-semibold text-red-400 tabular-nums">
            {r.redFlagsCountPrefix}
            {analysis.redFlags.length}
            {r.redFlagsCountSuffix}
          </span>
        </div>

        {analysis.redFlags.length === 0 ? (
          <p className="pt-5 text-sm text-zinc-300">{r.redFlagsEmpty}</p>
        ) : (
          <div className="divide-y divide-red-950/70">
            {analysis.redFlags.map((flag, idx) => (
              <div key={idx} className="py-5 first:pt-5 last:pb-0 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-red-200">
                    {idx + 1}. {flag.title}
                  </h3>
                  <span className="font-mono text-xs text-red-300/80">
                    {r.clauseRefLabel} {flag.clauseReference}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-200">{flag.explanation}</p>
                <p className="text-xs leading-relaxed text-red-300">
                  {r.artistImpactLabel} {flag.impact}
                </p>
                {renderClauseCounterPanel(
                  `red-${idx}`,
                  flag.title,
                  flag.clauseReference,
                  flag.explanation,
                  flag.impact
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* CARD 3: Yellow Flags (Caution Items) */}
      {analysis.yellowFlags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.14 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-xl border border-amber-900/50 bg-[#13100A] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-950/60 pb-4">
            <div className="flex items-center gap-2.5">
              <FileWarning className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-amber-100">
                {r.yellowFlagsTitle}
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold text-[#D4AF37] tabular-nums">
              {analysis.yellowFlags.length} {r.yellowFlagsUnit}
            </span>
          </div>

          <div className="divide-y divide-amber-950/50">
            {analysis.yellowFlags.map((flag, idx) => (
              <div key={idx} className="py-4 first:pt-4 last:pb-0 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-amber-200">
                    {idx + 1}. {flag.title}
                  </h3>
                  <span className="font-mono text-xs text-amber-300/75">
                    {r.clauseRefLabel} {flag.clauseReference}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-300">{flag.explanation}</p>
                {renderClauseCounterPanel(
                  `yellow-${idx}`,
                  flag.title,
                  flag.clauseReference,
                  flag.explanation
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* CARD 4: Counter-Offer Strategy Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.14 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-xl border border-zinc-800 bg-[#111114] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Swords className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-white">
              {r.counterTitle}
            </h2>
          </div>
          <span className="text-xs text-zinc-400">{r.counterSubtitle}</span>
        </div>

        <div className="divide-y divide-zinc-800/80">
          {analysis.counterOfferStrategy.map((item, idx) => (
            <div key={idx} className="py-5 first:pt-5 last:pb-0 space-y-3">
              <h3 className="text-base font-semibold text-[#D4AF37]">
                {idx + 1}. {item.topic}
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-zinc-500">{r.currentTermLabel}</span>
                  <p className="text-sm leading-relaxed text-zinc-400">{item.currentTerm}</p>
                </div>

                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#D4AF37]">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{r.recommendedCounterLabel}</span>
                  </span>
                  <p className="text-sm font-medium leading-relaxed text-zinc-100">
                    {item.recommendedCounter}
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-zinc-400">
                {r.rationaleLabel} {item.rationale}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* CARD 5: Ready-to-Send Negotiation Draft Email Box */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.14 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-xl border border-[#D4AF37]/40 bg-[#0D0D10] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Mail className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {r.draftTitle}
              </h2>
              <p className="text-xs text-zinc-400">{r.draftSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyEmail}
            className={`studio-cta inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
              copiedEmail
                ? 'bg-emerald-500 text-zinc-950'
                : 'bg-[#D4AF37] text-zinc-950 hover:bg-[#E5C158]'
            }`}
          >
            {copiedEmail ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{r.copiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>{r.copyBtn}</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-3">
            <span className="text-xs font-medium text-zinc-500">{r.subjectLabel} </span>
            <span className="text-sm font-medium text-zinc-100">
              {analysis.negotiationDraft.subject}
            </span>
          </div>

          <pre className="whitespace-pre-wrap rounded-lg border border-zinc-800 bg-[#09090B] p-5 font-sans text-sm leading-relaxed text-zinc-200">
            {analysis.negotiationDraft.body}
          </pre>
        </div>
      </motion.div>
    </section>
  );
};
