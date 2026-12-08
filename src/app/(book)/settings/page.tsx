import { Download } from "lucide-react";
import { openingBalance } from "@/lib/book";
import { SettingsForm } from "@/components/settings-form";
import { birrInput } from "@/lib/money";

export default async function SettingsPage() {
  const opening = await openingBalance();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">ቅንብሮች</h1>

      <SettingsForm opening={birrInput(opening)} />

      <section className="card space-y-3 p-4 sm:p-5">
        <h2 className="font-semibold">ሙሉ መረጃውን አውርድ</h2>
        <p className="text-[15px] text-muted">
          መረጃው በየቀኑ በራሱ ይቀመጣል (backup)። ከዚያ በተጨማሪ ቅጂ በኮምፒውተርዎ ወይም በፍላሽ ማስቀመጥ ከፈለጉ እነዚህን ያውርዱ፤ በ Excel ይከፈታሉ።
        </p>
        <div className="flex flex-wrap gap-2">
          <a href="/export/members" className="btn btn-ghost">
            <Download className="h-4 w-4" /> አባላት
          </a>
          <a href="/export/payments" className="btn btn-ghost">
            <Download className="h-4 w-4" /> ሁሉም ክፍያዎች
          </a>
          <a href="/export/expenses" className="btn btn-ghost">
            <Download className="h-4 w-4" /> ሁሉም ወጪዎች
          </a>
        </div>
      </section>
    </div>
  );
}
