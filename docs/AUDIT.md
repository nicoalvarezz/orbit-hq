# Phase 0 audit

Status: complete for the 2026-12-02 discovery scope. This is the Phase 0 entry point; [`VAULT_AUDIT.md`](VAULT_AUDIT.md) contains the detailed inventory and [`VAULT_MAPPING.md`](VAULT_MAPPING.md) contains the field-by-field mapping.

## Method and boundaries

The audit used aggregate path counts, frontmatter-oriented inspection, plugin configuration, templates, Bases, task syntax, and representative notes. It did not load the whole vault into model context.

Excluded from content inspection and generated examples:

- `_Private/`, credential-bearing records, `.trash/`, `.git/`, and recovery data;
- `.obsidian/` except selected non-secret plugin, appearance, Daily Notes, and Templater settings;
- `TaskForge/` implementation files;
- owner prose not needed to establish a data contract.

No note was moved, renamed, deleted, or bulk-normalised. The vault is not a Git repository, so changes require narrower safeguards than repository work.

## Reference review

The official Kotlin/JS interoperability documentation was accessible and confirms that `@JsExport` is the supported mechanism for making Kotlin declarations available to JavaScript/TypeScript, with exported-type restrictions that support the existing primitive/JSON bridge. The current Kotlin Flow documentation confirms `StateFlow` as a hot flow that retains current state and requires producer/collector scope cancellation. Current Svelte documentation confirms the Svelte 5 runes, stores, lifecycle, TypeScript, scoped styling, and testing references used by this project.

The official Obsidian sample plugin README was accessible and confirms ribbon commands, settings tabs, `main.js`/`manifest.json`/`styles.css` installation artifacts, and private manual installation. Its manifest demonstrates `isDesktopOnly: false`; that flag remains a declaration, not proof of device compatibility.

The supplied YouTube channel/video pages returned only YouTube shell/footer content with no inspectable descriptions or transcripts. `hq.easymachineai.com` and the fetched Obsidian documentation pages returned no readable body through the available fetch tool. No design claim in this audit is attributed to content from those inaccessible references.

## Current vault architecture

The current authorized inventory contains 174 Markdown/Base files: 135 under `00 Human/`, 36 under `Machine/`, and 3 at the vault root. The Machine count includes the Orbit HQ integration output created after the initial 173-file inventory.

| Source | Current convention | Orbit HQ use |
|---|---|---|
| `00 Human/10 Daily Notes/` | 18 dated notes plus instructions/Base; ISO filename, daily frontmatter, Focus and Activity | Today focus, historical observations, explicit activity counts |
| `TaskForge.md` | Sole current task ledger; Tasks emoji dates | Open/completed/overdue/due-today metrics and attention |
| `00 Human/30 Projects/` | 3 canonical `type: project` hubs and nested project documentation | Project portfolio; child notes are not additional projects |
| `00 Human/40 Resources/` | 38 resources and 25 books; native Resources/Books Bases | Inbox count now; read-only library views later |
| `00 Human/60 Areas/` | Ongoing Work, Training, Finance, Food, and other domain records | Domain inputs only when a reliable record contract exists |
| `00 Human/90 Content/` | Content Base and instructions; no current idea records in the authorized inventory | Hide the domain until useful data exists |
| `Machine/Workflows/` | Workflow definitions and FINDINGS | Workflow context, not execution history |
| `Machine/Outputs/` and daily Activity | Generated outputs and explicit dated log entries | Recent work/navigation; not proof of agent success or online state |

Four native Bases are authoritative: Daily Notes, Resources, Books, and Content. No Dataview query blocks were found in the authorized Human scope. Daily notes use Tasks queries constrained to `TaskForge.md`. Native Daily Notes and Templater both point to `00 Human/80 Templates`.

The enabled plugin list includes Orbit HQ, Tasks, Dataview, Templater, Excalidraw, Calendar, Omnisearch, and related utilities. The active visual theme is Catppuccin. Orbit HQ must therefore use scoped styles and Obsidian variables rather than global theme assumptions.

