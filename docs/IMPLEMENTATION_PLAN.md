# Implementation plan

This plan describes current evidence rather than the desired end state. A phase is complete only when its acceptance criteria are reproducible from source.

## Current status

| Phase | Status | Evidence / blocker |
|---|---|---|
| 0 — Discovery and current-data contracts | Complete | Audit/mapping documents plus templates and native Bases for every currently recorded entity schema |
| 1 — Kotlin/JS proof of concept | Complete | Reproducible tests/build, reactive adapter/bridge tests, real-vault compiled smoke, and installed-artifact readback; see [`PHASE_1_POC.md`](PHASE_1_POC.md) |
| 2 — Functional MVP | Partial | Overview, Projects list, Analytics, Activity, settings, responsive shell, relationships, and diagnostics exist; live host/mobile verification and richer project detail remain |
| 3 — Domain expansion | Not started | Keep domains hidden until real records and a useful projection exist |
| 4 — Agent observability | Not started | No observed-run contract is implemented |
| 5 — Analytics/intelligence | Partial | Historical charts exist; reviews, configurable widgets, and persisted insights do not |
| 6 — Polish | Ongoing | Manual desktop/mobile/accessibility/performance checks remain |

## Milestone 0A — reconcile source and artifacts — complete

Goal: make the repository, tests, generated bundle, and installed plugin describe the same implementation.

1. Preserve the current branch and untracked work.
2. Review the 2026-12-02 reset and the newer generated bundle/source-map evidence.
3. Recover or reimplement changes only through a reviewable source diff; do not promote minified JavaScript to canonical source.
4. Align Kotlin DTOs, TypeScript declarations, adapter, Svelte UI, and tests.
5. Run `npm test`, `npm run typecheck`, `npm run build`, and `git diff --check`.
6. Compare generated artifacts with any candidate installation before copying files.

Acceptance:

- all checks pass from a clean dependency install;
- `dist/` is reproducible from current source;
- no private vault record enters fixtures;
- source and installed behavior are explicitly versioned;
- rollback artifacts are verified before live installation.

All acceptance items passed on 2026-12-02. The installed artifacts now match `dist/`; the prior installed version remains in the existing vault-local recovery folder.

## Milestone 0B — complete current-data structures — complete

Goal: give every entity type backed by current authoritative records a matching creation template and native Base without normalizing owner records.

- added resource and area templates matching the existing property sets;
- added project, people, and area Bases;
- aligned Books.base with existing `created` and `cover` fields;
- verified 70 current records across projects, resources, books, people, and areas with zero template property-set mismatches;
- left all prospective ledgers and TaskForge relationships unchanged.

## Milestone 1 — revalidate the proof of concept

Goal: prove the mandated stack and reactive lifecycle independently of domain expansion.

- note count updates on create/delete;
- metadata changes update the relevant projection;
- Kotlin `StateFlow` emits JSON snapshots through callbacks;
- view close/plugin unload removes subscriptions, event refs, timers, Svelte roots, and coroutine scopes;
- bundle contains no Node/Electron/JVM runtime dependency;
- findings are documented without claiming physical-device testing.

## Milestone 2 — honest project detail

Goal: make one existing project materially more useful without migrating the vault.

- resolve explicit project links through Obsidian;
- preserve unassigned TaskForge tasks as unassigned;
- show recorded tasks and related source notes;
- add source-level diagnostics for invalid dates/statuses and unresolved links;
- omit completion when no denominator exists;
- test create/change/delete/rename and ambiguous-link behavior.

Owner confirmation is required before adding project links to real TaskForge lines.

## Milestone 3 — manual desktop/mobile verification

- Overview, Projects, Analytics, and Activity in dark/light themes;
- narrow split panes and common phone widths;
- touch targets, safe areas, orientation, virtual keyboard, and chart scrolling;
- offline reopen and plugin disable/enable;
- native Bases, Tasks, Templater, and Excalidraw regression check;
- midnight/date rollover;
- sync-generated event bursts.

Record devices and failures in [`MOBILE_COMPATIBILITY.md`](MOBILE_COMPATIBILITY.md).

## Later milestones

1. Read-only Knowledge library complementing existing Bases.
2. Work/Learning views only after a minimal approved capture contract exists.
3. Agent Operations only after versioned observed execution records exist.
4. Training, Finance, and Food only after real record workflows distinguish plans from completed facts.
5. Conflict-safe write actions as a separate reviewed project; no unrestricted shell execution.

## Phase 0 verification performed

- Targeted vault inventory and convention checks completed.
- The source/test mismatch discovered during Phase 0 was resolved in Milestone 0A.
- No business-note migration or owner-content rewrite was required for Phase 1.
