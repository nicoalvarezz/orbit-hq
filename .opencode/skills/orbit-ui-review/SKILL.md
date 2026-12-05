---
name: orbit-ui-review
description: Review every Orbit HQ UI implementation or visual change with browser automation, reference comparison, responsive checks, interaction states, accessibility evidence, and baseline protection. Use after frontend changes, before claiming a screen or component is complete, and whenever the user asks for visual, UX, accessibility, responsive, Storybook, or screenshot review. Never update a visual baseline without explicit owner approval.
---

# Orbit UI review

Produce evidence, not a subjective “looks good.”

## Load only what the review needs

1. Read `AGENTS.md` and `docs/ORBIT_UI.md`.
2. Read the relevant screen mapping in `design/references/orbit-ui/manifest.json`.
3. Inspect only the reference PNGs, stories, components, and specs involved.
4. Read `docs/ORBIT_UI_PLAN.md` when deciding whether an approval gate has been met.

Before running an installed third-party skill or its scripts, inspect its `SKILL.md` and the script being executed.

## Review workflow

1. Confirm the preview renders the production component and deterministic fixtures.
2. Run token lint, type-checking, Storybook build, and the relevant Playwright tests.
3. Inspect at 320, 390, 600, 768, 1024, and 1440px pane widths.
4. Exercise applicable default, hover, pressed, keyboard focus, disabled, selected, loading, empty, and error states.
5. Verify keyboard order, accessible names, semantic controls, reduced motion, contrast, overflow, clipping, and practical touch targets.
6. Compare side-by-side with the mapped reference at its native width. Separate measurable deviations from behavior the image does not define.
7. Capture screenshots for the changed state and responsive extremes.
8. Check the production plugin build. Treat desktop and physical-mobile Obsidian verification as separate manual evidence.

Use Playwright locators by role or accessible name. Do not make tests depend on generated DOM structure.

## Baseline protection

- Never run `playwright test --update-snapshots` when a baseline exists unless the owner explicitly approves that exact update.
- A failing screenshot test is evidence of a change, not permission to replace expected output.
- Reference PNGs under `design/references/` are immutable source material, not test baselines.
- Candidate baselines remain pending until the owner records approval.

## Report

Report:

1. **Result** — pass, fail, or blocked.
2. **Evidence** — commands, widths, states, accessibility result, and screenshot paths.
3. **Deviations** — expected versus actual, with measurements where practical.
4. **Risks** — untested Obsidian desktop/mobile or theme behavior.
5. **Approval status** — candidate, approved, or owner decision required.

Do not mark untested work complete and do not suppress or bypass a failing check.
