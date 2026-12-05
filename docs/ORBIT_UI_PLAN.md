# Orbit UI implementation plan

Status: all 11 preview designs, the Wealth filters/investment-view variant, and the 11 existing screenshot baselines approved by owner on 2026-12-05. Production home, projects, and live Wealth have been adapted to existing snapshot data; the remaining domains need real data contracts. Obsidian desktop/mobile verification remains open.

## Repository findings

- Production is a Svelte 5 `ItemView` mounted by `plugin/src/views/OrbitView.ts`.
- Kotlin owns business rules and emits JSON snapshots through `OrbitDashboard`; TypeScript adapts the vault; Svelte owns presentation.
- Presentation is mostly in `frontend/src/App.svelte` and one global, host-scoped stylesheet. `AnalyticsPage.svelte` and `LineChart.svelte` are the only extracted visual components.
- The legacy `frontend/src/actions/icon.ts` imports Obsidian. Orbit UI's new components instead use a local Lucide-compatible icon adapter and render independently. Migrating legacy production UI remains a separate approval-gated task.
- Existing styles are scoped below `.orbit-hq-host`, already use container queries, and include a reduced-motion rule. Values and interaction states are duplicated and focus treatment is incomplete.
- Production data remains read-only and comes from the Kotlin snapshot. Preview fixtures must live under preview/test code and must never replace the production store.
- The production build is a Vite library build with `obsidian` externalised. Storybook can use the same Svelte source through a separate Vite configuration without changing runtime architecture.
- CI now runs Kotlin/TypeScript tests, token lint, type-checking, Storybook build, Playwright accessibility/interaction/visual checks, and the plugin build. Browser coverage includes all 11 previews and the Wealth variant; it does not verify Obsidian desktop/mobile behavior.
- `README.md` references documentation removed in the architecture clean-up. This plan and the restored implementation plan are the current roadmap sources; completed claims require recorded evidence.

## Target structure

```text
frontend/src/
  lib/orbit-ui/
    components/       reusable presentation components
    icons/            host-independent icon adapter
    styles/           tokens, reset, themes, component primitives
  screens/            production screen composition
  preview/            deterministic fixtures and preview-only adapters
.storybook/           Storybook configuration
design/references/     immutable owner-supplied references
tests/
  components/         behavior and accessibility checks
  visual/             Playwright specs; approved snapshots are owner-gated
```

Components accept primitive props, callbacks, and serialisable view models. They must not import Obsidian, Kotlin bridge modules, vault adapters, Node APIs, or fixture data.

## Delivery stages and gates

1. **References and foundations**
   - Preserve and checksum the 12 references.
   - Extract measured palette values and document inferred spacing/type/motion decisions.
   - Add scoped semantic tokens, dark reference theme, light compatibility theme, and Obsidian theme aliases.
   - Gate: token documentation identifies measured versus inferred values.
2. **Presentation seam and preview**
   - Add host-independent icons and foundational layout/interaction components.
   - Configure Storybook to render production components with deterministic local fixtures.
   - Gate: no Storybook-only copy of a production component.
3. **Representative vertical slice**
   - Recreate home dashboard and project portfolio using shared components.
   - Cover navigation, task completion, project filtering, focus, hover, pressed, disabled, and loading demonstrations.
   - Validate 320, 390, 600, 768, 1024, and 1440px containers.
   - Gate: owner reviews rendered screens before the visual language expands.
4. **Shared catalogue and remaining screens**
   - Extract only components justified by repeated structures.
   - Add project details, Engineering, Knowledge, Learning, Fitness, Wealth, Household, Life, and Agent operations previews.
   - Keep unfinished domain behavior in deterministic preview fixtures, not production business logic.
5. **Enforcement**
   - Add Playwright interaction, accessibility, and screenshot tests with fixed locale, date, viewport/container, fonts, and motion.
   - Add a token-value lint check for Orbit UI styles.
   - Commit candidate baselines for owner review; never auto-update approved snapshots.
6. **Production adoption**
   - Compose the existing live dashboard from approved shared components without replacing Kotlin/vault integrations.
   - Verify desktop Obsidian manually; record mobile Obsidian as a separate manual gate.
7. **Skills and permanent workflow**
   - Install and validate `orbit-ui-design`, `orbit-ui-review`, and `orbit-obsidian-development` under `.opencode/skills/`.
   - Commit trigger/workflow evaluations and verify OpenCode discovery/loading.

## Validation matrix

| Area | Automated | Manual |
| --- | --- | --- |
| Kotlin/TS behavior | `npm test` | Source-data semantics review |
| Types/build | `npm run typecheck`, `npm run build` | Obsidian load/unload |
| Components | Storybook interaction and accessibility tests | Keyboard and touch review |
| Responsive | Playwright at six container widths | Desktop/mobile pane resizing |
| Visual fidelity | Owner-gated Playwright screenshots | Side-by-side reference review |
| Mobile compatibility | Browser checks without Node/runtime services | Physical Obsidian mobile |

## Risks and constraints

- The references are narrow dark-theme captures, not complete behavior or light-theme specifications. Light mode is therefore an inferred compatibility theme until separately approved.
- The two home captures differ in width and overlap; they establish content and styling, not a single exact viewport baseline.
- Existing live DTOs do not support all 11 conceptual screens. Those screens remain preview compositions until a separately reviewed business milestone provides real data.
- Browser screenshots do not prove Obsidian theme, Electron, or mobile compatibility.
- Storybook and browser tooling are development dependencies only; generated bundles and browser caches remain uncommitted.
