import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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
  FileText,
  ArrowRight,
  BookOpen,
  Sparkles,
  Loader2,
  ChevronUp,
  Download,
  Share2,
  X,
} from 'lucide-react';
import { ContractAnalysis, CounterOfferTone } from '../types';
import { trackUsageEvent } from '../services/analytics';
import { useLanguage } from '../i18n/LanguageContext';
import type { TranslationBundle } from '../i18n/translations';
import { FairnessGaugeGraphic, StudioPillarEmblem } from './LuxuryInfographics';
import { buildClauseCounterOffer, findMatchingStrategy } from '../utils/counterOfferBuilder';
import { renderVerdictCardPng, VerdictCardRatio } from '../utils/verdictCardImage';
import { findHighlightedContractSegments } from '../utils/clauseHighlighter';
import { PreSignChecklist } from './PreSignChecklist';
import { LocalVaultPanel } from './LocalVaultPanel';
import { RoyaltyAdvanceSimulator } from './RoyaltyAdvanceSimulator';
import type { VaultScanEntry } from '../utils/localVault';

interface AnalysisReportProps {
  analysis: ContractAnalysis;
  fileName?: string;
  contractText?: string;
  onReset: () => void;
  onOpenGuide?: () => void;
  preSignCheckedIds?: string[];
  onTogglePreSignItem?: (id: string) => void;
  onResetPreSignChecklist?: () => void;
  vaultEntries?: VaultScanEntry[];
  activeVaultId?: string | null;
  onOpenVaultEntry?: (entry: VaultScanEntry) => void;
  onRemoveVaultEntry?: (id: string) => void;
  onClearVault?: () => void;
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

interface ActiveSourceClauseState {
  key: string;
  severity: 'red' | 'yellow';
  title: string;
  clauseReference: string;
  explanation: string;
}

export const AnalysisReport: React.FC<AnalysisReportProps> = ({
  analysis,
  fileName,
  contractText = '',
  onReset,
  onOpenGuide,
  preSignCheckedIds,
  onTogglePreSignItem,
  onResetPreSignChecklist,
  vaultEntries = [],
  activeVaultId = null,
  onOpenVaultEntry,
  onRemoveVaultEntry,
  onClearVault,
}) => {
  const { locale, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const r = t.report;
  const vc = r.verdictCard;
  const cco = r.clauseCounterOffer;
  const eb = r.executiveBar;
  const sh = r.sourceHighlight;
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [draftSubject, setDraftSubject] = useState(analysis.negotiationDraft.subject);
  const [draftBody, setDraftBody] = useState(analysis.negotiationDraft.body);
  const [clauseStates, setClauseStates] = useState<Record<string, ClauseCounterState>>({});
  const [localCheckedIds, setLocalCheckedIds] = useState<string[]>([]);
  const [showExecutiveBar, setShowExecutiveBar] = useState(false);
  const [headerOffsetTop, setHeaderOffsetTop] = useState(68);
  const [activeSourceClause, setActiveSourceClause] =
    useState<ActiveSourceClauseState | null>(null);

  useEffect(() => {
    setDraftSubject(analysis.negotiationDraft.subject);
    setDraftBody(analysis.negotiationDraft.body);
    setCopiedEmail(false);
    setClauseStates({});
    setActiveSourceClause(null);
  }, [analysis]);

  const [isVerdictModalOpen, setIsVerdictModalOpen] = useState(false);
  const [verdictRatio, setVerdictRatio] = useState<VerdictCardRatio>('portrait');
  const [isRenderingCard, setIsRenderingCard] = useState(false);
  const [verdictCardPreview, setVerdictCardPreview] = useState<{
    dataUrl: string;
    fileName: string;
  } | null>(null);

  const refineCacheRef = useRef<Map<string, string>>(new Map());
  const refineControllersRef = useRef<Map<string, AbortController>>(new Map());
  const copyTimersRef = useRef<number[]>([]);
  const sourceScrollTimerRef = useRef<number | null>(null);
  const sourceFocusTimerRef = useRef<number | null>(null);
  const card1Ref = useRef<HTMLDivElement | null>(null);
  const negotiationDraftRef = useRef<HTMLDivElement | null>(null);
  const sourceViewerRef = useRef<HTMLDivElement | null>(null);
  const sourceScrollBoxRef = useRef<HTMLDivElement | null>(null);
  const activeHighlightRef = useRef<HTMLElement | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const controllers = refineControllersRef.current;
    const timers = copyTimersRef.current;
    return () => {
      mountedRef.current = false;
      controllers.forEach((ctrl) => ctrl.abort());
      controllers.clear();
      timers.forEach((id) => window.clearTimeout(id));
      timers.length = 0;
      if (sourceScrollTimerRef.current !== null) {
        window.clearTimeout(sourceScrollTimerRef.current);
      }
      if (sourceFocusTimerRef.current !== null) {
        window.clearTimeout(sourceFocusTimerRef.current);
      }
    };
  }, []);

