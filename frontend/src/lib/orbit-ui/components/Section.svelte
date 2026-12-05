<script lang="ts">
  import type { Snippet } from "svelte";
  import Card from "./Card.svelte";
  import Icon from "../icons/Icon.svelte";
  import type { OrbitIconName } from "../icons/icons";

  let { title, icon, tone = "accent", subtitle, children }: {
    title: string;
    icon?: OrbitIconName;
    tone?: "accent" | "success" | "warning" | "danger";
    subtitle?: string;
    children: Snippet;
  } = $props();
</script>

<Card>
  <section class={`orbit-section tone-${tone}`} aria-label={title}>
    <header>
      {#if icon}<Icon name={icon} size="sm" />{/if}
      <h2>{title}</h2>
    </header>
    {#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
    <div class="content">{@render children()}</div>
  </section>
</Card>

<style>
  header { display: flex; align-items: center; gap: var(--orbit-space-2); }
  header :global(.orbit-icon) { color: var(--orbit-color-accent); }
  .tone-success header :global(.orbit-icon) { color: var(--orbit-color-success); }
  .tone-warning header :global(.orbit-icon) { color: var(--orbit-color-warning); }
  .tone-danger header :global(.orbit-icon) { color: var(--orbit-color-danger); }
  h2 { font-size: var(--orbit-font-size-md); font-weight: var(--orbit-font-weight-semibold); }
  .subtitle { margin-top: var(--orbit-space-1); color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-sm); }
  .content { margin-top: var(--orbit-space-3); }
</style>
