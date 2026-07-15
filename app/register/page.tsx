"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { PaperCard } from "@/components/ui/paper";
import { Button, Field, Input } from "@/components/ui/primitives";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "สมัครไม่สำเร็จ ลองใหม่อีกครั้ง");
      setBusy(false);
      return;
    }
    // Registered — sign in right away so the first visit lands on the notebook.
    const signed = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setBusy(false);
    if (signed?.error) {
      router.push("/login");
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
      <h1 className="mb-6 mt-2 text-[26px] font-bold">เปิดสมุดเล่มใหม่</h1>

      <PaperCard className="p-6">
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <Field label="ชื่อ" htmlFor="name">
            <Input
              id="name"
              autoComplete="name"
              placeholder="ชื่อที่ใช้เรียกในสมุด"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </Field>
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
          <Field label="รหัสผ่าน" hint="(อย่างน้อย 8 ตัวอักษร)" htmlFor="password">
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              minLength={8}
              required
            />
          </Field>

          {error && <p className="text-sm text-redpen">{error}</p>}

          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "กำลังสมัคร…" : "สมัครใช้งาน"}
          </Button>
        </form>
      </PaperCard>

      <p className="mt-4 text-center text-sm text-ink-2">
        มีสมุดอยู่แล้ว?{" "}
        <Link href="/login" className="font-semibold text-pen hover:underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    </main>
  );
}
