# Orbit HQ

Orbit HQ is a local-first Obsidian command centre built with Kotlin/JS, Kotlin Coroutines/Flow, Svelte, TypeScript, and the official Obsidian API.

It reads existing vault metadata and presents today’s focus, deterministic attention items, tasks, active projects, inbox counts, recent file changes, and historical health, activity, investment, and net-worth analytics. It contains no external service, transmits no vault data, and performs no vault writes.

> **Development status — 2026-12-02:** the post-reset source/artifact divergence has been repaired. Tests, type-check, production build, real-vault compiled-bridge smoke, and installed-artifact readback pass. Live Obsidian desktop and physical-mobile checks remain manual.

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
- [`docs/AUDIT.md`](docs/AUDIT.md) — Phase 0 audit and current repository integrity status
- [`docs/DESIGN.md`](docs/DESIGN.md) — visual system and responsive behavior
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — boundaries, lifecycle, and design decisions
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) — phases, evidence, and next milestones
- [`docs/PHASE_1_POC.md`](docs/PHASE_1_POC.md) — proof-of-concept implementation and verification
- [`docs/DATA_CONTRACTS.md`](docs/DATA_CONTRACTS.md) — indexed data and analytics semantics
- [`docs/MOBILE_COMPATIBILITY.md`](docs/MOBILE_COMPATIBILITY.md) — mobile restrictions and manual checks
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — architectural decision record
