import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Archive,
  ChevronDown,
  ChevronUp,
  GitCompare,
  Trash2,
  X,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { compareVaultEntries, VaultScanEntry } from '../utils/localVault';

interface LocalVaultPanelProps {
  entries: VaultScanEntry[];
  activeEntryId?: string | null;
  onOpenEntry: (entry: VaultScanEntry) => void;
  onRemoveEntry: (id: string) => void;
  onClearAll: () => void;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

function getScoreTextColor(score: number): string {
  if (score <= 4.5) return 'text-red-400';
  if (score < 7.5) return 'text-[#D4AF37]';
  return 'text-emerald-400';
}

export const LocalVaultPanel: React.FC<LocalVaultPanelProps> = ({
  entries,
  activeEntryId = null,
  onOpenEntry,
  onRemoveEntry,
  onClearAll,
  collapsible = false,
  defaultOpen = true,
}) => {
  const { locale, t } = useLanguage();
  const lv = t.localVault;

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  const validCompareIds = useMemo(
    () => compareIds.filter((id) => entries.some((entry) => entry.id === id)),
    [compareIds, entries]
  );

  const comparison = useMemo(() => {
    if (validCompareIds.length !== 2) return null;
    const first = entries.find((e) => e.id === validCompareIds[0]);
    const second = entries.find((e) => e.id === validCompareIds[1]);
    if (!first || !second) return null;
    return compareVaultEntries(first, second);
  }, [validCompareIds, entries]);

  const formatTimestamp = (epochMs: number): string => {
    try {
      return new Intl.DateTimeFormat(
        locale === 'th' ? 'th-TH' : locale === 'zh' ? 'zh-CN' : 'en-US',
        {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }
      ).format(new Date(epochMs));
    } catch {
      return '';
    }
  };

  const toggleCompareSelection = (id: string) => {
    setCompareIds((prev) => {
      const filtered = prev.filter((item) => entries.some((e) => e.id === item));
      if (filtered.includes(id)) {
        return filtered.filter((item) => item !== id);
      }
      if (filtered.length >= 2) {
        return [filtered[1], id];
      }
      return [...filtered, id];
    });
  };

  const handleCompareWithActive = (otherId: string) => {
    if (!activeEntryId || activeEntryId === otherId) {
      toggleCompareSelection(otherId);
      return;
    }
    setCompareIds([activeEntryId, otherId]);
  };

  const panelBody = (
    <div className="space-y-4">
      {/* Privacy note + Clear All controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
          <span>{lv.privacyNote}</span>
        </span>

        {entries.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmClear(false);
                    setCompareIds([]);
                    onClearAll();
                  }}
                  className="rounded-md border border-red-800 bg-red-950/70 px-2.5 py-1 text-[11px] font-semibold text-red-200 hover:bg-red-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 whitespace-nowrap"
                >
                  {lv.confirmClearBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
                >
                  {lv.cancelClearBtn}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-[#09090B] px-2.5 py-1 text-[11px] font-medium text-zinc-400 hover:border-red-500/50 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>{lv.clearAllBtn}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="py-2 text-xs text-zinc-400">{lv.emptyState}</p>
      ) : (
        <>
          {entries.length >= 2 && !comparison && (
            <p className="text-[11px] text-zinc-500">{lv.pickTwoHint}</p>
          )}

          {/* Side-by-Side Draft Comparison View */}
          <AnimatePresence>
            {comparison && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4 border-y border-[#D4AF37]/35 bg-[#09090B] px-4 py-4 sm:px-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#E5C158]">
                    <GitCompare className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                    <span>{lv.compareCardTitle}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setCompareIds([])}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                    <span>{lv.compareCloseBtn}</span>
                  </button>
                </div>

                {/* Baseline vs Newer Overview */}
                <div className="grid grid-cols-1 gap-4 divide-y divide-zinc-800/80 md:grid-cols-2 md:divide-x md:divide-y-0">
                  <div className="space-y-1.5 pb-3 md:pb-0 md:pr-4">
                    <span className="text-[11px] font-medium text-zinc-500">
                      {lv.olderDraftLabel}
                    </span>
                    <p className="truncate text-sm font-semibold text-zinc-200">
                      {comparison.older.label}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
                      <span className={getScoreTextColor(comparison.older.analysis.fairnessScore)}>
                        {lv.scoreLabel} {comparison.older.analysis.fairnessScore.toFixed(1)}
                      </span>
                      <span className="text-zinc-600">·</span>
                      <span className="text-red-400">
                        {lv.redLabel}: {comparison.older.analysis.redFlags.length}
                      </span>
                      <span className="text-zinc-600">·</span>
                      <span className="text-[#D4AF37]">
                        {lv.yellowLabel}: {comparison.older.analysis.yellowFlags.length}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-3 md:pl-4 md:pt-0">
                    <span className="text-[11px] font-medium text-[#D4AF37]">
                      {lv.newerDraftLabel}
                    </span>
                    <p className="truncate text-sm font-semibold text-white">
                      {comparison.newer.label}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
                      <span className={getScoreTextColor(comparison.newer.analysis.fairnessScore)}>
                        {lv.scoreLabel} {comparison.newer.analysis.fairnessScore.toFixed(1)}
                      </span>
                      <span className="text-zinc-600">·</span>
                      <span className="text-red-400">
                        {lv.redLabel}: {comparison.newer.analysis.redFlags.length}
                      </span>
                      <span className="text-zinc-600">·</span>
                      <span className="text-[#D4AF37]">
                        {lv.yellowLabel}: {comparison.newer.analysis.yellowFlags.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quantitative Deltas */}
                <div className="grid grid-cols-1 gap-3 border-t border-zinc-800/80 pt-3 sm:grid-cols-3">
                  <div className="space-y-0.5">
                    <span className="text-[11px] text-zinc-500">{lv.scoreChangeLabel}</span>
                    <p
                      className={`font-mono text-sm font-bold tabular-nums ${
                        comparison.scoreDelta > 0
                          ? 'text-emerald-400'
                          : comparison.scoreDelta < 0
                          ? 'text-red-400'
                          : 'text-zinc-300'
                      }`}
                    >
                      {comparison.scoreDelta > 0
                        ? `+${comparison.scoreDelta.toFixed(1)}`
                        : comparison.scoreDelta.toFixed(1)}
                    </p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[11px] text-zinc-500">{lv.redChangeLabel}</span>
                    <p
                      className={`font-mono text-sm font-bold tabular-nums ${
                        comparison.redFlagsDelta < 0
                          ? 'text-emerald-400'
                          : comparison.redFlagsDelta > 0
                          ? 'text-red-400'
                          : 'text-zinc-300'
                      }`}
                    >
                      {comparison.redFlagsDelta > 0
                        ? `+${comparison.redFlagsDelta}`
                        : comparison.redFlagsDelta}
                    </p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[11px] text-zinc-500">{lv.yellowChangeLabel}</span>
                    <p
                      className={`font-mono text-sm font-bold tabular-nums ${
                        comparison.yellowFlagsDelta < 0
                          ? 'text-emerald-400'
                          : comparison.yellowFlagsDelta > 0
                          ? 'text-[#D4AF37]'
                          : 'text-zinc-300'
                      }`}
                    >
                      {comparison.yellowFlagsDelta > 0
                        ? `+${comparison.yellowFlagsDelta}`
                        : comparison.yellowFlagsDelta}
                    </p>
                  </div>
                </div>

                {/* Qualitative Red Flag Changes */}
                <div className="grid grid-cols-1 gap-4 border-t border-zinc-800/80 pt-3 text-xs md:grid-cols-2">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-emerald-400">{lv.resolvedRisksLabel}</p>
                    {comparison.resolvedRedTitles.length === 0 ? (
                      <p className="text-[11px] text-zinc-500">{lv.noResolvedRisks}</p>
                    ) : (
                      <ul className="space-y-1 text-[11px] text-zinc-300">
                        {comparison.resolvedRedTitles.map((title, idx) => (
                          <li key={idx} className="leading-relaxed">
                            - {title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-semibold text-red-300">
                      {comparison.newRedTitles.length > 0
                        ? lv.newRisksLabel
                        : lv.persistingRisksLabel}
                    </p>
                    {comparison.newRedTitles.length === 0 &&
                    comparison.persistingRedTitles.length === 0 ? (
                      <p className="text-[11px] text-zinc-500">{lv.noNewRisks}</p>
                    ) : (
                      <ul className="space-y-1 text-[11px] text-zinc-300">
                        {comparison.newRedTitles.map((title, idx) => (
                          <li key={`new-${idx}`} className="leading-relaxed text-red-300">
                            + {title}
                          </li>
                        ))}
                        {comparison.persistingRedTitles.map((title, idx) => (
                          <li key={`keep-${idx}`} className="leading-relaxed text-zinc-400">
                            · {title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Saved Scans List */}
          <div className="divide-y divide-zinc-800/80">
            {entries.map((entry) => {
              const isActive = activeEntryId === entry.id;
              const isSelectedCompare = validCompareIds.includes(entry.id);
              return (
                <div
                  key={entry.id}
                  className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                      <span>
                        {entry.sourceType === 'pdf' ? lv.sourcePdf : lv.sourceText}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatTimestamp(entry.savedAt)}
                      </span>
                      {isActive && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#D4AF37]">{lv.activeLabel}</span>
                        </>
                      )}
                    </div>

                    <p className="truncate text-sm font-medium text-zinc-100">{entry.label}</p>

                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
                      <span
                        className={`font-bold ${getScoreTextColor(
                          entry.analysis.fairnessScore
                        )}`}
                      >
                        {lv.scoreLabel} {Number(entry.analysis.fairnessScore).toFixed(1)}/10
                      </span>
                      <span className="text-zinc-700" aria-hidden="true">
                        /
                      </span>
                      <span className="text-red-400">
                        {lv.redLabel}: {entry.analysis.redFlags.length}
                      </span>
                      <span className="text-zinc-700" aria-hidden="true">
                        /
                      </span>
                      <span className="text-[#D4AF37]">
                        {lv.yellowLabel}: {entry.analysis.yellowFlags.length}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {activeEntryId && !isActive ? (
                      <button
                        type="button"
                        onClick={() => handleCompareWithActive(entry.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap ${
                          isSelectedCompare
                            ? 'border-[#D4AF37] bg-[#1E1A10] text-[#D4AF37]'
                            : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white'
                        }`}
                      >
                        <GitCompare className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                        <span>{lv.compareWithActiveBtn}</span>
                      </button>
                    ) : (
                      entries.length >= 2 && (
                        <button
                          type="button"
                          onClick={() => toggleCompareSelection(entry.id)}
                          aria-pressed={isSelectedCompare}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap ${
                            isSelectedCompare
                              ? 'border-[#D4AF37] bg-[#D4AF37] text-zinc-950'
                              : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white'
                          }`}
                        >
                          <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {isSelectedCompare ? lv.compareSelectedBtn : lv.compareSelectBtn}
                          </span>
                        </button>
                      )
                    )}

                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => onOpenEntry(entry)}
                        className="studio-cta inline-flex items-center gap-1 rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
                      >
                        <span>{lv.openBtn}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveEntry(entry.id)}
                      aria-label={lv.deleteBtnAria}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-red-500/50 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Archive className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="font-display text-base font-bold text-white sm:text-lg">
                {lv.title}
              </h2>
              <span className="font-mono text-xs text-zinc-500 tabular-nums">
                ({entries.length}/5 {lv.savedCountSuffix})
              </span>
            </div>
            <p className="text-xs text-zinc-400">{lv.subtitle}</p>
          </div>
        </div>

        {collapsible && (
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
          >
            {isOpen ? (
              <>
                <ChevronUp className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>{lv.toggleHideBtn}</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>{lv.toggleShowBtn}</span>
              </>
            )}
          </button>
        )}
      </div>

      {collapsible ? (
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden pt-1"
            >
              {panelBody}
            </motion.div>
          )}
        </AnimatePresence>
      ) : (
        panelBody
      )}
    </div>
  );
};
