<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    children,
    padding = "medium",
    elevated = false,
    class: className = ""
  }: {
    children: Snippet;
    padding?: "none" | "small" | "medium";
    elevated?: boolean;
    class?: string;
  } = $props();
</script>

<div class={`orbit-card padding-${padding} ${elevated ? "elevated" : ""} ${className}`}>
  {@render children()}
</div>

<style>
  .orbit-card {
    min-width: 0;
    border: 1px solid transparent;
    border-radius: var(--orbit-radius-lg);
    background: var(--orbit-color-surface);
  }
  .elevated { border-color: var(--orbit-color-border); background: var(--orbit-color-surface-elevated); }
  .padding-none { padding: 0; }
  .padding-small { padding: var(--orbit-space-3); }
  .padding-medium { padding: var(--orbit-card-padding); }
</style>
