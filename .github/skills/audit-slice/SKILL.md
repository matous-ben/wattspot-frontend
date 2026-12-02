---
name: audit-slice
description: Audits recent changes against WattSpot rules (tokens, Czech copy, Vitest tests, and build).
---
Before finishing the current task, verify:
1. No hardcoded hex colors exist in modified `.tsx` files.
2. All user-facing strings and `Intl.NumberFormat('cs-CZ')` formats are in Czech, while identifiers are in English.
3. Pure logic in `src/lib/` has corresponding unit tests in `src/tests/`.
4. Run `npm run build` (or typecheck) and `npx vitest run` to confirm zero TypeScript or test errors.
