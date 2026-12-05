# Implementation plan and status

Only verified work is checked.

## Existing implementation

- [x] Kotlin/JS browser library, domain tests, and primitive/JSON bridge
- [x] Svelte mounted in an Obsidian `ItemView`
- [x] Incremental metadata adapter and lifecycle cleanup
- [x] Read-only overview, projects, activity, and historical analytics
- [x] Scoped container-responsive styling
- [x] Kotlin and TypeScript test suites
- [ ] Physical mobile verification

## Current milestone — Orbit UI

The detailed plan and evidence gates are in [`ORBIT_UI_PLAN.md`](ORBIT_UI_PLAN.md).

- [x] Repository, integration, presentation, dependency, and CI investigation
- [x] Version-controlled reference set and manifest
- [x] Central design tokens with measured/inferred provenance
- [x] Shared presentation foundations for the representative slice
- [x] Storybook rendering production components
- [x] Home dashboard representative screen
- [x] Project portfolio representative screen
- [x] Owner approval of the representative screens' visual direction (confirmed in conversation, 2026-12-05)
- [x] Remaining nine reference screens available as preview compositions
- [x] Owner approval of all 11 preview designs and the Wealth filters/investment-view variant (confirmed in conversation, 2026-12-05)
- [x] Initial responsive, interaction, accessibility, and visual checks for all 11 preview screens and the Wealth variant (101 browser checks)
- [ ] Full component-state and visual-fidelity coverage
- [x] Owner approval of the 11 existing visual baseline files (confirmed in conversation, 2026-12-05; exact hashes in `tests/visual/README.md`; no Wealth-filter variant baseline exists)
- [x] Production home and project portfolio use approved shared components with live snapshot adapters; live Wealth view uses dated analytics (automated checks pass)
- [ ] Production adoption for the other reference domains once corresponding real DTOs exist
- [ ] Verify production adoption inside Obsidian desktop and physical mobile without vault-integration regression
- [x] Project-specific OpenCode skills validated for structure, discovery, and loading
- [ ] Desktop and physical-mobile Obsidian verification
- [ ] Run committed project-skill trigger/workflow evaluations (structure/discovery/load already verified)

## Approval rule

Do not expand the representative visual language to the remaining screens or approve changed visual baselines until the project owner explicitly approves the rendered home dashboard and project portfolio.
