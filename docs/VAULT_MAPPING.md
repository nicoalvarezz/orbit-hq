# Vault mappings

DATA_CONTRACTS.md is authoritative. This file maps existing conventions without renaming them.

| Existing source | Orbit interpretation | Migration |
|---|---|---|
| `00 Human/30 Projects/**`, `type: project` | Canonical project hub; filename/path identity; native `Projects.base` view | None required for 3 existing hubs |
| `status: active/paused/completed` | Project lifecycle | Preserve; no guessed states |
| `due_date` | Optional project deadline | Preserve; never infer from body/course end |
| `date_started` | Recorded start date | Preserve existing records; fix template's fixed literal only |
| `created` on projects | Project record creation date, distinct from project start | Preserve when explicitly supplied; blank for unknown legacy records |
| `area` | Existing responsibility/domain grouping | Preserve blanks; optional `domain` does not replace area |
| `domain`, `priority`, `repository`, `health` | Optional owner-supplied project metadata | Never infer; native Projects.base exposes them, runtime projection does not yet consume them |
| Root `TaskForge.md` | Sole current task source | Preserve entire ledger and duplicates |
| Legacy daily/investigation checkboxes | Historical prose/evidence, not current task source | Preserve; no automatic import |
| Daily ISO filename / `date` | Dated focus, Activity and snapshot observations | Preserve units and legacy scalar formats |
| Resources `type: note`, `kind: resource` | External resource; source URL, saved date, processing queue | Keep `kind`, `resource_status`, `source`, `created`; use `Resource.md` and `Resources.base` |
| Books `type: note`, `kind: book` | Curated book record | Keep `reading_status`, `created`, cover metadata and `Books.base` |
| Area hubs `type: area` | Ongoing responsibility, not a project | Keep existing schema; use `Area.md` and `Areas.base` |
| People `type: person` | Owner-confirmed relationship context | Keep existing schema; use `Person.md` and `People.base` |
| Nested project notes | Related documentation, not additional projects | Prefer unambiguous containment and explicit metadata links; do not add redundant member lists |
| Excalidraw Markdown | Drawing/documentation with plugin-specific metadata | Preserve metadata and compressed/body content |
| `Machine/Workflows/*/{AGENTS,SKILL,FINDINGS}.md` | Workflow definitions and learning history | Not agent-run records |
| `Machine/Outputs` / daily Activity | Generated outputs / dated activity | Modification time is not execution success |
| Training programme | Prescribed exercise plan | Not completed workout history |
| Finance plan + daily balance properties | Dated planning / valuation snapshots | Not transactions or real-time balances |
| Food inventory/shopping/purchase notes | Three separate authoritative states | Do not merge or reinterpret purchases as current stock |

## Existing configuration

Daily Notes uses `00 Human/10 Daily Notes` and template `00 Human/80 Templates/Daily`. Templater uses `00 Human/80 Templates`. Installed Orbit HQ had no local data.json override at audit time, so repository defaults apply. Default task source remains `TaskForge.md`. No replacement task plugin or write workflow is introduced.

Native Bases continue to filter the original property names. Existing Tasks queries continue reading TaskForge. Dataview, Templater, Tasks and Excalidraw settings remain untouched. Existing external/local-file links are preserved; mobile portability of Downloads-linked PDFs remains an explicit gap.

## Access boundaries

Always exclude `_Private` and credential-bearing records from agent discovery and dashboard indexing. Do not copy financial or employer note contents into this repository or test fixtures. Work indexing is local-only; changing sync, AI processing, sharing or mobile access requires separate authorization. A hidden screen cannot enforce those boundaries.
