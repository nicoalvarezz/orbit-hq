# Development log

## 2026-11-28

- Audited vault rules, representative data, Bases, enabled plugins, and metadata counts without changing source notes.
- Confirmed Kotlin/JS 2.2.21 can export a narrow bridge and bundle coroutines/serialization with Vite.
- Implemented Kotlin task parsing, metrics, configuration validation, attention scoring, project discovery, immutable dashboard state, and callback subscriptions backed by Flow.
- Implemented the Obsidian adapter, Svelte ItemView, settings tab, responsive Overview/Projects/Activity UI, event cleanup, and private installer.
- Fixed JavaScript-regex compatibility and local-date handling through browser tests.
- Build artifact size at this point: about 406 KB uncompressed / 127 KB gzip for `main.js`, plus 8.4 KB CSS.
- Runtime loading in Obsidian and physical-device behaviour remain unverified.

## 2026-11-28 — visual iteration

- Reworked the shell toward the approved command-centre reference: full-width header, wider grouped sidebar, larger Obsidian-native icons, larger metrics, a full-width attention feed, and balanced lower panels.
- Added a real completed-task metric from TaskForge.
- Added a seven-calendar-day activity chart that counts only explicit `## Activity` log entries; no file timestamp is treated as work.
- Added Kotlin tests for activity parsing and date boundaries.
- Updated bundle size: about 417 KB uncompressed / 130 KB gzip for `main.js`, plus 11.9 KB CSS.
