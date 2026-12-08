import { Download } from "lucide-react";
import { funds, knownYears, spendingByFund } from "@/lib/book";
import { query } from "@/lib/db";
import { currentBookMonth, formatEth, todayInAddis } from "@/lib/ethiopian";
import { formatBirr } from "@/lib/money";
import { yearParam } from "@/lib/year";
import { deleteExpense, setFundActive } from "@/app/actions";
import { ConfirmButton } from "@/components/forms";
import { ExpenseForm, FundForm } from "@/components/expense-forms";
import { YearPicker } from "@/components/year-picker";

type Row = { id: number; spent_on: string; amount: number; description: string; paid_to: string | null; fund: string };

export default async function ExpensesPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const now = currentBookMonth();
  const year = yearParam((await searchParams).year);
  const [rows, allFunds, byFund, years] = await Promise.all([
    query<Row>(
      `SELECT e.id, e.spent_on, e.amount, e.description, e.paid_to, f.name AS fund
         FROM expense e JOIN fund f ON f.id = e.fund_id
        WHERE e.year = $1 ORDER BY e.spent_on DESC, e.id DESC`,
      [year],
    ),
    funds(),
    spendingByFund(year),
    knownYears(now.year),
  ]);
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const activeFunds = allFunds.filter((f) => f.active);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">ወጪዎች</h1>
          <p className="text-muted">{year} ዓ.ም</p>
        </div>
        <YearPicker years={years} year={year} path="/expenses" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <ExpenseForm funds={activeFunds} todayIso={todayInAddis().toISOString().slice(0, 10)} />

        <section className="card h-fit overflow-hidden">
          <h2 className="border-b border-line px-4 py-3 font-semibold">የወጪ ዓይነቶች — {year}</h2>
          <ul className="divide-y divide-line/60">
            {byFund.map((f) => (
              <li key={f.id} className="flex justify-between px-4 py-2.5">
                <span className={f.active ? "" : "text-muted"}>{f.name}</span>
                <span className="tabular">{formatBirr(f.spent)}</span>
              </li>
            ))}
            <li className="flex justify-between px-4 py-2.5 font-semibold">
              <span>ድምር</span>
              <span className="tabular">{formatBirr(total)}</span>
            </li>
          </ul>
          <details className="border-t border-line px-4 py-3">
            <summary className="cursor-pointer text-sm text-cover">የወጪ ዓይነቶችን አስተካክል</summary>
            <ul className="mt-3 space-y-2">
              {allFunds.map((f) => (
                <li key={f.id} className="flex items-center justify-between text-[15px]">
                  <span className={f.active ? "" : "text-muted line-through"}>{f.name}</span>
                  <form action={setFundActive.bind(null, f.id, !f.active)}>
                    <button className="text-sm text-muted hover:text-cover">{f.active ? "ደብቅ" : "መልስ"}</button>
                  </form>
                </li>
              ))}
            </ul>
            <FundForm />
          </details>
        </section>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">የ{year} ወጪዎች</h2>
          <a href={`/export/expenses?year=${year}`} className="btn btn-ghost px-3 py-1.5 text-sm">
            <Download className="h-4 w-4" /> Excel (CSV)
          </a>
        </div>
        {rows.length === 0 ? (
          <div className="card px-4 py-8 text-center text-muted">ለዚህ ዓመት ወጪ አልተመዘገበም።</div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-[15px]">
              <thead className="text-left text-sm text-muted">
                <tr className="border-b border-line">
                  <th className="px-4 py-2.5 font-medium">ቀን</th>
                  <th className="px-2 py-2.5 font-medium">ዓይነት</th>
                  <th className="px-2 py-2.5 font-medium">ዝርዝር</th>
                  <th className="px-2 py-2.5 text-right font-medium">ብር</th>
                  <th className="w-14" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-line/60 align-top">
                    <td className="px-4 py-2.5 text-sm whitespace-nowrap text-muted">{formatEth(new Date(`${r.spent_on}T00:00:00Z`))}</td>
                    <td className="px-2 py-2.5 whitespace-nowrap">{r.fund}</td>
                    <td className="px-2 py-2.5">
                      {r.description}
                      {r.paid_to && <span className="block text-sm text-muted">ለ፦ {r.paid_to}</span>}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular">{formatBirr(r.amount)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <ConfirmButton action={deleteExpense.bind(null, r.id)} question={`“${r.description}” (${formatBirr(r.amount)} ብር) ይሰረዝ?`}>
                        ሰርዝ
                      </ConfirmButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
