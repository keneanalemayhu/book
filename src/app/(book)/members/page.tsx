import Link from "next/link";
import { Check, Plus, Search } from "lucide-react";
import { fellowships, type Member } from "@/lib/book";
import { query } from "@/lib/db";
import { BOOK_MONTHS, currentBookMonth } from "@/lib/ethiopian";
import { formatBirr } from "@/lib/money";

type Row = Member & { paid_now: boolean; paid_months: number };

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; f?: string; all?: string }>;
}) {
  const { q = "", f = "", all } = await searchParams;
  const now = currentBookMonth();
  const search = q.trim();

  const [rows, groups] = await Promise.all([
    query<Row>(
      `SELECT m.*,
              EXISTS (SELECT 1 FROM payment p WHERE p.member_id = m.id AND p.year = $1 AND p.month = $2) AS paid_now,
              (SELECT COUNT(*) FROM payment p WHERE p.member_id = m.id AND p.year = $1)::int AS paid_months
         FROM member m
        WHERE ($3 = '' OR m.full_name ILIKE '%' || $3 || '%' OR m.phone ILIKE '%' || $3 || '%' OR m.number::text = $3)
          AND ($4 = '' OR m.fellowship = $4)
          AND ($5 OR m.active)
        ORDER BY m.active DESC, m.number`,
      [now.year, now.month, search, f, all === "1"],
    ),
    fellowships(),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">አባላት</h1>
        <Link href="/members/new" className="btn btn-primary">
          <Plus className="h-5 w-5" /> አዲስ አባል
        </Link>
      </div>

      <form className="flex flex-wrap gap-2">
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
          <input type="checkbox" name="all" value="1" defaultChecked={all === "1"} className="h-4 w-4" />
          ያቆሙትንም አሳይ
        </label>
        <button className="btn btn-ghost">ፈልግ</button>
      </form>

      {rows.length === 0 ? (
        <div className="card px-4 py-10 text-center text-muted">
          {search || f ? "ምንም አልተገኘም።" : "ገና አባል አልተመዘገበም። “አዲስ አባል” የሚለውን ይጫኑ።"}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-[15px]">
            <thead className="text-left text-sm text-muted">
              <tr className="border-b border-line">
                <th className="px-4 py-2.5 font-medium">ቁጥር</th>
                <th className="px-2 py-2.5 font-medium">ሙሉ ስም</th>
                <th className="hidden px-2 py-2.5 font-medium md:table-cell">ህብረት</th>
                <th className="hidden px-2 py-2.5 font-medium sm:table-cell">ስልክ</th>
                <th className="hidden px-2 py-2.5 text-right font-medium sm:table-cell">በወር</th>
                <th className="px-4 py-2.5 text-center font-medium">{BOOK_MONTHS[now.month - 1]}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className={`border-t border-line/60 hover:bg-white ${m.active ? "" : "text-muted"}`}>
                  <td className="px-4 py-2.5 tabular">{m.number}</td>
                  <td className="px-2 py-2.5">
                    <Link href={`/members/${m.id}`} className="font-medium hover:text-cover">
                      {m.full_name}
                    </Link>
                    {!m.active && <span className="ml-2 text-xs">(አቁመዋል)</span>}
                  </td>
                  <td className="hidden px-2 py-2.5 md:table-cell">{m.fellowship ?? ""}</td>
                  <td className="hidden px-2 py-2.5 tabular sm:table-cell">{m.phone ?? ""}</td>
                  <td className="hidden px-2 py-2.5 text-right tabular sm:table-cell">{formatBirr(m.monthly_amount)}</td>
                  <td className="px-4 py-2.5 text-center">
                    {m.paid_now ? (
                      <Check className="mx-auto h-5 w-5 text-good" aria-label="ከፍሏል" />
                    ) : (
                      <span className="text-sm text-warn">አልከፈለም</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-sm text-muted">{rows.length} አባላት</p>
    </div>
  );
}
