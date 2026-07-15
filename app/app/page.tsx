import Link from "next/link";
import { computePersonalTax, vatRegistrationStatus } from "@/lib/tax";
import { getDeductions, incomeLinesFor } from "@/lib/data";
import { EmptyState, MoneyText, PageHeading, PaperCard, StatTile } from "@/components/ui/paper";
import { buttonClass } from "@/components/ui/primitives";

const CURRENT_YEAR = new Date().getFullYear();
const pct = (n: number) => `${(n * 100).toFixed(0)}%`;
const baht0 = (n: number) => n.toLocaleString("th-TH", { maximumFractionDigits: 0 });

export default async function DashboardPage() {
  const year = CURRENT_YEAR;
  const lines = await incomeLinesFor(year);
  const deductions = await getDeductions(year);
  const r = computePersonalTax(lines, deductions);
  const vat = vatRegistrationStatus(r.grossIncome);

  if (lines.length === 0) {
    return (
      <>
        <PageHeading title={`ภาพรวมปีภาษี ${year + 543}`} />
        <PaperCard>
          <EmptyState
            title="ยังไม่มีรายได้ในปีนี้"
            sub="เริ่มจดรายได้รายการแรก แล้วภาษีจะคำนวณให้ที่นี่ทันที"
            action={
              <Link href="/app/incomes" className={buttonClass("primary")}>
                ไปจดรายได้
              </Link>
            }
          />
        </PaperCard>
      </>
    );
  }

  const refund = r.taxPayable < 0;

  return (
    <>
      <PageHeading
        title={`ภาพรวมปีภาษี ${year + 543}`}
        sub="คำนวณสดจากรายได้และค่าลดหย่อนที่จดไว้ — อัตราปีภาษี 2568"
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="รายได้รวม" value={<MoneyText amount={r.grossIncome} />} tone="ink" />
        <StatTile
          label="เงินได้สุทธิ (หลังหักทุกอย่าง)"
          value={<MoneyText amount={r.netIncome} />}
          tone="ink"
        />
        <StatTile
          label="ภาษีที่ต้องเสีย"
          value={<MoneyText amount={r.taxBeforeCredit} />}
          tone="pen"
          sub={`อัตราเฉลี่ย ${pct(r.effectiveRate)} · หัก ณ ที่จ่ายแล้ว ฿${baht0(r.whtCredit)}`}
        />
        <StatTile
          label={refund ? "ได้เงินคืน" : "ต้องจ่ายเพิ่ม"}
          value={<MoneyText amount={Math.abs(r.taxPayable)} />}
          tone={refund ? "green" : "red"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <PaperCard className="p-6">
          <h2 className="mb-4 text-[16px] font-bold">ภาษีขั้นบันได — เสียตรงไหนเท่าไหร่</h2>
          <table className="w-full text-[14px]">
            <thead>
              <tr className="border-b border-line text-left text-[12.5px] text-ink-3">
                <th className="py-2 font-semibold">ช่วงเงินได้สุทธิ</th>
                <th className="py-2 text-right font-semibold">อัตรา</th>
                <th className="py-2 text-right font-semibold">คิดจาก</th>
                <th className="py-2 text-right font-semibold">ภาษี</th>
              </tr>
            </thead>
            <tbody>
              {r.bracketRows.map((row) => (
                <tr key={row.over} className="border-b border-line/50 last:border-0">
                  <td className="num py-2 text-ink-2">
                    {baht0(row.over)}–{row.upTo === Infinity ? "ขึ้นไป" : baht0(row.upTo)}
                  </td>
                  <td className="num py-2 text-right">{pct(row.rate)}</td>
                  <td className="num py-2 text-right text-ink-2">{baht0(row.taxedAmount)}</td>
                  <td className="num py-2 text-right font-semibold">{baht0(row.tax)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-line font-semibold">
                <td className="py-2" colSpan={3}>
                  รวมภาษีขั้นบันได
                </td>
                <td className="num py-2 text-right text-pen">฿ {baht0(r.bracketTax)}</td>
              </tr>
            </tfoot>
          </table>
          {r.altMinTax != null && r.taxBeforeCredit > r.bracketTax && (
            <p className="mt-3 rounded-md bg-pen-soft px-3 py-2 text-[12.5px] text-pen">
              ใช้วิธีคำนวณที่ 2 (ภาษีขั้นต่ำ 0.5% ของเงินได้ 40(2)–(8)) เพราะสูงกว่าขั้นบันได — ฿{baht0(r.altMinTax)}
            </p>
          )}
        </PaperCard>

        <div className="flex flex-col gap-6">
          <PaperCard className="p-6">
            <h2 className="mb-3 text-[16px] font-bold">หักลดหย่อนที่ใช้</h2>
            <ul className="flex flex-col gap-1.5 text-[13.5px]">
              {r.deductionApplied.map((d) => (
                <li key={d.type} className="flex justify-between">
                  <span className="text-ink-2">{d.label}</span>
                  <span className="num">{baht0(d.applied)}</span>
                </li>
              ))}
              {r.donationApplied > 0 && (
                <li className="flex justify-between">
                  <span className="text-ink-2">เงินบริจาค</span>
                  <span className="num">{baht0(r.donationApplied)}</span>
                </li>
              )}
              <li className="mt-1 flex justify-between border-t border-line pt-2 font-semibold">
                <span>ค่าใช้จ่ายเหมา + ลดหย่อนรวม</span>
                <span className="num">{baht0(r.totalExpense + r.totalDeductions + r.donationApplied)}</span>
              </li>
            </ul>
            <Link
              href="/app/deductions"
              className="mt-4 inline-block text-[13px] font-semibold text-pen hover:underline"
            >
              จัดการค่าลดหย่อน →
            </Link>
          </PaperCard>

          {vat !== "none" && (
            <PaperCard className="border-redpen/30 bg-redpen-soft p-5">
              <p className="text-[14px] font-bold text-redpen">
                {vat === "required" ? "รายได้ถึงเกณฑ์ต้องจดทะเบียน VAT" : "รายได้ใกล้เกณฑ์ VAT (1.8 ล้าน)"}
              </p>
              <p className="mt-1 text-[13px] text-ink-2">
                รายได้สะสมปีนี้ ฿{baht0(r.grossIncome)} — เมื่อถึง 1,800,000 ต้องจดทะเบียนภาษีมูลค่าเพิ่มภายใน 30 วัน
              </p>
            </PaperCard>
          )}
        </div>
      </div>
    </>
  );
}
