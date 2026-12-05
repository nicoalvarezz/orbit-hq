<script lang="ts">
  import Icon from "../icons/Icon.svelte";
  import type { OrbitIconName } from "../icons/icons";
  import ProgressBar from "./ProgressBar.svelte";

  let {
    title,
    description,
    status,
    statusTone = "accent",
    icon = "orbit",
    completed,
    total,
    area,
    nextAction,
    onclick
  }: {
    title: string;
    description: string;
    status: string;
    statusTone?: "accent" | "warning" | "danger" | "success";
    icon?: OrbitIconName;
    completed: number;
    total: number;
    area: string;
    nextAction?: string;
    onclick?: () => void;
  } = $props();
</script>

<button type="button" class={`orbit-project-card tone-${statusTone}`} {onclick}>
  <span class="project-top">
    <span class="project-icon"><Icon name={icon} size="sm" /></span>
    <span class="project-status">{status}</span>
  </span>
  <strong class="project-title">{title}</strong>
  <span class="project-description">{description}</span>
  {#if total > 0}<ProgressBar value={completed} max={total} label={`${title}: ${completed} of ${total} tasks`} tone={statusTone} />{/if}
  <span class="project-meta"><span>{total > 0 ? `${completed}/${total} tasks` : "No recorded tasks"}</span><span>{area}</span></span>
  {#if nextAction}<span class="project-next"><span>Next action</span><strong>{nextAction}</strong></span>{/if}
</button>

<style>
  .orbit-project-card {
    display: flex;
    min-width: 0;
    min-height: 224px;
    flex-direction: column;
    gap: var(--orbit-space-2);
    padding: var(--orbit-space-4);
    border: 1px solid transparent;
    border-radius: var(--orbit-radius-lg);
    background: var(--orbit-color-surface);
    color: var(--orbit-color-text);
    text-align: left;
    cursor: pointer;
    transition:
      border-color var(--orbit-duration-normal) var(--orbit-ease-standard),
      background var(--orbit-duration-normal) var(--orbit-ease-standard),
      transform var(--orbit-duration-fast) var(--orbit-ease-standard);
  }
  .orbit-project-card:hover { border-color: var(--orbit-color-border); background: var(--orbit-color-surface-hover); }
  .orbit-project-card:active { background: var(--orbit-color-surface-pressed); transform: translateY(1px); }
  .project-top, .project-meta { display: flex; align-items: center; justify-content: space-between; gap: var(--orbit-space-3); }
  .project-icon, .project-status { color: var(--orbit-color-accent); }
  .project-status, .project-description, .project-meta, .project-next { font-size: var(--orbit-font-size-sm); }
  .project-title { margin-top: var(--orbit-space-2); font-weight: var(--orbit-font-weight-semibold); }
  .project-description, .project-meta, .project-next > span { color: var(--orbit-color-text-secondary); }
  .project-next {
    display: flex;
    flex-direction: column;
    gap: var(--orbit-space-1);
    margin-top: auto;
    padding-top: var(--orbit-space-4);
    border-top: 1px solid var(--orbit-color-border);
  }
  .project-next strong { overflow: hidden; font-size: var(--orbit-font-size-xs); font-weight: var(--orbit-font-weight-regular); text-overflow: ellipsis; white-space: nowrap; }
  .tone-warning .project-icon, .tone-warning .project-status { color: var(--orbit-color-warning); }
  .tone-danger .project-icon, .tone-danger .project-status { color: var(--orbit-color-danger); }
  .tone-success .project-icon, .tone-success .project-status { color: var(--orbit-color-success); }
</style>
