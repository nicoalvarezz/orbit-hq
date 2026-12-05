<script lang="ts">
  import type { ReferenceScreenModel as ScreenModel } from "./referenceModels";
  import Icon from "../lib/orbit-ui/icons/Icon.svelte";
  import { Checkbox, LineChart, MetricCard, PageHeader, ProgressBar, Section, Tabs } from "../lib/orbit-ui/components";
  import { investmentViews, netWorthForRange, pointsForRange, wealthRanges, type InvestmentView, type WealthRange } from "../preview/wealthInvestments";

  let { model, theme = "dark", wealthControls = false }: {
    model: ScreenModel;
    theme?: "dark" | "light" | "auto" | "obsidian";
    wealthControls?: boolean;
  } = $props();

  let tab = $state("");
  let search = $state("");
  let checked = $state<Record<string, boolean>>({});
  let selectedRow = $state<string | null>(null);
  let wealthRange = $state<WealthRange>("30 days");
  let investment = $state<InvestmentView>("VUSA");
  $effect(() => {
    tab = model.tabs?.[0] ?? "";
    search = "";
    checked = {};
    selectedRow = null;
    wealthRange = "30 days";
    investment = "VUSA";
  });

  const rowsMatch = (text: string) => text.toLowerCase().includes(search.toLowerCase());
</script>

