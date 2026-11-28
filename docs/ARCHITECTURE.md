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

Initial indexing happens once when the plugin loads. Obsidian `metadataCache.changed` and vault create/delete/rename events are debounced per path and translated into Kotlin `upsertNote`/`removeNote` calls. Kotlin combines note, configuration, and date `StateFlow` inputs. A callback subscription emits serialised immutable state. The adapter unregisters event references and clears timers; the view unmounts Svelte; the bridge cancels jobs and its coroutine scope.

Current MVP recalculates the small dashboard projection after an indexed record changes. It does not reread the whole vault. Selective metric dependency graphs are deferred until profiling shows they are needed.

## Interoperability

`@JsExport` exposes `NoteInput`, `ConfigInput`, and `OrbitDashboard`. Arrays and primitives cross the boundary; maps, domain classes, and Flow do not. Frontmatter enters Kotlin as JSON, and dashboard state leaves as JSON. Kotlin runtime, coroutines, and serialization are bundled by Vite into `main.js`.
