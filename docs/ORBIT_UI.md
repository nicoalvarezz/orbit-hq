# Orbit UI

Orbit UI is the scoped presentation system for Orbit HQ. The implementation is authoritative:

- tokens: `frontend/src/lib/orbit-ui/styles/tokens.css`
- components: `frontend/src/lib/orbit-ui/components/`
- icons: `frontend/src/lib/orbit-ui/icons/`
- screen compositions: `frontend/src/screens/`
- references and mapping: `design/references/orbit-ui/manifest.json`

Do not duplicate token values in documentation or add literal colours in Orbit UI components.

## Principles

1. Preserve the reference set’s quiet, compact dark interface.
2. Use hierarchy, spacing, borders, and state—not decoration—to communicate structure.
3. Compose existing components before adding an abstraction.
4. Keep presentation serialisable and independent of Obsidian APIs.
5. Make keyboard, pointer, and touch behavior equivalent; hover is never the only affordance.
6. Treat preview data as deterministic examples, never production vault data.

## Foundation provenance

The following exact colours are **measured** dominant pixels from the 12 reference PNGs:

| Role | Value |
| --- | --- |
| Original reference canvas | `#181C23` |
| Card surface | `#282C38` |
| Elevated/hover surface | `#323D44` |
| Pressed surface | `#3A3E4C` |
| Border/progress track | `#3F4353` |
| Primary accent | `#B4B7FA` |
| Primary text | `#EEEEEE` |
| Secondary text | `#D1D1D1` |
| Success | `#94D0B3` |
| Success surface | `#446258` |
| Warning | `#E1C584` |
| Danger | `#E2A590` |
| Neutral chart line | `#72778E` |
| Primary action surface | `#404260` |

Typography scale, muted text, spacing, radii, dimensions, focus treatment, timing, easing, and responsive thresholds are **inferred** from raster measurements and accessibility requirements. They remain owner-reviewable decisions, not claimed source values.

The owner requested `#1E1E2E` for the dark screen canvas in place of the originally measured reference colour. The source reference PNGs retain their original colours. Existing screenshot baselines were approved before this change and must not be updated without separate owner approval.

The deterministic preview and plugin self-host Inter from the npm package. The plugin inlines the font into `styles.css` so no extra file or network asset is needed. Orbit UI's scale uses fixed pixel tokens to preserve the approved Storybook dimensions when Obsidian changes its root font size; the legacy application shell still uses Obsidian's interface font.

## Themes

- `data-theme="dark"` is the reference theme and visual authority.
- `data-theme="light"` is an inferred compatibility theme; it is not reference-approved.
- `data-theme="auto"` follows an Obsidian `.theme-light` ancestor and otherwise uses Orbit dark.
- `data-theme="obsidian"` maps surfaces and text to Obsidian semantic variables while retaining safe Orbit fallbacks.

All selectors are rooted below `.orbit-ui`; legacy production selectors remain below `.orbit-hq-host`. Orbit UI must not style Obsidian or another plugin.

## Interaction contract

Interactive components implement applicable states:

| State | Contract |
| --- | --- |
| Default | Semantic element and accessible name |
| Hover | Surface or colour feedback only; no hidden required action |
| Pressed | Pressed surface and brief 1px displacement where appropriate |
| Focus | 2px accent outline with 3px offset |
| Disabled | Native disabled semantics and reduced opacity |
| Selected | `aria-pressed`, checked state, or active navigation semantics |
| Loading | `aria-busy`, disabled activation, and a labelled persistent control |
| Error | Danger token plus explanatory text; never colour alone |

Primary controls are at least 44px. Dense desktop list rows may use 32–36px when the full row is clickable; the 320–390px layouts restore 44px targets. Motion is short, functional, and removed under `prefers-reduced-motion`.

## Responsive rules

Components respond to their Obsidian pane container, not the browser viewport.

| Container | Adaptation |
| --- | --- |
| 320px | One-column cards, wrapped actions, 44px rows |
| 390px | Two-column domain cards; compact three-metric summaries where legible |
| 600px | Reference two-column portfolio and three-column home grids |
| 768px | Same information architecture with increased breathing room |
| 1024px | Up to three project cards; wider content padding |
| 1440px | Content capped at 1120px; no uncontrolled line growth |

