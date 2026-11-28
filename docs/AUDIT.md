# Vault audit

Audit date: 2026-11-28. Scope was read-only and targeted: folder listings, written rules, templates, Bases, plugin manifests/settings, metadata extraction, and representative notes. Private note bodies were not copied into fixtures.

## Architecture and conventions

- The vault has 161 Markdown files outside `.obsidian` and `.opencode`: 123 in `00 Human`, 31 in `Machine`, and 7 root/TaskForge support files.
- `00 Human/` is owner-authored source material. Agents may organise metadata but may not rewrite prose. `Machine/` contains workflow instructions, logs, scripts, and generated outputs.
- Tasks have one canonical source: root `TaskForge.md`. The representative audit found 15 open and 46 completed Markdown checkboxes across the scoped vault; MVP task discovery intentionally reads only `TaskForge.md`.
- Daily notes live in `00 Human/10 Daily Notes/YYYY-MM-DD.md`. Fifteen daily records were found. Their fixed schema includes finance, investment, reading, walking, sleep, and body metrics. Values may be missing and must never be inferred.
- Daily focus is under `## Focus`; agent/workflow history is appended under `## Activity`.
- Projects live under `00 Human/30 Projects`; two notes currently declare `type: project`, both active. The project schema is `status`, `date_started`, `due_date`, `area`, and `tags`.
- Resources use `kind: resource` with `resource_status: inbox | unread | processed`. The audit found 37 resources: 4 inbox, 14 unread, and 19 processed.
- Books use `kind: book` and `reading_status: reading | want to read | finished`. Twenty-six book notes were found.
- Ongoing domains exist under `00 Human/60 Areas/`: work/Teckro, Finance, Food, and Training. Their records are prose/table-oriented rather than a uniform cross-domain schema.
- Four Obsidian Bases exist: Daily Notes, Resources, Books, and Content. No active Dataview code blocks were found by targeted search.
- Wikilinks are established (127 found in scoped Markdown).

## Existing software

Enabled community plugins include Tasks, Dataview, Templater, Calendar, Full Calendar, Omnisearch, Double Shift, Excalidraw, Style Settings, Terminal, and Mind Map. The active Catppuccin theme uses Ubuntu Nerd Font. Orbit HQ must not depend on or modify these.

## Data-source mapping

| Orbit component | Existing source | MVP status |
|---|---|---|
| Daily focus | Current daily note `## Focus` | Implemented, read-only |
| Tasks / overdue | `TaskForge.md` Tasks emoji dates | Implemented |
| Projects | Project folder + template properties | Implemented |
| Inbox | `resource_status: inbox` and configured folders | Implemented |
| Recent changes | Obsidian file metadata | Implemented and explicitly labelled as changes, not work |
| Agent outputs | `Machine/Outputs`, workflow activity lines | Recent machine files labelled; structured runs planned |
| Historical metrics | Daily frontmatter | Audited; charts planned |
| Work, finance, food, training | Area records | Discovered; dedicated views deferred until schemas are mapped safely |

## Conflicts and gaps

- Daily schema currently contains both `wight` and `weight` in historical notes. This audit does not migrate or reinterpret either property.
- Most open TaskForge tasks use scheduled dates (`⏳`) rather than due dates (`📅`). The MVP distinguishes both.
- No verified Hermes/Orbit run-log contract was found.
- There is no consistent inbox folder; `resource_status: inbox` is therefore the default source.
- Project progress has no meaningful common denominator and is not calculated.
- Modification timestamps cannot prove productive human or agent activity. The UI says “Recently changed”.

## Integration and privacy strategy

Orbit HQ defaults match current locations but remain editable. Plugin settings are authoritative for mappings; notes remain authoritative for business data. Initial indexing uses `Vault.getMarkdownFiles()` and `MetadataCache`; note bodies are read only for TaskForge and today’s daily note. Vault events update affected records incrementally. No vault data is transmitted. No note writes are present in this MVP.

## Reference limitations

YouTube pages exposed titles/transcript snippets through search but direct fetches returned only generic page chrome. `hq.easymachineai.com` returned no inspectable content. No claim is made that their private implementation or source was reviewed. Public Obsidian sample manifest, Kotlin interoperability documentation, Svelte documentation, and searchable public transcript excerpts informed the architecture.