  // Measure main app header height so Executive Sticky Bar sits right underneath without overlapping nav
  useEffect(() => {
    const updateOffset = () => {
      const headerEl = document.getElementById('main-app-header');
      if (headerEl) {
        const rect = headerEl.getBoundingClientRect();
        setHeaderOffsetTop(Math.max(56, Math.round(rect.height) + 8));
      }
    };
    updateOffset();

    const headerEl = document.getElementById('main-app-header');
    let resizeObs: ResizeObserver | null = null;
    if (headerEl && typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(updateOffset);
      resizeObs.observe(headerEl);
    }
    window.addEventListener('resize', updateOffset);
    return () => {
      resizeObs?.disconnect();
      window.removeEventListener('resize', updateOffset);
    };
  }, []);

  // Show Executive Sticky Header only once Card 1 scrolls above the viewport
  useEffect(() => {
    const card1 = card1Ref.current;
    if (!card1 || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const scrolledPast =
          !entry.isIntersecting && entry.boundingClientRect.top < headerOffsetTop;
        setShowExecutiveBar(scrolledPast);
      },
      { threshold: 0.05 }
    );
    observer.observe(card1);
    return () => observer.disconnect();
  }, [headerOffsetTop]);

  const trimmedContractText = contractText.trim();
  const highlightedSource = useMemo(
    () => findHighlightedContractSegments(trimmedContractText, activeSourceClause),
    [trimmedContractText, activeSourceClause]
  );

  const handleJumpToNegotiationEmail = () => {
    negotiationDraftRef.current?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleViewSourceClause = (clause: ActiveSourceClauseState) => {
    setActiveSourceClause(clause);
    if (sourceScrollTimerRef.current !== null) {
      window.clearTimeout(sourceScrollTimerRef.current);
    }
    if (sourceFocusTimerRef.current !== null) {
      window.clearTimeout(sourceFocusTimerRef.current);
    }
    sourceScrollTimerRef.current = window.setTimeout(() => {
      sourceScrollTimerRef.current = null;
      sourceViewerRef.current?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
      sourceFocusTimerRef.current = window.setTimeout(() => {
        sourceFocusTimerRef.current = null;
        const box = sourceScrollBoxRef.current;
        const mark = activeHighlightRef.current;
        if (box && mark) {
          const targetTop = Math.max(
            0,
            mark.offsetTop - box.clientHeight / 2 + mark.offsetHeight / 2
          );
          box.scrollTo({
            top: targetTop,
            behavior: shouldReduceMotion ? 'auto' : 'smooth',
          });
        }
      }, 120);
    }, 40);
  };

  const activeCheckedIds = preSignCheckedIds ?? localCheckedIds;
  const handleToggleChecklistItem = (id: string) => {
    if (onTogglePreSignItem) {
      onTogglePreSignItem(id);
    } else {
      setLocalCheckedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    }
  };
  const handleResetChecklist = () => {
    if (onResetPreSignChecklist) {
      onResetPreSignChecklist();
    } else {
      setLocalCheckedIds([]);
    }
  };

  useEffect(() => {
    if (!isVerdictModalOpen) return;
    let active = true;
    setIsRenderingCard(true);
    renderVerdictCardPng({
      fairnessScore: analysis.fairnessScore,
      redFlagsCount: analysis.redFlags.length,
      yellowFlagsCount: analysis.yellowFlags.length,
      ratio: verdictRatio,
      reportLabels: r,
    })
      .then((result) => {
        if (active) {
          setVerdictCardPreview(result);
        }
      })
      .catch(() => {
        if (active) {
          setVerdictCardPreview(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsRenderingCard(false);
        }
      });
    return () => {
      active = false;
    };
  }, [
    isVerdictModalOpen,
    verdictRatio,
    analysis.fairnessScore,
    analysis.redFlags.length,
    analysis.yellowFlags.length,
    r,
  ]);

  useEffect(() => {
    if (!isVerdictModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsVerdictModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isVerdictModalOpen]);

  const handleDownloadVerdictPng = async () => {
    let target = verdictCardPreview;
    if (!target) {
      setIsRenderingCard(true);
      try {
        target = await renderVerdictCardPng({
          fairnessScore: analysis.fairnessScore,
          redFlagsCount: analysis.redFlags.length,
          yellowFlagsCount: analysis.yellowFlags.length,
          ratio: verdictRatio,
          reportLabels: r,
        });
        if (mountedRef.current) {
          setVerdictCardPreview(target);
        }
      } catch {
        return;
      } finally {
        if (mountedRef.current) {
          setIsRenderingCard(false);
        }
      }
    }
    if (!target) return;
    const link = document.createElement('a');
    link.href = target.dataUrl;
    link.download = target.fileName;
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
    }
    void trackUsageEvent(
      'contract_scan',
      'scanner',
      `verdict_card:${verdictRatio}|score:${Number(analysis.fairnessScore).toFixed(1)}`
    );
  };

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
    const copyTimer = window.setTimeout(() => {
      setClauseStates((prev) => {
        const cur = prev[key];
        if (!cur) return prev;
        return { ...prev, [key]: { ...cur, copied: false } };
      });
    }, 2200);
    copyTimersRef.current.push(copyTimer);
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
    const matchedStrategy = findMatchingStrategy(
      clauseTitle,
      clauseReference,
      explanation,
      analysis.counterOfferStrategy
    );
    const strategyHint = matchedStrategy?.recommendedCounter?.trim() || '';

    const cacheKey = `${locale}:${tone}:${key}:${clauseTitle}:${strategyHint}`;
    const cachedMessage = refineCacheRef.current.get(cacheKey);
    if (cachedMessage) {
      setClauseStates((prev) => {
        const cur = prev[key];
        if (!cur) return prev;
        return {
          ...prev,
          [key]: {
            ...cur,
            isRefining: false,
            refineError: null,
            drafts: { ...cur.drafts, [tone]: cachedMessage },
          },
        };
      });
      return;
    }

    if (refineControllersRef.current.has(key)) {
      return;
    }

    setClauseStates((prev) => {
      const cur = prev[key];
      if (!cur) return prev;
      return { ...prev, [key]: { ...cur, isRefining: true, refineError: null } };
    });

    const controller = new AbortController();
    refineControllersRef.current.set(key, controller);
    const timeoutId = window.setTimeout(() => controller.abort(), 30_000);

    try {
      const response = await fetch('/api/counter-offer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          clauseTitle,
          clauseReference,
          explanation,
          impact,
          strategyHint: strategyHint || undefined,
          tone,
          language: locale,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!mountedRef.current) return;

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

      if (refineCacheRef.current.size >= 24) {
        const oldest = refineCacheRef.current.keys().next().value;
        if (oldest) refineCacheRef.current.delete(oldest);
      }
      refineCacheRef.current.set(cacheKey, payload.message);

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
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      const errMsg =
        err instanceof Error && err.name === 'AbortError'
          ? t.apiErrors.timeout
          : t.apiErrors.networkError;
      setClauseStates((prev) => {
        const cur = prev[key];
        if (!cur) return prev;
        return {
          ...prev,
          [key]: { ...cur, isRefining: false, refineError: errMsg },
        };
      });
    } finally {
      window.clearTimeout(timeoutId);
      if (refineControllersRef.current.get(key) === controller) {
        refineControllersRef.current.delete(key);
      }
    }
  };

  const renderClauseCounterPanel = (
    key: string,
    severity: 'red' | 'yellow',
    clauseTitle: string,
    clauseReference: string,
    explanation: string,
    impact?: string
  ) => {
    const state = clauseStates[key];
    const isOpen = Boolean(state?.isOpen);
    const isHighlightedSource = activeSourceClause?.key === key;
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

          <button
            type="button"
            onClick={() =>
              handleViewSourceClause({
                key,
                severity,
                title: clauseTitle,
                clauseReference,
                explanation,
              })
            }
            aria-pressed={isHighlightedSource}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap ${
              isHighlightedSource
                ? 'border-[#D4AF37] bg-red-950/65 text-white'
                : 'border-zinc-700 bg-zinc-900/90 text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white'
            }`}
          >
            <FileText className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>{isHighlightedSource ? sh.activeBtn : sh.viewBtn}</span>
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

  const isDraftModified =
    draftSubject !== analysis.negotiationDraft.subject ||
    draftBody !== analysis.negotiationDraft.body;

  const fullEmailText = `Subject: ${draftSubject}\n\n${draftBody}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(fullEmailText);
      setCopiedEmail(true);
      const timerId = window.setTimeout(() => setCopiedEmail(false), 2500);
      copyTimersRef.current.push(timerId);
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
      const timerId = window.setTimeout(() => setCopiedEmail(false), 2500);
      copyTimersRef.current.push(timerId);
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

  const executiveStickyPortal =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {showExecutiveBar && (
              <motion.div
                key="executive-sticky-header"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                style={{ top: `${headerOffsetTop}px` }}
                className="no-print pointer-events-none fixed inset-x-0 z-30 px-4 sm:px-8"
              >
                <div
                  role="region"
                  aria-label={eb.barAria}
                  className="pointer-events-auto mx-auto flex max-w-[1060px] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[#D4AF37]/45 bg-[#0B0B0E]/95 px-4 py-2.5 shadow-[0_14px_38px_rgba(0,0,0,0.68)] backdrop-blur-md"
                >
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[11px] font-medium text-zinc-400">
                        {eb.fairnessLabel}
                      </span>
                      <span
                        className={`font-mono text-base font-bold tabular-nums ${scoreInfo.scoreColor}`}
                      >
                        {Number(analysis.fairnessScore).toFixed(1)}
                        <span className="text-xs font-normal text-zinc-500"> / 10</span>
                      </span>
                    </div>

                    <span className="h-4 w-px bg-zinc-800" aria-hidden="true" />

                    <div className="flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                      <span className="text-xs text-zinc-300">{eb.redLabel}</span>
                      <span className="font-mono text-xs font-bold text-red-400 tabular-nums">
                        {analysis.redFlags.length}
                      </span>
                    </div>

                    <span className="hidden h-4 w-px bg-zinc-800 sm:inline-block" aria-hidden="true" />

                    <div className="flex items-center gap-1.5">
                      <FileWarning className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                      <span className="text-xs text-zinc-300">{eb.yellowLabel}</span>
                      <span className="font-mono text-xs font-bold text-[#D4AF37] tabular-nums">
                        {analysis.yellowFlags.length}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleJumpToNegotiationEmail}
                    className="studio-cta inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{eb.jumpToEmailBtn}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <section className="mx-auto max-w-[1060px] space-y-6">
      {executiveStickyPortal}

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

      {/* Compact Local Vault Draft Switcher & Comparison */}
      {vaultEntries.length > 0 && onOpenVaultEntry && onRemoveVaultEntry && onClearVault && (
        <LocalVaultPanel
          entries={vaultEntries}
          activeEntryId={activeVaultId}
          onOpenEntry={onOpenVaultEntry}
          onRemoveEntry={onRemoveVaultEntry}
          onClearAll={onClearVault}
          collapsible
          defaultOpen={false}
        />
      )}

      {/* CARD 1: Top Fairness Score & Verdict Summary */}
      <motion.div
        ref={card1Ref}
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

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsVerdictModalOpen(true)}
                className="studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/55 bg-[#16130C] px-4 py-2 text-xs font-semibold text-[#E5C158] hover:border-[#D4AF37] hover:bg-[#1F1A0E] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
              >
                <Share2 className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>{vc.triggerBtn}</span>
              </button>
            </div>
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
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.04 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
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
              <motion.div
                key={idx}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.24,
                  delay: shouldReduceMotion ? 0 : Math.min(idx, 8) * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="py-5 first:pt-5 last:pb-0 space-y-2"
              >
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
                  'red',
                  flag.title,
                  flag.clauseReference,
                  flag.explanation,
                  flag.impact
                )}
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* CARD 3: Yellow Flags (Caution Items) */}
      {analysis.yellowFlags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.14 }}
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
                  'yellow',
                  flag.title,
                  flag.clauseReference,
                  flag.explanation
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* CARD 3.5: Interactive Source Contract Viewer with Crimson/Gold Clause Highlighting */}
      {(trimmedContractText.length > 0 || activeSourceClause !== null) && (
        <div
          id="source-contract-viewer"
          ref={sourceViewerRef}
          className={`scroll-mt-36 rounded-xl border p-6 sm:p-8 transition-colors ${
            activeSourceClause
              ? 'border-[#D4AF37]/55 bg-[#0C0B0E]'
              : 'border-zinc-800 bg-[#0D0D10]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 pb-4">
            <div className="flex items-start gap-2.5">
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
              <div className="space-y-0.5">
                <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                  {sh.sectionTitle}
                </h2>
                <p className="text-xs text-zinc-400">{sh.sectionSubtitle}</p>
              </div>
            </div>

            {activeSourceClause && (
              <button
                type="button"
                onClick={() => setActiveSourceClause(null)}
                className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{sh.clearBtn}</span>
              </button>
            )}
          </div>

          {!trimmedContractText ? (
            <p className="mt-4 rounded-lg border border-zinc-800 bg-[#08080A] px-4 py-3 text-xs leading-relaxed text-zinc-400">
              {fileName ? sh.pdfOnlyNotice : sh.noTextNotice}
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {activeSourceClause && (
                <div className="rounded-lg border border-[#D4AF37]/35 bg-[#14100D] px-4 py-2.5 text-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#E5C158]">
                      {sh.activeFlagPrefix} {activeSourceClause.title}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-400">
                      {r.clauseRefLabel} {activeSourceClause.clauseReference}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    {highlightedSource.matchMode === 'exact' ||
                    highlightedSource.matchMode === 'clause'
                      ? sh.matchedHint
                      : highlightedSource.matchMode === 'keyword'
                      ? sh.approxHint
                      : sh.noMatchHint}
                  </p>
                </div>
              )}

              <div
                ref={sourceScrollBoxRef}
                className="relative max-h-[420px] overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-zinc-800/90 bg-[#070709] p-5 font-sans text-xs leading-relaxed text-zinc-300 sm:text-sm"
              >
                {highlightedSource.segments.map((seg, segIdx) => {
                  if (seg.highlight === 'primary') {
                    return (
                      <mark
                        key={segIdx}
                        ref={activeHighlightRef}
                        className="rounded-sm border-b-2 border-[#D4AF37] bg-red-950/90 px-1 py-0.5 font-medium text-white shadow-[0_0_0_1px_rgba(248,113,113,0.45)]"
                      >
                        {seg.text}
                      </mark>
                    );
                  }
                  if (seg.highlight === 'secondary') {
                    return (
                      <mark
                        key={segIdx}
                        className="rounded-sm border-b border-[#D4AF37]/75 bg-red-950/55 px-0.5 text-zinc-100"
                      >
                        {seg.text}
                      </mark>
                    );
                  }
                  return <React.Fragment key={segIdx}>{seg.text}</React.Fragment>;
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* CARD 4: Counter-Offer Strategy Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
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

      {/* CARD 4.5: Client-Side Royalty & Advance Simulator */}
      <RoyaltyAdvanceSimulator collapsible={false} defaultOpen />

      {/* CARD 5: Ready-to-Send Negotiation Draft Email Box */}
      <motion.div
        id="negotiation-draft-section"
        ref={negotiationDraftRef}
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="scroll-mt-36 rounded-xl border border-[#D4AF37]/40 bg-[#0D0D10] p-6 sm:p-8"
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

          <div className="flex flex-wrap items-center gap-2">
            {isDraftModified && (
              <button
                type="button"
                onClick={() => {
                  setDraftSubject(analysis.negotiationDraft.subject);
                  setDraftBody(analysis.negotiationDraft.body);
                }}
                className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>{r.resetDraftBtn}</span>
              </button>
            )}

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
        </div>

        <div className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="negotiation-draft-subject"
              className="block text-xs font-medium text-zinc-400"
            >
              {r.subjectLabel}
            </label>
            <input
              id="negotiation-draft-subject"
              type="text"
              value={draftSubject}
              onChange={(e) => setDraftSubject(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-3 text-sm font-medium text-zinc-100 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="negotiation-draft-body"
              className="block text-xs font-medium text-zinc-400"
            >
              {r.bodyLabel}
            </label>
            <textarea
              id="negotiation-draft-body"
              rows={9}
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-4 font-sans text-sm leading-relaxed text-zinc-200 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
            />
          </div>

          <p className="text-[11px] text-zinc-500">{r.draftEditHint}</p>
        </div>
      </motion.div>

      {/* SECTION 6: Pre-Sign Ready Check */}
      <PreSignChecklist
        checkedIds={activeCheckedIds}
        onToggleItem={handleToggleChecklistItem}
        onReset={handleResetChecklist}
      />

      {/* Deal Verdict Card Preview & Download Modal */}
      <AnimatePresence>
        {isVerdictModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="verdict-card-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsVerdictModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#111114] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-zinc-800 px-5 py-4 sm:px-6">
                <div className="space-y-1">
                  <h2
                    id="verdict-card-modal-title"
                    className="font-display text-lg font-bold text-white"
                  >
                    {vc.modalTitle}
                  </h2>
                  <p className="text-xs text-zinc-400">{vc.modalSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVerdictModalOpen(false)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                  aria-label={vc.closeBtn}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto bg-[#09090B] p-5 sm:p-6">
                {/* Aspect Ratio Toggle & Privacy Notice */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-zinc-400">{vc.ratioLabel}</span>
                  <div className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#111114] p-1">
                    <button
                      type="button"
                      onClick={() => setVerdictRatio('portrait')}
                      aria-pressed={verdictRatio === 'portrait'}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                        verdictRatio === 'portrait'
                          ? 'bg-[#D4AF37] font-semibold text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {vc.ratioPortrait}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVerdictRatio('square')}
                      aria-pressed={verdictRatio === 'square'}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                        verdictRatio === 'square'
                          ? 'bg-[#D4AF37] font-semibold text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {vc.ratioSquare}
                    </button>
                  </div>
                </div>

                <p className="rounded-lg border border-zinc-800/90 bg-[#111114] px-3.5 py-2.5 text-[11px] leading-relaxed text-zinc-400">
                  {vc.privacyNotice}
                </p>

                {/* Rendered Card Preview */}
                <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-zinc-800/80 bg-[#050507] p-4">
                  {isRenderingCard || !verdictCardPreview ? (
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" aria-hidden="true" />
                      <span>{vc.generatingBtn}</span>
                    </div>
                  ) : (
                    <img
                      src={verdictCardPreview.dataUrl}
                      alt={vc.modalTitle}
                      className={`rounded-lg border border-zinc-800 shadow-2xl ${
                        verdictRatio === 'portrait'
                          ? 'max-h-[46vh] w-auto'
                          : 'max-h-[44vh] w-auto'
                      }`}
                    />
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-800 bg-[#111114] px-5 py-3.5 sm:px-6">
                <button
                  type="button"
                  onClick={() => setIsVerdictModalOpen(false)}
                  className="studio-btn-secondary rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  {vc.closeBtn}
                </button>

                <button
                  type="button"
                  disabled={isRenderingCard}
                  onClick={() => void handleDownloadVerdictPng()}
                  className="studio-cta inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:opacity-60"
                >
                  {isRenderingCard ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{vc.generatingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>{vc.downloadBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
