import type { ExperienceLevel, State, Trade } from "./types";

const TRADE_BASE: Record<Trade, number> = {
  HVAC: 38,
  "Sheet Metal": 36,
  Electrical: 40,
  Plumbing: 38,
  Welding: 36,
  Carpentry: 32,
  "General Labor": 22,
};

const LEVEL_ADJ: Record<ExperienceLevel, number> = {
  Apprentice: -8,
  Journeyman: 0,
  Lead: 6,
  Foreman: 12,
};

const STATE_ADJ: Record<State, number> = {
  MA: 2,
  NH: 0,
  CT: 1,
  RI: 0,
  VT: -1,
  ME: -1,
};

export function computePayRange(
  trade: Trade,
  level: ExperienceLevel,
  state: State,
  years: number
): { low: number; high: number } {
  const base = TRADE_BASE[trade] + LEVEL_ADJ[level] + STATE_ADJ[state];
  const exp = Math.min(8, Math.max(0, years - 2));
  const mid = base + exp;
  return { low: Math.max(18, mid - 3), high: mid + 4 };
}

export function computeBillRate(
  trade: Trade,
  level: ExperienceLevel,
  state: State,
  years: number
): number {
  const { low, high } = computePayRange(trade, level, state, years);
  const wage = (low + high) / 2;
  return Math.round(wage * 1.7 * 100) / 100;
}

export function billRateFromWage(wage: number): number {
  return Math.round(wage * 1.7 * 100) / 100;
}
