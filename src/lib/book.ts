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

export type Fund = { id: number; name: string; active: boolean };

export async function getMember(id: number) {
  return one<Member>("SELECT * FROM member WHERE id = $1", [id]);
}

export async function openingBalance() {
  return (await one<{ opening_balance: number }>("SELECT opening_balance FROM settings WHERE id = 1"))?.opening_balance ?? 0;
}

/** Money in hand: opening balance + every contribution − every expense. */
export async function balanceOnHand() {
  const r = await one<{ v: number }>(
    `SELECT (SELECT opening_balance FROM settings WHERE id = 1)
          + (SELECT COALESCE(SUM(amount), 0) FROM payment)
          - (SELECT COALESCE(SUM(amount), 0) FROM expense) AS v`,
  );
  return r?.v ?? 0;
}

/** Per-month totals for one Ethiopian year (index 0 = መስከረም). Expenses in ጳጉሜ count with ነሐሴ. */
export async function monthlyTotals(year: number) {
  const [paid, spent] = await Promise.all([
    query<{ month: number; total: number; payers: number }>(
      "SELECT month, SUM(amount) AS total, COUNT(*) AS payers FROM payment WHERE year = $1 GROUP BY month",
      [year],
    ),
    query<{ month: number; total: number }>(
      "SELECT LEAST(month, 12) AS month, SUM(amount) AS total FROM expense WHERE year = $1 GROUP BY LEAST(month, 12)",
      [year],
    ),
  ]);
  return Array.from({ length: 12 }, (_, i) => {
    const m = i + 1;
    const p = paid.find((r) => r.month === m);
    return { month: m, collected: p?.total ?? 0, payers: p?.payers ?? 0, spent: spent.find((r) => r.month === m)?.total ?? 0 };
  });
}

export async function spendingByFund(year: number) {
  return query<Fund & { spent: number; count: number }>(
    `SELECT f.id, f.name, f.active, COALESCE(SUM(e.amount), 0) AS spent, COUNT(e.id) AS count
       FROM fund f LEFT JOIN expense e ON e.fund_id = f.id AND e.year = $1
      GROUP BY f.id
     HAVING f.active OR COUNT(e.id) > 0
      ORDER BY f.id`,
    [year],
  );
}

export async function funds() {
  return query<Fund & { uses: number }>(
    "SELECT f.*, (SELECT COUNT(*) FROM expense e WHERE e.fund_id = f.id) AS uses FROM fund f ORDER BY f.id",
  );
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

/** Years that have any data, plus the current one, newest first. */
export async function knownYears(current: number) {
  const rows = await query<{ year: number }>("SELECT year FROM payment UNION SELECT year FROM expense");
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

export type SheetRow = Pick<Member, "id" | "number" | "full_name" | "fellowship" | "active"> & { months: (number | null)[] };

/** Every member with their 12 month amounts (null = unpaid) for a year. */
export async function loadSheet(year: number, fellowship = "") {
  return query<SheetRow>(
    `SELECT m.id, m.number, m.full_name, m.fellowship, m.active,
            ARRAY(SELECT (SELECT p.amount FROM payment p WHERE p.member_id = m.id AND p.year = $1 AND p.month = g)
                    FROM generate_series(1, 12) g ORDER BY g) AS months
       FROM member m
      WHERE ($2 = '' OR m.fellowship = $2)
        AND (m.active OR EXISTS (SELECT 1 FROM payment p WHERE p.member_id = m.id AND p.year = $1))
      ORDER BY m.number`,
    [year, fellowship],
  );
}
