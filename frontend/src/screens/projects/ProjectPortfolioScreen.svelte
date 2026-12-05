<script lang="ts">
  import {
    Button,
    IconButton,
    MetricCard,
    PageHeader,
    ProjectCard
  } from "../../lib/orbit-ui/components";
  import type { OrbitIconName } from "../../lib/orbit-ui/icons/icons";

  export interface ProjectPortfolioModel {
    summary: Array<{ label: string; value: number }>;
    projects: Array<{
      id: string;
      title: string;
      description: string;
      status: string;
      statusTone: "accent" | "warning" | "danger" | "success";
      icon: OrbitIconName;
      completed: number;
      total: number;
      area: string;
      nextAction?: string;
      relatedNotes?: string[];
    }>;
  }

  let {
    model,
    theme = "dark",
    onOpenProject = () => {},
    onCreateProject = () => {},
    onOpenRelated = () => {},
    readOnly = false
  }: {
    model: ProjectPortfolioModel;
    theme?: "dark" | "light" | "auto" | "obsidian";
    onOpenProject?: (id: string) => void;
    onCreateProject?: () => void;
    onOpenRelated?: (path: string) => void;
    readOnly?: boolean;
  } = $props();

  let view = $state<"grid" | "list" | "columns">("grid");
  let activeOnly = $state(false);
  const visibleProjects = $derived(activeOnly
    ? model.projects.filter((project) => project.status === "In progress")
    : model.projects
  );
</script>

<div class="orbit-ui orbit-project-screen" data-theme={theme}>
  <div class="orbit-screen-content">
    <PageHeader title="Projects" icon="folder" subtitle="Manage your ideas, commitments and ongoing initiatives.">
      {#snippet action()}
        {#if !readOnly}<Button icon="plus" variant="primary" onclick={onCreateProject}>New project</Button>{/if}
      {/snippet}
    </PageHeader>

    <section class="orbit-summary-grid" aria-label="Project summary">
      {#each model.summary as metric}
        <MetricCard {...metric} />
      {/each}
    </section>

    <section aria-labelledby="projects-heading">
      <div class="orbit-project-toolbar">
        <h2 id="projects-heading">{activeOnly ? "Active projects" : "All projects"}</h2>
        <div class="orbit-view-actions">
          <IconButton icon="grid" label="Grid view" selected={view === "grid"} onclick={() => view = "grid"} />
          <IconButton icon="list" label="List view" selected={view === "list"} onclick={() => view = "list"} />
          <IconButton icon="columns" label="Column view" selected={view === "columns"} onclick={() => view = "columns"} />
          <IconButton
            icon="filter"
            label={activeOnly ? "Show all projects" : "Show active projects only"}
            selected={activeOnly}
            onclick={() => activeOnly = !activeOnly}
          />
        </div>
      </div>

      <div class:orbit-project-list={view === "list"} class:orbit-project-columns={view === "columns"} class="orbit-project-grid">
        {#each visibleProjects as project (project.id)}
          <ProjectCard {...project} onclick={() => onOpenProject(project.id)} />
        {:else}
          <p class="empty-projects">{activeOnly ? "No active projects in the configured project notes." : "No projects found in the configured project notes."}</p>
        {/each}
      </div>
      {#each visibleProjects.filter((project) => project.relatedNotes?.length) as project (project.id)}
        <details class="related-notes">
          <summary>{project.title}: {project.relatedNotes?.length} related notes</summary>
          <ul>{#each project.relatedNotes ?? [] as path}
            <li><button type="button" onclick={() => onOpenRelated(path)}>{path}</button></li>
          {/each}</ul>
        </details>
      {/each}
    </section>
  </div>
</div>

<style>
  .orbit-project-screen { min-height: 100%; }
  .orbit-screen-content {
    display: grid;
    width: min(100%, var(--orbit-content-max));
    margin-inline: auto;
    gap: var(--orbit-space-4);
    padding: var(--orbit-space-4);
  }
  .orbit-summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--orbit-space-2); }
  .orbit-project-toolbar {
    display: flex;
    min-height: var(--orbit-control-min);
    align-items: center;
    justify-content: space-between;
    gap: var(--orbit-space-3);
  }
  .orbit-project-toolbar h2 { font-size: var(--orbit-font-size-md); font-weight: var(--orbit-font-weight-semibold); }
  .orbit-view-actions { display: flex; align-items: center; }
  .orbit-project-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--orbit-space-2); margin-top: var(--orbit-space-2); }
  .orbit-project-grid.orbit-project-list { grid-template-columns: 1fr; }
  .orbit-project-grid.orbit-project-columns { grid-auto-flow: column; grid-auto-columns: minmax(272px, 1fr); overflow-x: auto; padding-bottom: var(--orbit-space-2); }
  .empty-projects { color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-sm); }
  .related-notes { margin-top: var(--orbit-space-2); color: var(--orbit-color-text-secondary); font-size: var(--orbit-font-size-sm); }
  .related-notes summary { min-height: var(--orbit-control-min); cursor: pointer; }
  .related-notes button { min-height: var(--orbit-control-min); border: 0; background: transparent; color: var(--orbit-color-accent); cursor: pointer; }

  @container (min-width: 600px) {
    .orbit-screen-content { gap: var(--orbit-space-3); padding: var(--orbit-space-4) var(--orbit-space-6); }
  }
  @container (min-width: 1024px) {
    .orbit-screen-content { padding: var(--orbit-space-8); }
    .orbit-project-grid:not(.orbit-project-list):not(.orbit-project-columns) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  @container (max-width: 599px) {
    .orbit-summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .orbit-project-grid { grid-template-columns: 1fr; }
  }
  @container (max-width: 389px) {
    .orbit-project-toolbar { align-items: flex-start; flex-direction: column; }
  }
</style>
