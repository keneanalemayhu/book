# Book — የወንጌል ማህበርተኞች መዝገብ

A digital version of the church's Gospel Partners membership booklet (የአባልነት ደብተር): every member pays a set amount each month (usually 100 birr), and the money goes to charity, mission and other work outside the church. It is separate from tithes and gifts.

v1 is deliberately small: one user (the treasurer), a 6-digit PIN instead of accounts, Amharic interface, Ethiopian calendar throughout, income only — no expense tracking.

## What it does

- **Members (አባላት)** — one combined list and year sheet: every member with their 12 months of payments and the year's total, searchable by name/number/phone, filterable by fellowship, any year, print or download for Excel. Members who stop are marked inactive, never deleted.
- **A member's page** — click a name to see their full booklet entry: number (ቁጥር), address, phone, home fellowship (የቤት ህብረት), usual monthly amount, the booklet table (መስከረም … ነሐሴ) for any year, and the form to record a payment (tick one or several months, amount, Ethiopian date). Unpaid past months are highlighted.
- **Summary** — money in hand, this month's collection and who hasn't paid yet (with tap-to-call), month-by-month income.
- **Exports** — members/year sheet and all payments as CSV (opens in Excel with Amharic intact).

Money is stored as whole santim (integers), so totals never drift.

## Stack

Next.js 16 (App Router, server actions) · PostgreSQL via `pg` with plain SQL · Tailwind 4 · Noto Sans Ethiopic. No ORM, no auth library.

```
db/schema.sql          tables (idempotent, run on every deploy)
src/lib/ethiopian.ts   Ethiopian ↔ Gregorian calendar
src/lib/pin.ts         PIN check, session cookie, lockout after 5 wrong tries
src/lib/book.ts        report queries
src/app/actions.ts     every write (each one checks the PIN first)
src/app/(book)/        the pages
src/app/export/        CSV downloads
```

## Run locally

```bash
cp .env.example .env        # set DATABASE_URL, BOOK_PIN, SESSION_SECRET
npm install
npm run db:setup
npm run dev                 # http://localhost:4500
npm test                    # calendar + money tests
```

## Deploy (PM2 + nginx, same pattern as the other apps)

```bash
git clone https://github.com/keneanalemayhu/book && cd book
cp .env.example .env && chmod 600 .env   # fill it in; SESSION_SECRET from `openssl rand -hex 32`
# database
NEWPASS=$(openssl rand -hex 24)
sudo -u postgres psql -c "CREATE USER book WITH PASSWORD '$NEWPASS'" -c "CREATE DATABASE book OWNER book"
sed -i '/^DATABASE_URL=/d' .env && echo "DATABASE_URL=postgresql://book:$NEWPASS@localhost:5432/book" >> .env && unset NEWPASS
npm ci && npm run db:setup && npm run build
mkdir -p logs && pm2 start ecosystem.config.cjs && pm2 save
curl -sI localhost:4500/login | head -1
```

Then nginx with `deploy/nginx.conf` and `sudo certbot --nginx -d <book-host>`. **Use HTTPS** — the session cookie is marked secure in production.

Later deploys: `./deploy/update.sh`.

### Backups

The database is the only thing that matters. Add the nightly dump to cron:

```
15 2 * * * /home/<user>/book/deploy/backup.sh >> /home/<user>/book/logs/backup.log 2>&1
```

and copy `~/backups/book` off the server with the existing off-site backup job. Restore: `pg_restore --clean -d "$DATABASE_URL" book-YYYY-MM-DD.dump`.

### Changing the PIN

Edit `BOOK_PIN` in `.env`, then `pm2 restart book --update-env`. Every device is signed out.

## Not in v1 (on purpose)

Expense tracking, multiple users or roles, member self-service, SMS reminders, receipts, photos.
