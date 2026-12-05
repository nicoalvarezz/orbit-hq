---
name: orbit-obsidian-development
description: Preserve Orbit HQ architecture and Obsidian desktop/mobile compatibility whenever changing plugin lifecycle, vault adapters, settings, commands, views, Kotlin/JS interop, production screen wiring, or any code importing Obsidian. Use for integration tasks even when they are described as simple frontend or data changes. Keep local-first read-only behavior, supported APIs, cleanup, and the primitive DTO/JSON boundary intact.
---

# Orbit Obsidian development

Integrate with the host without leaking host concerns into the domain or presentation layers.

## Load only what the task needs

1. Always read `AGENTS.md` and `docs/ARCHITECTURE.md`.
2. For bridge changes, inspect `core/src/jsMain/kotlin/orbit/hq/interop/OrbitBridge.kt`, `plugin/src/adapters/kotlin/OrbitStore.ts`, and DTO type declarations.
3. For vault changes, inspect `VaultIndexAdapter.ts`, settings, and relevant adapter tests.
4. For view changes, inspect `OrbitView.ts`, the production Svelte composition, and `docs/ORBIT_UI.md`.
5. Read the Kotlin domain service/model involved; do not broaden context to unrelated vault data.

## Architectural boundaries

- Keep Obsidian API imports in `plugin/`.
- Keep shared presentation under `frontend/` independent of Obsidian. Pass callbacks and serialisable view models into Svelte.
- Keep business rules in common Kotlin. It must not import Obsidian, Svelte, DOM, Node, Electron, JVM, or filesystem APIs.
- Cross Kotlin/TypeScript with primitives, arrays, exported DTOs, and JSON snapshots. Never expose raw Kotlin collections, domain objects, or `Flow`.
- Keep runtime local-only and mobile-safe: no Node built-ins, direct filesystem, shell, HTTP server, remote asset, or hosted service.
- Treat existing vault data as read-only unless a separately reviewed action explicitly authorises writes.

## Lifecycle workflow

1. Identify ownership for every event reference, subscription, timer, Svelte mount, coroutine job, and cache.
2. Register through supported Obsidian lifecycle APIs where available.
3. Debounce only where event bursts require it and clear pending work on unload.
4. Unmount views, unsubscribe stores, dispose adapters, cancel jobs/scopes, and detach owned leaves.
5. Ensure updates after rename/delete cannot retain stale paths.
6. Keep desktop and mobile code paths identical unless an Obsidian-supported capability check requires a branch.

## Production UI integration

Adapt real dashboard snapshots to approved Orbit UI components. Keep deterministic fixtures in preview/test code. Never replace a live vault integration with mock data, add fictional production metrics, or move business decisions into Svelte.

## Validation

```bash
npm test
npm run typecheck
npm run build
```

When presentation changes, also invoke the Orbit UI design and review workflows. Record desktop Obsidian lifecycle verification and physical-mobile verification separately; browser tests do not satisfy either gate.

Stop and request approval before vault writes, a new runtime service, a boundary change, or an unsupported Obsidian API workaround.
