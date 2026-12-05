<script lang="ts">
  import type { Snippet } from "svelte";
  import Icon from "../icons/Icon.svelte";
  import type { OrbitIconName } from "../icons/icons";

  let {
    children,
    variant = "secondary",
    icon,
    loading = false,
    disabled = false,
    type = "button",
    onclick
  }: {
    children: Snippet;
    variant?: "primary" | "secondary" | "ghost";
    icon?: OrbitIconName;
    loading?: boolean;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
    onclick?: (event: MouseEvent) => void;
  } = $props();
</script>

<button
  class={`orbit-button orbit-button-${variant}`}
  {type}
  disabled={disabled || loading}
  aria-busy={loading}
  {onclick}
>
  {#if loading}
    <span class="orbit-button-spinner" aria-hidden="true"></span>
  {:else if icon}
    <Icon name={icon} size="sm" />
  {/if}
  <span>{@render children()}</span>
</button>

<style>
  .orbit-button {
    display: inline-flex;
    min-height: var(--orbit-control-min);
    align-items: center;
    justify-content: center;
    gap: var(--orbit-space-2);
    padding: 0 var(--orbit-space-4);
    border: 1px solid var(--orbit-color-border);
    border-radius: var(--orbit-radius-md);
    background: transparent;
    color: var(--orbit-color-text);
    font-size: var(--orbit-font-size-sm);
    font-weight: var(--orbit-font-weight-medium);
    cursor: pointer;
    transition:
      background var(--orbit-duration-normal) var(--orbit-ease-standard),
      border-color var(--orbit-duration-normal) var(--orbit-ease-standard),
      transform var(--orbit-duration-fast) var(--orbit-ease-standard);
  }
  .orbit-button:hover:not(:disabled) { background: var(--orbit-color-surface-hover); }
  .orbit-button:active:not(:disabled) {
    background: var(--orbit-color-surface-pressed);
    transform: translateY(1px);
  }
  .orbit-button-primary {
    border-color: var(--orbit-color-action);
    background: var(--orbit-color-action);
    color: var(--orbit-color-text);
  }
  .orbit-button-primary:hover:not(:disabled) { border-color: var(--orbit-color-action-hover); background: var(--orbit-color-action-hover); }
  .orbit-button-secondary { background: var(--orbit-color-surface-elevated); }
  .orbit-button-ghost { border-color: transparent; background: transparent; }
  .orbit-button:disabled { opacity: 0.45; }
  .orbit-button-spinner {
    width: var(--orbit-icon-sm);
    height: var(--orbit-icon-sm);
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: var(--orbit-radius-pill);
    animation: orbit-spin 700ms linear infinite;
  }
  @keyframes orbit-spin { to { transform: rotate(360deg); } }
</style>
