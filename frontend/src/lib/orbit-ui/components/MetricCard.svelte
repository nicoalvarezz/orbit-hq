<script lang="ts">
  import Card from "./Card.svelte";

  let {
    label,
    value,
    detail,
    tone = "default"
  }: {
    label: string;
    value: string | number;
    detail?: string;
    tone?: "default" | "success" | "warning" | "danger";
  } = $props();
</script>

<Card padding="small">
  <article class={`orbit-metric tone-${tone}`}>
    <span>{label}</span>
    <strong>{value}</strong>
    {#if detail}<small>{detail}</small>{/if}
  </article>
</Card>

<style>
  .orbit-metric { display: flex; min-height: 48px; flex-direction: column; }
  span, small { color: var(--orbit-color-text-secondary); }
  span { font-size: var(--orbit-font-size-sm); }
  strong {
    margin-top: auto;
    color: var(--orbit-color-text);
    font-size: var(--orbit-font-size-xl);
    font-weight: var(--orbit-font-weight-semibold);
    line-height: var(--orbit-line-height-tight);
  }
  small { margin-top: var(--orbit-space-1); font-size: var(--orbit-font-size-xs); }
  .tone-success strong { color: var(--orbit-color-success); }
  .tone-warning strong { color: var(--orbit-color-warning); }
  .tone-danger strong { color: var(--orbit-color-danger); }
</style>
