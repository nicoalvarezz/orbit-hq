<script lang="ts">
  import type { Readable } from "svelte/store";
  import type { DashboardState } from "../../plugin/src/types/dashboard";
  import { obsidianIcon } from "./actions/icon";
  import AnalyticsPage from "./pages/AnalyticsPage.svelte";

  let { dashboardStore, openPath, openSearch, openSettings }: {
    dashboardStore: Readable<DashboardState>;
    openPath: (path: string) => void;
    openSearch: () => void;
    openSettings: () => void;
  } = $props();

  const data = $derived($dashboardStore);
  const maxActivity = $derived(Math.max(1, ...data.weeklyActivity.map((day) => day.count)));
  let section = $state<"overview" | "projects" | "analytics" | "activity">("overview");
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  }).format(new Date());
  const weekday = (date: string) => new Intl.DateTimeFormat(undefined, { weekday: "narrow" })
    .format(new Date(`${date}T12:00:00`));
  const relative = (timestamp: number) => {
    const minutes = Math.max(0, Math.round((Date.now() - timestamp) / 60000));
    if (minutes < 1) return "now";
    if (minutes < 60) return `${minutes}m`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
    return `${Math.floor(minutes / 1440)}d`;
  };
</script>

<div class="orbit-shell">
  <header class="orbit-topbar">
    <div class="orbit-brand">
      <span class="orbit-logo orbit-icon" use:obsidianIcon={"orbit"}></span>
      <span>ORBIT HQ</span>
    </div>
    <div class="orbit-workspace">
      <span>Indexed {data.noteCount} notes</span>
      <button aria-label="Open Obsidian settings" title="Open Obsidian settings" onclick={openSettings}>
        <span class="orbit-icon" use:obsidianIcon={"settings"}></span>
      </button>
    </div>
  </header>

  <aside class="orbit-nav" aria-label="Orbit HQ navigation">
    <p>Workspace</p>
    <nav>
      <button class:active={section === "overview"} onclick={() => section = "overview"}>
        <span class="orbit-icon" use:obsidianIcon={"layout-dashboard"}></span><span>Overview</span>
      </button>
      <button class:active={section === "projects"} onclick={() => section = "projects"}>
        <span class="orbit-icon" use:obsidianIcon={"folder-kanban"}></span><span>Projects</span>
      </button>
      <button class:active={section === "analytics"} onclick={() => section = "analytics"}>
        <span class="orbit-icon" use:obsidianIcon={"chart-no-axes-combined"}></span><span>Analytics</span>
      </button>
    </nav>
    <div class="orbit-nav-system">
      <p>System</p>
      <nav>
        <button class:active={section === "activity"} onclick={() => section = "activity"}>
          <span class="orbit-icon" use:obsidianIcon={"activity"}></span><span>Activity</span>
        </button>
      </nav>
    </div>
    <div class="orbit-nav-foot"><span class="orbit-status"></span>Local vault</div>
  </aside>

  <main class="orbit-main">
    <header class="orbit-page-header">
      <div>
        <h1>{section === "overview" ? "Command centre" : section === "projects" ? "Projects" : section === "analytics" ? "Historical analytics" : "Recent activity"}</h1>
        <p>{dateLabel}</p>
      </div>
      <button class="orbit-search" onclick={openSearch}>
        <span class="orbit-icon" use:obsidianIcon={"search"}></span><span>Search</span>
      </button>
    </header>

    {#if data.configErrors.length}
      <div class="orbit-alert" role="alert"><strong>Configuration needs attention.</strong> {data.configErrors[0].message}</div>
    {/if}

    {#if data.dataIssues?.length}
      <details class="orbit-panel">
        <summary>Data needs attention ({data.dataIssues.length})</summary>
        <ul>
          {#each data.dataIssues as issue}
            <li><button class="orbit-link" onclick={() => openPath(issue.path)}>{issue.path}</button> · {issue.field}: {issue.message}</li>
          {/each}
        </ul>
      </details>
    {/if}

    {#if section === "overview"}
      {#if data.todayFocus || data.todayPath}
        <section class="orbit-focus">
          <div>
            <p class="orbit-label">Today’s focus</p>
            <h2>{data.todayFocus || "Open today’s note to choose your primary outcome."}</h2>
          </div>
          {#if data.todayPath}
            <button class="orbit-primary" onclick={() => openPath(data.todayPath!)}>
              Open daily note <span class="orbit-icon" use:obsidianIcon={"arrow-right"}></span>
            </button>
          {/if}
        </section>
      {/if}

      <section class="orbit-metrics" aria-label="Vault metrics">
        {#each data.metrics.slice(0, 4) as metric}
          <article title={metric.description}>
            <span>{metric.label}</span>
            <strong>{metric.value ?? "Unknown"}</strong>
          </article>
        {/each}
      </section>

      <section class="orbit-panel orbit-attention">
        <div class="orbit-panel-head">
          <div class="orbit-title-with-icon">
            <span class="orbit-section-icon attention orbit-icon" use:obsidianIcon={"zap"}></span>
            <div><p class="orbit-label">Prioritised by transparent rules</p><h2>Needs your attention</h2></div>
          </div>
          <span class="orbit-count">{data.attention.length}</span>
        </div>
        {#if data.attention.length}
          <div class="orbit-list">
            {#each data.attention.slice(0, 6) as item}
              <button onclick={() => openPath(item.path)}>
                <span class="orbit-priority-dot" aria-hidden="true"></span>
                <span class="orbit-list-copy"><strong>{item.title}</strong><small>{item.reason} · Score {item.score}</small></span>
                <span class="orbit-kind">{item.kind}</span>
                <span class="orbit-chevron orbit-icon" use:obsidianIcon={"chevron-right"}></span>
              </button>
            {/each}
          </div>
        {:else}
          <div class="orbit-empty"><span class="orbit-icon" use:obsidianIcon={"circle-check"}></span><strong>Nothing urgent</strong><p>No configured rule currently requires attention.</p></div>
        {/if}
      </section>

      <div class="orbit-dashboard-grid">
        <section class="orbit-panel orbit-chart-panel">
          <div class="orbit-panel-head">
            <div><p class="orbit-label">Explicit daily log entries</p><h2>Weekly activity</h2></div>
          </div>
          <div class="orbit-chart" aria-label="Activity entries during the last seven days">
            {#each data.weeklyActivity as day, index}
              <div class="orbit-bar-column" title={`${day.date}: ${day.count} activity entries`}>
                <span class:today={index === data.weeklyActivity.length - 1} class="orbit-bar" style={`height: ${Math.max(6, (day.count / maxActivity) * 100)}%`}></span>
                <strong>{weekday(day.date)}</strong>
                <small>{day.count}</small>
              </div>
            {/each}
          </div>
        </section>

        <section class="orbit-panel">
          <div class="orbit-panel-head">
            <div><p class="orbit-label">Current work</p><h2>Active projects</h2></div>
            <button class="orbit-link" onclick={() => section = "projects"}>View all</button>
          </div>
          {#if data.projects.some((project) => project.status === "active")}
            <div class="orbit-projects">
              {#each data.projects.filter((project) => project.status === "active").slice(0, 5) as project}
                <button onclick={() => openPath(project.path)}>
                  <span class="orbit-project-icon orbit-icon" use:obsidianIcon={"folder"}></span>
                  <span><strong>{project.name}</strong><small>{project.area || "Active"}{project.dueDate ? ` · Due ${project.dueDate}` : ""} · {project.taskCount ? `${project.completedTaskCount ?? 0}/${project.taskCount} recorded tasks complete` : "No recorded tasks"}</small></span>
                  <span class="orbit-chevron orbit-icon" use:obsidianIcon={"chevron-right"}></span>
                </button>
              {/each}
            </div>
          {:else}
            <div class="orbit-empty"><span class="orbit-icon" use:obsidianIcon={"folder-plus"}></span><strong>No active projects</strong><p>Projects appear when their configured note status is active.</p></div>
          {/if}
        </section>
      </div>

      <section class="orbit-panel orbit-recent">
        <div class="orbit-panel-head"><div><p class="orbit-label">File events are not productivity claims</p><h2>Recently changed</h2></div><button class="orbit-link" onclick={() => section = "activity"}>Timeline</button></div>
        <div class="orbit-activity-row">
          {#each data.activity.slice(0, 6) as item}
            <button onclick={() => openPath(item.path)}><span class="orbit-dot {item.source}"></span><span><strong>{item.label}</strong><small>{item.source} · {relative(item.modified)}</small></span></button>
          {/each}
        </div>
      </section>
    {:else if section === "analytics"}
      <AnalyticsPage analytics={data.historicalAnalytics} {openPath} />
    {:else if section === "projects"}
      <section class="orbit-panel orbit-page-panel">
        <div class="orbit-panel-head"><div><p class="orbit-label">Source: configured project notes</p><h2>{data.projects.length} projects</h2></div></div>
        <div class="orbit-projects">
          {#each data.projects as project}
            <button onclick={() => openPath(project.path)}>
              <span class="orbit-project-icon orbit-icon" use:obsidianIcon={"folder"}></span>
              <span><strong>{project.name}</strong><small>{project.area || "No area"}{project.dueDate ? ` · Due ${project.dueDate}` : ""}</small></span>
              <span class="orbit-pill">{project.status}</span>
              <span class="orbit-chevron orbit-icon" use:obsidianIcon={"chevron-right"}></span>
            </button>
            <details>
              <summary>{project.taskCount ? `${project.completedTaskCount ?? 0}/${project.taskCount} recorded tasks complete` : "No recorded tasks"} · {project.relatedNotes?.length ?? 0} related notes</summary>
              {#if project.relatedNotes?.length}
                <ul>
                  {#each project.relatedNotes as path}
                    <li><button class="orbit-link" onclick={() => openPath(path)}>{path}</button></li>
                  {/each}
                </ul>
              {:else}
                <p>No related notes recorded.</p>
              {/if}
            </details>
          {/each}
        </div>
      </section>
    {:else}
      <section class="orbit-panel orbit-page-panel">
        <div class="orbit-panel-head"><div><p class="orbit-label">Modification timeline</p><h2>Recent vault changes</h2></div></div>
        <div class="orbit-timeline">
          {#each data.activity as item}
            <button onclick={() => openPath(item.path)}><span class="orbit-dot {item.source}"></span><span><strong>{item.label}</strong><small>{item.path}</small></span><time>{relative(item.modified)}</time></button>
          {/each}
        </div>
      </section>
    {/if}
  </main>

  <nav class="orbit-mobile-nav" aria-label="Orbit HQ mobile navigation">
    <button class:active={section === "overview"} onclick={() => section = "overview"}><span class="orbit-icon" use:obsidianIcon={"layout-dashboard"}></span>Overview</button>
    <button class:active={section === "projects"} onclick={() => section = "projects"}><span class="orbit-icon" use:obsidianIcon={"folder-kanban"}></span>Projects</button>
    <button class:active={section === "analytics"} onclick={() => section = "analytics"}><span class="orbit-icon" use:obsidianIcon={"chart-no-axes-combined"}></span>Analytics</button>
    <button class:active={section === "activity"} onclick={() => section = "activity"}><span class="orbit-icon" use:obsidianIcon={"activity"}></span>Activity</button>
  </nav>
</div>
