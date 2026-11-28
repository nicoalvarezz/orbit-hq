# Data contracts

## Indexed note DTO

`NoteInput(path, basename, modified, created, frontmatterJson, tags, content)`.

Content is populated for the configured task file and daily notes. Frontmatter values are normalised to strings; unknown properties are preserved in the DTO but ignored by domain rules.

## Daily historical metrics

Missing, blank, invalid, and `unknown` observations produce chart gaps. They are never converted to zero or carried forward.

| Property | Unit | Timing and meaning | Source |
|---|---|---|---|
| `bank_account_balance_eur` | EUR | End-of-day combined main-account and Revolut balance | Manual |
| `vusa_quantity` | units | End-of-day holding quantity | Manual initially |
| `vusa_value_eur` | EUR | End-of-day market value | Manual initially |
| `vwce_quantity` | units | End-of-day holding quantity | Manual initially |
| `vwce_value_eur` | EUR | End-of-day market value | Manual initially |
| `btc_quantity` | BTC | End-of-day holding quantity | Manual initially |
| `btc_value_eur` | EUR | End-of-day market value | Manual initially |
| `sol_quantity` | SOL | End-of-day holding quantity | Manual initially |
| `sol_value_eur` | EUR | End-of-day market value | Manual initially |
| `bank_of_ireland_pension_eur` | EUR | End-of-day pension snapshot | Manual |
| `zurich_pension_eur` | EUR | End-of-day pension snapshot | Manual |
| `pages_read` | pages | Calendar-day total recorded at end of day | Manual |
| `steps_walked` | steps | Final calendar-day total | Manual |
| `sleep_score` | Apple Watch score | Sleep ending on the daily note's morning | Manual initially |
| `sleep_hours` | decimal hours | Sleep ending on the daily note's morning; 7h30m is stored as `7.5` | Manual initially |
| `weight` | kg | Morning measurement under consistent clothing conditions | Manual |
| `bmi` | index | Morning scale measurement | Manual |
| `body_fat` | percent | Morning scale measurement | Manual |

Financial analytics display exact EUR amounts, absolute changes, and percentage changes. Initial net worth is the sum of bank balance, investment market values, and both pension snapshots. It excludes holding quantities, the owner's home, liabilities, and any untracked assets. Percentage change is calculated only between two valid observations.

Market-value and quantity charts remain separate: values support allocation and net-worth views; quantities support contribution and accumulation views. Daily metrics are for visibility and streaks and must not influence daily recommendations.

### Calculated state

Kotlin produces a bounded window from the earliest daily note within the last 365 calendar days through the local current date. Each series contains one point per calendar day, including explicit `null` gaps where the note or value is missing. Leading dates before the first available note are omitted to keep mobile state bounded.

Each summary contains:

- observation and calendar-point counts;
- latest and previous valid values;
- absolute and percentage change between those observations;
- average, minimum, and maximum;
- a seven-calendar-day average over valid observations;
- a total only for daily-total metrics such as steps and pages.

The domain emits the same summary shape for 7, 30, 90, and 365-day windows. The frontend selects these precomputed summaries and does not duplicate aggregation rules.

Percentage change is absent when no previous observation exists or the previous value is zero. Calculations retain full precision; display formatting and rounding belong to the UI.

The parser accepts numeric YAML values and legacy formatted strings such as currency symbols, thousands separators, percentages, kilograms, `7h 30m`, and `7:30`. Invalid and non-finite values are gaps. Legacy aliases `pages_read_last_night`, `imc`, and `wight` remain readable but are not written.

Net worth is emitted only when the bank balance, all four investment market values, and both pension values exist on the same date. Component subtotals and the final total are `null` for incomplete snapshots.

## Agent run contract (proposed, not yet consumed)

No compatible structured run format was discovered. Future integrations may write Markdown notes with:

```yaml
schema_version: 1
run_id: unique-id
agent: orbit
workflow: today
status: succeeded # running | succeeded | failed | cancelled
started_at: 2026-11-28T09:00:00Z
completed_at: 2026-11-28T09:01:12Z
summary: Short factual summary
outputs:
  - Machine/Outputs/example.md
errors: []
```

These records describe historical executions. They do not prove an agent is currently online. The contract will not be enabled until a location is explicitly configured and fixtures/tests exist.
