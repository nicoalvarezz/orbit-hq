# Orbit HQ data contracts

Version 1 — shared specification, 2026-12-02. Markdown/YAML is authoritative; Orbit HQ is a local read-only projection. This document replaces the previously missing README target. See VAULT_MAPPING for existing paths and MIGRATION_REPORT for the verified implementation boundary. Examples are illustrative, not personal history.

## Layers and compatibility

Obsidian `Vault`/`MetadataCache` → TypeScript `NoteInput` → Kotlin `Note`/services → JSON `DashboardState` → TypeScript DTO/Svelte. Business calculations belong in Kotlin. No persistent link graph, SQL database, remote service, Node/Electron runtime or universal metadata form is introduced. Runtime remains read-only: source coordinates are navigation aids, not durable task IDs or authorization to mutate a line.

Required means needed for reliable discovery/interpretation, not an instruction to fabricate a value. Optional missing metadata is not an error. Empty/`unknown` measurements are missing, not zero. Preserve existing scalar representations where compatibility normalization can interpret them safely. Prefer native YAML lists and ISO dates for new records. Do not write derived counts, health percentages, completion or spending totals into source frontmatter.

## Common conventions

| Concept | Canonical existing property | Type / default |
|---|---|---|
| Note category | `type`; `kind` refines `type: note` for books/resources | String; no blanket default |
| Lifecycle | `status` where the workflow uses it | String; no guessed active/completed value |
| Grouping | `area` (projects); optional `domain` only when explicitly supplied | String or Obsidian link; blank means unknown |
| Project start | `date_started` | ISO date, optional; do not rename to created |
| Project deadline | `due_date` | ISO date or absent; no deadline is not overdue |
| Record creation | `created` | Existing ISO date convention; optional for legacy notes and distinct from project start |
| Explicit project | `project` | Quoted wikilink; YAML list of quoted wikilinks for multiple |
| General connections | Existing wikilinks, optional `related` | Link or native list; no duplicate manually maintained members table |
| Topics | Existing `tags` | Native YAML list; preserve existing Obsidian tag usage |
| Priority | Optional `priority` | Explicit string; do not infer from task wording |

Do not create redundant aliases such as project_status or target_date when status/due_date already express the workflow. Read compatibility aliases do not require a write migration. Conflict between two supplied aliases requires diagnostics, not silent overwriting.

## Supported existing entities

### Project

Purpose: one human-authored canonical outcome hub. Discovery: `type: project` under configured project folder, not every child Markdown file. Filename/path is authoritative even when H1 is generic or folder name differs. Required metadata: type for discovery; known status for classification. Canonical template and validated runtime values: active, paused, completed. Planning/blocked/archived are future extensions, not silently mapped to active. Unknown/missing status is preserved/diagnosed, never assumed active.

Optional: date_started, created, due_date, area, domain, priority, repository, explicitly recorded health, tags, and project-independent related links. `due_date` remains the canonical target date; do not add `target_date`. `health` is owner-recorded state, not a derived score, and blank remains unknown. No required deadline or tasks. The creation template provides Objective, Motivation, Scope, Definition of done, Current focus, Milestones, Risks and blockers, Related projects, and Retrospective as ordinary Markdown sections. Blank sections remain unknown rather than errors. Related documentation stays in independent files.

```markdown
---
type: project
status: active
domain:
priority:
date_started: 2026-12-02
created: 2026-12-02
area:
due_date:
repository:
health:
tags:
  - project
---
# Example project
## Objective
A concrete outcome.
## Current focus
A recorded next action, not a duplicate task ledger.
```

Validation currently checks real calendar deadlines, recognized status and unresolved/ambiguous relationship targets. Blank deadline valid. General property-type validation remains incomplete. Zero tasks means no recorded tasks, not 100% complete. Relationships must be explicit or come from unambiguous project-folder containment. Native `Projects.base` indexes the canonical project hubs. Screens: Overview and Projects, including task-count summaries and expandable related source links; richer detail is future work. Kotlin: `Project`, `DashboardService`; TypeScript: `ProjectItem` in `plugin/src/types/dashboard.ts`, via `NoteInput`.

