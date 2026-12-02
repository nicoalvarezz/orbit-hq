# Domain roadmap and implementation boundary

The schemas of a future screen are not evidence that the screen exists. Keep the four existing screens working between iterations. See MIGRATION_REPORT for the actual verification results.

| Domain / screen | Current foundation | Missing input or next increment |
|---|---|---|
| Home / Overview | Real daily Focus, TaskForge metrics/attention, projects, resource inbox rules, activity | Multiple priorities and next-action evidence; do not generate priorities from health metrics |
| Projects portfolio | Existing canonical hubs and lifecycle/deadline/area | Explicit task-project links are mostly absent; add only when owner confirms. Domain/priority portfolio controls and richer roadmap remain incremental |
| Project detail | Independent documentation and existing links/containment | Progressive sections for tasks, decisions, roadmap, resources, blockers and retrospective. Omit missing optional sections; no manufactured health percentage |
| Historical Analytics | Daily measurements, investment/cash/pension snapshots; gap-preserving native SVG | No transaction accounting, untracked assets, liabilities or tax calculation; actual observation provenance/collector improvements |
| Activity | Recent file changes plus explicit daily entries | Distinguish recorded executions from generated files before showing agent outcomes |
| Work | Existing investigations and project-capable metadata | Approved local capture shape for journal/accomplishment/decision/meeting; no employer-data copying, external ingestion or changed sync boundaries |
| Knowledge | 38 resources and 25 book records in native Bases; existing linked notes | Dedicated read-only library filter/detail projection that complements Bases; no competing queue/status |
| Learning | Existing course project, lesson notes, explicit progress evidence | First real study-session capture and topic progression workflow. Reading count is not mastery |
| Training | Existing programme and daily measurements | Approve real completed-session schema/destination with training-log-workout; no inferred sets, loads, PRs or calories |
| Finance | Dated plans and daily valuations | First actual transaction workflow with exact integer/decimal amounts, explicit currency/kind and transfer handling; acquisition lots/source-dated valuations separate |
| Food / household | Independent inventory, shopping and purchase history | Recipe/meal-plan capture only when used; explicit quantities/units; household sharing requires separate boundary design |
| Personal / goals | Existing owner notes/projects and daily reflections | Add goals/reviews when there is a concrete capture/review workflow, not an empty hierarchy |
| Agent Operations | Workflow FINDINGS, Machine outputs, daily log | Versioned observed runs with outcomes/provenance; insight review/resolution; no simulated live status |
| Reviews | Existing weekly workflow, daily history | Historical period-bounded weekly/monthly/annual outputs distinct from current live summaries |
| Data health | Lightweight source-level diagnostics foundation | Prioritize reliable validation and actionable text before a sophisticated scoring screen |

## Recommended next milestone

Exercise the project-focused build in Obsidian desktop and mobile against the synchronized vault. Confirm explicit relationships and task ownership on a small real project, then add a dedicated project detail interaction with source navigation and recorded next-action/blocker evidence. Do not start task mutation until TaskForge-compatible source validation, concurrency and phone/offline conflict behavior are tested. Keep creation/capture separate from dashboard indexing.

## Manual release checklist

1. Open Overview, Projects, Analytics and Activity with existing settings and then clean defaults; verify no regressions or templates counted as projects.
2. Create/edit/delete/rename an anonymized test project and related note; verify updates and link re-resolution without restart. Validate duplicate-name and unresolved/excluded target behavior.
3. Open an invalid-frontmatter fixture; ensure remaining records still render and diagnostics explain the issue.
4. Check phone layout/touch/keyboard/theme, offline availability, and absence of Node/Electron runtime imports. Build success alone is not mobile verification.
5. Confirm native Bases, Tasks/TaskForge, Templater and Excalidraw rendering continue to work. Confirm links to local Downloads are still desktop-only.
6. Confirm automatic midnight rollover and date/timezone behavior in the live host; the bridge and timer path now have automated coverage.
7. Verify plugin-disabled Markdown readability. No dashboard state should be necessary to recover owner information.
8. Treat index exclusions as local dashboard behavior only; verify synchronization/sharing controls separately before any access change.
