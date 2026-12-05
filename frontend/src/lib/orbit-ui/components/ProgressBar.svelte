<script lang="ts">
  let {
    value,
    max = 100,
    label,
    tone = "accent"
  }: {
    value: number;
    max?: number;
    label: string;
    tone?: "accent" | "success" | "warning" | "danger";
  } = $props();

  const percentage = $derived(Math.max(0, Math.min(100, max > 0 ? value / max * 100 : 0)));
</script>

<div
  class={`orbit-progress tone-${tone}`}
  role="progressbar"
  aria-label={label}
  aria-valuenow={value}
  aria-valuemin="0"
  aria-valuemax={max}
>
  <span style={`width: ${percentage}%`}></span>
</div>

<style>
  .orbit-progress {
    width: 100%;
    height: var(--orbit-space-1);
    overflow: hidden;
    border-radius: var(--orbit-radius-pill);
    background: var(--orbit-color-progress-track);
  }
  span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--orbit-color-progress-fill);
    transition: width var(--orbit-duration-slow) var(--orbit-ease-standard);
  }
  .tone-success span { background: var(--orbit-color-success); }
  .tone-warning span { background: var(--orbit-color-warning); }
  .tone-danger span { background: var(--orbit-color-danger); }
</style>
