<script lang="ts">
  import {
    Button,
    Card,
    Checkbox,
    IconButton,
    MetricCard,
    ProgressBar,
    ProjectCard
  } from "../lib/orbit-ui/components";
</script>

<div class="orbit-ui component-states" data-theme="dark">
  <h1>Component states</h1>

  <section>
    <h2>Buttons</h2>
    <div class="row">
      <Button variant="primary" icon="plus">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button loading>Loading</Button>
      <Button disabled>Disabled</Button>
      <IconButton icon="settings" label="Settings" />
      <IconButton icon="grid" label="Selected grid view" selected />
    </div>
  </section>

  <section>
    <h2>Selection and progress</h2>
    <Card>
      <Checkbox label="Default task" />
      <Checkbox label="Completed task" checked />
      <Checkbox label="Disabled task" disabled />
      <ProgressBar value={42} label="42 percent complete" />
    </Card>
  </section>

  <section>
    <h2>Metrics</h2>
    <div class="metrics">
      <MetricCard label="Default" value="12" />
      <MetricCard label="Success" value="+8%" tone="success" />
      <MetricCard label="Warning" value="3" tone="warning" />
      <MetricCard label="Danger" value="1" tone="danger" />
    </div>
  </section>

  <section>
    <h2>Project card</h2>
    <div class="project">
      <ProjectCard
        title="Orbit HQ"
        description="Personal operating system"
        status="In progress"
        icon="orbit"
        completed={5}
        total={12}
        area="Personal"
        nextAction="Validate Kotlin/JS bridge"
      />
    </div>
  </section>
</div>

<style>
  .component-states { display: grid; min-height: 100vh; gap: var(--orbit-space-7); padding: var(--orbit-space-7); }
  h1 { font-size: var(--orbit-font-size-xl); }
  h2 { margin-bottom: var(--orbit-space-3); font-size: var(--orbit-font-size-md); }
  .row { display: flex; flex-wrap: wrap; gap: var(--orbit-space-3); }
  .metrics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--orbit-space-3); }
  .project { max-width: 22rem; }
  @container (max-width: 599px) {
    .component-states { padding: var(--orbit-space-4); }
    .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
