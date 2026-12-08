import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Phone } from "lucide-react";
import { getMember, type Payment } from "@/lib/book";
import { query } from "@/lib/db";
import { BOOK_MONTHS, currentBookMonth, formatEth, todayInAddis } from "@/lib/ethiopian";
import { birrInput, formatBirr } from "@/lib/money";
import { yearParam } from "@/lib/year";
import { deletePayment } from "@/app/actions";
import { ConfirmButton, PrintButton } from "@/components/forms";
import { PaymentForm } from "@/components/payment-form";
import { YearPicker } from "@/components/year-picker";

export default async function MemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ year?: string }>;
}) {
  const id = Number((await params).id);
  const member = Number.isInteger(id) ? await getMember(id) : undefined;
  if (!member) notFound();

  const now = currentBookMonth();
  const year = yearParam((await searchParams).year);
  const [payments, yearsRows] = await Promise.all([
    query<Payment>("SELECT * FROM payment WHERE member_id = $1 AND year = $2 ORDER BY month", [id, year]),
    query<{ year: number }>("SELECT DISTINCT year FROM payment WHERE member_id = $1", [id]),
  ]);
  const years = [...new Set([now.year + 1, now.year, now.year - 1, now.year - 2, ...yearsRows.map((r) => r.year)])].sort(
    (a, b) => b - a,
  );

  const byMonth = new Map(payments.map((p) => [p.month, p]));
  const total = payments.reduce((s, p) => s + p.amount, 0);
  // Months that should have been paid by now in this year
  const dueUpTo = year < now.year ? 12 : year === now.year ? now.month : 0;
  const behind = member.active ? Array.from({ length: dueUpTo }, (_, i) => i + 1).filter((m) => !byMonth.has(m)) : [];

  return (
    <div className="space-y-5">
      <Link href="/members" className="no-print text-sm text-muted hover:text-cover">
        ← አባላት
      </Link>

      <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
        {/* Front page of the booklet */}
        <section className="card h-fit space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted tabular">ቁጥር {member.number}</p>
              <h1 className="text-2xl font-bold">{member.full_name}</h1>
              {!member.active && <p className="mt-1 text-sm text-warn">አባልነታቸውን አቁመዋል</p>}
            </div>
            <Link href={`/members/${member.id}/edit`} className="no-print btn btn-ghost px-3 py-2 text-sm">
              <Pencil className="h-4 w-4" /> ቀይር
            </Link>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[15px]">
            <Info label="አድራሻ" value={[member.sub_city && `ክ/ከ ${member.sub_city}`, member.kebele && `ቀ. ${member.kebele}`].filter(Boolean).join("፣ ")} />
            <Info
              label="ስልክ"
              value={
                member.phone && (
                  <a href={`tel:${member.phone}`} className="inline-flex items-center gap-1.5 tabular hover:text-cover">
                    <Phone className="h-4 w-4" /> {member.phone}
                  </a>
                )
              }
            />
            <Info label="የቤት ህብረት" value={member.fellowship} />
            <Info label="የወር ገቢ" value={<span className="tabular">{formatBirr(member.monthly_amount)} ብር</span>} />
            {member.notes && <Info label="ማስታወሻ" value={member.notes} />}
          </dl>
        </section>

        {/* The month table of the booklet */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{year} ዓ.ም</h2>
            <div className="flex items-center gap-2">
              <YearPicker years={years} year={year} path={`/members/${member.id}`} />
              <PrintButton />
            </div>
          </div>

          {behind.length > 0 && (
            <p className="rounded-lg bg-warn-soft px-3 py-2 text-[15px] text-warn">
              ያልተከፈለ፦ {behind.map((m) => BOOK_MONTHS[m - 1]).join("፣ ")} ({behind.length} ወር፣ ወደ{" "}
              {formatBirr(behind.length * member.monthly_amount)} ብር)
            </p>
          )}

          <div className="card overflow-hidden">
            <table className="w-full text-[15px]">
              <thead>
                <tr className="border-b-2 border-ink/70 text-left">
                  <th className="border-r border-ink/30 px-3 py-2 font-semibold">ወር</th>
                  <th className="border-r border-ink/30 px-3 py-2 text-right font-semibold">የወር ገቢ</th>
                  <th className="px-3 py-2 font-semibold">የተከፈለበት ቀን</th>
                  <th className="no-print w-10" />
                </tr>
              </thead>
              <tbody className="tabular">
                {BOOK_MONTHS.map((name, i) => {
                  const p = byMonth.get(i + 1);
                  const late = behind.includes(i + 1);
                  return (
                    <tr key={name} className={`border-t border-ink/20 ${late ? "bg-warn-soft/50" : ""}`}>
                      <td className="border-r border-ink/30 px-3 py-2">{name}</td>
                      <td className="border-r border-ink/30 px-3 py-2 text-right">{p ? formatBirr(p.amount) : ""}</td>
                      <td className="px-3 py-2 text-sm text-muted">
                        {p ? formatEth(new Date(`${p.paid_on}T00:00:00Z`)) : ""}
                        {p?.note && <span className="block text-xs">{p.note}</span>}
                      </td>
                      <td className="no-print px-2 text-right">
                        {p && (
                          <ConfirmButton
                            action={deletePayment.bind(null, p.id)}
                            question={`የ${name} ${formatBirr(p.amount)} ብር ክፍያ ይሰረዝ?`}
                          >
                            ሰርዝ
                          </ConfirmButton>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink/70 font-semibold tabular">
                  <td className="border-r border-ink/30 px-3 py-2">ድምር</td>
                  <td className="border-r border-ink/30 px-3 py-2 text-right">{formatBirr(total)}</td>
                  <td colSpan={2} className="px-3 py-2 text-sm font-normal text-muted">
                    {payments.length} ከ12 ወራት
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {payments.length < 12 && (
            <PaymentForm
              key={year}
              memberId={member.id}
              year={year}
              paidMonths={payments.map((p) => p.month)}
              suggestedMonths={behind}
              defaultAmount={birrInput(member.monthly_amount)}
              todayIso={todayInAddis().toISOString().slice(0, 10)}
            />
          )}
        </section>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd>{value || <span className="text-muted/60">—</span>}</dd>
    </>
  );
}
