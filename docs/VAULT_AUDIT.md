# Vault integration audit — 2026-12-02

## Scope and method

Read-only discovery preceded migration. The existing repository was clean on branch `clean_up`; the vault has no Git repository. The audit used a path inventory, frontmatter-key extraction, aggregate counts and representative reads, not bulk note ingestion. Counts below describe the initial state, not future capability. No private prose, balances or employer evidence is reproduced here. The local inventory and original SHA-256 map are outside the repository in the operator's scratch directory.

Excluded from content inspection: `_Private`, `.trash`, `.git`, `.obsidian` except selected non-secret mapping settings, `.opencode`, `TaskForge/` implementation files, `node_modules`, and credential-named notes. The retained development-user credential note was not opened, copied or modified. Existing work records were inspected only for organization/metadata; no external ingestion or synchronization changes were made.

## Initial implementation

The intended architecture is real: Kotlin/JS models/services, Coroutines `MutableStateFlow`, an exported primitive/JSON bridge, a TypeScript Obsidian adapter/store, and Svelte 5. There is no backend or runtime database. Four screens exist: Overview, Projects (portfolio list), historical Analytics, and Activity. Work, Knowledge, Learning, Food, Training, Personal, Agent Operations and individual project detail screens do not yet exist. Capture and task mutation are deliberately absent. No mock business records were found in the runtime path.

Kotlin calculated TaskForge counts, overdue/scheduled attention, inbox counts, active projects, focus, daily activity counts and historical health/activity/financial snapshots. The initial project DTO contained only name/path/status/deadline/area; there were no task-project associations, related-note projections or data diagnostics. `safeFrontmatter` flattened arrays and objects into strings. The adapter read content only for the configured task file and daily notes. Frontmatter cache events and create/delete/rename events fed Kotlin state. The date passed to the bridge was fixed at construction, not a changing date Flow; keep this limitation visible.

The README referenced DATA_CONTRACTS, INSTALLATION, IMPLEMENTATION_PLAN and MOBILE_COMPATIBILITY documents that were absent; only ARCHITECTURE existed. This work restores the contract specification and records remaining manual verification rather than treating missing documents as implemented features.

## Initial authorized inventory

| Layer | Markdown + Base files |
|---|---:|
| Human, including instructions/templates/Bases | 135 |
| Machine, including workflow definitions and outputs | 35 |
| Root | 3 |
| Total | 173 |

Human content excluding instructions, templates and Bases: 106 Markdown notes. Four native Bases remain authoritative views: Daily Notes, Resources, Books and Content. There are six Markdown templates plus their instructions; Task is explicitly retired. Lexical frontmatter inventory distinguishes keys but is not a full YAML validator.

| Existing collection | Evidence / convention |
|---|---|
| Projects | 3 actual project hubs; all `type: project`, `status: active`; `date_started`, empty `due_date`, empty `area`, YAML tag list. One hub filename differs from its folder name; its generic H1 must not replace its identity. |
| Course project | 12 subordinate notes, including 7 Excalidraw Markdown drawings. Keep nested lesson organization and links. Source PDFs reference a local Downloads directory and are not mobile-portable. |
| Daily | 18 actual daily notes, `type: daily`, ISO filename/date; Focus, Tasks query, Notes, Reflection and Activity. Historical imported inline checkboxes are not today's task ledger. |
| TaskForge | 24 task checkboxes; no explicit project relationship metadata. Emoji created/due/scheduled/completed dates; existing repeated task descriptions are not safe deduplication candidates. |
| Resources | 38 `kind: resource` records (usually `type: note`); 14 unread, 24 processed, none inbox. `created`, `source`, `format`, `resource_status`. |
| Books | 25 `kind: book` records; reading_status uses reading / want to read / finished. Books.base filters kind, not type. |
| Work | Existing area and investigations; tags and evidence-based prose, not a normalized meeting/accomplishment ledger. Credential-bearing reference excluded. |
| Training | A prescribed programme, not evidence of completed sessions. No approved historical workout schema/folder. |
| Finance | Dated planning and daily snapshots, not a transaction ledger, acquisition-lot register or current valuation feed. |
| Food | Distinct inventory, shopping list, purchase history and guidance. Purchases do not establish stock or food-only spending. |
| Agents | Workflow AGENTS/SKILL/FINDINGS and daily activity log; generated output modification times are not live status or success-rate observations. |

## Findings and compatibility

The authorized Human-content link scan found 114 ordinary wikilinks outside fenced examples: 90 candidate-resolved and 24 unresolved candidates. This is a conservative filesystem/stem check, not Obsidian's authoritative resolver; absent concepts, date navigation and excluded/private references are not automatically defects. No links were removed or renamed. No Dataview query fences were found in this content scope; the four native Bases and existing Tasks queries remain the operational views.

- Retain `status`, `due_date`, `date_started`, `area`, `kind`, `resource_status` and `reading_status`. Do not replace these with universal fields.
- Existing project hubs are already discoverable. Missing project/domain data cannot be recovered from task wording safely. Blank deadlines remain blank; course dates do not settle conflicting submission deadlines.
- Project template contained a fixed historical start date. Replace only that scalar with the existing date-placeholder convention; preserve existing project dates.
- Human metadata contains quoted numbers, unit-bearing measurements, and textual sleep durations. Existing Kotlin analytics support these; bulk normalization would introduce risk without retrieval benefit.
- Resource/library views already work through native Bases. No new knowledge database or resource migration is needed. There are no duplicate active-content basenames in the authorized inventory.
- Some historical daily/work notes contain checkboxes. Keep them intact and exclude them from current task totals by retaining TaskForge as the configured source.
- Excalidraw is currently listed among enabled community plugins, contradicting an older course instruction saying it is absent. This is installation evidence only, not a rendering test; the stale instruction is corrected without claiming visual verification.
- Native Daily Notes and Templater both point to the existing template folder. No custom template logic or unrelated plugin settings should be changed.
- Privacy must be applied before indexing, not only in a Svelte section. Dashboard filtering is not encryption, a sync exclusion, partner access control or an external AI permission boundary.

## Boundaries preserved

No restructuring, deletion, task syntax migration, access change, service connection, agent enablement or company-data movement is authorized by this audit. Preserve authored prose and historical ambiguity. See MIGRATION_PLAN for the narrow applied batch and DOMAIN_ROADMAP for deferred capabilities.
