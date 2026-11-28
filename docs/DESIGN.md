# Design

Orbit HQ uses a restrained application shell inspired by compact developer tools, not a card-heavy admin template.

## Tokens and hierarchy

- All colours come from Obsidian theme variables; status accents use Obsidian's semantic colour variables.
- A single 8px radius, subtle 1px borders, and four spacing steps keep density consistent.
- Typography uses the active Obsidian interface font. Eyebrows identify provenance; headings identify actions or records.
- A full-width product header, grouped navigation, larger native icons, and a broad command-centre workspace establish the application shell.
- Metrics form a four-card row. Attention spans the workspace, with weekly activity and projects below it. The focus strip appears when a daily source exists.
- Empty states explain which mapping or source would populate a section.

## Interaction

- Every displayed record is a button that opens its source note.
- Attention entries show deterministic scores and reasons.
- Desktop uses a narrow internal sidebar. Medium panes collapse it to icons. Phone-sized containers use stacked sections and a bottom navigation bar.
- Touch targets are at least 44px in the mobile layout. Essential actions do not require hover or keyboard input.
- Motion is non-essential and disabled under `prefers-reduced-motion`.

## Scope

Implemented pages are Overview, Projects, and Activity. Unpopulated domain pages are intentionally absent. Planned views must first demonstrate a real data mapping.
