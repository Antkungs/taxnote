"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { PaperCard } from "@/components/ui/paper";
import { Button, Field, Input } from "@/components/ui/primitives";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await signIn("credentials", { ...form, redirect: false });
    setBusy(false);
    if (res?.error) {
      // One generic message for every failure — no account enumeration.
      setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      return;
    }
    router.push("/app");
    router.refresh();
  }

  return (
    <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center px-6 py-16">
      <Link href="/" className="text-[13px] font-semibold tracking-[0.14em] text-pen">
        TAXNOTE
      </Link>
      <h1 className="mb-6 mt-2 text-[26px] font-bold">เปิดสมุดของคุณ</h1>

      <PaperCard className="p-6">
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <Field label="อีเมล" htmlFor="email">
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </Field>
          <Field label="รหัสผ่าน" htmlFor="password">
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </Field>

          {error && <p className="text-sm text-redpen">{error}</p>}

          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
          </Button>
        </form>
      </PaperCard>

      <p className="mt-4 text-center text-sm text-ink-2">
        ยังไม่มีสมุด?{" "}
        <Link href="/register" className="font-semibold text-pen hover:underline">
          สมัครใช้งาน
        </Link>
      </p>
    </main>
  );
}
