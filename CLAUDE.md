# Book

Church Gospel Partners (ወንጌል ማህበርተኞች) monthly contribution book. See README.md.

- Single user, 6-digit PIN (`BOOK_PIN`), no accounts. Keep v1 simple; don't add auth libraries, an ORM, or expense tracking unless asked — income only.
- `/members` is the combined member list + year sheet (search/filter + all 12 months + totals). There is no separate `/sheet` route; clicking a name goes to `/members/[id]` for that person's full record and payment form.
- Next.js 16 + `pg` with plain SQL. Schema lives in `db/schema.sql` and must stay idempotent (`CREATE … IF NOT EXISTS`); `npm run db:setup` runs it on every deploy. For column changes add `ALTER TABLE … ADD COLUMN IF NOT EXISTS` at the end.
- Env: `DATABASE_URL`, `BOOK_PIN`, `SESSION_SECRET`, `PORT` (4500).
- Money is integer santim; use `parseBirr` / `formatBirr`. Dates are Ethiopian in the UI (`src/lib/ethiopian.ts`), stored as `date`.
- Every server action and page calls `requirePin()` (pages via the `(book)` layout).
- UI text is Amharic.
- Checks: `npm run lint && npm test && npm run build`.
- Deploy: `./deploy/update.sh` (PM2 app `book`).
