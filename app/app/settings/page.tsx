import { getProfile } from "@/lib/data";
import { auth } from "@/auth";
import { PageHeading, PaperCard } from "@/components/ui/paper";

export default async function SettingsPage() {
  const session = await auth();
  const profile = await getProfile();

  return (
    <>
      <PageHeading title="ตั้งค่า" sub="ข้อมูลบัญชีและโหมดการใช้งาน" />
      <PaperCard className="max-w-[520px] p-6">
        <dl className="flex flex-col gap-4 text-[14.5px]">
          <div className="flex justify-between">
            <dt className="text-ink-2">ชื่อ</dt>
            <dd className="font-semibold">{session?.user?.name}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-4">
            <dt className="text-ink-2">อีเมล</dt>
            <dd className="num font-semibold">{session?.user?.email}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-4">
            <dt className="text-ink-2">ประเภทผู้เสียภาษี</dt>
            <dd className="font-semibold">
              {profile?.entityType === "company" ? "นิติบุคคล" : "บุคคลธรรมดา"}
            </dd>
          </div>
          <div className="flex justify-between border-t border-line pt-4">
            <dt className="text-ink-2">จดทะเบียน VAT</dt>
            <dd className="font-semibold">{profile?.vatRegistered ? "ใช่" : "ยังไม่จด"}</dd>
          </div>
        </dl>
        <p className="mt-6 text-[12.5px] text-ink-3">
          เมนู VAT และโหมดนิติบุคคลจะเปิดใช้ในเฟสถัดไป — ตอนนี้ระบบรองรับภาษีเงินได้บุคคลธรรมดาเต็มรูปแบบ
        </p>
      </PaperCard>
    </>
  );
}
