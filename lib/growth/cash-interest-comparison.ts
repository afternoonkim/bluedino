export type CashInterestInput = {
  principal: number;
  days: number;
  cmaRate: number;
  parkingRate: number;
  parkingLimit: number;
  excessRate: number;
};

export const cashInterestBounds = {
  principal: [1, 1_000_000_000_000],
  days: [1, 3_650],
  cmaRate: [0, 100],
  parkingRate: [0, 100],
  parkingLimit: [0, 1_000_000_000_000],
  excessRate: [0, 100],
} as const;

export const defaultCashInterestInput: CashInterestInput = {
  principal: 10_000_000,
  days: 30,
  cmaRate: 3,
  parkingRate: 3.5,
  parkingLimit: 5_000_000,
  excessRate: 0.1,
};

export const withholdingRate = 0.154;

// Comparison only: one Actual/365 convention for both accounts, no compounding.
export function compareCashInterest(input: CashInterestInput) {
  for (const key of Object.keys(cashInterestBounds) as (keyof CashInterestInput)[]) {
    const [min, max] = cashInterestBounds[key];
    if (!Number.isFinite(input[key]) || input[key] < min || input[key] > max) return null;
  }
  if (![input.days, input.principal, input.parkingLimit].every(Number.isInteger)) return null;

  const withinLimit = Math.min(input.principal, input.parkingLimit);
  const aboveLimit = input.principal - withinLimit;
  const factor = input.days / (365 * 100);
  const result = (gross: number) => ({
    gross: Math.round(gross),
    net: Math.round(gross * (1 - withholdingRate)),
  });
  const cma = result(input.principal * input.cmaRate * factor);
  const parking = result((withinLimit * input.parkingRate + aboveLimit * input.excessRate) * factor);
  return { cma, parking, withinLimit, aboveLimit, difference: cma.net - parking.net };
}
