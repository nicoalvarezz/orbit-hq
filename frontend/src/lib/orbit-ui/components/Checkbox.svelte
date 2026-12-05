<script lang="ts">
  let {
    label,
    checked = false,
    disabled = false,
    onchange
  }: {
    label: string;
    checked?: boolean;
    disabled?: boolean;
    onchange?: (checked: boolean) => void;
  } = $props();
</script>

<label>
  <input
    type="checkbox"
    {checked}
    {disabled}
    onchange={(event) => onchange?.(event.currentTarget.checked)}
  />
  <span class="orbit-check" aria-hidden="true"></span>
  <span class:completed={checked}>{label}</span>
</label>

<style>
  label {
    display: flex;
    min-height: var(--orbit-control-compact);
    align-items: center;
    gap: var(--orbit-space-3);
    cursor: pointer;
  }
  input { position: absolute; width: 1px; height: 1px; opacity: 0; }
  .orbit-check {
    display: grid;
    width: var(--orbit-icon-md);
    height: var(--orbit-icon-md);
    flex: none;
    place-items: center;
    border: 1px solid var(--orbit-color-text-muted);
    border-radius: var(--orbit-radius-pill);
    background: transparent;
    transition:
      background var(--orbit-duration-normal) var(--orbit-ease-standard),
      border-color var(--orbit-duration-normal) var(--orbit-ease-standard);
  }
  input:checked + .orbit-check { border-color: var(--orbit-color-text); background: var(--orbit-color-text); }
  input:checked + .orbit-check::after {
    width: 0.5rem;
    height: 0.25rem;
    border-bottom: 2px solid var(--orbit-color-canvas);
    border-left: 2px solid var(--orbit-color-canvas);
    content: "";
    transform: rotate(-45deg) translateY(-1px);
  }
  input:focus-visible + .orbit-check {
    outline: var(--orbit-focus-width) solid var(--orbit-focus-color);
    outline-offset: var(--orbit-focus-offset);
  }
  label:hover .orbit-check { border-color: var(--orbit-color-accent); }
  label:has(input:disabled) { cursor: not-allowed; opacity: 0.45; }
  label > span:last-child { font-size: var(--orbit-font-size-sm); }
  .completed { color: var(--orbit-color-text-muted); text-decoration: line-through; }
  @container (max-width: 389px) {
    label { min-height: var(--orbit-control-min); }
  }
</style>
