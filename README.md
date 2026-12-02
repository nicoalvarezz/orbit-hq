# Orbit HQ

Orbit HQ is a local-first Obsidian command centre built with Kotlin/JS, Kotlin Coroutines/Flow, Svelte, TypeScript, and the official Obsidian API.

It reads existing vault metadata and presents today’s focus, deterministic attention items, tasks, active projects, inbox counts, recent file changes, and historical health, activity, investment, and net-worth analytics. It contains no external service, transmits no vault data, and performs no vault writes.

## Conventions

Orbit HQ is an opinionated dashboard rather than a universal metadata engine. Folder and task-file locations are configurable, while the historical analytics properties documented in [`docs/DATA_CONTRACTS.md`](docs/DATA_CONTRACTS.md) are currently fixed. The defaults reflect the original vault workflow and should be changed in the plugin settings for other vaults.

## Build

```bash
npm install
npm run build
npm test
npm run typecheck
```

Requirements are JDK 21+ and Node.js 22+.

## Documentation

- [`docs/INSTALLATION.md`](docs/INSTALLATION.md) — installation and local development
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — boundaries, lifecycle, and design decisions
- [`docs/DATA_CONTRACTS.md`](docs/DATA_CONTRACTS.md) — indexed data and analytics semantics
- [`docs/MOBILE_COMPATIBILITY.md`](docs/MOBILE_COMPATIBILITY.md) — mobile restrictions and manual checks
