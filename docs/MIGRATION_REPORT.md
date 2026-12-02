# Migration execution report — 2026-12-02

> **Source-integrity history:** this report records a build produced before a repository reset recorded at 21:57 UTC on 2026-12-02. The temporary source/artifact divergence was later repaired. Fresh tests, type-check, build, real-vault compiled smoke, and installed-artifact readback now pass; see [`PHASE_1_POC.md`](PHASE_1_POC.md).

## Scope and actual data changes

Read VAULT_AUDIT, VAULT_MAPPING, DATA_CONTRACTS and MIGRATION_PLAN first. No project or domain ledger was invented to populate a dashboard. No notes were moved/deleted. Existing author text, links, tags, native Bases, task source and unrelated plugin settings remain unchanged.

| Entity | Existing business notes migrated |
|---|---:|
| Project | 0 — all 3 hubs already compatible |
| Task | 0 — TaskForge unchanged |
| Daily history | 0 — only today's required Activity log appended |
| Resource / book | 0 — existing kind/status preserved |
| Training / finance / food / work | 0 — no safe historical reinterpretation justified |
| Template | 1 — Project.md start-date literal only |

Additional operational edits: vault root AGENTS gains canonical-contract/privacy instructions; course AGENTS corrects a stale Excalidraw-installation statement without claiming rendering works; a Machine output README and explicit JSON migration plan were created; today's Activity gains the audit trail. Repository source/documentation changes are reported separately after integration verification.

## Migration execution evidence

Development-time tool: `scripts/vault-data.mjs`.

Plan: vault-local `Machine/Outputs/2026-12-02 Orbit HQ vault integration/migration-plan.json`.

Commands run from the repository:

```sh
node scripts/vault-data.mjs --plan '/Users/nico/Documents/GoogleDrive/Obsidian/orbital/Machine/Outputs/2026-12-02 Orbit HQ vault integration/migration-plan.json'
node scripts/vault-data.mjs --plan '/Users/nico/Documents/GoogleDrive/Obsidian/orbital/Machine/Outputs/2026-12-02 Orbit HQ vault integration/migration-plan.json' --apply
node scripts/vault-data.mjs --plan '/Users/nico/Documents/GoogleDrive/Obsidian/orbital/Machine/Outputs/2026-12-02 Orbit HQ vault integration/migration-plan.json' --audit
```

Dry-run: planned 1, changed 1. Apply: changed 1. Repeat audit: changed 0, unchanged 1 (idempotent).

Before SHA256: `12dbca715b2bb2c5607045f15cbd32e2591898206ec215632025fa833301b9dd`.
After SHA256: `3b28a8d474b3300d7f28a4473788803b70631434fa12041e70880bbc82ca85ee`.

Exact byte replacement and unchanged Markdown body verified against recovery bytes. Recovery backup hash matches the original hash. Directory permissions 0700, backup and manifest permissions 0600. Recovery contains only the non-sensitive template, not private or financial/work notes.

Pre/post authorized inventory comparison: no baseline file missing; four baseline paths changed, exactly root AGENTS, course AGENTS, today's daily note, and Project template. New Machine output/recovery files are additive. Existing projects/resources/tasks/measurements and Bases remain byte-identical. Original authorized inventory is held in local scratch, not committed to this repository.

Tool tests: 26 tests passed after a parent-added credential-boundary regression was first observed failing and then fixed. Tests cover dry-run, diff, apply/idempotency/rollback, invalid/excluded paths, stale source/rollback, concurrent modification, symlinks, backup damage and BOM/CRLF/body preservation. Atomicity is per-file, not a multi-file transaction; a small race after final hash check is not an OS-level compare-and-swap guarantee. No runtime Node dependency is introduced.

## Template rollback

From the repository, using the unchanged plan:

```sh
node scripts/vault-data.mjs --plan '/Users/nico/Documents/GoogleDrive/Obsidian/orbital/Machine/Outputs/2026-12-02 Orbit HQ vault integration/migration-plan.json' --rollback '/Users/nico/Documents/GoogleDrive/Obsidian/orbital/Machine/migration-recovery/732cff732267125e8a741187ace1530adab4385c6c254f9bfb1d2618af24a7d3/manifest.json'
```

Rollback refuses subsequent template edits. Do not overwrite conflicts; inspect manually. Instruction/log changes are separate exact patches, not part of template rollback. Do not reset the entire vault or repository. Recovery tests exercised restoration on scratch fixtures, not a destructive rollback of the live vault.

## Plugin verification

### Implemented changes

- `core/.../Models.kt`: NoteContext and source diagnostics, source-line/project associations on tasks, derived project task counts/completion/related notes, nullable unavailable metrics.
- `core/.../Services.kt` and `DateSupport.kt`: real calendar-date guards, fenced-example exclusion, nested task-link inheritance, unambiguous nearest project-folder membership, project status/date diagnostics, missing task source represented as unknown rather than zero.
- `core/src/jsMain/.../OrbitBridge.kt`: optional backward-compatible relationships JSON and resilient scalar extraction from typed frontmatter JSON. Arrays/objects no longer discard unrelated scalar metadata.
- `plugin/src/adapters/obsidian/{dto,VaultIndexAdapter}.ts`: pre-read exclusions, host-resolved metadata/task links, ambiguous basename diagnostics, non-secret content-read failures, lifecycle-safe delayed updates, metadata-resolved relationship refresh with unchanged-content reuse, correct metadata listener cleanup.
- `plugin/src/types/{core.d.ts,dashboard.ts}`: DTO boundary aligned with derived project fields, diagnostics and nullable metric values.
- `frontend/src/App.svelte`: Unknown metric label, actionable source-linked data diagnostics, recorded task summaries, and expandable related-note links in Projects. No task mutation or separate parsing layer in UI.
- Regression fixtures/tests in `tests/{adapter,vault-index,home,vault-data}.test.ts`, common Kotlin ServicesTest and JS OrbitBridgeTest. No private vault records were committed as fixtures.

Architecture remains Kotlin/JS + Coroutines/Flow + JSON bridge + TypeScript host adapter + Svelte. No backend/server/external database or new runtime dependency was introduced.

### Actual commands and results

| Check | Result |
|---|---|
| `npm test` | Pass: Kotlin aggregate task plus 40 TypeScript tests in 4 files |
| `./gradlew :core:jsBrowserTest --rerun-tasks` | Fresh pass: 25 tests, 0 failures/errors/skips, parsed from JUnit XML |
| `npm run typecheck` | Pass: 0 errors, 0 warnings |
| `npm run build` | Pass: Kotlin production library and Vite plugin |
| `git diff --check` | Pass |
| Real-vault compiled bridge smoke | Pass: 3 active projects; 12 related course notes; 24 authoritative tasks (5 open, 19 completed); 4 past due/scheduled; 0 inbox; today's note/focus found; 18 historical series; 0 YAML errors and 0 projected diagnostics |
| Reactive bridge remove/upsert | Pass: project count 3→2→3 without restarting bridge |
| Installed artifact readback | Pass: main.js, styles.css and manifest.json equal production dist bytes |

The real-vault smoke parsed YAML locally with Ruby Psych and passed authorized metadata plus only daily/task content to the compiled Kotlin bridge in memory. It did not persist financial values, copy work prose into fixtures, exercise live Obsidian APIs, or pretend to be a UI test. Host relationship/event behavior is covered by adapter tests with an emulated host; desktop/mobile checks remain manual.

Production artifacts: `dist/main.js` 487408 bytes; `dist/styles.css` 20703 bytes; `dist/manifest.json` 215 bytes; source map generated but not installed. Bundle inspection found only `require("obsidian")`; manifest retains `isDesktopOnly: false`. This supports runtime portability but does not establish phone behavior.

