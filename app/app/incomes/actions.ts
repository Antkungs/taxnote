"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, incomes } from "@/db";
import { requireUserId } from "@/lib/data";

const CATEGORIES = ["40_1", "40_2", "40_3", "40_4", "40_5", "40_6", "40_7", "40_8"] as const;

const IncomeInput = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "วันที่ไม่ถูกต้อง"),
  amount: z.coerce.number().positive("จำนวนเงินต้องมากกว่า 0"),
  category: z.enum(CATEGORIES),
  payerName: z.string().trim().max(120).optional().or(z.literal("")),
  whtAmount: z.coerce.number().min(0).default(0),
  note: z.string().trim().max(240).optional().or(z.literal("")),
});

export async function addIncome(formData: FormData) {
  const uid = await requireUserId();
  const parsed = IncomeInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  const d = parsed.data;
  db.insert(incomes)
    .values({
      userId: uid,
      date: d.date,
      amount: d.amount,
      category: d.category,
      payerName: d.payerName || null,
      whtAmount: d.whtAmount,
      note: d.note || null,
    })
    .run();
  revalidatePath("/app/incomes");
  revalidatePath("/app");
  return { ok: true };
}

export async function deleteIncome(formData: FormData) {
  const uid = await requireUserId();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return { error: "id ไม่ถูกต้อง" };
  // เงื่อนไข userId เสมอ — ลบได้เฉพาะรายการของตัวเอง
  db.delete(incomes).where(and(eq(incomes.id, id), eq(incomes.userId, uid))).run();
  revalidatePath("/app/incomes");
  revalidatePath("/app");
  return { ok: true };
}
