export type SimulatorCurrency = 'THB' | 'USD';

export interface RoyaltySimulationInput {
  streams: number;
  payoutPerStreamUsd: number;
  royaltySharePct: number;
  advanceAmount: number;
  recoupableExpenses: number;
  currency: SimulatorCurrency;
  usdToThbRate?: number;
}

export interface RoyaltySimulationResult {
  currency: SimulatorCurrency;
  payoutPerStreamInCurrency: number;
  grossRevenue: number;
  royaltySharePct: number;
  earnedShareGross: number;
  advanceAmount: number;
  recoupableExpenses: number;
  totalRecoupable: number;
  netRoyaltyPayout: number;
  remainingRecoupDebt: number;
  recoupProgressPct: number;
  isRecouped: boolean;
  breakEvenStreams: number | null;
  totalCashWithAdvance: number;
}

export const DEFAULT_USD_TO_THB = 34;

export function clampNonNegativeFinite(value: number, fallback = 0): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, value);
}

export function calculateRoyaltySimulation(
  input: RoyaltySimulationInput
): RoyaltySimulationResult {
  const rate =
    input.usdToThbRate && Number.isFinite(input.usdToThbRate) && input.usdToThbRate > 0
      ? input.usdToThbRate
      : DEFAULT_USD_TO_THB;

  const streams = clampNonNegativeFinite(input.streams, 0);
  const payoutUsd = clampNonNegativeFinite(input.payoutPerStreamUsd, 0.0035);
  const royaltySharePct = Math.min(100, clampNonNegativeFinite(input.royaltySharePct, 0));
  const advanceAmount = clampNonNegativeFinite(input.advanceAmount, 0);
  const recoupableExpenses = clampNonNegativeFinite(input.recoupableExpenses, 0);

  const payoutPerStreamInCurrency =
    input.currency === 'THB' ? payoutUsd * rate : payoutUsd;

  const grossRevenue = streams * payoutPerStreamInCurrency;
  const earnedShareGross = grossRevenue * (royaltySharePct / 100);
  const totalRecoupable = advanceAmount + recoupableExpenses;
  const netRoyaltyPayout = Math.max(0, earnedShareGross - totalRecoupable);
  const remainingRecoupDebt = Math.max(0, totalRecoupable - earnedShareGross);

  const recoupProgressPct =
    totalRecoupable <= 0
      ? 100
      : Math.min(100, (earnedShareGross / totalRecoupable) * 100);

  const isRecouped = earnedShareGross >= totalRecoupable;

  const artistRevenuePerStream = payoutPerStreamInCurrency * (royaltySharePct / 100);
  const breakEvenStreams =
    totalRecoupable <= 0
      ? 0
      : artistRevenuePerStream > 0
      ? Math.ceil(totalRecoupable / artistRevenuePerStream)
      : null;

  return {
    currency: input.currency,
    payoutPerStreamInCurrency,
    grossRevenue,
    royaltySharePct,
    earnedShareGross,
    advanceAmount,
    recoupableExpenses,
    totalRecoupable,
    netRoyaltyPayout,
    remainingRecoupDebt,
    recoupProgressPct,
    isRecouped,
    breakEvenStreams,
    totalCashWithAdvance: advanceAmount + netRoyaltyPayout,
  };
}
