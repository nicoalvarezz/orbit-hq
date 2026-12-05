# Visual baseline status

The project owner approved the **11 existing screenshot baselines** and all preview designs, including the Wealth filters/investment-view variant, in conversation on 2026-12-05. Approval covers only the exact files and hashes below; the Wealth variant has no screenshot baseline yet. No screenshots were regenerated or replaced for this approval.

| Baseline | SHA-256 |
| --- | --- |
| `home-reference.png` | `563cc8632a8c46a984d383102cf2892fded2901c867553c0b8a525dc77b2ffc9` |
| `projects-reference.png` | `e993f3f03d557a23f420469c6f2d6f1e9d80542ff10bb8834bc7afea323e1804` |
| `agent-operations-candidate.png` | `97d4a542794ead0334622764029a385ab440222e424de93b5bffabc7f3635242` |
| `engineering-hq-candidate.png` | `3d9c9dbf5f1493b8b461c6666e4c8b47581d4328b5984c40521fc13991ab42ed` |
| `fitness-lab-candidate.png` | `f41e12c409ee487b2265deb45ecfb9f782ddb22d529696930f9475e59a0a05e9` |
| `household-hq-candidate.png` | `13c7d50cc71ea05fee38aa23630eaaac1c6b4f8f7d69786ade8c8f83a4648cc3` |
| `knowledge-library-candidate.png` | `83323c280c3f5b5ad61c902b17fdc7a0babf543c9a35fbbae8fd4e6fe18c26a7` |
| `learning-studio-candidate.png` | `4bbcac6baf8090e96e56808e52b3d666478fbcccc49143a8b79f5812920a58a0` |
| `life-hq-candidate.png` | `9011a00a2fff9c32afc9453b4a8777ee96d4009e6d8133e8b8302a4329581388` |
| `project-details-candidate.png` | `316ca06962a9064a5c4c43d836e32173a2fb2190ea997d498a4c33b091bc731e` |
| `wealth-hq-candidate.png` | `87972d80393ed29a3401f356120f211cc6a8bedddf203664bfad1ac151aad27d` |

The nine `reference-screens.pw.ts-snapshots/*-candidate.png` files retain their original filenames but are now approved baselines, not source reference PNGs. They were originally created with `--update-snapshots=missing` only.

Known deviations accepted in these existing baselines: short screens show white Storybook canvas below the scoped screen; Engineering's impact number and Wealth's net-worth amount are smaller than in the source references. Future fixes change the approved baseline and require separate approval.

They were generated under fixed Chromium, locale, timezone, colour scheme, reduced-motion, fixture, and viewport settings. They protect the approved implementation from accidental drift. Browser tests do not establish Obsidian desktop or physical-mobile compatibility.

Do not run `playwright test --update-snapshots` after these files exist without explicit owner approval for the specific future change. This approval is not advance permission to replace any snapshot. The immutable source references remain under `design/references/orbit-ui/`.

The owner requested on 2026-12-05 that CI stop running pixel-screenshot comparisons for now. Only tests tagged `@snapshot` are excluded from `npm run test:visual:ci`; responsive, interaction, and accessibility checks remain in CI. Run `npm run test:visual` locally for the full suite, including approved baseline comparisons. The baseline files and thresholds have not changed.

## Linux CI differences

The approved snapshots were captured on macOS. GitHub Actions uses Ubuntu; pixel differences there require inspection, not an automatic tolerance increase or replacement. When a visual check fails, the workflow uploads `test-results/` (actual and diff images plus traces) and `playwright-report/` as a `visual-test-evidence-<sha>` artifact. Compare these with the approved snapshots before proposing platform-specific baselines. Any new Linux baseline requires its own owner approval.
