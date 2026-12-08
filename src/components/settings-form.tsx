"use client";

import { saveSettings } from "@/app/actions";
import { Message, Submit, useForm } from "./forms";

export function SettingsForm({ opening }: { opening: string }) {
  const { state, pending, onSubmit } = useForm(saveSettings);
  return (
    <form onSubmit={onSubmit} className="card space-y-3 p-4 sm:p-5">
      <h2 className="font-semibold">መነሻ ገንዘብ</h2>
      <p className="text-[15px] text-muted">
        ይህን መዝገብ መጠቀም ከመጀመርዎ በፊት በእጅ ወይም በባንክ የነበረ ገንዘብ። “በእጅ ያለ ገንዘብ” ከዚህ ይጀምራል።
      </p>
      <div className="flex gap-2">
        <input name="openingBalance" inputMode="decimal" defaultValue={opening} className="field max-w-48 tabular" />
        <Submit pending={pending}>አስቀምጥ</Submit>
      </div>
      <Message state={state} />
    </form>
  );
}
