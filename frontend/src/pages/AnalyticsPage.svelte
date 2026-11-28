<script lang="ts">
  import type {
    HistoricalAnalyticsState,
    HistoricalPoint,
    HistoricalSeries,
    HistoricalSummary
  } from "../../../plugin/src/types/dashboard";
  import LineChart from "../charts/LineChart.svelte";

  let { analytics, openPath }: {
    analytics: HistoricalAnalyticsState;
    openPath: (path: string) => void;
  } = $props();

  type Group = "health" | "activity" | "finance";
  const ranges = [
    { days: 7, label: "7D" },
    { days: 30, label: "30D" },
    { days: 90, label: "90D" },
    { days: 365, label: "1Y" }
  ];
  const defaults: Record<Group, string> = {
    health: "sleep_hours",
    activity: "steps_walked",
    finance: "net_worth_eur"
  };

  let group = $state<Group>("health");
  let selectedId = $state(defaults.health);
  let rangeDays = $state(30);

  const netWorthSeries = $derived<HistoricalSeries>({
    id: "net_worth_eur",
    label: "Net worth",
    unit: "EUR",
    group: "finance",
    kind: "SNAPSHOT",
    points: analytics.netWorth.points.map((point) => ({
      date: point.date,
      value: point.netWorthEur,
      path: point.path
    })),
    summary: analytics.netWorth.summary,
    windows: analytics.netWorth.windows
  });
  const availableSeries = $derived.by(() =>
    group === "finance"
      ? [netWorthSeries, ...analytics.series.filter((series) => series.group === group)]
      : analytics.series.filter((series) => series.group === group)
  );
  const selectedSeries = $derived(availableSeries.find((series) => series.id === selectedId) ?? availableSeries[0]);
  const visiblePoints = $derived(selectedSeries?.points.slice(-rangeDays) ?? []);
  const rangeSummary = $derived(
    selectedSeries?.windows.find((window) => window.days === rangeDays)?.summary ??
    selectedSeries?.summary ??
    emptySummary()
  );
  const observations = $derived(
    visiblePoints.filter((point): point is HistoricalPoint & { value: number } => point.value != null).slice(-6).reverse()
  );

  function selectGroup(next: Group) {
    group = next;
    selectedId = defaults[next];
  }

  function emptySummary(): HistoricalSummary {
    return { observationCount: 0, totalPointCount: 0 };
  }

  function formatValue(value: number | null | undefined, unit: string): string {
    if (value == null) return "—";
    if (unit === "EUR") {
      return new Intl.NumberFormat(undefined, { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(value);
    }
    const maximumFractionDigits = ["BTC", "SOL", "units"].includes(unit) ? 6 : unit === "hours" ? 2 : 1;
    const formatted = new Intl.NumberFormat(undefined, { maximumFractionDigits }).format(value);
    if (unit === "%") return `${formatted}%`;
    if (unit === "hours") return `${formatted} h`;
    if (unit === "kg") return `${formatted} kg`;
    return unit === "index" || unit === "score" ? formatted : `${formatted} ${unit}`;
  }

  function formatChange(summary: HistoricalSummary, unit: string): string {
    if (summary.absoluteChange == null) return "—";
    const sign = summary.absoluteChange > 0 ? "+" : "";
    const value = `${sign}${formatValue(summary.absoluteChange, unit)}`;
    if (summary.percentageChange == null) return value;
    const percentSign = summary.percentageChange > 0 ? "+" : "";
    return `${value} · ${percentSign}${summary.percentageChange.toFixed(1)}%`;
  }

  const longDate = (date: string) => new Intl.DateTimeFormat(undefined, {
    day: "numeric", month: "short", year: "numeric"
  }).format(new Date(`${date}T12:00:00`));
</script>

<div class="orbit-analytics">
  <div class="orbit-analytics-toolbar">
    <div class="orbit-segmented" aria-label="Analytics domain">
      <button class:active={group === "health"} onclick={() => selectGroup("health")}>Health</button>
      <button class:active={group === "activity"} onclick={() => selectGroup("activity")}>Activity</button>
      <button class:active={group === "finance"} onclick={() => selectGroup("finance")}>Finance</button>
    </div>
    <div class="orbit-segmented compact" aria-label="Analytics date range">
      {#each ranges as range}
        <button class:active={rangeDays === range.days} onclick={() => rangeDays = range.days}>{range.label}</button>
      {/each}
    </div>
  </div>

  <div class="orbit-metric-tabs" aria-label="Metric">
    {#each availableSeries as series}
      <button class:active={selectedSeries?.id === series.id} onclick={() => selectedId = series.id}>
        {series.label}
      </button>
    {/each}
  </div>

  {#if selectedSeries}
    <section class="orbit-analytics-summary">
      <article>
        <span>Latest</span>
        <strong>{formatValue(rangeSummary.latestValue, selectedSeries.unit)}</strong>
        <small>{rangeSummary.latestDate ? longDate(rangeSummary.latestDate) : "No observation"}</small>
      </article>
      <article>
        <span>Change</span>
        <strong>{formatChange(rangeSummary, selectedSeries.unit)}</strong>
        <small>Versus previous observation</small>
      </article>
      <article>
        <span>{selectedSeries.kind === "DAILY_TOTAL" ? "Period total" : "Period average"}</span>
        <strong>{formatValue(
          selectedSeries.kind === "DAILY_TOTAL" ? rangeSummary.total : rangeSummary.average,
          selectedSeries.unit
        )}</strong>
        <small>{rangeDays}-day selected range</small>
      </article>
      <article>
        <span>Coverage</span>
        <strong>{rangeSummary.observationCount}/{rangeSummary.totalPointCount}</strong>
        <small>Valid observations</small>
      </article>
    </section>

    <section class="orbit-panel orbit-history-panel">
      <div class="orbit-panel-head">
        <div>
          <p class="orbit-label">{selectedSeries.group} · {selectedSeries.unit}</p>
          <h2>{selectedSeries.label}</h2>
        </div>
        <span class="orbit-history-range">{rangeDays} days</span>
      </div>
      <LineChart points={visiblePoints} label={selectedSeries.label} unit={selectedSeries.unit} />
    </section>

    <section class="orbit-panel orbit-observations">
      <div class="orbit-panel-head">
        <div><p class="orbit-label">Traceable sources</p><h2>Recent observations</h2></div>
      </div>
      {#if observations.length}
        <div class="orbit-observation-list">
          {#each observations as point}
            <button onclick={() => point.path && openPath(point.path)} disabled={!point.path}>
              <span>{longDate(point.date)}</span>
              <strong>{formatValue(point.value, selectedSeries.unit)}</strong>
              <span aria-hidden="true">›</span>
            </button>
          {/each}
        </div>
      {:else}
        <div class="orbit-empty"><strong>No valid observations</strong><p>Add numeric values to daily-note properties to populate this metric.</p></div>
      {/if}
    </section>
  {/if}
</div>
