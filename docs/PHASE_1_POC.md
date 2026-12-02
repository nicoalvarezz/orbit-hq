# Phase 1 — Kotlin/JS proof of concept

Status: complete and reproducible from source on 2026-12-02.

## Proven data path

```text
Obsidian Vault + MetadataCache
  → VaultIndexAdapter (TypeScript)
  → NoteInput primitive/JSON DTO
  → OrbitDashboard (Kotlin/JS)
  → MutableStateFlow note/config state
  → DashboardService (Kotlin)
  → JSON dashboard snapshot callback
  → OrbitStore (TypeScript/Svelte store)
  → App.svelte inside OrbitView ItemView
```

| Requirement | Evidence |
|---|---|
| Kotlin/JS compilation | `:core:jsBrowserProductionLibraryDistribution` passes |
| Kotlin/TypeScript interoperability | Exported `NoteInput`, `ConfigInput`, and `OrbitDashboard`; generated Kotlin module consumed by Vite |
| Svelte in an Obsidian ItemView | `OrbitView` mounts and unmounts `App.svelte` |
| Real metadata adapter | `VaultIndexAdapter` uses `Vault`, `MetadataCache`, cached reads, and host link resolution |
| Kotlin domain processing | Task parsing, project discovery, validation, attention, metrics, and analytics execute in Kotlin |
| Flow-powered state | Notes/configuration are `MutableStateFlow`; combined state is collected in a cancellable scope |
| Svelte subscription | `OrbitStore` subscribes to JSON callbacks and updates a Svelte readable store |
| Reactive file changes | Metadata/create/delete/rename events issue per-path upserts/removals; automated create/delete and bridge state tests pass |
| Lifecycle cleanup | Adapter timers/event refs, bridge jobs/scope, Svelte component, and ItemView leaves have explicit cleanup |
| Installable bundle | Vite emits `main.js`, `manifest.json`, and `styles.css`; installed bytes equal `dist/` |

The UI now displays the number of authorized indexed notes. It is intentionally not labelled as the total vault size because private, credential, template, instruction, and configured paths are excluded before indexing.

## Interoperability approach

`@JsExport` exposes a narrow API composed of strings, numbers, arrays, callbacks, and classes with exportable constructor properties. Frontmatter and relationship context enter Kotlin as JSON. Immutable dashboard snapshots leave Kotlin as JSON.

Raw `Flow`, Kotlin collections, domain models, and Obsidian objects do not cross the boundary. Structured frontmatter is preserved by TypeScript; Kotlin extracts scalar properties it currently understands without failing when arrays/objects are present.

This keeps generated Kotlin runtime details out of Svelte and allows the bridge contract to be tested independently.

## Reactive behavior

- Initial index: one authorized Markdown scan at adapter start.
- Incremental updates: 120ms per-path debounce for metadata and file events.
- Create/change: one `upsertNote`.
- Delete/rename: remove the previous path; queue the new path when applicable.
- Metadata resolution: relationships are re-resolved while unchanged task/daily content is reused from a bounded per-file cache.
- State: Kotlin replaces immutable note maps and emits distinct dashboard snapshots.
- Cleanup: pending timers, caches, event references, subscriptions, jobs, and coroutine scope are released.

The new Phase 1 regression tests exercise adapter create/delete delivery and Kotlin note-count changes after upsert/remove.

## Verification results

| Check | Result |
|---|---|
| `npm test` | Pass — 40 TypeScript tests and Kotlin aggregate task |
| Forced `:core:jsBrowserTest --rerun-tasks` | Pass — 25 tests, 0 failures/errors/skips |
| `npm run typecheck` | Pass — 0 errors, 0 warnings |
| `npm run build` | Pass |
| `git diff --check` | Pass |
| Runtime dependency scan | Only `require("obsidian")`; no fetch/XHR/WebSocket, Node filesystem, Electron, child process, or remote asset runtime |
| Installed artifact readback | Exact SHA-256 match with all three `dist/` artifacts |

Production artifacts:

- `dist/main.js`: 487,408 bytes; gzip estimate 151.72 kB
- `dist/styles.css`: 20,703 bytes; gzip estimate 3.98 kB
- `dist/manifest.json`: 215 bytes
- source map: 2,703,962 bytes; generated for development and not installed

Installed `main.js` SHA-256: `61f9835bed853a8e6dbe7fe5398ff1bbf5291aace9c08c4770e4d37ac52585cd`.

## Real-vault compiled bridge smoke

A temporary local script passed authorized metadata plus only TaskForge/daily content to the freshly compiled Kotlin module. It did not persist vault data or copy records into fixtures.

Observed:

- 102 scoped notes in the smoke input;
- 3 project hubs;
- 5 open and 19 completed authoritative tasks;
- 18 historical series;
- 0 projected data issues;
- reactive project count changed 3 → 2 after `removeNote` without bridge restart.

This validates the compiled bridge against real data, not the live Obsidian host UI.

## Mobile/runtime assessment

The production manifest retains `isDesktopOnly: false`. Runtime code uses Obsidian APIs and browser-compatible Kotlin/JS; development-only Node scripts are not bundled. All required assets are local.

Not verified:

- launching/reloading the plugin in Obsidian desktop;
- rendering or interaction on a physical phone;
- suspend/resume and cross-device sync event behavior;
- physical-device midnight, timezone-change, and suspend/resume behavior;
- live-host settings-triggered reindex behavior.

Automated follow-up coverage verifies that the Kotlin bridge recalculates after a date update and that the adapter completely rebuilds the authorized index after mappings change. `OrbitStore` schedules local-date advancement just after midnight, and settings persistence schedules a debounced full refresh.

Build success and a manifest flag are not physical-device verification. Use [`MOBILE_COMPATIBILITY.md`](MOBILE_COMPATIBILITY.md) for the manual checklist.

## Recovered source integrity

The post-reset source divergence is resolved. Exact TypeScript/Svelte sources were recovered from the generated Vite source map. Kotlin behavior and lost tests were reconstructed from the readable Kotlin build output, existing test sources, contracts, and historical report, then validated with a fresh compile rather than copied from minified JavaScript.

The newly generated and installed artifacts now match current source behavior. The prior installed artifacts remain available in the existing vault-local recovery folder.
