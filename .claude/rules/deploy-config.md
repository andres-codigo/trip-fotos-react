---
paths:
    - 'vercel.json'
    - 'firebase/**'
    - 'src/constants/ui/paths.js'
    - 'src/services/**'
---

# Deploy config

- Do not add a route to `PATHS` without adding it to the `rewrites` allow-list in `vercel.json` (a Vitest drift check enforces it)
- Do not add a database or Storage field, or a write limit, without updating `firebase/database.rules.json` / `firebase/storage.rules` to match: client-side validation must mirror the rules. Deploy rule changes with `npm run firebase:rules` before the merge, which is the production deploy
- A data-model change also updates the emulator seed (`scripts/seed-emulators.mjs`) and, when existing records need the new shape, a backfill script run after the rules deploy and before the merge, in the order and for the reason in [Deploy order](../../docs/ci-cd.md#finishing-an-issue) (a rule that closes a path the live app still reads deploys after the backfill instead, as for `/publicTrips`). A field on the public summary goes through `toPublicTrip` and the `/publicTrips` rules together (see `store.instructions.md`)
