"use client";

import { saveMember } from "@/app/actions";
import type { Member } from "@/lib/book";
import { birrInput } from "@/lib/money";
import { Message, Submit, useForm } from "./forms";

export function MemberForm({
  member,
  nextNumber,
  fellowships,
}: {
  member?: Member;
  nextNumber?: number;
  fellowships: string[];
}) {
  const { state, pending, onSubmit } = useForm(saveMember.bind(null, member?.id ?? null));

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
        <Field label="ቁጥር">
          <input name="number" type="number" min={1} required defaultValue={member?.number ?? nextNumber} className="field tabular" />
        </Field>
        <Field label="ሙሉ ስም">
          <input name="fullName" required defaultValue={member?.full_name} className="field" autoFocus={!member} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="አድራሻ ክ/ከ">
          <input name="subCity" defaultValue={member?.sub_city ?? ""} className="field" />
        </Field>
        <Field label="ቀበሌ / ወረዳ">
          <input name="kebele" defaultValue={member?.kebele ?? ""} className="field" />
        </Field>
        <Field label="ስልክ ቁ.">
          <input name="phone" type="tel" inputMode="tel" defaultValue={member?.phone ?? ""} placeholder="09…" className="field tabular" />
        </Field>
        <Field label="የቤት ህብረት ስም">
          <input name="fellowship" list="fellowships" defaultValue={member?.fellowship ?? ""} className="field" />
          <datalist id="fellowships">
            {fellowships.map((f) => (
              <option key={f} value={f} />
            ))}
          </datalist>
        </Field>
        <Field label="የወር ገቢ (ብር)">
          <input
            name="monthlyAmount"
            inputMode="decimal"
            required
            defaultValue={member ? birrInput(member.monthly_amount) : "100"}
            className="field tabular"
          />
        </Field>
      </div>
      <Field label="ማስታወሻ">
        <textarea name="notes" rows={2} defaultValue={member?.notes ?? ""} className="field" />
      </Field>
      {member && (
        <label className="flex items-center gap-2">
          <input type="checkbox" name="active" defaultChecked={member.active} className="h-5 w-5" />
          አሁንም አባል ነው (ምልክቱን ካነሱት በዝርዝሩና በ“ያልከፈሉ” ውስጥ አይታይም)
        </label>
      )}
      <Message state={state} />
      <Submit pending={pending}>{member ? "አስቀምጥ" : "አባሉን መዝግብ"}</Submit>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
