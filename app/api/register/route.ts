import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db, profiles, users } from "@/db";

const RegisterBody = z.object({
  name: z.string().trim().min(2, "ชื่อสั้นเกินไป"),
  email: z.string().trim().toLowerCase().email("อีเมลไม่ถูกต้อง"),
  password: z.string().min(8, "รหัสผ่านอย่างน้อย 8 ตัวอักษร"),
});

export async function POST(req: Request) {
  const parsed = RegisterBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" },
      { status: 400 },
    );
  }
  const { name, email, password } = parsed.data;

  const existing = db.select({ id: users.id }).from(users).where(eq(users.email, email)).get();
  if (existing) {
    return NextResponse.json({ error: "อีเมลนี้ถูกใช้งานแล้ว" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const inserted = db.insert(users).values({ email, passwordHash, name }).run();
  db.insert(profiles)
    .values({ userId: Number(inserted.lastInsertRowid) })
    .run();

  return NextResponse.json({ ok: true }, { status: 201 });
}
