import type { HistoricalAnalyticsState, HistoricalSeries } from "../../../plugin/src/types/dashboard";

const summary = { observationCount: 3, totalPointCount: 3, latestValue: 120, latestDate: "2026-12-03" };
function series(id: string, label: string): HistoricalSeries {
  return {
    id, label, unit: "EUR", group: "finance", kind: "SNAPSHOT",
    points: [
      { date: "2026-12-01", value: 100, path: "Example/Finance.md" },
      { date: "2026-12-02", value: 110, path: "Example/Finance.md" },
      { date: "2026-12-03", value: 120, path: "Example/Finance.md" }
    ],
    summary, windows: []
  };
}
export const liveWealthFixture: HistoricalAnalyticsState = {
  windowEnd: "2026-12-03",
  series: [
    series("vusa_value_eur", "VUSA"),
    series("vwce_value_eur", "VWCE"),
    series("btc_value_eur", "Bitcoin"),
    series("sol_value_eur", "Solana"),
    series("bank_of_ireland_pension_eur", "Bank of Ireland pension"),
    series("zurich_pension_eur", "Zurich pension")
  ],
  netWorth: {
    points: [
      { date: "2026-12-01", netWorthEur: 100, complete: true, path: "Example/Finance.md" },
      { date: "2026-12-02", netWorthEur: 110, complete: true, path: "Example/Finance.md" },
      { date: "2026-12-03", netWorthEur: 120, complete: true, path: "Example/Finance.md" }
    ],
    summary, windows: []
  }
};
export const emptyWealthFixture: HistoricalAnalyticsState = {
  windowEnd: "2026-12-03",
  series: [],
  netWorth: { points: [], summary: { observationCount: 0, totalPointCount: 0 }, windows: [] }
};
