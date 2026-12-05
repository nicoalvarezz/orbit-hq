<script lang="ts">
  import type { Readable } from "svelte/store";
  import type { DashboardState } from "../../plugin/src/types/dashboard";
  import { obsidianIcon } from "./actions/icon";
  import AnalyticsPage from "./pages/AnalyticsPage.svelte";
  import HomeDashboardScreen from "./screens/home/HomeDashboardScreen.svelte";
  import ProjectPortfolioScreen from "./screens/projects/ProjectPortfolioScreen.svelte";
  import WealthScreen from "./screens/wealth/WealthScreen.svelte";
  import { homeModel, portfolioModel } from "./screens/productionModels";

  let { dashboardStore, openPath, openSearch, openSettings }: {
    dashboardStore: Readable<DashboardState>;
    openPath: (path: string) => void;
    openSearch: () => void;
    openSettings: () => void;
  } = $props();

  const data = $derived($dashboardStore);
  const home = $derived(homeModel(data));
  const portfolio = $derived(portfolioModel(data));
  let section = $state<"overview" | "projects" | "wealth" | "analytics" | "activity">("overview");
  const relative = (timestamp: number) => {
    const minutes = Math.max(0, Math.round((Date.now() - timestamp) / 60000));
    if (minutes < 1) return "now";
    if (minutes < 60) return `${minutes}m`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
    return `${Math.floor(minutes / 1440)}d`;
  };
  function navigate(id: string) {
    if (id === "projects" || id === "analytics" || id === "activity" || id === "wealth") section = id;
    else openPath(id);
  }
  function homeAction(action: string) {
    if (action === "search") openSearch();
    if (action === "daily-note" && data.todayPath) openPath(data.todayPath);
  }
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
      <button class:active={section === "wealth"} onclick={() => section = "wealth"}>
        <span class="orbit-icon" use:obsidianIcon={"wallet"}></span><span>Wealth</span>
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

  <main class="orbit-main" class:orbit-live-screen={section === "overview" || section === "projects" || section === "wealth"}>
    {#if section === "analytics" || section === "activity"}
      <header class="orbit-page-header">
        <div><h1>{section === "analytics" ? "Historical analytics" : "Recent activity"}</h1></div>
        <button class="orbit-search" onclick={openSearch}>
          <span class="orbit-icon" use:obsidianIcon={"search"}></span><span>Search</span>
        </button>
      </header>
    {/if}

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
      <HomeDashboardScreen model={home} theme="auto" readOnly onNavigate={navigate} onAction={homeAction} />
    {:else if section === "projects"}
      <ProjectPortfolioScreen model={portfolio} theme="auto" readOnly onOpenProject={openPath} onOpenRelated={openPath} />
    {:else if section === "wealth"}
      <WealthScreen analytics={data.historicalAnalytics} theme="auto" {openPath} />
    {:else if section === "analytics"}
      <AnalyticsPage analytics={data.historicalAnalytics} {openPath} />
    {:else}
      <section class="orbit-panel orbit-page-panel">
        <div class="orbit-panel-head"><div><p class="orbit-label">Modification timeline</p><h2>Recent vault changes</h2></div></div>
        <div class="orbit-timeline">
          {#each data.activity as item}
            <button onclick={() => openPath(item.path)}><span class="orbit-dot {item.source}"></span><span><strong>{item.label}</strong><small>{item.path}</small></span><time>{relative(item.modified)}</time></button>
          {:else}
            <p class="orbit-empty">No recent changes recorded.</p>
          {/each}
        </div>
      </section>
    {/if}
  </main>

  <nav class="orbit-mobile-nav" aria-label="Orbit HQ mobile navigation">
    <button class:active={section === "overview"} onclick={() => section = "overview"}><span class="orbit-icon" use:obsidianIcon={"layout-dashboard"}></span>Overview</button>
    <button class:active={section === "projects"} onclick={() => section = "projects"}><span class="orbit-icon" use:obsidianIcon={"folder-kanban"}></span>Projects</button>
    <button class:active={section === "wealth"} onclick={() => section = "wealth"}><span class="orbit-icon" use:obsidianIcon={"wallet"}></span>Wealth</button>
    <button class:active={section === "analytics"} onclick={() => section = "analytics"}><span class="orbit-icon" use:obsidianIcon={"chart-no-axes-combined"}></span>Analytics</button>
    <button class:active={section === "activity"} onclick={() => section = "activity"}><span class="orbit-icon" use:obsidianIcon={"activity"}></span>Activity</button>
  </nav>
</div>
