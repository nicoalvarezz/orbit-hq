# Orbit HQ agent instructions

Orbit HQ is a standalone, local-first Obsidian plugin repository. The repository contains no private vault content; use anonymised fixtures for tests.

- Keep Obsidian API code in `plugin/`, UI code in `frontend/`, and business rules in Kotlin under `core/`.
- The Kotlin domain must not import Obsidian, Svelte, DOM, Node, Electron, JVM, or filesystem APIs.
- Cross the Kotlin/TypeScript boundary through primitive DTOs and JSON snapshots. Never expose raw Kotlin `Flow` or collections.
- Runtime code must work in Obsidian mobile: no Node built-ins, remote assets, HTTP server, shell, or direct filesystem.
- Existing vault data is read-only unless a separately reviewed action explicitly permits a write.
- Never commit vault contents, plugin settings, credentials, generated bundles, Gradle caches, or `node_modules`.
- Build with `npm run build`; test with `npm test`; type-check with `npm run typecheck`.
- Keep `docs/IMPLEMENTATION_PLAN.md` and `docs/DECISIONS.md` aligned with implemented—not aspirational—behaviour.
