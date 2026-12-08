import Link from "next/link";
import { Download } from "lucide-react";
import { fellowships, knownYears, loadSheet } from "@/lib/book";
import { BOOK_MONTHS, currentBookMonth } from "@/lib/ethiopian";
import { formatBirr } from "@/lib/money";
import { yearParam } from "@/lib/year";
import { PrintButton } from "@/components/forms";
import { YearPicker } from "@/components/year-picker";

export default async function SheetPage({ searchParams }: { searchParams: Promise<{ year?: string; f?: string }> }) {
  const sp = await searchParams;
  const now = currentBookMonth();
  const year = yearParam(sp.year);
  const f = sp.f ?? "";
  const [rows, years, groups] = await Promise.all([loadSheet(year, f), knownYears(now.year), fellowships()]);

  const dueUpTo = year < now.year ? 12 : year === now.year ? now.month : 0;
  const monthTotals = BOOK_MONTHS.map((_, i) => rows.reduce((s, r) => s + (r.months[i] ?? 0), 0));
  const grand = monthTotals.reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">የዓመት መዝገብ</h1>
          <p className="text-muted">
            {year} ዓ.ም{f && ` · ${f}`} · ብርቱካናማ = ያልተከፈለ
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <YearPicker years={years} year={year} path="/sheet" params={{ f }} />
          <PrintButton />
          <a href={`/export/sheet?year=${year}`} className="no-print btn btn-ghost px-3 py-1.5 text-sm">
            <Download className="h-4 w-4" /> Excel (CSV)
          </a>
        </div>
      </div>

      {groups.length > 0 && (
        <div className="no-print flex flex-wrap gap-1.5 text-sm">
          <FilterLink href={`/sheet?year=${year}`} on={!f}>
            ሁሉም
          </FilterLink>
          {groups.map((g) => (
            <FilterLink key={g} href={`/sheet?${new URLSearchParams({ year: String(year), f: g })}`} on={f === g}>
              {g}
            </FilterLink>
          ))}
        </div>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[56rem] text-sm tabular">
          <thead>
            <tr className="border-b-2 border-ink/60 text-left">
              <th className="sticky left-0 bg-card px-3 py-2 font-semibold">ቁ.</th>
              <th className="sticky left-10 bg-card px-2 py-2 font-semibold">ስም</th>
              {BOOK_MONTHS.map((m) => (
                <th key={m} className="px-1.5 py-2 text-right font-semibold">
                  {m}
                </th>
              ))}
              <th className="px-3 py-2 text-right font-semibold">ድምር</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const total = r.months.reduce<number>((s, a) => s + (a ?? 0), 0);
              return (
                <tr key={r.id} className="border-t border-line/70 hover:bg-white">
                  <td className="sticky left-0 bg-card px-3 py-1.5 text-muted">{r.number}</td>
                  <td className="sticky left-10 max-w-44 truncate bg-card px-2 py-1.5">
                    <Link href={`/members/${r.id}?year=${year}`} className="hover:text-cover">
                      {r.full_name}
                    </Link>
                  </td>
                  {r.months.map((a, i) => (
                    <td
                      key={i}
                      className={`px-1.5 py-1.5 text-right ${a == null && r.active && i < dueUpTo ? "bg-warn-soft text-warn" : ""}`}
                    >
                      {a != null ? formatBirr(a).replace(/\.00$/, "") : ""}
                    </td>
                  ))}
                  <td className="px-3 py-1.5 text-right font-semibold">{formatBirr(total)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-ink/60 font-semibold">
              <td className="sticky left-0 bg-card" />
              <td className="sticky left-10 bg-card px-2 py-2">ድምር</td>
              {monthTotals.map((t, i) => (
                <td key={i} className="px-1.5 py-2 text-right">
                  {t ? formatBirr(t).replace(/\.00$/, "") : ""}
                </td>
              ))}
              <td className="px-3 py-2 text-right">{formatBirr(grand)}</td>
            </tr>
          </tfoot>
        </table>
        {rows.length === 0 && <p className="px-4 py-8 text-center text-muted">ለዚህ ዓመት መረጃ የለም።</p>}
      </div>
    </div>
  );
}

function FilterLink({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1 ${on ? "border-ink bg-ink text-white" : "border-line bg-card text-muted hover:text-ink"}`}
    >
      {children}
    </Link>
  );
}
