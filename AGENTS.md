# Orbit HQ agent instructions

Orbit HQ is a standalone, local-first Obsidian plugin repository. The repository contains no private vault content; use anonymised fixtures for tests.

- Keep Obsidian API code in `plugin/`, UI code in `frontend/`, and business rules in Kotlin under `core/`.
- The Kotlin domain must not import Obsidian, Svelte, DOM, Node, Electron, JVM, or filesystem APIs.
- Cross the Kotlin/TypeScript boundary through primitive DTOs and JSON snapshots. Never expose raw Kotlin `Flow` or collections.
- Runtime code must work in Obsidian mobile: no Node built-ins, remote assets, HTTP server, shell, or direct filesystem.
- Existing vault data is read-only unless a separately reviewed action explicitly permits a write.
- Never commit vault contents, plugin settings, credentials, generated bundles, Gradle caches, or `node_modules`.
- Build with `npm run build`; test with `npm test`; type-check with `npm run typecheck`.
- Keep documentation aligned with implemented—not aspirational—behaviour.

## Orbit UI

- Load `.opencode/skills/orbit-ui-design/SKILL.md` for any presentation, component, screen, CSS, token, responsive, icon, or Storybook work.
- Load `.opencode/skills/orbit-ui-review/SKILL.md` after UI changes and for visual, responsive, interaction, or accessibility review.
- Load `.opencode/skills/orbit-obsidian-development/SKILL.md` for Obsidian APIs, plugin lifecycle, vault adapters, Kotlin/JS interop, or production UI wiring.
- Reuse approved components and tokens before adding variants or abstractions. Avoid arbitrary styling values and preserve the reference visual identity.
- Keep shared presentation independent of Obsidian and keep deterministic preview fixtures out of production integrations.
- Maintain keyboard, reduced-motion, responsive, and accessible behavior; use 44px touch targets where practical.
- Add or update production-component stories and inspect rendered screens at affected required pane widths.
- Run relevant interaction, accessibility, visual, type, test, and build checks. Report deviations and unverified Obsidian desktop/mobile behavior.
- Never update an existing visual baseline, bypass a test, or implement an Orbit UI deviation without explicit owner approval.
- Review installed third-party skill instructions and scripts before executing them.
