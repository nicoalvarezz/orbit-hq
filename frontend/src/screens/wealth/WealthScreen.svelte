<script lang="ts">
  import type { HistoricalAnalyticsState, HistoricalPoint } from "../../../../plugin/src/types/dashboard";
  import { LineChart, PageHeader, Section, Tabs } from "../../lib/orbit-ui/components";

  let { analytics, openPath = () => {}, theme = "obsidian" }: {
    analytics: HistoricalAnalyticsState;
    openPath?: (path: string) => void;
    theme?: "dark" | "light" | "auto" | "obsidian";
  } = $props();

  const investments = [
    { label: "VUSA", id: "vusa_value_eur" },
    { label: "VWCE", id: "vwce_value_eur" },
    { label: "Bitcoin", id: "btc_value_eur" },
    { label: "Solana", id: "sol_value_eur" },
    { label: "Bank of Ireland pension", id: "bank_of_ireland_pension_eur" },
    { label: "Zurich pension", id: "zurich_pension_eur" }
  ];
  const ranges = ["7 days", "30 days", "90 days", "All"];
  let range = $state("30 days");
  let investment = $state("VUSA");
  const endDate = $derived(analytics.windowEnd);
  const selectedSeries = $derived(analytics.series.find((series) =>
    series.id === investments.find((view) => view.label === investment)?.id
  ));
  const netWorthPoints = $derived(analytics.netWorth.points.map((point) => ({
    date: point.date, value: point.netWorthEur, path: point.path
  })));
  const selectedPoints = $derived(filterPoints(selectedSeries?.points ?? [], range, endDate));
  const worthPoints = $derived(filterPoints(netWorthPoints, range, endDate));
  const latestWorth = $derived(latest(worthPoints));
  const latestInvestment = $derived(latest(selectedPoints));

  function filterPoints<T extends HistoricalPoint>(points: T[], selectedRange: string, lastDate?: string | null): T[] {
    if (selectedRange === "All" || !lastDate) return points;
    const end = new Date(`${lastDate}T12:00:00`).getTime();
    const days = Number.parseInt(selectedRange, 10);
    const start = end - (days - 1) * 86400000;
    return points.filter((point) => {
      const date = new Date(`${point.date}T12:00:00`).getTime();
      return date >= start && date <= end;
    });
  }
  function values(points: HistoricalPoint[]): number[] {
    return points.flatMap((point) => point.value == null ? [] : [point.value]);
  }
  function latest(points: HistoricalPoint[]): HistoricalPoint | undefined {
    return [...points].reverse().find((point) => point.value != null);
  }
  function formatEuro(value: number | null | undefined): string {
    return value == null ? "No recorded value" : new Intl.NumberFormat(undefined, {
      style: "currency", currency: "EUR", maximumFractionDigits: 2
    }).format(value);
  }
</script>

<div class="orbit-ui orbit-wealth-screen" data-theme={theme}>
  <div class="screen-content">
    <PageHeader title="Wealth HQ" icon="wallet" subtitle="Recorded vault history" />
    <Tabs labels={ranges} selected={range} label="Time range" onSelect={(value) => range = value} />
    <Section title="Tracked net worth" subtitle={`${range} · ${worthPoints.length} dated records`}>
      {#if values(worthPoints).length}
        <p class="latest">{formatEuro(latestWorth?.value)}</p>
        <LineChart values={values(worthPoints)} label="Tracked net worth" tone="success" area scaleToData />
      {:else}
        <p>No net-worth values recorded in this period.</p>
      {/if}
    </Section>
    <h2>Investments</h2>
    <Tabs labels={investments.map((view) => view.label)} selected={investment} label="Investments" onSelect={(value) => investment = value} />
    <Section title={`${investment} history`} subtitle={`${range} · ${selectedPoints.length} dated records`}>
      {#if values(selectedPoints).length}
        <p class="latest">{formatEuro(latestInvestment?.value)}</p>
        <LineChart values={values(selectedPoints)} label={`${investment} history`} tone="success" area scaleToData />
        {#if latestInvestment?.path}
          <button type="button" class="source" onclick={() => openPath(latestInvestment.path!)}>
            Open latest source note
          </button>
        {/if}
      {:else}
        <p>No {investment} values recorded in this period.</p>
      {/if}
    </Section>
    <p class="note">Charts display recorded values only. Missing dates are omitted; they are not estimated.</p>
  </div>
</div>

<style>
  .orbit-wealth-screen { min-height: 100%; }
  .screen-content { display: grid; width: min(100%, var(--orbit-content-max)); margin: auto; gap: var(--orbit-space-3); padding: var(--orbit-space-4); }
  h2 { font-size: var(--orbit-font-size-md); font-weight: var(--orbit-font-weight-semibold); }
  .latest { margin-bottom: var(--orbit-space-2); font-size: var(--orbit-font-size-xl); font-weight: var(--orbit-font-weight-semibold); }
  .note, .screen-content :global(section p:not(.latest)) { color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-sm); }
  .source { min-height: var(--orbit-control-min); margin-top: var(--orbit-space-2); border: 0; background: transparent; color: var(--orbit-color-accent); cursor: pointer; }
  @container (min-width: 600px) { .screen-content { padding-inline: var(--orbit-space-6); } }
  @container (min-width: 1024px) { .screen-content { padding-inline: var(--orbit-space-8); } }
</style>
