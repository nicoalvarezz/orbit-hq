<script lang="ts">
  let { labels, selected, onSelect, label = "Screen sections" }: {
    labels: string[];
    selected: string;
    onSelect: (label: string) => void;
    label?: string;
  } = $props();
  function keydown(event: KeyboardEvent, index: number) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : -1) + labels.length) % labels.length;
    onSelect(labels[next]);
    (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  }
</script>

<div role="tablist" aria-label={label}>
  {#each labels as label, index}
    <button role="tab" type="button" aria-selected={label === selected} tabindex={label === selected ? 0 : -1}
      onclick={() => onSelect(label)} onkeydown={(event) => keydown(event, index)}>{label}</button>
  {/each}
</div>

<style>
  div { display: flex; gap: var(--orbit-space-4); overflow-x: auto; border-bottom: 1px solid var(--orbit-color-border); }
  button { flex: none; min-height: var(--orbit-control-min); padding: 0 var(--orbit-space-1); border: 0; border-bottom: 2px solid transparent; background: transparent; box-shadow: none; color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-sm); cursor: pointer; }
  button:focus:not(:focus-visible) { outline: none; box-shadow: none; }
  button:focus-visible { outline: var(--orbit-focus-width) solid var(--orbit-focus-color); outline-offset: var(--orbit-focus-offset); box-shadow: none; }
  button:hover, button[aria-selected="true"] { color: var(--orbit-color-accent); }
  button[aria-selected="true"] { border-bottom-color: var(--orbit-color-accent); }
  button:active { background: var(--orbit-color-surface-pressed); }
</style>
