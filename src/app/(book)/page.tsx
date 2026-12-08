import Link from "next/link";
import { Phone, Plus } from "lucide-react";
import { balanceOnHand, knownYears, monthlyTotals, spendingByFund, unpaidFor } from "@/lib/book";
import { one } from "@/lib/db";
import { BOOK_MONTHS, currentBookMonth } from "@/lib/ethiopian";
import { formatBirr } from "@/lib/money";
import { yearParam } from "@/lib/year";
import { YearPicker } from "@/components/year-picker";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const now = currentBookMonth();
  const year = yearParam((await searchParams).year);
  const isCurrent = year === now.year;

  const [balance, months, byFund, years, unpaid, counts] = await Promise.all([
    balanceOnHand(),
    monthlyTotals(year),
    spendingByFund(year),
    knownYears(now.year),
    isCurrent ? unpaidFor(now.year, now.month) : Promise.resolve([]),
    one<{ active: number }>("SELECT COUNT(*) AS active FROM member WHERE active"),
  ]);

  const collected = months.reduce((s, m) => s + m.collected, 0);
  const spent = months.reduce((s, m) => s + m.spent, 0);
  const thisMonth = months[now.month - 1];
  const activeMembers = counts?.active ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">ማጠቃለያ</h1>
          <p className="text-muted">{year} ዓ.ም</p>
        </div>
        <YearPicker years={years} year={year} path="/" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="በእጅ ያለ ገንዘብ" value={balance} note="ከመጀመሪያው ጀምሮ" tone="cover" />
        {isCurrent && (
          <Stat
            label={`የ${BOOK_MONTHS[now.month - 1]} ገቢ`}
            value={thisMonth.collected}
            note={`${thisMonth.payers} ከ${activeMembers} አባላት ከፍለዋል`}
          />
        )}
        <Stat label={`የ${year} ጠቅላላ ገቢ`} value={collected} />
        <Stat label={`የ${year} ጠቅላላ ወጪ`} value={spent} />
      </div>

      <div className="no-print flex flex-wrap gap-2">
        <Link href="/members" className="btn btn-primary">
          <Plus className="h-5 w-5" /> ክፍያ መዝግብ
        </Link>
        <Link href="/expenses" className="btn btn-ghost">
          <Plus className="h-5 w-5" /> ወጪ መዝግብ
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="card overflow-hidden">
          <h2 className="border-b border-line px-4 py-3 font-semibold">በየወሩ</h2>
          <table className="w-full text-[15px]">
            <thead className="text-left text-sm text-muted">
              <tr>
                <th className="px-4 py-2 font-medium">ወር</th>
                <th className="px-2 py-2 text-right font-medium">ገቢ</th>
                <th className="px-2 py-2 text-right font-medium">የከፈሉ</th>
                <th className="px-4 py-2 text-right font-medium">ወጪ</th>
              </tr>
            </thead>
            <tbody className="tabular">
              {months.map((m) => (
                <tr key={m.month} className={`border-t border-line/60 ${isCurrent && m.month === now.month ? "bg-cover-soft/60" : ""}`}>
                  <td className="px-4 py-2">{BOOK_MONTHS[m.month - 1]}</td>
                  <td className="px-2 py-2 text-right">{m.collected ? formatBirr(m.collected) : "–"}</td>
                  <td className="px-2 py-2 text-right text-muted">{m.payers || "–"}</td>
                  <td className="px-4 py-2 text-right">{m.spent ? formatBirr(m.spent) : "–"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="tabular font-semibold">
              <tr className="border-t-2 border-line">
                <td className="px-4 py-2.5">ድምር</td>
                <td className="px-2 py-2.5 text-right">{formatBirr(collected)}</td>
                <td />
                <td className="px-4 py-2.5 text-right">{formatBirr(spent)}</td>
              </tr>
            </tfoot>
          </table>
        </section>

        <div className="space-y-6">
          <section className="card overflow-hidden">
            <h2 className="border-b border-line px-4 py-3 font-semibold">ወጪ በዓይነት</h2>
            <ul className="divide-y divide-line/60">
              {byFund.map((f) => (
                <li key={f.id} className="flex justify-between px-4 py-2.5">
                  <span>{f.name}</span>
                  <span className="tabular">{formatBirr(f.spent)}</span>
                </li>
              ))}
            </ul>
          </section>

          {isCurrent && (
            <section className="card overflow-hidden">
              <h2 className="border-b border-line px-4 py-3 font-semibold">
                የ{BOOK_MONTHS[now.month - 1]} ያልከፈሉ <span className="text-muted">({unpaid.length})</span>
              </h2>
              {unpaid.length === 0 ? (
                <p className="px-4 py-3 text-muted">{activeMembers ? "ሁሉም ከፍለዋል። 🎉" : "ገና አባል አልተመዘገበም።"}</p>
              ) : (
                <ul className="max-h-96 divide-y divide-line/60 overflow-y-auto">
                  {unpaid.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 px-4 py-2">
                      <span className="w-8 text-sm text-muted tabular">{m.number}</span>
                      <Link href={`/members/${m.id}`} className="flex-1 hover:text-cover">
                        {m.full_name}
                      </Link>
                      {m.phone && (
                        <a href={`tel:${m.phone}`} className="text-muted hover:text-cover" aria-label={`ደውል ${m.phone}`}>
                          <Phone className="h-4 w-4" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, note, tone }: { label: string; value: number; note?: string; tone?: "cover" }) {
  return (
    <div className={`rounded-xl border p-4 ${tone === "cover" ? "border-cover bg-cover text-white" : "border-line bg-card"}`}>
      <p className={`text-sm ${tone ? "text-white/80" : "text-muted"}`}>{label}</p>
      <p className="mt-1 text-xl font-bold tabular sm:text-2xl">
        {formatBirr(value)} <span className="text-sm font-normal">ብር</span>
      </p>
      {note && <p className={`mt-0.5 text-xs ${tone ? "text-white/75" : "text-muted"}`}>{note}</p>}
    </div>
  );
}
