import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db, deductions, incomes, profiles } from "@/db";
import { currentUserId } from "@/auth";
import type { DeductionInput, IncomeLine } from "@/lib/tax";

/** ปีภาษีของวันที่ ISO (ค.ศ.) — เก็บ year ใน deductions เป็น ค.ศ. */
export function taxYearOf(isoDate: string): number {
  return Number(isoDate.slice(0, 4));
}

export async function requireUserId(): Promise<number> {
  const id = await currentUserId();
  if (id == null) throw new Error("unauthenticated");
  return id;
}

export async function listIncomes(year: number) {
  const uid = await requireUserId();
  const rows = db.select().from(incomes).where(eq(incomes.userId, uid)).orderBy(desc(incomes.date)).all();
  return rows.filter((r) => taxYearOf(r.date) === year);
}

export async function incomeLinesFor(year: number): Promise<IncomeLine[]> {
  const rows = await listIncomes(year);
  return rows.map((r) => ({ category: r.category, amount: r.amount, whtAmount: r.whtAmount }));
}

export async function getDeductions(year: number): Promise<DeductionInput> {
  const uid = await requireUserId();
  const rows = db
    .select()
    .from(deductions)
    .where(and(eq(deductions.userId, uid), eq(deductions.year, year)))
    .all();
  const out: DeductionInput = {};
  for (const r of rows) out[r.type as keyof DeductionInput] = r.amount;
  return out;
}

export async function getProfile() {
  const uid = await requireUserId();
  return db.select().from(profiles).where(eq(profiles.userId, uid)).get();
}
