import Link from "next/link";
import { redirect } from "next/navigation";
import { IS_LOCAL } from "@/lib/local-mode";
import { buttonClass } from "@/components/ui/primitives";
import { PaperCard } from "@/components/ui/paper";

const FEATURES = [
  { title: "จดรายได้เหมือนจดสมุด", desc: "วันที่ · จำนวนเงิน · ประเภทเงินได้ · หัก ณ ที่จ่าย — บรรทัดเดียวจบ" },
  { title: "เห็นภาษีสดๆ ทุกครั้งที่จด", desc: "คำนวณขั้นบันไดอัตโนมัติ พร้อมแยกให้ดูทีละขั้นว่าเสียตรงไหนเท่าไหร่" },
  { title: "ค่าลดหย่อนครบ ไม่ต้องจำเพดาน", desc: "ประกัน กองทุน บริจาค — ระบบรู้เพดานให้ทุกตัว" },
  { title: "ไม่พลาดกำหนดยื่น", desc: "เตือน ภ.ง.ด.94 กลางปี และ ภ.ง.ด.90/91 ต้นปี พร้อมยอดประมาณการ" },
];

export default function Home() {
  // Desktop build has no accounts — open the notebook straight away.
  if (IS_LOCAL) redirect("/app");
  return (
    <main className="mx-auto flex w-full max-w-[880px] flex-1 flex-col px-6 py-[clamp(48px,9vh,96px)]">
      <p className="text-[13px] font-semibold tracking-[0.14em] text-pen">TAXNOTE</p>
      <h1 className="mt-3 max-w-[620px] text-[clamp(30px,5vw,44px)] font-bold leading-[1.2] tracking-tight">
        สมุดจดรายได้
        <br />
        ที่คำนวณภาษีให้เสร็จ
      </h1>
      <p className="mt-4 max-w-[520px] text-[16.5px] leading-relaxed text-ink-2">
        จดรายได้ทีละบรรทัดเหมือนเขียนลงกระดาษ แล้วรู้ทันทีว่าปีนี้ต้องจ่ายภาษีเท่าไหร่
        — ขั้นบันได ค่าลดหย่อน เครดิตหัก ณ ที่จ่าย คิดให้ครบ
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/register" className={buttonClass("primary", "lg")}>
          เริ่มใช้งาน — สมัครฟรี
        </Link>
        <Link href="/login" className={buttonClass("ghost", "lg")}>
          เข้าสู่ระบบ
        </Link>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <PaperCard key={f.title} className="px-5 py-4">
            <h2 className="text-[15.5px] font-bold">{f.title}</h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{f.desc}</p>
          </PaperCard>
        ))}
      </div>

      <p className="mt-12 text-[12.5px] text-ink-3">
        ตัวเลขภาษีอ้างอิงอัตราปีภาษี 2568 — ใช้เพื่อประมาณการ ไม่ใช่คำแนะนำทางภาษีอย่างเป็นทางการ
      </p>
    </main>
  );
}
