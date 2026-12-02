# Safe migration plan

Prepared after the 2026-12-02 read-only audit, before any vault edit. The repository has an existing Git history and was clean; the vault has no Git recovery. Do not rely on Obsidian Sync as a tested rollback mechanism.

## Apply batch

| Source | Before → after | Why / expected improvement | Risk / compatibility | Recovery |
|---|---|---|---|---|
| `00 Human/80 Templates/Project.md` | Fixed `date_started: 2026-11-26` → quoted `{{date:YYYY-MM-DD}}` | Future project notes no longer inherit an invented historical start date; follows existing date-placeholder syntax | Safe exact scalar replacement; no property names/statuses/body/template logic change. Existing project dates unchanged. Native template rendering must still be checked in Obsidian. | Exact original bytes in vault-local Machine recovery, hash-guarded restoration |
| Root/folder AGENTS | Add short integration references and correct stale installed-plugin claim | Future agents preserve TaskForge, schema, privacy and human/machine boundary | Safe additive operational documentation; no owner prose rewritten | Record precise patch; inverse patch after checking subsequent edits |
| Machine output README | New audit/migration navigation and verification record | Human-readable discoverability without copying canonical schemas | Safe generated output | Retain as history; do not delete without approval |
| Today's daily Activity | Append one factual job entry | Required audit trail | Safe append only; no metrics or Focus changes | Remove only exact appended line if rollback requested |

Only the template scalar is an automated data migration. Instructions/report/log edits are separately enumerated, not counted as migrated business notes. Zero existing project, resource, daily, task, workout, finance or food records require normalization. Adapting the plugin is safer than rewriting meaningful notes.

## Approved current-data structure follow-up

Approved by the owner on 2026-12-02 with scope limited to structures backed by current authoritative records.

| Structure | Change | Boundary |
|---|---|---|
| Resources | Add `00 Human/80 Templates/Resource.md` matching all 38 current resource records | No resource body or metadata rewritten |
| Areas | Add `00 Human/80 Templates/Area.md` matching all 3 current area hubs | No programme, finance or food record reinterpreted |
| Projects | Add `00 Human/30 Projects/Projects.base` over `type: project` | Child notes remain related documentation, not projects |
| People | Add `00 Human/50 People/People.base` over `type: person` | No inferred people data |
| Areas | Add `00 Human/60 Areas/Areas.base` over `type: area` | No new or empty area created |
| Books | Expose existing `created` and `cover` properties in `Books.base` | No book record changed |
| Project template body | Replace generic Goal/Next steps scaffold with the owner-approved project sections and dynamic title | Future project notes only; existing project bodies unchanged |
| Project metadata | Add `domain`, `priority`, `created`, `repository`, and `health`; expose them in `Projects.base` | Owner supplied Orbit HQ values; other project values remain blank. Keep canonical `date_started`, `due_date`, and `area`; no `target_date` alias |
| Folder/template instructions | Document the new templates and Bases in applicable `AGENTS.md` files | Operational documentation only |

No prospective decision, meeting, learning, workout, transaction, review, agent-run or agent-insight ledger is created. Those contracts retain their first-real-workflow destination and capture gates.

## Deterministic tooling

`scripts/vault-data.mjs` is development-time only, never bundled into Obsidian. Plans enumerate exact paths, expected hashes and exact before/after text. Default is dry-run. Inspect the file report and diff before explicit apply. Recovery lives within the same vault's Machine side with owner-only permissions, not in this repository or an external plaintext archive. The only copied original in this batch is the non-sensitive project template. Tool validation must reject path escapes, symlinks, excluded/private/credential paths, stale inputs, ambiguous replacements and stale rollback targets. Rerunning the same plan must report unchanged, not duplicate edits.

The local plan/report paths and exact command syntax are recorded in MIGRATION_REPORT after real execution. Verify the backup hash before considering the batch recoverable. Compare pre/post authorized note hashes and Markdown bodies. Do not create a full-vault backup that duplicates sensitive material.

## Review-only / deferred

- Introducing planning/blocked/archived statuses into future templates: plugin compatibility may accept them, but the canonical creation template remains active/paused/completed until a real workflow needs expansion.
- Adding project/domain to existing TaskForge lines: owner must identify the relationship or supply explicit links. Do not infer from matching words or task prefixes.
- Creating workout, transaction, accomplishment, milestone or agent-run ledgers: contracts are prospective, not historical evidence. No fictional records or empty domain scaffolds.
- Converting legacy daily checkboxes into TaskForge tasks, changing syntax or deduplicating repeated descriptions: semantic review required.
- Renaming fields/folders, reorganizing course notes, removing broken links or moving PDFs: not part of this batch.
- Changing financial calculation semantics, tax logic, service connections, sharing/sync exclusions or employer processing boundaries: separate scope and approval.
- Installing the new build into the live vault: only after tests/build/artifact verification, with a precise old-artifact recovery point; otherwise report build output as not deployed.

## Rollback policy

Restore only files explicitly changed by this migration, never the whole vault. Hash-guarded rollback refuses to overwrite subsequent owner edits. Keep the report/recovery manifest and inspect conflicts manually. Plugin source rollback uses the final documented diff, not `git reset --hard`; do not discard unrelated work or commit/push automatically.
