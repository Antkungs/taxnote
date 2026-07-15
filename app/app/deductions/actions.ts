"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db, deductions } from "@/db";
import { DEDUCTION_META } from "@/lib/tax";
import { requireUserId } from "@/lib/data";

const VALID = new Set(Object.keys(DEDUCTION_META));

/** Save all deduction fields for a year at once (upsert per type, 0 = delete). */
export async function saveDeductions(formData: FormData) {
  const uid = await requireUserId();
  const year = Number(formData.get("year"));
  if (!Number.isInteger(year)) return { error: "ปีไม่ถูกต้อง" };

  for (const [type, raw] of formData.entries()) {
    if (type === "year" || !VALID.has(type)) continue;
    const amount = Number(raw);
    if (!Number.isFinite(amount) || amount < 0) continue;

    if (amount === 0) {
      db.delete(deductions)
        .where(and(eq(deductions.userId, uid), eq(deductions.year, year), eq(deductions.type, type)))
        .run();
      continue;
    }
    const existing = db
      .select({ id: deductions.id })
      .from(deductions)
      .where(and(eq(deductions.userId, uid), eq(deductions.year, year), eq(deductions.type, type)))
      .get();
    if (existing) {
      db.update(deductions).set({ amount }).where(eq(deductions.id, existing.id)).run();
    } else {
      db.insert(deductions).values({ userId: uid, year, type, amount }).run();
    }
  }
  revalidatePath("/app/deductions");
  revalidatePath("/app");
  return { ok: true };
}
