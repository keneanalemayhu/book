"use client";

import { useEffect, useState } from "react";
import { recordPayments } from "@/app/actions";
import { BOOK_MONTHS } from "@/lib/ethiopian";
import { formatBirr, parseBirr } from "@/lib/money";
import { EthDateInput } from "./eth-date-input";
import { Message, Submit, useForm } from "./forms";

export function PaymentForm({
  memberId,
  year,
  paidMonths,
  suggestedMonths,
  defaultAmount,
  todayIso,
}: {
  memberId: number;
  year: number;
  paidMonths: number[];
  suggestedMonths: number[];
  defaultAmount: string;
  todayIso: string;
}) {
  const { state, pending, onSubmit } = useForm(recordPayments.bind(null, memberId, year));
  // Start with the oldest unpaid month ticked — the usual case is paying one month.
  const [chosen, setChosen] = useState<number[]>(suggestedMonths.slice(0, 1));
  const [amount, setAmount] = useState(defaultAmount);
  const perMonth = parseBirr(amount);

  // After a successful save the months are in the table above; clear the selection.
  useEffect(() => {
    if (state?.ok) setChosen([]);
  }, [state?.at, state?.ok]);

  const toggle = (m: number) => setChosen((c) => (c.includes(m) ? c.filter((x) => x !== m) : [...c, m]));

  return (
    <form onSubmit={onSubmit} className="no-print card space-y-4 p-4 sm:p-5">
      <h3 className="font-semibold">ክፍያ መዝግብ — {year} ዓ.ም</h3>

      <fieldset>
        <legend className="label">የተከፈለባቸው ወራት</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {BOOK_MONTHS.map((name, i) => {
            const m = i + 1;
            const paid = paidMonths.includes(m);
            const on = chosen.includes(m);
            return (
              <label
                key={name}
                className={`flex cursor-pointer items-center justify-center rounded-lg border px-2 py-2.5 text-[15px] select-none ${
                  paid
                    ? "cursor-not-allowed border-line bg-paper text-muted/60 line-through"
                    : on
                      ? "border-cover bg-cover text-white"
                      : "border-line bg-white hover:border-cover"
                }`}
              >
                <input type="checkbox" name="months" value={m} checked={on} disabled={paid} onChange={() => toggle(m)} className="sr-only" />
                {name}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">ለአንድ ወር (ብር)</span>
          <input name="amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="field tabular" />
        </label>
        <EthDateInput name="paidOn" label="የተከፈለበት ቀን" defaultIso={todayIso} />
      </div>

      <label className="block">
        <span className="label">ማስታወሻ (ካለ)</span>
        <input name="note" className="field" placeholder="ለምሳሌ፦ በባንክ ገቢ የተደረገ" />
      </label>

      <Message state={state} />

      <div className="flex flex-wrap items-center gap-4">
        <Submit pending={pending}>መዝግብ</Submit>
        <p className="text-muted tabular">
          {chosen.length} ወር × {perMonth ? formatBirr(perMonth) : "—"} ={" "}
          <strong className="text-ink">{perMonth ? formatBirr(perMonth * chosen.length) : "—"} ብር</strong>
        </p>
      </div>
    </form>
  );
}
