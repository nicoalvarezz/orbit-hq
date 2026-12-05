<script lang="ts">
  import Checkbox from "./Checkbox.svelte";

  let {
    tasks,
    onToggle
  }: {
    tasks: Array<{ id: string; label: string; completed?: boolean; disabled?: boolean }>;
    onToggle?: (id: string, completed: boolean) => void;
  } = $props();
</script>

<div class="orbit-task-list">
  {#each tasks as task (task.id)}
    <Checkbox
      label={task.label}
      checked={task.completed}
      disabled={task.disabled}
      onchange={(completed) => onToggle?.(task.id, completed)}
    />
  {/each}
</div>

<style>
  .orbit-task-list { display: grid; }
</style>
