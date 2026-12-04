import React from 'react';
import { Check, ClipboardCheck, RotateCcw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface PreSignChecklistProps {
  checkedIds: string[];
  onToggleItem: (id: string) => void;
  onReset: () => void;
}

export const PreSignChecklist: React.FC<PreSignChecklistProps> = ({
  checkedIds,
  onToggleItem,
  onReset,
}) => {
  const { t } = useLanguage();
  const c = t.preSignChecklist;

  const totalCount = c.items.length;
  const completedCount = c.items.filter((item) => checkedIds.includes(item.id)).length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isComplete = completedCount === totalCount && totalCount > 0;

  return (
    <section
      aria-label={c.title}
      className="no-print rounded-xl border border-zinc-800 bg-[#0D0D10] p-6 sm:p-8"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-4">
        <div className="flex items-start gap-3">
          <ClipboardCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-medium tracking-wide text-[#D4AF37]">
              {c.eyebrow}
            </p>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              {c.title}
            </h2>
            <p className="text-xs leading-relaxed text-zinc-400">{c.subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={completedCount === 0}
          className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{c.resetBtn}</span>
        </button>
      </div>

      {/* Real-time Progress Bar */}
      <div className="mt-5 space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-zinc-400">
            {isComplete ? c.readyLabel : c.progressLabel}
          </span>
          <div className="flex items-baseline gap-2 font-mono text-xs tabular-nums">
            <span className={isComplete ? 'font-semibold text-emerald-400' : 'font-semibold text-[#D4AF37]'}>
              {completedCount}/{totalCount}
            </span>
            <span className="text-zinc-600" aria-hidden="true">
              ·
            </span>
            <span className={isComplete ? 'text-emerald-400' : 'text-zinc-300'}>
              {percent}%
            </span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={c.progressLabel}
          className="h-2 w-full overflow-hidden rounded-sm border border-zinc-800 bg-[#09090B]"
        >
          <div
            className={`h-full transition-all duration-300 ease-out ${
              isComplete ? 'bg-emerald-400' : 'bg-[#D4AF37]'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Checklist Rows */}
      <div className="mt-5 divide-y divide-zinc-800/80 border-t border-zinc-800/80">
        {c.items.map((item, idx) => {
          const isChecked = checkedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              onClick={() => onToggleItem(item.id)}
              className="group flex w-full items-start gap-3.5 py-3.5 text-left transition-colors hover:bg-zinc-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-md px-2 -mx-2"
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                  isChecked
                    ? 'border-[#D4AF37] bg-[#D4AF37] text-zinc-950'
                    : 'border-zinc-700 bg-[#09090B] text-transparent group-hover:border-[#D4AF37]/70'
                }`}
              >
                <Check className="h-3.5 w-3.5 stroke-[2.75]" />
              </span>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span
                    className={`text-sm font-semibold transition-colors ${
                      isChecked ? 'text-zinc-400 line-through decoration-zinc-600' : 'text-zinc-100'
                    }`}
                  >
                    {item.title}
                  </span>
                </div>
                <p
                  className={`pl-6 text-xs leading-relaxed ${
                    isChecked ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                >
                  {item.detail}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {isComplete && (
        <div className="mt-4 border-t border-emerald-900/50 pt-3.5 text-xs font-medium text-emerald-300">
          {c.completeBanner}
        </div>
      )}
    </section>
  );
};
