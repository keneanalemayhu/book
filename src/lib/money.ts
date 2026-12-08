/** "1,250.50" → 125050 santim. Returns null for anything that isn't a positive amount. */
export function parseBirr(input: string): number | null {
  const s = input.replace(/[,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  const santim = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return Number.isSafeInteger(santim) && santim > 0 ? santim : null;
}

/** 125050 → "1,250.50" */
export function formatBirr(santim: number): string {
  const sign = santim < 0 ? "-" : "";
  const abs = Math.abs(santim);
  const whole = Math.floor(abs / 100).toLocaleString("en-US");
  return `${sign}${whole}.${String(abs % 100).padStart(2, "0")}`;
}

/** For input fields: 10000 → "100", 125050 → "1250.50" */
export function birrInput(santim: number): string {
  return santim % 100 === 0 ? String(santim / 100) : (santim / 100).toFixed(2);
}
