import Link from "next/link";

/** Year switcher that keeps the other query params of the page. */
export function YearPicker({
  years,
  year,
  path,
  params = {},
}: {
  years: number[];
  year: number;
  path: string;
  params?: Record<string, string | undefined>;
}) {
  return (
    <div className="no-print flex flex-wrap gap-1.5">
      {years.map((y) => {
        const q = new URLSearchParams({ ...Object.fromEntries(Object.entries(params).filter(([, v]) => v)), year: String(y) });
        return (
          <Link
            key={y}
            href={`${path}?${q}`}
            className={`rounded-full border px-3 py-1 text-sm tabular ${
              y === year ? "border-cover bg-cover text-white" : "border-line bg-card text-muted hover:text-ink"
            }`}
          >
            {y}
          </Link>
        );
      })}
    </div>
  );
}
