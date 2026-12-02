# Architectural decisions

## D-001 — The vault is the persistent source of truth

**Decision:** Markdown/YAML, links, Bases, and TaskForge remain authoritative. Orbit HQ keeps only rebuildable derived state in memory.

**Reason:** This preserves portability, offline behavior, synchronization independence, and recoverability without a second database.

## D-002 — Kotlin owns domain logic

**Decision:** Task parsing, project rules, metrics, attention scoring, validation, analytics, filtering, and dashboard state belong in Kotlin/JS. TypeScript remains an Obsidian adapter; Svelte remains presentation.

**Reason:** It satisfies the mandated architecture and prevents duplicated business rules.

## D-003 — Use a narrow JSON callback bridge

**Decision:** Export primitive DTO constructors and callback methods with `@JsExport`. Do not expose raw Kotlin collections or Flow to TypeScript.

**Reason:** JSON snapshots provide a stable interoperability boundary and keep coroutine lifecycle inside Kotlin.

## D-004 — Runtime is read-only until writes are separately proven

**Decision:** Current plugin behavior navigates and derives state but does not mutate notes.

**Reason:** TaskForge syntax, unrelated Markdown, mobile sync conflicts, and concurrent edits require stronger validation than the read path.

## D-005 — Plugin data owns interpretation settings

**Decision:** Vault paths, exclusions, agent folders, and attention weights live in Obsidian plugin data. Business records remain in notes.

**Reason:** Mappings can change without rewriting the vault. Each setting has one authority.

## D-006 — Preserve existing schemas and native Bases

**Decision:** Keep project, daily, resource, book, area, person, and content conventions. Orbit HQ complements native Bases rather than replacing them.

**Reason:** The existing vault already has functioning structures; a universal metadata form would create migration risk and semantic loss.

## D-007 — TaskForge is the sole current task source

**Decision:** Do not scan historical checkboxes across the vault by default.

**Reason:** Old daily and investigation checkboxes are authored history, not necessarily actionable tasks.

## D-008 — Privacy filtering occurs before indexing

**Decision:** `_Private`, credentials, templates/instructions, recovery data, and configured exclusions must be filtered before metadata/content conversion.

**Reason:** Hiding a screen is not a security boundary and does not prevent sensitive data from entering derived state.

## D-009 — Native SVG before a chart dependency

**Decision:** Continue with native SVG while chart needs remain modest.

**Reason:** It minimizes bundle size and gives direct control over responsiveness and accessibility.

## D-010 — Source/artifact divergence blocks deployment

**Decision:** Do not rebuild over or reinstall the current plugin until source, tests, `dist/`, and the installed artifact are reconciled.

**Reason:** The installed/generated bundle contains behavior that is absent from current source after a recorded reset. A build from current source would not reproduce the installed plugin.

**Resolution:** Reconciled on 2026-12-02. Fresh source tests/build pass and installed artifacts now equal `dist/`. Keep this gate for future divergence.