### Task

Purpose: concrete actions. Discovery: configured task source, currently root TaskForge.md only. Do not scan historical daily/work checkboxes by default. Existing Tasks/TaskForge Markdown is canonical. Required: source file and actual checkbox line. No new task files, no copied checkboxes in projects/templates.

```markdown
- [ ] Review example 📅 2026-12-04 ⏳ 2026-12-03
```

Existing created/completed emoji dates stay intact. Support is parser-specific: do not claim every Tasks recurrence/status/dependency dialect works. New project associations should use an actual project wikilink, not a textual prefix. Inheritance from a configured containing note's project/domain is allowed only when recorded or unambiguous; current TaskForge has no such relationship, so unlinked tasks stay unassigned. A task may relate to more than one project without increasing global task counts. Same text on different source lines is not sufficient evidence for deduplication.

Validation: ignore fenced examples; validate dates before overdue calculations; preserve cancelled/custom syntax as unsupported rather than reinterpreting it silently. IDs/source line references derived for UI are ephemeral and must not be persisted as stable identity. Interactive mutation is not implemented: future writes must re-read source, validate exact original content and concurrency, and use the owning TaskForge workflow. Screens: Overview attention/metrics and project associations where recorded. Kotlin: `Task`, `parseTasks`; TypeScript task projection when exported.

### Daily note and historical observation

Purpose: dated owner context and measured snapshots. Discovery: configured folder and valid ISO basename; existing type: daily/date retained. Required for historical indexing: valid filename date. Optional measurements remain absent until recorded. Existing daily template and its Tasks queries are canonical. Activity entries are `- HH:MM [agent/workflow] action. [[output]]` under `## Activity`; they are not task completions or proof of agent success.

```markdown
---
type: daily
status: active
date: 2026-12-02
sleep_hours:
weight:
---
# 2026-12-02
## Focus
- **#1:** A chosen outcome
## Activity
```

Exact current template has additional measurement keys; do not replace it with this abbreviated example. Daily numbers are written only by approved collectors, not estimated by agents. Existing unit-bearing strings and numeric strings remain supported; new measurements should follow collector conventions. Units: weight kg, sleep hours (legacy `6h 30min`/HH:MM supported), body_fat %, BMI index, steps steps, pages_read pages. Legacy aliases include wight→weight, imc→bmi, pages_read_last_night→pages_read on reads. Date gaps remain gaps; no carry-forward or inserted zero.

Finance snapshot keys: bank_account_balance_eur; vusa/vwce quantities and value_eur; btc/sol quantities and value_eur; bank_of_ireland_pension_eur; zurich_pension_eur. Values are dated observations, not live account balances, tax lots or transaction cash flows. Existing analytics use Double for charts; they are indicative snapshot analytics, NOT a precise transaction ledger. Net worth is defined only when the required same-date tracked bank/investment/pension components are present. It excludes property, liabilities and untracked assets; quantities are never added to monetary values. New accounting must use exact minor units/decimal arithmetic rather than extending Double aggregation.

Validation: real dates, finite numeric values, supported units; missing optional metrics valid. Screens: Overview focus/activity and Analytics 7/30/90/365-day windows. Kotlin: `HistoricalAnalyticsService`, `HistoricalSeries`, `NetWorthSeries`, `ActivityDay`; TypeScript same-name dashboard interfaces.

### Resource

Purpose: external reading/reference queue. Existing discovery: `kind: resource` (often `type: note`) in Resources; `Resource.md` is the creation template and `Resources.base` remains authoritative. Required for queue classification: resource_status inbox/unread/processed; source/created retained when known. Optional format and tags; don't replace source with a competing url field.

```markdown
---
type: note
kind: resource
resource_status: unread
source: https://example.org/article
created: 2026-12-02
format: article
---
# Example resource
```

Validation: status vocabulary, source string, saved date if present. No required project, completion or mastery percentage. Relationships through links/project metadata. Existing inbox count recognizes resource_status: inbox; a full knowledge library UI remains planned. Kotlin: `Note` plus inbox projection (no dedicated Resource domain model yet); TypeScript: NoteInput. Backward compatibility: preserve kind-based Bases.

