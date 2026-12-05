---
name: orbit-ui-design
description: Enforce and apply Orbit UI whenever implementing or changing Orbit HQ presentation, Svelte components, screen composition, CSS, design tokens, icons, responsive layouts, Storybook stories, or UI states. Use this skill for any user-facing frontend task in this repository, even when the request does not explicitly mention the design system. Stop and request owner approval rather than inventing or silently changing the approved visual language.
---

# Orbit UI design

Build Orbit HQ interfaces from the approved system instead of interpreting the visual language again for each task.

## Load only what the task needs

1. Always read `docs/ORBIT_UI.md` and `AGENTS.md`.
2. Read `docs/ORBIT_UI_PLAN.md` when work changes infrastructure, screen rollout, or approval gates.
3. Read `design/references/orbit-ui/manifest.json` and inspect the relevant PNGs for fidelity work.
4. Search `frontend/src/lib/orbit-ui/components/` and existing stories before proposing a component.
5. Read `docs/ARCHITECTURE.md` only when the change touches production data or plugin integration.

The CSS tokens and production components are authoritative. Documentation explains intent but must not duplicate values that can diverge.

## Workflow

1. Classify the request as a token, existing-component variant, new component, screen composition, or production integration.
2. Identify the closest approved reference and list any behavior the image does not define.
3. Reuse an existing component. Add a variant only when composition cannot express the requirement.
4. Use semantic Orbit tokens. Do not add literal colours, arbitrary spacing, gradients, shadows, or a new visual motif.
5. Keep presentation props primitive or serialisable and callbacks host-neutral. Never import Obsidian, bridge modules, vault adapters, Node, or fixtures into shared presentation components.
6. Implement semantic HTML, keyboard behavior, visible focus, pointer feedback, disabled/loading/error semantics, reduced motion, and practical 44px touch targets.
7. Adapt to the pane container at 320, 390, 600, 768, 1024, and 1440px. Do not hide required actions or rely on viewport media queries for component layout.
8. Add or update a Storybook story using the production component. Fixtures belong under `frontend/src/preview/`.
9. Run the validation workflow and inspect the rendered result before reporting completion.

## Approval boundary

Stop and request explicit owner approval when a task requires:

- a colour, typeface, spacing scale, radius, icon language, or motion pattern outside approved tokens;
- a substantial change to an approved component contract;
- expansion from the representative screens before their approval;
- fictional data in production;
- a visual baseline update.

Provide the reason, affected references/components, proposed token or contract change, and screenshots of the conservative current and proposed options. Do not implement the deviation while approval is unresolved.

## Validation

Run the narrowest applicable set, then the full required checks before completion:

```bash
npm run lint:orbit-ui
npm run typecheck
npm run build:storybook
npm run test:visual
npm test
npm run build
```

Inspect the changed stories at all affected required widths. Record commands, results, and screenshot paths. Report any reference deviation explicitly.
