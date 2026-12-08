import { NextResponse, type NextRequest } from "next/server";
import { loadSheet } from "@/lib/book";
import { query } from "@/lib/db";
import { BOOK_MONTHS, MONTHS, formatEth } from "@/lib/ethiopian";
import { isUnlocked } from "@/lib/pin";
import { yearParam } from "@/lib/year";

export const dynamic = "force-dynamic";

const birr = (santim: number | null) => (santim == null ? "" : (santim / 100).toFixed(2));
const ethDate = (iso: string) => formatEth(new Date(`${iso}T00:00:00Z`));

function csv(rows: (string | number | null)[][]) {
  const cell = (v: string | number | null) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  // The BOM makes Excel read the Amharic correctly.
  return "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  if (!(await isUnlocked())) return NextResponse.redirect(new URL("/login", req.url));
  const { kind } = await params;
  const yearArg = req.nextUrl.searchParams.get("year");
  let name: string;
  let rows: (string | number | null)[][];

  if (kind === "sheet") {
    const year = yearParam(yearArg ?? undefined);
    const sheet = await loadSheet(year);
    name = `mezgeb-${year}`;
    rows = [
      ["ቁጥር", "ሙሉ ስም", "ህብረት", ...BOOK_MONTHS, "ድምር"],
      ...sheet.map((r) => [
        r.number,
        r.full_name,
        r.fellowship,
        ...r.months.map(birr),
        birr(r.months.reduce<number>((s, a) => s + (a ?? 0), 0)),
      ]),
    ];
  } else if (kind === "members") {
    const list = await query<Record<string, string | number | boolean | null>>("SELECT * FROM member ORDER BY number");
    name = "abalat";
    rows = [
      ["ቁጥር", "ሙሉ ስም", "ክ/ከ", "ቀበሌ", "ስልክ", "ህብረት", "የወር ገቢ", "አባል ነው", "ማስታወሻ"],
      ...list.map((m) => [
        m.number as number,
        m.full_name as string,
        m.sub_city as string,
        m.kebele as string,
        m.phone as string,
        m.fellowship as string,
        birr(m.monthly_amount as number),
        m.active ? "አዎ" : "አይ",
        m.notes as string,
      ]),
    ];
  } else if (kind === "payments") {
    const list = await query<{ number: number; full_name: string; year: number; month: number; amount: number; paid_on: string; note: string | null }>(
      `SELECT m.number, m.full_name, p.year, p.month, p.amount, p.paid_on, p.note
         FROM payment p JOIN member m ON m.id = p.member_id ORDER BY p.year, p.month, m.number`,
    );
    name = "kifiyawoch";
    rows = [
      ["ቁጥር", "ሙሉ ስም", "ዓ.ም", "ወር", "ብር", "የተከፈለበት ቀን", "ማስታወሻ"],
      ...list.map((p) => [p.number, p.full_name, p.year, MONTHS[p.month - 1], birr(p.amount), ethDate(p.paid_on), p.note]),
    ];
  } else if (kind === "expenses") {
    const year = yearArg ? yearParam(yearArg) : null;
    const list = await query<{ spent_on: string; fund: string; description: string; paid_to: string | null; amount: number }>(
      `SELECT e.spent_on, f.name AS fund, e.description, e.paid_to, e.amount
         FROM expense e JOIN fund f ON f.id = e.fund_id
        WHERE $1::int IS NULL OR e.year = $1 ORDER BY e.spent_on, e.id`,
      [year],
    );
    name = year ? `wechiwoch-${year}` : "wechiwoch";
    rows = [
      ["ቀን", "ዓይነት", "ዝርዝር", "የተከፈለው ለ", "ብር"],
      ...list.map((e) => [ethDate(e.spent_on), e.fund, e.description, e.paid_to, birr(e.amount)]),
    ];
  } else {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(csv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
