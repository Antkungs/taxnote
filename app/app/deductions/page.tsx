import { DEDUCTION_META, PERSONAL_ALLOWANCE, type DeductionType } from "@/lib/tax";
import { getDeductions } from "@/lib/data";
import { saveDeductions } from "./actions";
import { MoneyText, PageHeading, PaperCard } from "@/components/ui/paper";
import { Button, Field, Input } from "@/components/ui/primitives";

const CURRENT_YEAR = new Date().getFullYear();
const ORDER = Object.keys(DEDUCTION_META) as DeductionType[];

export default async function DeductionsPage() {
  const year = CURRENT_YEAR;
  const current = await getDeductions(year);

  return (
    <>
      <PageHeading
        title="ค่าลดหย่อน"
        sub={`ปีภาษี ${year + 543} — กรอกยอดที่จ่ายจริง ระบบจะจำกัดเพดานให้เองตอนคำนวณ`}
      />

      <PaperCard className="mb-4 flex items-center justify-between px-6 py-4">
        <span className="text-[14.5px] font-semibold">ลดหย่อนส่วนตัว (ให้อัตโนมัติทุกคน)</span>
        <MoneyText amount={PERSONAL_ALLOWANCE} className="font-semibold" />
      </PaperCard>

      <form
        action={async (fd) => {
          "use server";
          await saveDeductions(fd);
        }}
      >
        <input type="hidden" name="year" value={year} />
        <PaperCard className="p-6">
          <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
            {ORDER.map((type) => {
              const meta = DEDUCTION_META[type];
              const capLabel =
                meta.cap != null ? `เพดาน ฿${meta.cap.toLocaleString("th-TH")}` : meta.note ?? "";
              return (
                <Field key={type} label={meta.label} hint={capLabel} htmlFor={type}>
                  <Input
                    id={type}
                    name={type}
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    defaultValue={current[type] ?? ""}
                  />
                  {meta.note && meta.cap != null && (
                    <p className="mt-1 text-[11.5px] text-ink-3">{meta.note}</p>
                  )}
                </Field>
              );
            })}
          </div>
          <div className="mt-6">
            <Button type="submit">บันทึกค่าลดหย่อน</Button>
          </div>
        </PaperCard>
      </form>
    </>
  );
}
