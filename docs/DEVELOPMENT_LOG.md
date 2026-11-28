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

## 2026-11-29 — historical calculation engine

- Added Kotlin models for historical points, summaries, metric series, and complete net-worth snapshots.
- Added a bounded 365-day calendar index so missing notes and missing values remain explicit chart gaps.
- Added tolerant parsing for numeric YAML and legacy currency, unit, percentage, thousands-separator, and sleep-duration formats.
- Added absolute and percentage changes, totals for daily-total metrics, averages, extrema, and seven-day averages.
- Added aliases for the retired `pages_read_last_night`, `imc`, and `wight` properties.
- Added Kotlin tests covering parsing, gaps, legacy aliases, zero denominators, summaries, month boundaries, and complete versus incomplete net-worth snapshots.

## 2026-11-29 — historical analytics UI

- Added Kotlin-owned summaries for 7, 30, 90, and 365-day ranges.
- Added an Analytics navigation page with Health, Activity, and Finance domains.
- Added metric and range selectors, summary cards, source-note links, and responsive native-SVG line charts.
- Added net-worth history as a first-class finance metric while retaining separate balance, value, pension, and quantity series.
- Prepared version 0.2.0 for release.
