import { CATEGORY_META } from "@/lib/tax";
import { listIncomes } from "@/lib/data";
import { deleteIncome } from "./actions";
import { IncomeForm } from "@/components/income-form";
import { EmptyState, MoneyText, PageHeading, PaperCard } from "@/components/ui/paper";
import { Button } from "@/components/ui/primitives";

const CURRENT_YEAR = new Date().getFullYear();

export default async function IncomesPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const sp = await searchParams;
  const year = Number(sp.year) || CURRENT_YEAR;
  const rows = await listIncomes(year);
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const totalWht = rows.reduce((s, r) => s + r.whtAmount, 0);

  return (
    <>
      <PageHeading
        title="สมุดรายได้"
        sub={`ปีภาษี ${year + 543} — จดทีละบรรทัด ระบบคำนวณภาษีให้เองที่หน้าภาพรวม`}
        action={
          <a href={`/api/incomes/export?year=${year}`} download>
            <Button variant="ghost" size="sm">
              ดาวน์โหลด CSV
            </Button>
          </a>
        }
      />

      <PaperCard className="mb-6 p-6">
        <IncomeForm />
      </PaperCard>

      <PaperCard className="overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState title="ยังไม่มีรายการในปีนี้" sub="เริ่มจดรายได้รายการแรกด้านบนได้เลย" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-[14px]">
              <thead>
                <tr className="border-b border-line text-left text-[12.5px] text-ink-3">
                  <th className="px-5 py-3 font-semibold">วันที่</th>
                  <th className="px-5 py-3 font-semibold">ประเภท</th>
                  <th className="px-5 py-3 font-semibold">ผู้จ่าย / โน้ต</th>
                  <th className="px-5 py-3 text-right font-semibold">จำนวนเงิน</th>
                  <th className="px-5 py-3 text-right font-semibold">หัก ณ ที่จ่าย</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-line/60 last:border-0">
                    <td className="num px-5 py-3 text-ink-2">{r.date}</td>
                    <td className="px-5 py-3">{CATEGORY_META[r.category].label}</td>
                    <td className="px-5 py-3 text-ink-2">
                      {r.payerName ?? "—"}
                      {r.note && <span className="block text-[12.5px] text-ink-3">{r.note}</span>}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <MoneyText amount={r.amount} />
                    </td>
                    <td className="num px-5 py-3 text-right text-ink-2">
                      {r.whtAmount ? r.whtAmount.toLocaleString("th-TH") : "—"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <form
                        action={async (fd) => {
                          "use server";
                          await deleteIncome(fd);
                        }}
                      >
                        <input type="hidden" name="id" value={r.id} />
                        <button className="text-[12.5px] text-ink-3 hover:text-redpen">ลบ</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-line bg-paper-2/60 font-semibold">
                  <td className="px-5 py-3" colSpan={3}>
                    รวม {rows.length} รายการ
                  </td>
                  <td className="px-5 py-3 text-right">
                    <MoneyText amount={total} />
                  </td>
                  <td className="num px-5 py-3 text-right">{totalWht.toLocaleString("th-TH")}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </PaperCard>
    </>
  );
}
