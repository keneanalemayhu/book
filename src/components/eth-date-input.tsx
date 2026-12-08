"use client";

import { useState } from "react";
import { MONTHS, daysInEthMonth, fromEthiopian, toEthiopian } from "@/lib/ethiopian";

/** Pick a date the Ethiopian way (ቀን / ወር / ዓ.ም); submits it as yyyy-mm-dd under `name`. */
export function EthDateInput({ name, defaultIso, label }: { name: string; defaultIso: string; label: string }) {
  const start = toEthiopian(new Date(`${defaultIso}T00:00:00Z`));
  const [d, setD] = useState(start);
  const maxDay = daysInEthMonth(d.year, d.month);
  const safe = { ...d, day: Math.min(d.day, maxDay) };
  const iso = fromEthiopian(safe).toISOString().slice(0, 10);
  const years = Array.from({ length: 6 }, (_, i) => start.year - 4 + i);

  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="grid grid-cols-[4.5rem_1fr_5.5rem] gap-2">
        <select aria-label="ቀን" className="field" value={safe.day} onChange={(e) => setD({ ...d, day: Number(e.target.value) })}>
          {Array.from({ length: maxDay }, (_, i) => (
            <option key={i + 1}>{i + 1}</option>
          ))}
        </select>
        <select aria-label="ወር" className="field" value={d.month} onChange={(e) => setD({ ...d, month: Number(e.target.value) })}>
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </select>
        <select aria-label="ዓ.ም" className="field" value={d.year} onChange={(e) => setD({ ...d, year: Number(e.target.value) })}>
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </div>
      <input type="hidden" name={name} value={iso} />
    </fieldset>
  );
}
