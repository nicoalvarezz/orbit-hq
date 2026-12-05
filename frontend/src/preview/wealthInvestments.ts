// Deterministic, anonymised demonstration series. Never import into production vault integration.
export const investmentViews = [
  { label: "VUSA", seed: 138, step: 0.12 },
  { label: "VWCE", seed: 111, step: 0.17 },
  { label: "Bitcoin", seed: 71, step: 0.21 },
  { label: "Solana", seed: 42, step: 0.16 },
  { label: "Bank of Ireland pension", seed: 105, step: 0.09 },
  { label: "Zurich pension", seed: 91, step: 0.13 }
] as const;

export type InvestmentView = typeof investmentViews[number]["label"];
export type WealthRange = "7 days" | "30 days" | "90 days" | "All";
export const wealthRanges: WealthRange[] = ["7 days", "30 days", "90 days", "All"];

const observationCount = 120;
const netWorthBase = Array.from({ length: observationCount }, (_, index) =>
  23200 + index * 12 + Math.sin(index * 0.22) * 85
);
const netWorthOffset = 24850 - netWorthBase[observationCount - 1];
export const netWorthPreview = netWorthBase.map((value) => Number((value + netWorthOffset).toFixed(2)));

export function netWorthForRange(range: WealthRange): number[] {
  const count = range === "All" ? observationCount : Number.parseInt(range, 10);
  return netWorthPreview.slice(-count);
}

export const wealthSeries: Record<InvestmentView, number[]> = Object.fromEntries(
  investmentViews.map(({ label, seed, step }) => [
    label,
    Array.from({ length: observationCount }, (_, index) =>
      Number((seed + index * step + Math.sin(index * 0.31 + seed) * seed * 0.017).toFixed(2))
    )
  ])
) as Record<InvestmentView, number[]>;

export function pointsForRange(view: InvestmentView, range: WealthRange): number[] {
  const count = range === "All" ? observationCount : Number.parseInt(range, 10);
  return wealthSeries[view].slice(-count);
}
