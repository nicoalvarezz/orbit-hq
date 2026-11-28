# Data contracts

## Indexed note DTO

`NoteInput(path, basename, modified, created, frontmatterJson, tags, content)`.

Content is populated only for configured task and current daily files in the MVP. Frontmatter values are normalised to strings; unknown properties are preserved in the DTO but ignored by domain rules.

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
