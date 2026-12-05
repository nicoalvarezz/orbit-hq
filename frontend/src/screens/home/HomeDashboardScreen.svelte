<script lang="ts">
  import Icon from "../../lib/orbit-ui/icons/Icon.svelte";
  import {
    Button,
    Card,
    DomainCard,
    MetricCard,
    PageHeader,
    TaskList
  } from "../../lib/orbit-ui/components";
  import type { OrbitIconName } from "../../lib/orbit-ui/icons/icons";

  export interface HomeDashboardModel {
    date: string;
    metrics: Array<{ label: string; value: string | number }>;
    additionalMetrics?: Array<{ label: string; value: string | number }>;
    priorities: Array<{ id: string; label: string; completed?: boolean }>;
    attention: Array<{ id: string; label: string; domain: string; icon: OrbitIconName }>;
    domains: Array<{ id: string; title: string; detail: string; icon: OrbitIconName }>;
    briefing: string;
    briefingMeta: string;
    focus?: string;
    focusAction?: boolean;
    emptyAttention?: string;
    weeklyActivity?: Array<{ date: string; count: number }>;
  }

  let {
    model,
    theme = "dark",
    onNavigate = () => {},
    onAction = () => {},
    readOnly = false
  }: {
    model: HomeDashboardModel;
    theme?: "dark" | "light" | "auto" | "obsidian";
    onNavigate?: (id: string) => void;
    onAction?: (action: string) => void;
    readOnly?: boolean;
  } = $props();

  let tasks = $state<HomeDashboardModel["priorities"]>([]);
  $effect.pre(() => {
    tasks = model.priorities.map((task) => ({ ...task }));
  });

  function toggleTask(id: string, completed: boolean) {
    tasks = tasks.map((task) => task.id === id ? { ...task, completed } : task);
  }
</script>

