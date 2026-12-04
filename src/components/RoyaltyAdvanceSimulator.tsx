import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calculator, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  calculateRoyaltySimulation,
  DEFAULT_USD_TO_THB,
  SimulatorCurrency,
} from '../utils/royaltyCalculator';

interface RoyaltyAdvanceSimulatorProps {
  collapsible?: boolean;
  defaultOpen?: boolean;
}

const DSP_RATE_OPTIONS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 0.003, label: '$0.0030' },
  { value: 0.0035, label: '$0.0035' },
  { value: 0.004, label: '$0.0040' },
];

export const RoyaltyAdvanceSimulator: React.FC<RoyaltyAdvanceSimulatorProps> = ({
  collapsible = false,
  defaultOpen = true,
}) => {
  const { locale, t } = useLanguage();
  const sim = t.royaltySimulator;

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [currency, setCurrency] = useState<SimulatorCurrency>(() =>
    locale === 'th' ? 'THB' : 'USD'
  );
  const [streams, setStreams] = useState<number>(1_000_000);
  const [payoutPerStreamUsd, setPayoutPerStreamUsd] = useState<number>(0.0035);
  const [royaltySharePct, setRoyaltySharePct] = useState<number>(20);
  const [advanceAmount, setAdvanceAmount] = useState<number>(() =>
    locale === 'th' ? 100_000 : 3_000
  );
  const [recoupableExpenses, setRecoupableExpenses] = useState<number>(() =>
    locale === 'th' ? 150_000 : 4_000
  );

  const handleCurrencyChange = (nextCurrency: SimulatorCurrency) => {
    if (nextCurrency === currency) return;
    if (nextCurrency === 'THB') {
      setAdvanceAmount((prev) => Math.round(prev * DEFAULT_USD_TO_THB));
      setRecoupableExpenses((prev) => Math.round(prev * DEFAULT_USD_TO_THB));
    } else {
      setAdvanceAmount((prev) => Math.round(prev / DEFAULT_USD_TO_THB));
      setRecoupableExpenses((prev) => Math.round(prev / DEFAULT_USD_TO_THB));
    }
    setCurrency(nextCurrency);
  };

  const applyPreset = (preset: 'majorTrap' | 'fair5050' | 'indie85') => {
    const isThb = currency === 'THB';
    if (preset === 'majorTrap') {
      setStreams(1_000_000);
      setRoyaltySharePct(18);
      setAdvanceAmount(isThb ? 100_000 : 3_000);
      setRecoupableExpenses(isThb ? 150_000 : 4_000);
    } else if (preset === 'fair5050') {
      setStreams(1_000_000);
      setRoyaltySharePct(50);
      setAdvanceAmount(isThb ? 35_000 : 1_000);
      setRecoupableExpenses(isThb ? 15_000 : 500);
    } else {
      setStreams(1_000_000);
      setRoyaltySharePct(85);
      setAdvanceAmount(0);
      setRecoupableExpenses(isThb ? 10_000 : 300);
    }
  };

  const result = useMemo(
    () =>
      calculateRoyaltySimulation({
        streams,
        payoutPerStreamUsd,
        royaltySharePct,
        advanceAmount,
        recoupableExpenses,
        currency,
      }),
    [streams, payoutPerStreamUsd, royaltySharePct, advanceAmount, recoupableExpenses, currency]
  );

  const formatMoney = (amount: number): string => {
    const rounded = currency === 'THB' ? Math.round(amount) : Math.round(amount * 100) / 100;
    const formatted = new Intl.NumberFormat(
      locale === 'th' ? 'th-TH' : locale === 'zh' ? 'zh-CN' : 'en-US',
      {
        minimumFractionDigits: currency === 'THB' ? 0 : 2,
        maximumFractionDigits: currency === 'THB' ? 0 : 2,
      }
    ).format(rounded);
    return currency === 'THB' ? `฿${formatted}` : `$${formatted}`;
  };

  const formatInteger = (value: number): string => {
    return new Intl.NumberFormat(
      locale === 'th' ? 'th-TH' : locale === 'zh' ? 'zh-CN' : 'en-US'
    ).format(Math.round(value));
  };

  const sliderMoneyMax = currency === 'THB' ? 500_000 : 15_000;
  const sliderMoneyStep = currency === 'THB' ? 5_000 : 250;
  const streamsSliderMax = 20_000_000;
  const streamsSliderStep = 50_000;

  const isZeroTrap = !result.isRecouped && result.totalRecoupable > 0;

  const bodyContent = (
    <div className="space-y-6">
      {/* Top Scenario Presets & Currency/DSP Rate Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/90 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-zinc-400">{sim.presetsLabel}</span>
          {(
            [
              { id: 'majorTrap', label: sim.presets.majorTrap },
              { id: 'fair5050', label: sim.presets.fair5050 },
              { id: 'indie85', label: sim.presets.indie85 },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => applyPreset(item.id)}
              className="studio-btn-secondary rounded-md border border-zinc-800 bg-[#09090B] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* DSP Per-Stream Rate */}
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="text-zinc-500">{sim.rateLabel}</span>
            <select
              value={payoutPerStreamUsd}
              onChange={(e) => setPayoutPerStreamUsd(parseFloat(e.target.value) || 0.0035)}
              aria-label={sim.rateLabel}
              className="rounded-md border border-zinc-800 bg-[#09090B] px-2 py-1 font-mono text-[11px] text-zinc-200 focus:border-[#D4AF37] focus:outline-none"
            >
              {DSP_RATE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} {sim.rateUnitSuffix}
                </option>
              ))}
            </select>
          </div>

          {/* Currency Segmented Toggle */}
          <div
            role="group"
            aria-label={sim.currencyLabel}
            className="inline-flex items-center rounded-lg border border-zinc-800 bg-[#09090B] p-0.5"
          >
            {(['THB', 'USD'] as const).map((cur) => {
              const active = currency === cur;
              return (
                <button
                  key={cur}
                  type="button"
                  onClick={() => handleCurrencyChange(cur)}
                  aria-pressed={active}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    active ? 'bg-[#D4AF37] text-zinc-950' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {cur === 'THB' ? 'THB ฿' : 'USD $'}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2-Column Interactive Controls + Live Payout Ledger */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
        {/* Left: Sliders & Numeric Inputs */}
        <div className="space-y-5 lg:col-span-6">
          {/* 1. Streams */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="sim-streams-input" className="text-xs font-medium text-zinc-200">
                {sim.streamsLabel}
              </label>
              <input
                id="sim-streams-input"
                type="number"
                min={0}
                max={1_000_000_000}
                step={10_000}
                value={streams}
                onChange={(e) => setStreams(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-36 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-right font-mono text-xs font-semibold text-white tabular-nums focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
              />
            </div>
            <input
              type="range"
              min={0}
              max={streamsSliderMax}
              step={streamsSliderStep}
              value={Math.min(streamsSliderMax, streams)}
              onChange={(e) => setStreams(parseFloat(e.target.value) || 0)}
              aria-label={sim.streamsLabel}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-[#D4AF37]"
            />
          </div>

          {/* 2. Artist Royalty Share % */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="sim-share-input" className="text-xs font-medium text-zinc-200">
                {sim.shareLabel}
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="sim-share-input"
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={royaltySharePct}
                  onChange={(e) =>
                    setRoyaltySharePct(
                      Math.max(0, Math.min(100, parseFloat(e.target.value) || 0))
                    )
                  }
                  className="w-24 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-right font-mono text-xs font-semibold text-[#D4AF37] tabular-nums focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                />
                <span className="font-mono text-xs text-zinc-500">%</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={royaltySharePct}
              onChange={(e) => setRoyaltySharePct(parseFloat(e.target.value) || 0)}
              aria-label={sim.shareLabel}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-[#D4AF37]"
            />
          </div>

          {/* 3. Advance Amount */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="sim-advance-input" className="text-xs font-medium text-zinc-200">
                {sim.advanceLabel}
              </label>
              <input
                id="sim-advance-input"
                type="number"
                min={0}
                step={sliderMoneyStep}
                value={advanceAmount}
                onChange={(e) => setAdvanceAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-36 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-right font-mono text-xs font-semibold text-zinc-100 tabular-nums focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
              />
            </div>
            <input
              type="range"
              min={0}
              max={sliderMoneyMax}
              step={sliderMoneyStep}
              value={Math.min(sliderMoneyMax, advanceAmount)}
              onChange={(e) => setAdvanceAmount(parseFloat(e.target.value) || 0)}
              aria-label={sim.advanceLabel}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-[#D4AF37]"
            />
          </div>

          {/* 4. Recoupable Expenses */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="sim-expenses-input" className="text-xs font-medium text-zinc-200">
                {sim.expensesLabel}
              </label>
              <input
                id="sim-expenses-input"
                type="number"
                min={0}
                step={sliderMoneyStep}
                value={recoupableExpenses}
                onChange={(e) =>
                  setRecoupableExpenses(Math.max(0, parseFloat(e.target.value) || 0))
                }
                className="w-36 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-right font-mono text-xs font-semibold text-zinc-100 tabular-nums focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
              />
            </div>
            <input
              type="range"
              min={0}
              max={sliderMoneyMax}
              step={sliderMoneyStep}
              value={Math.min(sliderMoneyMax, recoupableExpenses)}
              onChange={(e) => setRecoupableExpenses(parseFloat(e.target.value) || 0)}
              aria-label={sim.expensesLabel}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-[#D4AF37]"
            />
          </div>
        </div>

        {/* Right: Real-Time Net Payout & Recoupment Ledger */}
        <div
          className={`space-y-4 border-t pt-5 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7 ${
            isZeroTrap ? 'border-red-900/50' : 'border-zinc-800/80'
          }`}
        >
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-zinc-400">{sim.netPayoutTitle}</p>
            <p
              className={`font-mono text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                isZeroTrap
                  ? 'text-red-400'
                  : result.netRoyaltyPayout > 0
                  ? 'text-emerald-400'
                  : 'text-[#D4AF37]'
              }`}
            >
              {formatMoney(result.netRoyaltyPayout)}
            </p>
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              {isZeroTrap ? (
                <>
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
                  <span className="text-red-300">{sim.stillRecoupingBadge}</span>
                </>
              ) : (
                <>
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span className="text-emerald-300">{sim.recoupedReadyBadge}</span>
                </>
              )}
            </div>
            {isZeroTrap && (
              <p className="text-[11px] leading-relaxed text-red-200/80">
                {sim.zeroPayoutNote}
              </p>
            )}
          </div>

          {/* Recoupment Payback Progress Bar */}
          {result.totalRecoupable > 0 && (
            <div className="space-y-1.5 border-t border-zinc-800/80 pt-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-400">{sim.recoupProgressLabel}</span>
                <span className="font-mono font-semibold text-zinc-200 tabular-nums">
                  {result.recoupProgressPct.toFixed(0)}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-900">
                <div
                  className={`h-full transition-all duration-200 ${
                    result.isRecouped ? 'bg-emerald-400' : 'bg-[#D4AF37]'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, result.recoupProgressPct))}%` }}
                />
              </div>
            </div>
          )}

          {/* Hairline Financial Breakdown Rows */}
          <div className="divide-y divide-zinc-800/80 border-t border-zinc-800/80 text-xs">
            <div className="flex items-center justify-between gap-2 py-2.5">
              <span className="text-zinc-400">{sim.grossRevenueRow}</span>
              <span className="font-mono font-medium text-zinc-200 tabular-nums">
                {formatMoney(result.grossRevenue)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 py-2.5">
              <span className="text-zinc-400">
                {sim.artistEarnedRow} ({royaltySharePct}%)
              </span>
              <span className="font-mono font-semibold text-[#D4AF37] tabular-nums">
                {formatMoney(result.earnedShareGross)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 py-2.5">
              <span className="text-zinc-400">{sim.lessRecoupRow}</span>
              <span className="font-mono font-medium text-red-300 tabular-nums">
                -{formatMoney(result.totalRecoupable)}
              </span>
            </div>

            {result.remainingRecoupDebt > 0 && (
              <div className="flex items-center justify-between gap-2 py-2.5">
                <span className="font-medium text-red-300">{sim.remainingDebtRow}</span>
                <span className="font-mono font-bold text-red-400 tabular-nums">
                  {formatMoney(result.remainingRecoupDebt)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 py-2.5">
              <span className="text-zinc-400">{sim.breakEvenRow}</span>
              <span className="font-mono font-semibold text-zinc-100 tabular-nums">
                {result.breakEvenStreams === null
                  ? sim.unreachableLabel
                  : `${formatInteger(result.breakEvenStreams)} ${sim.streamsUnit}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-zinc-500">{sim.rateDisclaimer}</p>
    </div>
  );

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Calculator className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              {sim.sectionTitle}
            </h2>
            <p className="text-xs leading-relaxed text-zinc-400">{sim.sectionSubtitle}</p>
          </div>
        </div>

        {collapsible && (
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/45 bg-[#15130D] px-3.5 py-2 text-xs font-semibold text-[#D4AF37] hover:border-[#D4AF37] hover:bg-[#1E1A10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
          >
            {isOpen ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{sim.toggleCloseBtn}</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{sim.toggleOpenBtn}</span>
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
              className="overflow-hidden pt-2"
            >
              {bodyContent}
            </motion.div>
          )}
        </AnimatePresence>
      ) : (
        bodyContent
      )}
    </div>
  );
};