Horizontal scrolling is reserved for explicit column/rail modes. Text truncation must retain an accessible name or tooltip. Actions may wrap or move below content; they must not disappear.

## Current catalogue

Implemented for the approved preview designs:

- layout: `PageHeader`, `Card`, `Section`, `Tabs`
- data: `MetricCard`, `ProgressBar`, keyboard-inspectable preview `LineChart`
- domain: `DomainCard`, `ProjectCard`, `TaskList`
- interaction: `Button`, `IconButton`, `Checkbox`
- screens: home dashboard, project portfolio, and nine additional reference-screen preview compositions

The remaining requested catalogue is intentionally deferred until repeated structures justify it. The nine additional screens use a shared preview composition and remain separate from production data integration.

## Screen preview mapping

| Screen | Storybook story |
| --- | --- |
| Home dashboard | `Screens/01 Home dashboard/Reference` |
| Project portfolio | `Screens/02 Project portfolio/Reference` |
| Project details | `Screens/Reference screens/Project Details` |
| Engineering HQ | `Screens/Reference screens/Engineering HQ` |
| Knowledge library | `Screens/Reference screens/Knowledge Library` |
| Learning studio | `Screens/Reference screens/Learning Studio` |
| Fitness Lab | `Screens/Reference screens/Fitness Lab` |
| Wealth HQ | `Screens/Reference screens/Wealth HQ` |
| Household HQ | `Screens/Reference screens/Household HQ` |
| Life HQ | `Screens/Reference screens/Life HQ` |
| Agent operations | `Screens/Reference screens/Agent Operations` |

These are deterministic demonstration screens, not live vault-backed production screens. Their copy, dates, and metrics are examples from the supplied images; interactions mutate only in-memory preview state.

`Screens/Reference screens/Wealth With Filters` is an additional review variant: 7/30/90 days and All change both the net-worth and selected investment chart. The separate investment views mirror existing analytics categories (VUSA, VWCE, Bitcoin, Solana, and two pensions). All displayed series are deterministic illustrative values, not actual holdings, returns, or live vault data. The original Wealth HQ baseline remains unchanged; the filter variant has no screenshot baseline.

## Live plugin adoption

The production Obsidian view now renders `HomeDashboardScreen`, `ProjectPortfolioScreen`, and `WealthScreen` using the existing read-only dashboard snapshot. The approved dark Orbit palette is used in dark-mode Obsidian; light-mode Obsidian still uses the inferred compatibility theme. `frontend/src/screens/productionModels.ts` maps only observed counts, project paths/status/task totals, focus, and attention; no demo priorities, agent briefing, project creation, or inferred next actions are shown. Additional observed metrics and weekly activity are available under “More vault activity” on Home. Wealth ranges filter recorded dates and its investment views read the existing historical series; no preview values or budget estimates enter production. The prior historical analytics and activity screens remain available.

The remaining eight reference screens (including project details) are **not production views**: their screenshot-specific fields do not exist in the current snapshot. Their Storybook previews remain illustrative pending a separately specified data contract. The production stories under `Screens/Production home`, `Screens/Production projects`, and `Screens/Production wealth` exercise recorded and empty states with anonymised fixtures. Desktop Obsidian and physical mobile verification remain outstanding.

## Adding a component or screen

Reuse `frontend/src/lib/orbit-ui/components/` first. New components take serialisable props and callback events, use semantic tokens, and include stories for applicable states. For a new preview screen, add an anonymised fixed model under `frontend/src/preview/`, compose production presentation components under `frontend/src/screens/`, and add a Storybook story plus responsive, interaction, accessibility, and visual checks. For a design change, document the reference deviation, propose token/component changes, and obtain owner approval before changing approved baselines.

## Development

```bash
npm run storybook
npm run build:storybook
npm run test:visual
npm run lint:orbit-ui
```

Stories render production presentation components with fixtures from `frontend/src/preview/fixtures.ts`. Add a component story covering applicable states and a screen story at the same time as implementation.

Visual snapshots are owner-gated. The 11 existing baselines are approved at their recorded hashes; the Wealth-filter variant has no baseline yet. See `tests/visual/README.md`. Never run the snapshot update command for an existing baseline without explicit approval for that specific change. Browser validation does not replace desktop and physical-mobile Obsidian checks.
