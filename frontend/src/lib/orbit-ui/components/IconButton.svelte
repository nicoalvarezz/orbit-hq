<script lang="ts">
  import Icon from "../icons/Icon.svelte";
  import type { OrbitIconName } from "../icons/icons";

  let {
    icon,
    label,
    selected = false,
    disabled = false,
    onclick
  }: {
    icon: OrbitIconName;
    label: string;
    selected?: boolean;
    disabled?: boolean;
    onclick?: (event: MouseEvent) => void;
  } = $props();
</script>

<button class:selected type="button" aria-label={label} title={label} aria-pressed={selected} {disabled} {onclick}>
  <Icon name={icon} />
</button>

<style>
  button {
    display: inline-grid;
    width: var(--orbit-control-min);
    min-width: var(--orbit-control-min);
    height: var(--orbit-control-min);
    place-items: center;
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--orbit-radius-md);
    background: transparent;
    color: var(--orbit-color-text-secondary);
    cursor: pointer;
    transition:
      color var(--orbit-duration-normal) var(--orbit-ease-standard),
      background var(--orbit-duration-normal) var(--orbit-ease-standard);
  }
  button:hover:not(:disabled), button.selected { color: var(--orbit-color-accent); background: var(--orbit-color-surface-hover); }
  button:active:not(:disabled) { background: var(--orbit-color-surface-pressed); }
  button:disabled { opacity: 0.45; }
</style>
