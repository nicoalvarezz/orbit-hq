# Orbit HQ

Orbit HQ is a local-first Obsidian command centre built with Kotlin/JS, Kotlin Coroutines/Flow, Svelte, TypeScript, and the official Obsidian API.

The current MVP reads existing vault metadata and presents today’s focus, deterministic attention items, TaskForge tasks, active projects, inbox counts, recent file changes, and historical health, activity, investment, and net-worth analytics. It contains no external service and performs no vault writes.

## Build

```bash
npm install
npm run build
npm test
npm run typecheck
```

See `docs/INSTALLATION.md` for private installation and mobile steps. See `docs/IMPLEMENTATION_PLAN.md` for implemented versus planned scope.
