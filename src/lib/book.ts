import "server-only";
import { one, query } from "./db";

export type Member = {
  id: number;
  number: number;
  full_name: string;
  sub_city: string | null;
  kebele: string | null;
  phone: string | null;
  fellowship: string | null;
  monthly_amount: number;
  active: boolean;
  notes: string | null;
};

export type Payment = { id: number; member_id: number; year: number; month: number; amount: number; paid_on: string; note: string | null };

export async function getMember(id: number) {
  return one<Member>("SELECT * FROM member WHERE id = $1", [id]);
}

export async function openingBalance() {
  return (await one<{ opening_balance: number }>("SELECT opening_balance FROM settings WHERE id = 1"))?.opening_balance ?? 0;
}

/** Money in hand: opening balance + every contribution collected since. */
export async function balanceOnHand() {
  const r = await one<{ v: number }>(
    `SELECT (SELECT opening_balance FROM settings WHERE id = 1)
          + (SELECT COALESCE(SUM(amount), 0) FROM payment) AS v`,
  );
  return r?.v ?? 0;
}

/** Per-month totals for one Ethiopian year (index 0 = መስከረም). */
export async function monthlyTotals(year: number) {
  const paid = await query<{ month: number; total: number; payers: number }>(
    "SELECT month, SUM(amount) AS total, COUNT(*) AS payers FROM payment WHERE year = $1 GROUP BY month",
    [year],
  );
  return Array.from({ length: 12 }, (_, i) => {
    const m = i + 1;
    const p = paid.find((r) => r.month === m);
    return { month: m, collected: p?.total ?? 0, payers: p?.payers ?? 0 };
  });
}

export async function fellowships() {
  const rows = await query<{ fellowship: string }>(
    "SELECT DISTINCT fellowship FROM member WHERE fellowship IS NOT NULL ORDER BY fellowship",
  );
  return rows.map((r) => r.fellowship);
}

export async function nextMemberNumber() {
  return (await one<{ n: number }>("SELECT COALESCE(MAX(number), 0) + 1 AS n FROM member"))?.n ?? 1;
}

/** Years that have any payments, plus the current one, newest first. */
export async function knownYears(current: number) {
  const rows = await query<{ year: number }>("SELECT DISTINCT year FROM payment");
  return [...new Set([current, ...rows.map((r) => r.year)])].sort((a, b) => b - a);
}

/** Active members who haven't paid for this month, by booklet number. */
export async function unpaidFor(year: number, month: number) {
  return query<Pick<Member, "id" | "number" | "full_name" | "phone" | "fellowship">>(
    `SELECT id, number, full_name, phone, fellowship FROM member m
      WHERE active AND NOT EXISTS (SELECT 1 FROM payment p WHERE p.member_id = m.id AND p.year = $1 AND p.month = $2)
      ORDER BY number`,
    [year, month],
  );
}

export type SheetRow = Pick<Member, "id" | "number" | "full_name" | "fellowship" | "phone" | "active"> & {
  months: (number | null)[];
};

/**
 * Members with their 12 month amounts (null = unpaid) for a year — the combined
 * members-list + year-sheet view. Same search/filter rules the old member list used.
 */
export async function loadSheet(year: number, { search = "", fellowship = "", all = false } = {}) {
  return query<SheetRow>(
    `SELECT m.id, m.number, m.full_name, m.fellowship, m.phone, m.active,
            ARRAY(SELECT (SELECT p.amount FROM payment p WHERE p.member_id = m.id AND p.year = $1 AND p.month = g)
                    FROM generate_series(1, 12) g ORDER BY g) AS months
       FROM member m
      WHERE ($2 = '' OR m.full_name ILIKE '%' || $2 || '%' OR m.phone ILIKE '%' || $2 || '%' OR m.number::text = $2)
        AND ($3 = '' OR m.fellowship = $3)
        AND ($4 OR m.active)
      ORDER BY m.active DESC, m.number`,
    [year, search, fellowship, all],
  );
}
