import { currentBookMonth } from "./ethiopian";

/** Read ?year= from the URL, defaulting to the current Ethiopian year. */
export function yearParam(value: string | string[] | undefined): number {
  const y = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(y) && y > 1900 && y < 2200 ? y : currentBookMonth().year;
}