<div class="orbit-ui orbit-reference-screen" data-theme={theme}>
  <div class="screen-content">
    {#if model.id === "project-details"}
      <p class="breadcrumb">‹ &nbsp; Projects / Personal / Orbit HQ</p>
    {/if}
    <PageHeader title={model.title} icon={model.icon} subtitle={model.subtitle} meta={model.meta && model.id !== "project-details" ? model.meta : undefined} />
    {#if model.id === "wealth-hq" && wealthControls}
      <div class="wealth-controls">
        <p>Illustrative preview data · Not connected to your vault</p>
        <Tabs labels={wealthRanges} selected={wealthRange} label="Time range" onSelect={(value) => wealthRange = value as WealthRange} />
      </div>
    {/if}
    {#if model.id === "project-details"}<p class="status-line">{model.meta}</p>{/if}
    {#if model.id === "knowledge-library"}
      <label class="search">
        <Icon name="search" size="sm" />
        <input aria-label="Search notes, concepts and resources" placeholder="Search notes, concepts and resources…" bind:value={search} />
        <span>⌘ K</span>
      </label>
    {/if}
    {#if model.tabs}
      <Tabs labels={model.tabs} selected={tab} onSelect={(value) => tab = value} />
      {#if tab !== "Overview"}
        <p class="tab-note" role="status">{tab} is a preview-only tab; no vault action is performed.</p>
      {/if}
    {/if}
    {#if model.metrics && model.id !== "wealth-hq"}
      <div class="metric-grid" class:four={model.metrics.length === 4}>
        {#each model.metrics as metric}<MetricCard {...metric} />{/each}
      </div>
    {/if}

    <div class:split-engineering={model.id === "engineering-hq"} class:split-household={model.id === "household-hq"} class:split-life={model.id === "life-hq"} class="blocks">
      {#each model.blocks as block, blockIndex}
        <div class:wide={block.kind === "chart" || block.kind === "habits" || block.kind === "events" || (model.id === "project-details") || (model.id === "engineering-hq" && [0, 3].includes(blockIndex)) || (model.id === "household-hq" && blockIndex === 0) || (model.id === "life-hq" && blockIndex === 0) || (model.id === "agent-operations") || (model.id === "knowledge-library") || (model.id === "learning-studio") || (model.id === "wealth-hq") || (model.id === "fitness-lab")}>
          {#if model.id === "wealth-hq" && blockIndex === 1 && model.metrics}
            <div class="metric-grid wealth-metrics">
              {#each model.metrics as metric}<MetricCard {...metric} />{/each}
            </div>
          {/if}
          {#if block.kind === "text"}
            <Section title={block.title} icon={block.icon} tone={block.tone}>
              <p class:impact={model.id === "engineering-hq" && blockIndex === 0} class="text-body">{block.body}</p>
              {#if block.foot}<p class="text-foot">{block.foot}</p>{/if}
            </Section>
          {:else if block.kind === "rows"}
            {#if model.id === "knowledge-library" && blockIndex === 0}
              <h2 class="external-title">{block.title}</h2>
              <div class="topics">
                {#each block.rows.filter(row => rowsMatch(row.label)) as row}
                  <button type="button" class:selected={selectedRow === row.label} onclick={() => selectedRow = row.label}>
                    {#if row.icon}<Icon name={row.icon} size="sm" />{/if}<strong>{row.label}</strong><small>{row.detail}</small>
                  </button>
                {/each}
              </div>
              {#if selectedRow}<p role="status" class="selection">Selected: {selectedRow}</p>{/if}
            {:else}
              <Section title={block.title} icon={block.icon} tone={block.tone}>
                <div class="rows" class:agents={model.id === "agent-operations" && blockIndex === 0}>
                  {#each block.rows.filter(row => rowsMatch(row.label)) as row}
                    <button type="button" class:selected={selectedRow === row.label} onclick={() => selectedRow = row.label}>
                      {#if row.icon}<Icon name={row.icon} size="sm" />{/if}
                      <span class="row-copy"><span>{row.label}</span>{#if row.detail}<small>{row.detail}</small>{/if}</span>
                      {#if row.value}<span class="row-value">{row.value}</span>{/if}
                    </button>
                  {/each}
                </div>
                {#if selectedRow && model.id !== "knowledge-library"}<p class="selection" role="status">Selected: {selectedRow}</p>{/if}
              </Section>
            {/if}
          {:else if block.kind === "progress"}
            {#if model.id === "learning-studio"}<h2 class="external-title">{block.title}</h2>{/if}
            {#if model.id === "learning-studio"}
              <div class="learning-cards">
                {#each block.rows as row}
                  <div class="progress-entry standalone"><div class="entry-head"><strong>{row.label}</strong><span>{row.value}</span></div>
                    <ProgressBar value={row.progress} label={row.label} tone={row.tone} />
                    {#if row.detail}<small>{row.detail}</small>{/if}
                  </div>
                {/each}
              </div>
            {:else}
              <Section title={block.title}>
                <div class="progress-list">
                  {#each block.rows as row}
                    <div class="progress-entry"><div class="entry-head"><span>{row.label}</span><span>{row.value}</span></div>
                      <ProgressBar value={row.progress} label={row.label} tone={row.tone} />
                    </div>
                  {/each}
                </div>
              </Section>
            {/if}
          {:else if block.kind === "chart"}
            <Section title={block.title} subtitle={model.id === "wealth-hq" && wealthControls ? `€24,850 · ${wealthRange} · Illustrative values` : block.subtitle}>
              <LineChart values={model.id === "wealth-hq" && wealthControls ? netWorthForRange(wealthRange) : block.values} label={block.title} tone={block.tone} area={block.area} scaleToData={model.id === "wealth-hq" && wealthControls} />
              {#if block.foot}<p class="chart-foot">{block.foot}</p>{/if}
            </Section>
            {#if model.id === "wealth-hq" && wealthControls}
              <div class="investment-views">
                <h2 class="external-title">Investments</h2>
                <Tabs labels={investmentViews.map((view) => view.label)} selected={investment} label="Investments" onSelect={(value) => investment = value as InvestmentView} />
                <Section title={`${investment} history`} subtitle={`${wealthRange} · Illustrative values`}>
                  <LineChart values={pointsForRange(investment, wealthRange)} label={`${investment} history`} tone="success" area scaleToData />
                </Section>
              </div>
            {/if}
          {:else if block.kind === "checklist"}
            <Section title={block.title} icon={block.icon}>
              <div class="check-list">
                {#each block.rows as row}
                  <Checkbox label={row.label} checked={checked[row.label] ?? row.value === "checked"} onchange={(value) => checked[row.label] = value} />
                {/each}
              </div>
            </Section>
          {:else if block.kind === "habits"}
            <Section title={block.title}>
              {#each block.rows as row}
                <div class="habit-row"><span>{row.label}</span>
                  <div class="habit-days" role="group" aria-label={`${row.label} over seven days`}>{#each row.days as day, index}
                    <span class:done={day} role="img" aria-label={`Day ${index + 1}: ${day ? "done" : "not done"}`}></span>
                  {/each}</div>
                </div>
              {/each}
            </Section>
          {:else if block.kind === "events"}
            <Section title={block.title}>
              <div class="events">{#each block.rows as event}
                <div class="event"><span class="event-date"><strong>{event.day}</strong><small>{event.month}</small></span><span>{event.label}</span></div>
              {/each}</div>
            </Section>
          {/if}
        </div>
      {/each}
    </div>
  </div>
</div>

<style>
  .orbit-reference-screen { min-height: 100%; }
  .screen-content { display: grid; width: min(100%, var(--orbit-content-max)); margin: auto; gap: var(--orbit-space-3); padding: var(--orbit-space-3) var(--orbit-space-4); }
  .breadcrumb, .status-line, .tab-note { color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-sm); }
  .status-line { white-space: pre-wrap; }
  .search { display: flex; min-height: var(--orbit-control-min); align-items: center; gap: var(--orbit-space-2); padding: 0 var(--orbit-space-3); border-radius: var(--orbit-radius-md); background: var(--orbit-color-surface); color: var(--orbit-color-text-secondary); }
  .search input { min-width: 0; flex: 1; border: 0; outline: 0; background: transparent; font-size: var(--orbit-font-size-sm); }
  .search input:focus-visible { outline: none; }
  .search:focus-within { outline: var(--orbit-focus-width) solid var(--orbit-focus-color); outline-offset: var(--orbit-focus-offset); }
  .metric-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--orbit-space-2); }
  .metric-grid.four { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .blocks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--orbit-space-3); }
  .blocks > .wide { grid-column: 1 / -1; }
  .blocks:not(.split-engineering):not(.split-household):not(.split-life) > div { grid-column: 1 / -1; }
  .text-body { font-size: var(--orbit-font-size-sm); white-space: pre-line; }
  .text-body.impact { color: var(--orbit-color-success); font-size: var(--orbit-font-size-lg); }
  .text-foot { margin-top: var(--orbit-space-6); padding-top: var(--orbit-space-4); border-top: 1px solid var(--orbit-color-border); color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-sm); white-space: pre-line; }
  .rows, .progress-list, .learning-cards, .check-list, .events { display: grid; gap: var(--orbit-space-1); }
  .rows button { display: flex; width: 100%; min-height: var(--orbit-control-comfortable); align-items: center; gap: var(--orbit-space-2); padding: var(--orbit-space-1); border: 0; border-radius: var(--orbit-radius-sm); background: transparent; text-align: left; font-size: var(--orbit-font-size-sm); cursor: pointer; }
  .rows button:hover, .rows button.selected { background: var(--orbit-color-surface-hover); }
  .rows button:active { background: var(--orbit-color-surface-pressed); }
  .rows button :global(.orbit-icon) { color: var(--orbit-color-accent); }
  .row-copy { display: grid; min-width: 0; flex: 1; }
  .row-copy small, .row-value, .progress-entry small, .chart-foot { color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-sm); }
  .row-value { text-align: right; }
  .selection { margin-top: var(--orbit-space-2); color: var(--orbit-color-accent); font-size: var(--orbit-font-size-xs); }
  .external-title { font-size: var(--orbit-font-size-md); font-weight: var(--orbit-font-weight-semibold); }
  .topics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--orbit-space-2); margin-top: var(--orbit-space-3); }
  .topics button { display: grid; gap: var(--orbit-space-1); min-height: 5.5rem; padding: var(--orbit-space-3); border: 0; border-radius: var(--orbit-radius-md); background: var(--orbit-color-surface); text-align: left; cursor: pointer; }
  .topics button:hover, .topics button.selected { background: var(--orbit-color-surface-hover); }
  .topics button :global(.orbit-icon) { color: var(--orbit-color-accent); }
  .topics strong, .topics small { font-size: var(--orbit-font-size-sm); font-weight: var(--orbit-font-weight-regular); }
  .topics small { color: var(--orbit-color-text-secondary); }
  .progress-list { gap: var(--orbit-space-2); }
  .progress-entry { display: grid; gap: var(--orbit-space-2); }
  .entry-head { display: flex; justify-content: space-between; gap: var(--orbit-space-2); font-size: var(--orbit-font-size-sm); }
  .entry-head > span:last-child { color: var(--orbit-color-text-secondary); text-align: right; }
  .learning-cards { margin-top: var(--orbit-space-3); gap: var(--orbit-space-3); }
  .standalone { padding: var(--orbit-space-3); border-radius: var(--orbit-radius-lg); background: var(--orbit-color-surface); }
  .chart-foot { margin-top: var(--orbit-space-2); }
  .wealth-metrics { margin-bottom: var(--orbit-space-3); }
  .wealth-controls, .investment-views { display: grid; min-width: 0; gap: var(--orbit-space-2); }
  .wealth-controls > p { color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-xs); }
  .investment-views { margin-top: var(--orbit-space-3); }
  .habit-row { display: flex; min-height: var(--orbit-control-comfortable); align-items: center; justify-content: space-between; gap: var(--orbit-space-2); font-size: var(--orbit-font-size-sm); }
  .habit-days { display: flex; gap: var(--orbit-space-2); }
  .habit-days span { width: var(--orbit-icon-sm); height: var(--orbit-icon-sm); border-radius: var(--orbit-radius-sm); background: var(--orbit-color-border); }
  .habit-days .done { background: var(--orbit-color-success); }
  .event { display: flex; align-items: flex-start; gap: var(--orbit-space-2); font-size: var(--orbit-font-size-sm); }
  .event-date { display: grid; min-width: var(--orbit-control-min); min-height: var(--orbit-control-min); place-items: center; border-radius: var(--orbit-radius-md); background: var(--orbit-color-surface-elevated); }
  .event-date small { color: var(--orbit-color-text-secondary); }
  @container (min-width: 600px) { .screen-content { padding-inline: var(--orbit-space-6); } }
  @container (min-width: 1024px) { .screen-content { padding-inline: var(--orbit-space-8); } }
  @container (max-width: 599px) {
    .metric-grid.four { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .blocks > div { grid-column: 1 / -1; }
  }
  @container (max-width: 389px) {
    .metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .topics { grid-template-columns: 1fr; }
    .habit-days { gap: var(--orbit-space-1); }
    .rows button { min-height: var(--orbit-control-min); }
  }
</style>
