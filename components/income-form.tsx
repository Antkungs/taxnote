"use client";

import { useRef, useState, useTransition } from "react";
import { CATEGORY_META, type IncomeCategory } from "@/lib/tax";
import { addIncome } from "@/app/app/incomes/actions";
import { Button, Field, Input, Select } from "@/components/ui/primitives";

const CATEGORIES = Object.entries(CATEGORY_META) as Array<
  [IncomeCategory, (typeof CATEGORY_META)[IncomeCategory]]
>;

const today = () => new Date().toISOString().slice(0, 10);

export function IncomeForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      ref={formRef}
      action={(fd) =>
        start(async () => {
          setError(null);
          const res = await addIncome(fd);
          if (res?.error) setError(res.error);
          else formRef.current?.reset();
        })
      }
      className="grid grid-cols-2 gap-x-5 gap-y-4 md:grid-cols-6"
    >
      <Field label="วันที่" htmlFor="date" className="col-span-1 md:col-span-1">
        <Input id="date" name="date" type="date" defaultValue={today()} required />
      </Field>
      <Field label="ประเภทเงินได้" htmlFor="category" className="col-span-1 md:col-span-2">
        <Select id="category" name="category" defaultValue="40_1">
          {CATEGORIES.map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="จำนวนเงิน" htmlFor="amount" className="col-span-1">
        <Input id="amount" name="amount" type="number" step="0.01" min="0" placeholder="0.00" required />
      </Field>
      <Field label="หัก ณ ที่จ่าย" hint="(ถ้ามี)" htmlFor="wht" className="col-span-1">
        <Input id="wht" name="whtAmount" type="number" step="0.01" min="0" placeholder="0.00" />
      </Field>
      <Field label="ผู้จ่าย" hint="(ไม่บังคับ)" htmlFor="payer" className="col-span-1 md:col-span-3">
        <Input id="payer" name="payerName" placeholder="เช่น บริษัท ก จำกัด" />
      </Field>
      <Field label="โน้ต" hint="(ไม่บังคับ)" htmlFor="note" className="col-span-1 md:col-span-3">
        <Input id="note" name="note" placeholder="รายละเอียดเพิ่มเติม" />
      </Field>

      <div className="col-span-2 flex items-center gap-4 md:col-span-6">
        <Button type="submit" disabled={pending}>
          {pending ? "กำลังบันทึก…" : "+ จดรายได้"}
        </Button>
        {error && <span className="text-sm text-redpen">{error}</span>}
      </div>
    </form>
  );
}