### Book

Purpose: curated book note, not a generic task. Discovery: kind: book and Books.base; reading_status reading / want to read / finished. Optional author, rating, published, cover and created exactly as the existing Book template. Missing date/rating does not invalidate a book.

```markdown
---
type: note
kind: book
reading_status: want to read
author:
created: 2026-12-02
---
# Example book
```

No book screen/model yet; native Base is implemented and preserved. Kotlin: generic Note; TypeScript: NoteInput. Do not remap reading_status onto project status.

### Knowledge / documentation / investigation

Purpose: independent owner reasoning and evidence. Discovery: existing type: note, links, folder conventions; work investigations may use tags only. No required status, numeric progress or project. Optional project link may establish explicit association. Preserve technical uncertainty, commands, decisions and history; do not turn hypotheses into confirmed causes.

```markdown
---
type: note
project: "[[Example project]]"
---
# Example investigation
## Evidence
## Open questions
```

Example is not permission to reserialize existing tag-only investigations. Validation limited to supplied relationship types/targets. Screens: related project documentation where implemented; dedicated Knowledge/Work screens planned. Kotlin: generic Note/related-note projection; TypeScript NoteInput/related-note DTO when present.

### Area, person and content idea

Existing Area/Person/Content templates remain their schemas. `Areas.base` and `People.base` provide native views over the currently recorded area hubs and people records. Do not read people notes for routine cross-domain inference or invent sensitive third-party records. Area is ongoing responsibility, not automatically a project. Content idea uses type: idea; optional priority/source/sources and created as template defines. Current dashboard only indexes these as generic notes/recent activity. No specialized Kotlin/TypeScript entity or screen is implemented.

```markdown
---
type: area
---
# Example responsibility
```

No migration or universal metadata expansion is required for these collections. Validate only fields relevant to an actual consuming workflow.

## Relationship resolution

Canonical representation: `project: "[[Example project]]"` or `project: ["[[Example project]]", "[[Another project]]"]`. Resolve with Obsidian metadata APIs relative to the source file; pass resolved vault-relative paths through the adapter, keep business association logic in Kotlin. A qualified link disambiguates duplicate basenames. Strip display aliases/headings only through the appropriate link resolution path, not text similarity. General body links are connections, not necessarily project membership or dependencies. Distinguish explicit metadata from folder containment and from suggested relations. No inferred relationships from matching words.

A source→project relationship permits a derived reverse related-notes view; do not persist a second membership list. Unresolved/deleted/excluded targets remain unresolved with actionable warnings; never silently attach to the first duplicate filename. Rename/create/delete metadata changes must rebuild affected resolutions. Do not leak excluded target contents. Dependency, goal and source links are semantically different from membership; do not merge them into one health rule.

## Health and diagnostics

No fabricated quality or health percentage. An explicit project `health` value is owner-recorded metadata and is shown only in the native Base; Orbit HQ does not derive or validate it. Current project attention uses an active project's verified overdue deadline; explicit blocker/milestone/next-action/inactivity health rules are not implemented. Missing optional deadline is not a warning. A missing next action would only be meaningful when a documented field/section is actually inspected; inactivity is only a file-modification signal, not proof no work happened. A plan's milestones are not completed outcomes. Implemented `DataIssue`/TypeScript `dataIssues` records contain path, field and message, surfaced in a source-linked disclosure. Separate severity categories are a future extension, not yet in the DTO. Current diagnostics cover unavailable task content/source, malformed metadata JSON, unknown project statuses, invalid recognized task/project dates, and unresolved/ambiguous explicit project links. They do not yet validate all YAML property types, unit compatibility, duplicate run IDs or prospective entity schemas. One invalid record must not crash the index. Unsupported future schemas are not silently parsed as successful executions or financial transactions.

## Prospective contracts — NOT implemented ledgers/screens

