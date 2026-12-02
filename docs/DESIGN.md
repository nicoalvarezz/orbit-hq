# Orbit HQ design system

Status: the shell, Overview, Projects, Analytics, and Activity patterns described as **implemented** exist in the current UI. Domain expansion and richer project detail are planned.

The supplied Eric Michaud videos and Easy Machine HQ page were not inspectable through the available fetch tool during Phase 0, so this specification does not claim details from them. It is grounded in the existing product, the user-provided design principles, Obsidian’s host conventions, and accessible Kotlin/Svelte/Obsidian sample-plugin references.

## Product character

Orbit HQ should feel like a compact native workspace inside Obsidian: calm, information-dense, direct, and trustworthy. It should not look like a generic administration dashboard or imply intelligence that deterministic rules did not provide.

Design priorities:

1. Answer “what needs attention?” before presenting decoration.
2. Keep source records one interaction away.
3. Label calculations and file events honestly.
4. Use progressive disclosure for diagnostics and secondary detail.
5. Preserve Obsidian theme compatibility in light and dark modes.

## Tokens

Orbit HQ styles are scoped below `.orbit-hq-host`. Use Obsidian variables rather than fixed theme colors.

| Purpose | Token |
|---|---|
| Primary surface | `--background-primary` |
| Secondary surface | `--background-secondary` |
| Border | `--background-modifier-border` |
| Hover/selected surface | `--background-modifier-hover` |
| Primary text | `--text-normal` |
| Secondary text | `--text-muted` |
| Accent/action | `--text-accent`, `--interactive-accent` |
| Semantic status | Obsidian `--color-*` variables |
| Interface font | `--font-interface` |
| Base radius | 12px; controls may use smaller radii |
| Minimum essential touch target | 44px |

Spacing uses a compact 4/8px rhythm, with 14–20px component padding and responsive 24–48px workspace padding. Decorative gradients are avoided except for restrained analytics tints that communicate series state.

## Information hierarchy

### Overview

1. Page identity and date.
2. Today’s recorded focus with a source-note action.
3. Four high-value metrics with traceable definitions.
4. Deterministic attention feed with reason and score.
5. Weekly explicit Activity count and active projects.
6. Recently changed records, explicitly labelled as file activity.

Empty states should explain the source convention needed to populate a section. Unknown data must display as “Unknown,” never as zero.

### Projects

The implemented portfolio is a source-linked list with status, area, and deadline. Planned project detail should progressively reveal recorded tasks, related notes, decisions, blockers, milestones, and retrospective material. Missing optional sections should disappear rather than render empty chrome. No project completion percentage is shown without a meaningful denominator.

### Analytics

Native SVG is the default charting approach. Charts require visible labels, keyboard-focusable points where interactive, textual summaries, gap-preserving series, and source navigation. Color is supplementary rather than the only signal.

### Activity

Differentiate explicit daily Activity entries, agent-generated files, and generic modification events. A modification timestamp is not presented as productive work or an agent execution result.

## Responsive layout

| Container width | Layout |
|---|---|
| Above 980px | Full internal sidebar, multi-column metrics, two-column supporting panels |
| 761–980px | Icon sidebar, two-column metrics, stacked supporting panels |
| 760px and below | Dedicated mobile shell, compact header, stacked content, bottom navigation, safe-area padding |

Mobile requirements:

- no essential hover behavior;
- no horizontal page overflow;
- touch-friendly controls;
- charts support vertical page scrolling;
- bottom navigation accounts for `env(safe-area-inset-bottom)`;
- essential actions remain usable without a hardware keyboard.

These are design and code-level requirements. Physical-device behavior remains unverified until recorded in [`MOBILE_COMPATIBILITY.md`](MOBILE_COMPATIBILITY.md).

## Components and states

- **Metric:** label, value/Unknown, source definition, optional navigation.
- **Attention row:** title, deterministic reason, score/kind, source action.
- **Project row:** identity, area/status/deadline, recorded task summary when available.
- **Diagnostic:** actionable source path, field, plain-language issue; must not block healthy records.
- **Timeline item:** source category, label, path, timestamp.
- **Empty state:** icon, concrete explanation, no invented data.
- **Error state:** localized and recoverable; preserve the rest of the dashboard.

Use Obsidian’s icon system and safe text rendering. Vault text is rendered as text, not injected HTML.

## Navigation

Implemented navigation contains Overview, Projects, Analytics, and Activity. Work, Knowledge, Learning, Training, Finance, Food, Personal, Agent Operations, and Settings should appear only when their screens provide functioning value. Configuration controls domain visibility; hidden navigation is not a privacy boundary.

## Accessibility checklist

- semantic headings and landmarks;
- visible keyboard focus;
- useful button labels and titles;
- status not conveyed by color alone;
- sufficient contrast through Obsidian variables;
- reduced motion support;
- readable zoom and reflow;
- no essential pointer hover;
- screen-reader text for chart meaning and empty states.
