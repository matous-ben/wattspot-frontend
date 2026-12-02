---
name: build-page
description: Creates a new WattSpot route view in src/pages/ enforcing all 6 UI states, Czech copy, and design tokens.
---
When building or updating a page in `src/pages/`:
1. Read `SPEC.md` for the exact route layout, mock data requirements, and Czech UI labels.
2. Implement all 6 mandatory states: populated, loading (`Skeleton`), error, empty, not found, and success toast.
3. Use only semantic `@theme` classes from `src/index.css` (no raw hex values) and add `tabular-nums` to all `Kč/kWh` prices.
4. Keep touch targets at least `44x44px` and verify mobile-first responsiveness (`390px` base -> `md:` -> `lg:`).
