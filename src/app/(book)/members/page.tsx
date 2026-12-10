import Link from "next/link";
import { Download, Plus, Search } from "lucide-react";
import { fellowships, knownYears, loadSheet } from "@/lib/book";
import { BOOK_MONTHS, currentBookMonth } from "@/lib/ethiopian";
import { formatBirr } from "@/lib/money";
import { yearParam } from "@/lib/year";
import { PrintButton } from "@/components/forms";
import { YearPicker } from "@/components/year-picker";

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; f?: string; all?: string; year?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const f = sp.f ?? "";
  const all = sp.all === "1";
  const now = currentBookMonth();
  const year = yearParam(sp.year);
  const search = q.trim();

  const [rows, groups, years] = await Promise.all([
    loadSheet(year, { search, fellowship: f, all }),
    fellowships(),
    knownYears(now.year),
  ]);

  const isCurrent = year === now.year;
  const dueUpTo = year < now.year ? 12 : isCurrent ? now.month : 0;
  const monthTotals = BOOK_MONTHS.map((_, i) => rows.reduce((s, r) => s + (r.months[i] ?? 0), 0));
  const grand = monthTotals.reduce((a, b) => a + b, 0);

  const qp = (extra: Record<string, string>) =>
    new URLSearchParams({ ...(q && { q }), ...(f && { f }), ...(all && { all: "1" }), year: String(year), ...extra });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">አባላት</h1>
          <p className="text-muted">{year} ዓ.ም · ብርቱካናማ = ያልተከፈለ</p>
        </div>
        <Link href="/members/new" className="btn btn-primary">
          <Plus className="h-5 w-5" /> አዲስ አባል
        </Link>
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <form className="flex flex-wrap gap-2">
          <input type="hidden" name="year" value={year} />
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-3 left-3 h-5 w-5 text-muted" />
            <input name="q" defaultValue={q} placeholder="በስም፣ በቁጥር ወይም በስልክ ይፈልጉ" className="field pl-10" />
          </div>
          {groups.length > 0 && (
            <select name="f" defaultValue={f} className="field w-auto">
              <option value="">ሁሉም ህብረቶች</option>
              {groups.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          )}
          <label className="flex items-center gap-2 px-1 text-sm text-muted">
            <input type="checkbox" name="all" value="1" defaultChecked={all} className="h-4 w-4" />
            ያቆሙትንም አሳይ
          </label>
          <button className="btn btn-ghost">ፈልግ</button>
        </form>
        <div className="flex items-center gap-2">
          <YearPicker years={years} year={year} path="/members" params={{ q, f, all: all ? "1" : undefined }} />
          <PrintButton />
          <a href={`/export/sheet?${qp({})}`} className="btn btn-ghost px-3 py-1.5 text-sm">
            <Download className="h-4 w-4" /> Excel
          </a>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card px-4 py-10 text-center text-muted">
          {search || f ? "ምንም አልተገኘም።" : "ገና አባል አልተመዘገበም። “አዲስ አባል” የሚለውን ይጫኑ።"}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[62rem] text-sm tabular">
            <thead>
              <tr className="border-b-2 border-ink/60 text-left">
                <th className="sticky left-0 bg-card px-3 py-2 font-semibold">ቁ.</th>
                <th className="sticky left-10 min-w-40 bg-card px-2 py-2 font-semibold">ስም</th>
                <th className="hidden px-2 py-2 font-semibold md:table-cell">ስልክ</th>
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
                  <tr key={r.id} className={`border-t border-line/70 hover:bg-white ${r.active ? "" : "text-muted"}`}>
                    <td className="sticky left-0 bg-card px-3 py-2">{r.number}</td>
                    <td className="sticky left-10 bg-card px-2 py-2">
                      <Link href={`/members/${r.id}?year=${year}`} className="font-medium hover:text-cover">
                        {r.full_name}
                      </Link>
                      {!r.active && <span className="ml-1.5 text-xs">(አቁመዋል)</span>}
                    </td>
                    <td className="hidden px-2 py-2 md:table-cell">{r.phone ?? ""}</td>
                    {r.months.map((a, i) => (
                      <td
                        key={i}
                        className={`px-1.5 py-2 text-right ${a == null && r.active && i < dueUpTo ? "bg-warn-soft text-warn" : ""}`}
                      >
                        {a != null ? formatBirr(a).replace(/\.00$/, "") : ""}
                      </td>
                    ))}
                    <td className="px-3 py-2 text-right font-semibold">{formatBirr(total)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-ink/60 font-semibold">
                <td className="sticky left-0 bg-card" />
                <td className="sticky left-10 bg-card px-2 py-2">ድምር</td>
                <td className="hidden md:table-cell" />
                {monthTotals.map((t, i) => (
                  <td key={i} className="px-1.5 py-2 text-right">
                    {t ? formatBirr(t).replace(/\.00$/, "") : ""}
                  </td>
                ))}
                <td className="px-3 py-2 text-right">{formatBirr(grand)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      <p className="text-sm text-muted">{rows.length} አባላት</p>
    </div>
  );
}
