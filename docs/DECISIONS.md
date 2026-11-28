# Decisions

1. **Dedicated Kotlin/JS module, not extra multiplatform targets.** There is one browser target because no other target serves the product.
2. **JSON callback bridge.** Raw Flow and Kotlin collections are not stable TypeScript contracts. Primitive input DTOs and JSON output keep interop narrow.
3. **Native SVG/no chart library.** No chart is yet needed by the implemented MVP, avoiding bundle and accessibility cost.
4. **Plugin data owns mappings.** Notes own business data; Obsidian plugin settings own dashboard interpretation. No duplicate database or config note is introduced.
5. **Read-only MVP.** Quick creation and task mutation are deferred until conflict-safe, convention-preserving writes are designed and tested.
6. **Modification events are labelled honestly.** They are “recently changed,” never inferred productivity.
7. **Configuration defaults are vault-specific but editable.** This gives immediate utility without hardcoding domain logic to one hierarchy.
