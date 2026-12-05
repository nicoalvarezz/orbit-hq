<script lang="ts">
  import Icon from "../icons/Icon.svelte";
  import type { OrbitIconName } from "../icons/icons";

  let {
    title,
    detail,
    icon,
    onclick
  }: {
    title: string;
    detail: string;
    icon: OrbitIconName;
    onclick?: () => void;
  } = $props();
</script>

<button type="button" {onclick}>
  <Icon name={icon} size="sm" />
  <span><strong>{title}</strong><small>{detail}</small></span>
</button>

<style>
  button {
    display: flex;
    min-height: 78px;
    align-items: flex-start;
    gap: var(--orbit-space-2);
    padding: var(--orbit-space-3);
    border: 0;
    border-radius: var(--orbit-radius-md);
    background: var(--orbit-color-surface);
    color: var(--orbit-color-text);
    text-align: left;
    cursor: pointer;
    transition:
      background var(--orbit-duration-normal) var(--orbit-ease-standard),
      transform var(--orbit-duration-fast) var(--orbit-ease-standard);
  }
  button:hover { background: var(--orbit-color-surface-hover); }
  button:active { background: var(--orbit-color-surface-pressed); transform: translateY(1px); }
  button :global(.orbit-icon) { color: var(--orbit-color-accent); }
  span { display: flex; min-width: 0; flex-direction: column; }
  strong { color: var(--orbit-color-text); font-size: var(--orbit-font-size-sm); font-weight: var(--orbit-font-weight-medium); }
  small { color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-sm); }
</style>
