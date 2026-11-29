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
  type Accent = "green" | "red" | "orange" | "purple" | "blue" | "cyan" | "pink";
  interface MetricVariant {
    label: string;
    seriesId: string;
    accent: Accent;
  }
  interface MetricFamily {
    id: string;
    label: string;
    variants: MetricVariant[];
  }

  const ranges = [
    { days: 7, label: "7D" },
    { days: 30, label: "30D" },
    { days: 90, label: "90D" },
    { days: 365, label: "1Y" }
  ];
  const metricFamilies: Record<Group, MetricFamily[]> = {
    health: [
      {
        id: "sleep", label: "Sleep", variants: [
          { label: "Hours", seriesId: "sleep_hours", accent: "blue" },
          { label: "Score", seriesId: "sleep_score", accent: "purple" }
        ]
      },
      {
        id: "body", label: "Body", variants: [
          { label: "Weight", seriesId: "weight", accent: "pink" },
          { label: "BMI", seriesId: "bmi", accent: "orange" },
          { label: "Body fat", seriesId: "body_fat", accent: "red" }
        ]
      }
    ],
    activity: [
      { id: "steps", label: "Steps", variants: [{ label: "Steps", seriesId: "steps_walked", accent: "green" }] },
      { id: "reading", label: "Reading", variants: [{ label: "Pages", seriesId: "pages_read", accent: "orange" }] }
    ],
    finance: [
      { id: "net-worth", label: "Net worth", variants: [{ label: "Net worth", seriesId: "net_worth_eur", accent: "green" }] },
      { id: "cash", label: "Cash", variants: [{ label: "Balance", seriesId: "bank_account_balance_eur", accent: "cyan" }] },
      {
        id: "vusa", label: "VUSA", variants: [
          { label: "Value", seriesId: "vusa_value_eur", accent: "green" },
          { label: "Quantity", seriesId: "vusa_quantity", accent: "blue" }
        ]
      },
      {
        id: "vwce", label: "VWCE", variants: [
          { label: "Value", seriesId: "vwce_value_eur", accent: "green" },
          { label: "Quantity", seriesId: "vwce_quantity", accent: "blue" }
        ]
      },
      {
        id: "bitcoin", label: "Bitcoin", variants: [
          { label: "Value", seriesId: "btc_value_eur", accent: "orange" },
          { label: "Quantity", seriesId: "btc_quantity", accent: "purple" }
        ]
      },
      {
        id: "solana", label: "Solana", variants: [
          { label: "Value", seriesId: "sol_value_eur", accent: "purple" },
          { label: "Quantity", seriesId: "sol_quantity", accent: "blue" }
        ]
      },
      {
        id: "pensions", label: "Pensions", variants: [
          { label: "Bank of Ireland", seriesId: "bank_of_ireland_pension_eur", accent: "green" },
          { label: "Zurich", seriesId: "zurich_pension_eur", accent: "purple" }
        ]
      }
    ]
  };
  const defaults: Record<Group, string> = { health: "sleep", activity: "steps", finance: "net-worth" };

  let group = $state<Group>("health");
  let selectedFamilyId = $state(defaults.health);
  let selectedId = $state("sleep_hours");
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
  const allSeries = $derived([netWorthSeries, ...analytics.series]);
  const availableFamilies = $derived(metricFamilies[group]);
  const selectedFamily = $derived(
    availableFamilies.find((family) => family.id === selectedFamilyId) ?? availableFamilies[0]
  );
  const selectedVariant = $derived(
    selectedFamily?.variants.find((variant) => variant.seriesId === selectedId) ?? selectedFamily?.variants[0]
  );
  const selectedSeries = $derived(allSeries.find((series) => series.id === selectedVariant?.seriesId));
  const accent = $derived<Accent>(selectedVariant?.accent ?? "purple");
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
    const family = metricFamilies[next][0];
    selectedFamilyId = family.id;
    selectedId = family.variants[0].seriesId;
  }

  function selectFamily(family: MetricFamily) {
    selectedFamilyId = family.id;
    selectedId = family.variants[0].seriesId;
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

<div class={`orbit-analytics accent-${accent}`}>
  <div class="orbit-analytics-toolbar">
    <div class="orbit-segmented orbit-domain-tabs" aria-label="Analytics domain">
      <button class="health" class:active={group === "health"} onclick={() => selectGroup("health")}>Health</button>
      <button class="activity" class:active={group === "activity"} onclick={() => selectGroup("activity")}>Activity</button>
      <button class="finance" class:active={group === "finance"} onclick={() => selectGroup("finance")}>Finance</button>
    </div>
    <div class="orbit-segmented compact" aria-label="Analytics date range">
      {#each ranges as range}
        <button class:active={rangeDays === range.days} onclick={() => rangeDays = range.days}>{range.label}</button>
      {/each}
    </div>
  </div>

  <div class="orbit-metric-tabs" aria-label="Metric">
    {#each availableFamilies as family}
      <button class:active={selectedFamily?.id === family.id} onclick={() => selectFamily(family)}>
        {family.label}
      </button>
    {/each}
  </div>

  {#if selectedFamily && selectedFamily.variants.length > 1}
    <div class="orbit-variant-tabs" aria-label={`${selectedFamily.label} measurement`}>
      {#each selectedFamily.variants as variant}
        <button class:active={selectedId === variant.seriesId} onclick={() => selectedId = variant.seriesId}>
          <span class={`orbit-color-dot accent-${variant.accent}`}></span>{variant.label}
        </button>
      {/each}
    </div>
  {/if}

  {#if selectedSeries}
    <section class="orbit-analytics-summary">
      <article class="latest">
        <span>Latest</span>
        <strong>{formatValue(rangeSummary.latestValue, selectedSeries.unit)}</strong>
        <small>{rangeSummary.latestDate ? longDate(rangeSummary.latestDate) : "No observation"}</small>
      </article>
      <article
        class="change"
        class:direction-up={(rangeSummary.absoluteChange ?? 0) > 0}
        class:direction-down={(rangeSummary.absoluteChange ?? 0) < 0}
        title="Colour shows direction only, not whether the change is good or bad."
      >
        <span>Change</span>
        <strong>{formatChange(rangeSummary, selectedSeries.unit)}</strong>
        <small>Direction only · versus previous</small>
      </article>
      <article class="aggregate">
        <span>{selectedSeries.kind === "DAILY_TOTAL" ? "Period total" : "Period average"}</span>
        <strong>{formatValue(
          selectedSeries.kind === "DAILY_TOTAL" ? rangeSummary.total : rangeSummary.average,
          selectedSeries.unit
        )}</strong>
        <small>{rangeDays}-day selected range</small>
      </article>
      <article class="coverage">
        <span>Coverage</span>
        <strong>{rangeSummary.observationCount}/{rangeSummary.totalPointCount}</strong>
        <small>Valid observations</small>
      </article>
    </section>

    <section class="orbit-panel orbit-history-panel">
      <div class="orbit-panel-head">
        <div>
          <p class="orbit-label">{selectedFamily.label} · {selectedVariant?.label} · {selectedSeries.unit}</p>
          <h2>{selectedSeries.label}</h2>
        </div>
        <span class="orbit-history-range">{rangeDays} days</span>
      </div>
      <LineChart points={visiblePoints} label={selectedSeries.label} unit={selectedSeries.unit} {accent} />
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
