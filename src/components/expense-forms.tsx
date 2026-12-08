"use client";

import { createExpense, createFund } from "@/app/actions";
import { EthDateInput } from "./eth-date-input";
import { Message, Submit, useForm } from "./forms";

export function ExpenseForm({ funds, todayIso }: { funds: { id: number; name: string }[]; todayIso: string }) {
  const { state, pending, onSubmit } = useForm(createExpense);
  return (
    <form key={state?.at ?? 0} onSubmit={onSubmit} className="card space-y-4 p-4 sm:p-5">
      <h2 className="font-semibold">ወጪ መዝግብ</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">ዓይነት</span>
          <select name="fundId" required className="field" defaultValue="">
            <option value="" disabled>
              ይምረጡ…
            </option>
            {funds.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">መጠን (ብር)</span>
          <input name="amount" inputMode="decimal" required className="field tabular" />
        </label>
      </div>
      <label className="block">
        <span className="label">ዝርዝር (ለምን?)</span>
        <input name="description" required className="field" placeholder="ለምሳሌ፦ ለአረጋውያን ማዕድ" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">የተከፈለው ለ (ካለ)</span>
          <input name="paidTo" className="field" />
        </label>
        <EthDateInput name="spentOn" label="ቀን" defaultIso={todayIso} />
      </div>
      <Message state={state} />
      <Submit pending={pending}>መዝግብ</Submit>
    </form>
  );
}

export function FundForm() {
  const { state, pending, onSubmit } = useForm(createFund);
  return (
    <form key={state?.at ?? 0} onSubmit={onSubmit} className="mt-4 space-y-2">
      <div className="flex gap-2">
        <input name="name" placeholder="አዲስ ዓይነት" className="field" required />
        <Submit pending={pending} className="btn btn-ghost shrink-0">ጨምር</Submit>
      </div>
      <Message state={state} />
    </form>
  );
}
