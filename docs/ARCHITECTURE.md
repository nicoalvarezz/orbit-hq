# Architecture

```text
Obsidian Vault + MetadataCache
  → VaultIndexAdapter (TypeScript)
  → NoteInput primitive DTOs
  → OrbitDashboard (Kotlin/JS)
  → MutableStateFlow index + configuration
  → DashboardService (Kotlin)
  → JSON dashboard snapshots
  → OrbitStore (TypeScript/Svelte store)
  → Svelte ItemView
```

The TypeScript adapter is the only layer aware of Obsidian. Kotlin owns task parsing, configuration validation, metrics, project discovery, attention scoring, sorting, and dashboard state. Svelte owns presentation.

## Reactivity and lifecycle

Initial indexing happens when the plugin loads. Obsidian `metadataCache.changed` and vault create/delete/rename events are debounced per path and translated into Kotlin `upsertNote`/`removeNote` calls. A debounced complete refresh runs after interpretation settings change so newly included sources and content mappings are applied. The bridge combines note, configuration, and local-date `StateFlow` inputs; `OrbitStore` advances the date just after local midnight. A callback subscription emits serialised immutable state. The adapter unregisters event references and clears timers; the store clears its rollover timer; the view unmounts Svelte; the bridge cancels jobs and its coroutine scope.

Current MVP recalculates the small dashboard projection after an indexed record changes. It does not reread the whole vault. Selective metric dependency graphs are deferred until profiling shows they are needed.

## Interoperability

`@JsExport` exposes `NoteInput`, `ConfigInput`, and `OrbitDashboard`. Arrays and primitives cross the boundary; maps, domain classes, and Flow do not. Frontmatter enters Kotlin as JSON, and dashboard state leaves as JSON. Kotlin runtime, coroutines, and serialization are bundled by Vite into `main.js`.

## Design principles

- The legacy plugin shell uses Obsidian theme and semantic colour variables. Adopted Orbit UI screens use the approved dark palette in dark mode, with an inferred light compatibility theme; the plugin ships no remote assets.
- The interface uses a compact application shell, accessible empty states, and source-note links rather than a card-heavy administration layout.
- Desktop uses an internal sidebar, medium panes collapse it to icons, and phone-sized panes use stacked content with bottom navigation.
- Primary touch targets are at least 44px. Essential actions do not depend on hover or keyboard input.
- Motion is non-essential and disabled when `prefers-reduced-motion` is active.

## Decisions

1. **One Kotlin/JS browser target.** No additional multiplatform target currently serves the product.
2. **JSON callback bridge.** Raw Flow and Kotlin collections are not stable TypeScript contracts, so inputs use exported DTOs and output uses JSON snapshots.
3. **Native SVG charts.** The analytics UI avoids a chart dependency and its associated bundle and accessibility costs.
4. **Plugin data owns mappings.** Notes remain the source of business data; Obsidian plugin settings define how Orbit HQ interprets them.
5. **Read-only runtime.** Capture and mutation remain out of scope until conflict-safe, convention-preserving writes are designed and tested.
6. **Modification events are labelled honestly.** They are “recently changed,” not inferred productivity.
7. **Opinionated but editable paths.** Folder and task-file defaults provide an initial workflow while remaining configurable.

## Repository integrity note

A post-build reset caused a temporary source/artifact divergence on 2026-12-02. It has been repaired and verified with fresh tests, build, compiled-bridge smoke, and installed-artifact readback. See [`PHASE_1_POC.md`](PHASE_1_POC.md).
