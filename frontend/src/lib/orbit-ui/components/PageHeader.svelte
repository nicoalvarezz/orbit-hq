<script lang="ts">
  import type { Snippet } from "svelte";
  import Icon from "../icons/Icon.svelte";
  import type { OrbitIconName } from "../icons/icons";

  let {
    title,
    icon,
    subtitle,
    meta,
    action
  }: {
    title: string;
    icon?: OrbitIconName;
    subtitle?: string;
    meta?: string;
    action?: Snippet;
  } = $props();
</script>

<header class="orbit-page-header">
  <div class="orbit-page-copy">
    <div class="orbit-page-title">
      {#if icon}<span class="orbit-page-icon"><Icon name={icon} size="lg" /></span>{/if}
      <h1>{title}</h1>
    </div>
    {#if subtitle}<p>{subtitle}</p>{/if}
  </div>
  {#if action}
    <div class="orbit-page-action">{@render action()}</div>
  {:else if meta}
    <p class="orbit-page-meta">{meta}</p>
  {/if}
</header>

<style>
  .orbit-page-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--orbit-space-4);
  }
  .orbit-page-copy { min-width: 0; }
  .orbit-page-title { display: flex; align-items: center; gap: var(--orbit-space-3); }
  .orbit-page-icon { color: var(--orbit-color-accent); }
  h1 {
    font-size: var(--orbit-font-size-lg);
    font-weight: var(--orbit-font-weight-semibold);
    line-height: var(--orbit-line-height-tight);
    letter-spacing: -0.02em;
  }
  .orbit-page-copy > p, .orbit-page-meta {
    color: var(--orbit-color-text-secondary);
    font-size: var(--orbit-font-size-sm);
  }
  .orbit-page-copy > p { margin-top: var(--orbit-space-3); }
  .orbit-page-meta { flex: none; }
  @container (max-width: 389px) {
    .orbit-page-header { align-items: stretch; flex-direction: column; }
    .orbit-page-action :global(button) { width: 100%; }
  }
</style>