## Data contracts to preserve

- Projects retain `status`, `date_started`, `due_date`, and `area`.
- Resources retain `kind`, `resource_status`, `source`, `created`, and `format`.
- Books retain `kind` and `reading_status`.
- Daily measurements retain their current property names and collector-owned values. Missing values are not zero.
- New tasks remain in root `TaskForge.md`; historical checkboxes elsewhere are not imported automatically.
- Explicit project membership uses a resolvable `project: "[[Project]]"` link or list. Wording similarity is not a relationship.
- Training programmes, finance plans, and purchase history are not completed workouts, transactions, or current inventory.

The shared contract is [`DATA_CONTRACTS.md`](DATA_CONTRACTS.md). It distinguishes implemented records from prospective schemas.

## Repository and installed-plugin audit

The tracked source implements a real local-first plugin:

- Kotlin/JS domain models, task/project rules, analytics, Coroutines, and `MutableStateFlow`;
- a primitive/JSON Kotlin bridge;
- a TypeScript Obsidian adapter using `Vault` and `MetadataCache`;
- a Svelte ItemView with Overview, Projects, Analytics, and Activity;
- settings for core paths, exclusions, agent folders, and attention weights;
- responsive, theme-scoped CSS and native SVG charts.

The reconciled source implements project relationship projection, data diagnostics, nullable/unknown task metrics, and richer project task summaries. These remain read-only projections over confirmed source data.

### Resolved source/artifact divergence

At 21:57 UTC on 2026-12-02, the repository reflog recorded a reset to `HEAD`. At discovery time, tracked source was older than both `dist/main.js` and the installed vault plugin: generated bundles contained relationship and diagnostic code absent from source, while untracked tests targeted that newer implementation.

The divergence was subsequently repaired from reviewable evidence: exact TypeScript/Svelte source-map content, readable Kotlin build output, existing tests, data contracts, and the historical report. Fresh verification now shows:

- `npm test`: passes, including 40 TypeScript tests.
- forced Kotlin browser tests: 25 pass with no failures, errors, or skips.
- `npm run typecheck`: passes with no errors or warnings.
- `npm run build`: passes and produces a reproducible plugin bundle.
- installed `main.js`, `manifest.json`, and `styles.css` equal the new `dist/` bytes.

See [`PHASE_1_POC.md`](PHASE_1_POC.md) for evidence and remaining runtime limitations.

## Integration strategy

1. Keep Markdown/YAML and TaskForge authoritative.
2. Keep the runtime read-only until conflict-safe, convention-preserving writes are separately designed.
3. Filter private, credential, template, instruction, and configured exclusions before indexing.
4. Resolve links through Obsidian metadata APIs and pass stable primitive DTOs into Kotlin.
5. Recalculate incrementally from create/change/delete/rename events; do not poll or rescan on render.
6. Complement existing Bases rather than replacing them.
7. Enable domain screens only when existing records support useful, honest views.

## Missing information and conflicts

- Current TaskForge tasks have no reliable project relationships; do not infer them.
- Live desktop and mobile rendering, suspend/resume, safe-area behavior, and cross-device sync remain unverified.
- Automatic local-date rollover and settings-triggered complete reindexing have automated coverage; live host behavior remains part of manual verification.
- Agent workflows do not yet emit a versioned observed-run ledger, so Agent Operations cannot claim live status or success rates.
- Training, transaction, meal-plan, and similar ledgers require approved capture workflows before implementation.
- Local `file://` documentation links are Mac-only and are not mobile-portable.

## Phase 0 conclusion

The vault already provides enough reliable data for Overview, Projects, historical Analytics, and recent Activity without migration. Source reconciliation and Phase 1 are complete. The safest next milestone is manual Obsidian desktop/mobile verification, followed by a small project-detail increment using only confirmed relationships.