<div class="orbit-ui orbit-home-screen" data-theme={theme}>
  <div class="orbit-screen-content">
    <PageHeader title="Orbit HQ" icon="orbit" meta={model.date} />

    <section class="orbit-intro" aria-labelledby="home-heading">
      <h2 id="home-heading">Your day at a glance</h2>
      <p>Focus on what matters. Everything else has its place.</p>
    </section>

    {#if model.focus}
      <Card>
        <section aria-label="Today's focus">
          <div class="orbit-section-title"><Icon name="target" size="sm" /><h2>Today’s focus</h2></div>
          <p class="orbit-briefing">{model.focus}</p>
          {#if model.focusAction}<Button variant="ghost" onclick={() => onAction("daily-note")}>Open daily note</Button>{/if}
        </section>
      </Card>
    {/if}

    <section class="orbit-metric-grid" aria-label="Daily summary">
      {#each model.metrics as metric}
        <MetricCard {...metric} />
      {/each}
    </section>

    {#if model.priorities.length && !readOnly}<Card>
      <section aria-labelledby="priorities-heading">
        <div class="orbit-section-title">
          <Icon name="target" size="sm" />
          <h2 id="priorities-heading">Today’s priorities</h2>
        </div>
        <TaskList {tasks} onToggle={toggleTask} />
      </section>
    </Card>{/if}

    <Card>
      <section aria-labelledby="attention-heading">
        <div class="orbit-section-title warning">
          <Icon name="zap" size="sm" />
          <h2 id="attention-heading">Needs your attention</h2>
        </div>
        <div class="orbit-attention-list">
          {#each model.attention as item}
            <button type="button" onclick={() => onNavigate(item.id)}>
              <span class="orbit-attention-copy"><Icon name={item.icon} size="sm" /><span>{item.label}</span></span>
              <span>{item.domain}</span>
            </button>
          {/each}
          {#if !model.attention.length}<p class="orbit-briefing">{model.emptyAttention ?? "Nothing needs your attention right now."}</p>{/if}
        </div>
      </section>
    </Card>

    {#if model.domains.length}<section aria-labelledby="domains-heading">
      <h2 class="orbit-standalone-title" id="domains-heading">Your domains</h2>
      <div class="orbit-domain-grid">
        {#each model.domains as domain}
          <DomainCard {...domain} onclick={() => onNavigate(domain.id)} />
        {/each}
      </div>
    </section>{/if}

    {#if model.additionalMetrics?.length || model.weeklyActivity?.length}
      <details class="orbit-vault-details">
        <summary>More vault activity</summary>
        {#if model.additionalMetrics?.length}
          <section class="orbit-metric-grid" aria-label="Additional vault metrics">
            {#each model.additionalMetrics as metric}<MetricCard {...metric} />{/each}
          </section>
        {/if}
        {#if model.weeklyActivity?.length}
          <Card>
            <section aria-label="Weekly activity">
              <div class="orbit-section-title"><Icon name="calendar" size="sm" /><h2>Weekly activity</h2></div>
              <div class="orbit-weekly-activity">
                {#each model.weeklyActivity as day}
                  <span><time datetime={day.date}>{day.date}</time><strong>{day.count}</strong></span>
                {/each}
              </div>
              <p class="orbit-briefing-meta">Explicit daily log entries</p>
            </section>
          </Card>
        {/if}
      </details>
    {/if}

    {#if model.briefing}<Card>
      <section aria-labelledby="briefing-heading">
        <div class="orbit-section-title">
          <Icon name="bot" size="sm" />
          <h2 id="briefing-heading">Orbit daily briefing</h2>
        </div>
        <p class="orbit-briefing">{model.briefing}</p>
        <p class="orbit-briefing-meta">{model.briefingMeta}</p>
      </section>
    </Card>{/if}

    <nav class="orbit-home-actions" aria-label="Quick actions">
      {#if !readOnly}<Button icon="plus" variant="ghost" onclick={() => onAction("capture")}>Capture</Button>{/if}
      {#if model.focusAction}<Button icon="calendar" variant="ghost" onclick={() => onAction("daily-note")}>Daily note</Button>{/if}
      <Button icon="search" variant="ghost" onclick={() => onAction("search")}>Search</Button>
      {#if !readOnly}<Button icon="clipboard" variant="ghost" onclick={() => onAction("review")}>Review</Button>{/if}
    </nav>
  </div>
</div>

<style>
  .orbit-home-screen { min-height: 100%; }
  .orbit-screen-content {
    display: grid;
    width: min(100%, var(--orbit-content-max));
    margin-inline: auto;
    gap: var(--orbit-space-3);
    padding: var(--orbit-space-4);
  }
  .orbit-intro { padding-block: var(--orbit-space-2) 0; }
  .orbit-intro h2 {
    font-size: var(--orbit-font-size-xl);
    font-weight: var(--orbit-font-weight-semibold);
    letter-spacing: -0.025em;
  }
  .orbit-intro p, .orbit-briefing-meta {
    margin-top: var(--orbit-space-2);
    color: var(--orbit-color-text-secondary);
    font-size: var(--orbit-font-size-sm);
  }
  .orbit-metric-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--orbit-space-2); }
  .orbit-weekly-activity { display: flex; flex-wrap: wrap; gap: var(--orbit-space-2); margin-top: var(--orbit-space-3); }
  .orbit-weekly-activity > span { display: grid; min-width: var(--orbit-control-min); gap: var(--orbit-space-1); text-align: center; font-size: var(--orbit-font-size-xs); }
  .orbit-weekly-activity time { color: var(--orbit-color-text-secondary); }
  .orbit-vault-details { font-size: var(--orbit-font-size-sm); }
  .orbit-vault-details summary { min-height: var(--orbit-control-min); color: var(--orbit-color-text-secondary); cursor: pointer; }
  .orbit-vault-details[open] { display: grid; gap: var(--orbit-space-3); }
  .orbit-section-title { display: flex; align-items: center; gap: var(--orbit-space-2); }
  .orbit-section-title :global(.orbit-icon) { color: var(--orbit-color-accent); }
  .orbit-section-title.warning :global(.orbit-icon) { color: var(--orbit-color-warning); }
  .orbit-section-title h2, .orbit-standalone-title {
    font-size: var(--orbit-font-size-md);
    font-weight: var(--orbit-font-weight-semibold);
  }
  .orbit-attention-list { display: grid; margin-top: var(--orbit-space-2); }
  .orbit-attention-list button {
    display: flex;
    min-height: var(--orbit-control-comfortable);
    align-items: center;
    justify-content: space-between;
    gap: var(--orbit-space-4);
    padding: 0;
    border: 0;
    border-radius: var(--orbit-radius-sm);
    background: transparent;
    color: var(--orbit-color-text-secondary);
    font-size: var(--orbit-font-size-sm);
    text-align: left;
    cursor: pointer;
  }
  .orbit-attention-list button:hover { color: var(--orbit-color-text); background: var(--orbit-color-surface-hover); }
  .orbit-attention-list button:active { background: var(--orbit-color-surface-pressed); }
  .orbit-attention-copy { display: flex; min-width: 0; align-items: center; gap: var(--orbit-space-3); color: var(--orbit-color-text); }
  .orbit-domain-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--orbit-space-2);
    margin-top: var(--orbit-space-3);
  }
  .orbit-briefing { margin-top: var(--orbit-space-3); font-size: var(--orbit-font-size-sm); line-height: var(--orbit-line-height-relaxed); }
  .orbit-home-actions { display: flex; flex-wrap: wrap; gap: var(--orbit-space-2); }

  @container (min-width: 600px) {
    .orbit-screen-content { padding: var(--orbit-space-4) var(--orbit-space-6); }
  }
  @container (min-width: 1024px) {
    .orbit-screen-content { padding: var(--orbit-space-8); }
  }
  @container (max-width: 389px) {
    .orbit-metric-grid { grid-template-columns: 1fr; }
    .orbit-domain-grid { grid-template-columns: 1fr; }
    .orbit-home-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .orbit-attention-list button { min-height: var(--orbit-control-min); }
  }
  @container (min-width: 390px) and (max-width: 599px) {
    .orbit-domain-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
