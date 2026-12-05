<script lang="ts">
  import { orbitIcons, type OrbitIconName } from "./icons";

  let {
    name,
    size = "md",
    strokeWidth = 1.8,
    label
  }: {
    name: OrbitIconName;
    size?: "sm" | "md" | "lg";
    strokeWidth?: number;
    label?: string;
  } = $props();

  const Glyph = $derived(orbitIcons[name]);
</script>

<span class={`orbit-icon orbit-icon-${size}`} aria-hidden={label ? undefined : "true"} aria-label={label}>
  <Glyph {strokeWidth} />
</span>

<style>
  .orbit-icon {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--orbit-icon-md);
    height: var(--orbit-icon-md);
  }
  .orbit-icon :global(svg) { width: 100%; height: 100%; }
  .orbit-icon-sm { width: var(--orbit-icon-sm); height: var(--orbit-icon-sm); }
  .orbit-icon-lg { width: var(--orbit-icon-lg); height: var(--orbit-icon-lg); }
</style>
