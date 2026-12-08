"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isUniqueViolation, one, pool } from "@/lib/db";
import { checkPin, lock, requirePin } from "@/lib/pin";
import { parseBirr } from "@/lib/money";
import { parseIsoDate, toEthiopian } from "@/lib/ethiopian";

export type FormState = { error?: string; ok?: string; at?: number } | undefined;

const text = (fd: FormData, key: string) => {
  const v = String(fd.get(key) ?? "").trim();
  return v === "" ? null : v;
};

const done = (ok: string): FormState => ({ ok, at: Date.now() });

// ---------- PIN ----------

export async function unlock(pin: string) {
  const result = await checkPin(pin);
  if (result.ok) redirect("/");
  return result;
}

export async function lockBook() {
  await lock();
  redirect("/login");
}

// ---------- Members ----------

function memberFields(fd: FormData) {
  const number = Number(text(fd, "number"));
  const fullName = text(fd, "fullName");
  const monthlyAmount = parseBirr(text(fd, "monthlyAmount") ?? "");
  if (!Number.isInteger(number) || number < 1) return { error: "ቁጥር ትክክል አይደለም።" };
  if (!fullName) return { error: "ሙሉ ስም ያስፈልጋል።" };
  if (monthlyAmount === null) return { error: "የወር ገቢ መጠን ትክክል አይደለም።" };
  return {
    number,
    values: [
      number,
      fullName,
      text(fd, "subCity"),
      text(fd, "kebele"),
      text(fd, "phone"),
      text(fd, "fellowship"),
      monthlyAmount,
      text(fd, "notes"),
    ],
  };
}

export async function saveMember(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  await requirePin();
  const f = memberFields(fd);
  if ("error" in f) return { error: f.error };
  let savedId = id;
  try {
    if (id === null) {
      const row = await one<{ id: number }>(
        `INSERT INTO member (number, full_name, sub_city, kebele, phone, fellowship, monthly_amount, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        f.values,
      );
      savedId = row!.id;
    } else {
      await pool.query(
        `UPDATE member SET number = $1, full_name = $2, sub_city = $3, kebele = $4, phone = $5,
                fellowship = $6, monthly_amount = $7, notes = $8, active = $9
          WHERE id = $10`,
        [...f.values, fd.get("active") === "on", id],
      );
    }
  } catch (e) {
    if (isUniqueViolation(e)) return { error: `ቁጥር ${f.number} ለሌላ አባል ተሰጥቷል።` };
    throw e;
  }
  revalidatePath("/", "layout");
  redirect(`/members/${savedId}`);
}

// ---------- Payments ----------

export async function recordPayments(memberId: number, year: number, _: FormState, fd: FormData): Promise<FormState> {
  await requirePin();
  const months = [...new Set(fd.getAll("months").map(Number))].filter((m) => Number.isInteger(m) && m >= 1 && m <= 12);
  const amount = parseBirr(text(fd, "amount") ?? "");
  const paidOn = parseIsoDate(text(fd, "paidOn") ?? "");
  if (months.length === 0) return { error: "ቢያንስ አንድ ወር ይምረጡ።" };
  if (amount === null) return { error: "መጠኑ ትክክል አይደለም።" };
  if (!paidOn) return { error: "ቀኑ ትክክል አይደለም።" };
  const note = text(fd, "note");
  try {
    // One statement: either every chosen month is recorded or none is.
    await pool.query(
      `INSERT INTO payment (member_id, year, month, amount, paid_on, note)
       SELECT $1, $2, m, $4, $5, $6 FROM unnest($3::int[]) AS m`,
      [memberId, year, months, amount, paidOn.toISOString().slice(0, 10), note],
    );
  } catch (e) {
    if (isUniqueViolation(e)) return { error: "ከተመረጡት ወራት አንዱ ቀድሞ ተከፍሏል።" };
    throw e;
  }
  revalidatePath("/", "layout");
  return done(`${months.length} ወር ተመዝግቧል።`);
}

export async function deletePayment(id: number) {
  await requirePin();
  await pool.query("DELETE FROM payment WHERE id = $1", [id]);
  revalidatePath("/", "layout");
}

// ---------- Funds & expenses ----------

export async function createFund(_: FormState, fd: FormData): Promise<FormState> {
  await requirePin();
  const name = text(fd, "name");
  if (!name) return { error: "ስም ያስፈልጋል።" };
  try {
    await pool.query("INSERT INTO fund (name) VALUES ($1)", [name]);
  } catch (e) {
    if (isUniqueViolation(e)) return { error: "ይህ ስም አስቀድሞ አለ።" };
    throw e;
  }
  revalidatePath("/", "layout");
  return done("ተጨምሯል።");
}

export async function setFundActive(id: number, active: boolean) {
  await requirePin();
  await pool.query("UPDATE fund SET active = $1 WHERE id = $2", [active, id]);
  revalidatePath("/", "layout");
}

export async function createExpense(_: FormState, fd: FormData): Promise<FormState> {
  await requirePin();
  const fundId = Number(text(fd, "fundId"));
  const amount = parseBirr(text(fd, "amount") ?? "");
  const spentOn = parseIsoDate(text(fd, "spentOn") ?? "");
  const description = text(fd, "description");
  if (!Number.isInteger(fundId) || fundId < 1) return { error: "የወጪውን ዓይነት ይምረጡ።" };
  if (amount === null) return { error: "መጠኑ ትክክል አይደለም።" };
  if (!spentOn) return { error: "ቀኑ ትክክል አይደለም።" };
  if (!description) return { error: "ወጪው ለምን እንደሆነ ይጻፉ።" };
  const eth = toEthiopian(spentOn);
  await pool.query(
    `INSERT INTO expense (fund_id, spent_on, year, month, amount, description, paid_to)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [fundId, spentOn.toISOString().slice(0, 10), eth.year, eth.month, amount, description, text(fd, "paidTo")],
  );
  revalidatePath("/", "layout");
  return done("ወጪው ተመዝግቧል።");
}

export async function deleteExpense(id: number) {
  await requirePin();
  await pool.query("DELETE FROM expense WHERE id = $1", [id]);
  revalidatePath("/", "layout");
}

// ---------- Settings ----------

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  await requirePin();
  const raw = (text(fd, "openingBalance") ?? "0").replace(/,/g, "");
  const openingBalance = /^0+(\.0+)?$/.test(raw) ? 0 : parseBirr(raw);
  if (openingBalance === null) return { error: "መጠኑ ትክክል አይደለም።" };
  await pool.query("UPDATE settings SET opening_balance = $1 WHERE id = 1", [openingBalance]);
  revalidatePath("/", "layout");
  return done("ተቀምጧል።");
}