The following are proposed versioned creation shapes, not a requirement to add fields or manufacture records. Before actual capture, approve destination and workflow, add the minimum template and tests, then update this section to implemented. Existing authoritative prose records remain unchanged. No speculative domain folders or empty records are created by this iteration.

| Entity | Minimal future shape / optional relationships | Validation / meaningful screen |
|---|---|---|
| Decision | type: decision, date, optional project; body context/options/decision/consequences/evidence | Valid date if known; no guessed owner/outcome. Project Decisions / Work |
| Meeting / engineering journal | type: meeting or journal, date, optional project; body evidence/actions | Keep actions in TaskForge; confidential scope explicit. Work timeline |
| Accomplishment | type: accomplishment, date, optional project, impact_areas list, evidence list; body problem/contribution/reasoning/outcome/impact/collaboration/lessons | No invented metric or achievement. Career evidence |
| Learning path | type: learning-path, status only if workflow adopted; objective/success criteria in body, optional projects/resources/prerequisites links | Reading ≠ mastery; no inferred percentage. Learning detail |
| Study session | type: study-session, date, learning_path link; optional duration_minutes number/topics list | Nonnegative actual duration; outcomes recorded, not assumed. Study history |
| Learning topic/review item | Existing note + learning_path/topics; progression only if explicitly recorded | Discovered/studied/practised/applied/can-explain are candidate states, not retroactive labels |
| Workout | type: workout, date, programme link; explicit exercise/set/reps/load/unit and measured/estimated distinction | Completed session only, never prescription. Sets and units approved with training workflow first |
| Measurement/nutrition | Existing daily observation preferred; separate timestamped record only when needed | No inferred calories, medical claims or incompatible-unit sums |
| Transaction | type: transaction, date, amount_minor integer, currency, category, account, transaction_kind | Future exact integer money. Explicit income/expense/transfer/contribution; signed amount_minor (income positive, expense negative) proposed, NOT applied to existing records. Transfers pair/exclude from spending; no bank connection |
| Investment lot/valuation | Separate acquisition lots and source-dated valuations; currency and units explicit | No live price or tax assumptions; configurable verified rules; no financial movement |
| Budget/account/recurring expense/financial goal | Adopt only when actual capture intent exists; precise currency and period | Not inferred from a dated plan; Finance screen deferred |
| Recipe / meal plan | Ingredient name, quantity, unit; plan date and recipe links | Preserve incompatible units and dietary uncertainty; no manual stock requirement |
| Pantry / shopping / purchase | Existing independent notes remain canonical | Purchase ≠ current stock; unknown ≠ zero; receipt privacy. Food screen deferred |
| Goal / milestone | type: goal or milestone, optional project/parent goal, target date only if explicit | No mandatory project; no automatic completion from empty task set |
| Review | type: review, period: weekly/monthly/annual, period_start/end; domain optional | Timestamped historical interpretation distinct from live dashboard; no copied full ledgers |
| Agent execution | type: agent-run, schema_version: 1, run_id, agent, workflow, status, started_at; completed_at/project/inputs/outputs/errors/model/tokens/cost optional | Unique observed run_id; real timestamps/status; absent cost unknown; no secrets or private prompt dump. Offline history, not live status |
| Agent insight | type: agent-insight, schema_version: 1, agent, generated_at, sources list, resolution_status; optional domain/project; summary/rationale/recommendation in body | Agent content is unverified without evidence; explicit provenance, not owner prose |

For every prospective entity above: Kotlin model = not implemented; TypeScript DTO = not implemented; runtime discovery = none beyond generic Note indexing; allowed values/destination/defaults must be finalized with the first real workflow. Examples of future metadata are documentation, not migration payloads:

```yaml
# Agent execution example shape; fill only observed values
type: agent-run
schema_version: 1
run_id: example-only
agent: orbit
workflow: example
status: running
started_at: 2026-12-02T12:00:00Z
```

Do not create new agent records in Human folders or `_Private`. Preserve established workflow FINDINGS and daily Activity; do not replace them with a parallel agent database. Historical success rate requires real terminal run outcomes and a documented denominator, neither file modification time nor online status.