Nonblocking build notices: existing Gradle deprecations toward Gradle 10 and Vite using default Svelte configuration. No new dependencies, commits, pushes or releases. Version remains 0.2.2: this is a local development build, not a published release.

### Deployment and recovery

After the verified build, the existing `npm run install:local` script was run with ORBIT_VAULT_PATH set to the authorized vault. Only `.obsidian/plugins/orbit-hq/{main.js,manifest.json,styles.css}` were copied. No plugin settings, enabled-plugin lists or synchronization settings changed. The previous three artifacts were hash-verified in vault-local `Machine/migration-recovery/orbit-hq-plugin-2026-12-02/`, owner-only permissions, with `manifest-recovery.json` containing original hashes. The current `main.js` SHA-256 is `61f9835bed853a8e6dbe7fe5398ff1bbf5291aace9c08c4770e4d37ac52585cd`.

Reload Orbit HQ or restart Obsidian to load the new artifact; no live application reload or visual check was performed. To roll back the installed plugin, close/reload the plugin only after copying those three recovery artifacts to the same installed directory and verifying each original hash against manifest-recovery.json. Do not copy the recovery manifest as the plugin manifest. Source changes remain uncommitted on `clean_up`; inspect/invert only this task's diff rather than using a destructive reset.

### Remaining gaps and unverified behavior

- Live Obsidian desktop rendering, mobile touch/layout/offline behavior, startup event races, cross-device sync conflicts, native template rendering, Excalidraw rendering and Bases/Tasks visual checks are unverified. Existing note bodies, links and Base files were preserved, not re-rendered by this task.
- Automatic local-date rollover and settings-triggered complete reindexing now have regression coverage. Live suspend/resume, timezone-change, and host-settings behavior remain unverified.
- Current TaskForge contains no explicit project links, so its tasks correctly remain unassigned. No domain/priority inference or task-line rewriting was performed. Per-note domain inheritance and domain/priority filters are not implemented.
- Portfolio retains active/paused/completed; planning/blocked/archived lifecycle expansion is deferred. Full individual-project tabs, milestone/blocker health rules, next-action evidence and separate Work/Knowledge/Learning screens are not built.
- Data diagnostics are deliberately limited, without severity categories, comprehensive property-type/unit checks, duplicate-run validation or prospective-schema validation. The generic metadata index is not an implemented domain ledger.
- Financial analytics remain existing Double-based indicative snapshots, not exact transaction accounting; no financial movement, tax logic or live valuations were added.
- Training, finance, food, personal and agent-run/insight contracts are prospective; no new speculative templates or historical records were created. Existing workflows remain intact.
- Local repo documentation links in the vault are Mac-only; repository docs are not automatically available on mobile. The preserved course PDF links remain Downloads-local.
- Path/filename-based credential filtering is conservative and is not a security sandbox. No change was made to Sync, sharing, partner access or external processing permissions.

Next milestone: manually exercise the installed project-focused build on desktop/mobile, confirm a small set of explicit real task-project relationships, then extend project detail and validation before implementing conflict-safe TaskForge capture/mutation.

### Approved current-data structure follow-up

After owner approval, the vault schema was completed only for entity types with current authoritative records:

- added `Resource.md` and `Area.md` creation templates;
- added native `Projects.base`, `People.base`, and `Areas.base` views;
- exposed existing `created` and `cover` book properties in `Books.base`;
- updated the Project template body to the owner-approved Objective/Motivation/Scope/Definition of done/Current focus/Milestones/Risks and blockers/Related projects/Retrospective structure with a dynamic title;
- added the approved project metadata fields to the template and all three existing project hubs, filling only owner-supplied Orbit HQ values and leaving other projects blank;
- updated the applicable folder/template instructions.

Validation found 3 projects, 38 resources, 25 books, 1 person, and 3 area hubs. Every record matched its corresponding template property set. All new/updated templates and Base files parsed as YAML. No business-note body, frontmatter value, task, relationship, domain ledger, or prospective record was created or modified.
