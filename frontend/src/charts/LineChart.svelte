<script lang="ts">
  import type { HistoricalPoint } from "../../../plugin/src/types/dashboard";

  let { points, label, unit, accent = "purple" }: {
    points: HistoricalPoint[];
    label: string;
    unit: string;
    accent?: string;
  } = $props();

  const width = 720;
  const height = 260;
  const padding = { top: 18, right: 18, bottom: 38, left: 62 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  const validValues = $derived(points.map((point) => point.value).filter((value): value is number => value != null));
  const bounds = $derived.by(() => {
    if (!validValues.length) return { minimum: 0, maximum: 1 };
    const minimum = Math.min(...validValues);
    const maximum = Math.max(...validValues);
    const span = maximum - minimum;
    const buffer = span > 0 ? span * 0.1 : Math.max(Math.abs(maximum) * 0.1, 1);
    return { minimum: minimum - buffer, maximum: maximum + buffer };
  });
  const yTicks = $derived(Array.from({ length: 5 }, (_, index) =>
    bounds.maximum - ((bounds.maximum - bounds.minimum) * index / 4)
  ));
  const xTickIndexes = $derived.by(() => {
    if (points.length <= 5) return points.map((_, index) => index);
    return Array.from(new Set([0, .25, .5, .75, 1].map((ratio) => Math.round((points.length - 1) * ratio))));
  });
  const segments = $derived.by(() => points.slice(1).flatMap((point, index) => {
    const previous = points[index];
    if (previous.value == null || point.value == null) return [];
    return [{
      x1: x(index),
      y1: y(previous.value),
      x2: x(index + 1),
      y2: y(point.value)
    }];
  }));

  const x = (index: number) => padding.left + (points.length <= 1 ? plotWidth / 2 : index / (points.length - 1) * plotWidth);
  const y = (value: number) => padding.top + (bounds.maximum - value) / (bounds.maximum - bounds.minimum) * plotHeight;
  const compact = (value: number) => new Intl.NumberFormat(undefined, {
    notation: Math.abs(value) >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) < 100 ? 1 : 0
  }).format(value);
  const shortDate = (date: string) => new Intl.DateTimeFormat(undefined, {
    month: "short", day: "numeric"
  }).format(new Date(`${date}T12:00:00`));
</script>

<div class={`orbit-line-chart accent-${accent}`}>
  {#if validValues.length}
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label} history in ${unit}`}>
      <title>{label} history</title>
      {#each yTicks as tick}
        <line class="grid" x1={padding.left} x2={width - padding.right} y1={y(tick)} y2={y(tick)} />
        <text class="axis-label y-label" x={padding.left - 10} y={y(tick) + 4}>{compact(tick)}</text>
      {/each}
      {#each segments as segment}
        <line class="series-line" {...segment} />
      {/each}
      {#each points as point, index}
        {#if point.value != null}
          <circle class="series-point" cx={x(index)} cy={y(point.value)} r="4">
            <title>{point.date}: {compact(point.value)} {unit}</title>
          </circle>
        {/if}
      {/each}
      {#each xTickIndexes as index}
        <text class="axis-label x-label" x={x(index)} y={height - 10}>{shortDate(points[index].date)}</text>
      {/each}
    </svg>
  {:else}
    <div class="orbit-chart-empty">
      <strong>No observations in this range</strong>
      <span>Missing and unknown values remain chart gaps.</span>
    </div>
  {/if}
</div>
