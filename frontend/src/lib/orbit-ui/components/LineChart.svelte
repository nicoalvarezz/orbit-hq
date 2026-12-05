<script lang="ts">
  let { values, label, tone = "accent", area = false, scaleToData = false }: {
    values: number[];
    label: string;
    tone?: "accent" | "success";
    area?: boolean;
    scaleToData?: boolean;
  } = $props();
  let selected = $state<number | null>(null);
  const width = 600;
  const height = 150;
  const minimum = $derived(Math.min(...values, ...(scaleToData ? [] : [0])));
  const maximum = $derived(Math.max(...values, ...(scaleToData ? [] : [1])));
  const points = $derived(values.map((value, i) => ({
    x: values.length < 2 ? width / 2 : 12 + i * (width - 24) / (values.length - 1),
    y: 12 + (maximum - value) / Math.max(1, maximum - minimum) * (height - 24)
  })));
  const line = $derived(points.map(({ x, y }) => `${x},${y}`).join(" "));
  const fill = $derived(`12,${height} ${line} ${width - 12},${height}`);
</script>

<div class={`orbit-chart tone-${tone}`} role="group" aria-label={label}>
  <svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label={`${label} with ${values.length} values`}>
    {#if area}<polygon points={fill} class="area" />{/if}
    <polyline points={line} class="line" />
    {#each points as point, index}
      <circle cx={point.x} cy={point.y} r={selected === index ? 5 : 3}
        role="button" tabindex="0" aria-label={`${label}, point ${index + 1}: ${values[index]}`}
        onfocus={() => selected = index} onblur={() => selected = null}
        onpointerenter={() => selected = index} onpointerleave={() => selected = null}
        onkeydown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selected = index; } }}
      />
    {/each}
  </svg>
  {#if selected !== null}<span role="status">Point {selected + 1}: {values[selected]}</span>{/if}
</div>

<style>
  .orbit-chart { position: relative; color: var(--orbit-color-chart-primary); }
  .tone-success { color: var(--orbit-color-chart-secondary); }
  svg { display: block; width: 100%; height: auto; }
  .line { fill: none; stroke: currentColor; stroke-width: 3; stroke-linejoin: round; }
  .area { fill: var(--orbit-color-success-surface); opacity: .35; }
  circle { fill: currentColor; cursor: pointer; }
  circle:focus-visible { outline: var(--orbit-focus-width) solid var(--orbit-focus-color); }
  span { position: absolute; right: 0; bottom: 0; padding: var(--orbit-space-1) var(--orbit-space-2); border-radius: var(--orbit-radius-sm); background: var(--orbit-color-surface-elevated); font-size: var(--orbit-font-size-xs); }
</style>
