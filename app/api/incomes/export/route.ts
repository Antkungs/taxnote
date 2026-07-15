import { CATEGORY_META } from "@/lib/tax";
import { listIncomes } from "@/lib/data";

const CURRENT_YEAR = new Date().getFullYear();

/** Export the year's income lines as CSV (BOM so Excel reads Thai correctly). */
export async function GET(req: Request) {
  const year = Number(new URL(req.url).searchParams.get("year")) || CURRENT_YEAR;
  const rows = await listIncomes(year);

  const esc = (v: string | number | null | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["วันที่", "ประเภท", "จำนวนเงิน", "หัก ณ ที่จ่าย", "ผู้จ่าย", "โน้ต"];
  const lines = rows.map((r) =>
    [r.date, CATEGORY_META[r.category].label, r.amount, r.whtAmount, r.payerName, r.note]
      .map(esc)
      .join(","),
  );
  const csv = "﻿" + [header.map(esc).join(","), ...lines].join("\r\n");

  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="taxnote-incomes-${year}.csv"`,
    },
  });
}
