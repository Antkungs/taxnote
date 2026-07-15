/*
 * อัตราและเพดานของ "ปีภาษี 2568" ทั้งหมดอยู่ไฟล์นี้ไฟล์เดียว —
 * ปีหน้าเปลี่ยนกฎหมาย เพิ่มไฟล์ year2569.ts แล้วสลับ config เดียวจบ
 *
 * ที่มา: บัญชีอัตราภาษีเงินได้บุคคลธรรมดา (มาตรา 48) + ค่าใช้จ่ายเหมา
 * (มาตรา 42 ทวิ–43, พ.ร.ฎ.11) + ค่าลดหย่อนมาตรา 47 ณ ปีภาษี 2568
 * ตัวเลขคือค่าที่ใช้ทั่วไป — กรณีพิเศษ (เช่น 40(5) ประเภทสินทรัพย์อื่น,
 * 40(6) แพทย์ 60%) จดไว้ใน note ของ category
 */

export interface TaxBracket {
  /** เงินได้สุทธิช่วงนี้เริ่มหลังจากยอดนี้ (เปิดซ้าย) */
  over: number;
  /** ถึงยอดนี้ (Infinity = ขั้นสุดท้าย) */
  upTo: number;
  rate: number;
}

export const BRACKETS_2568: TaxBracket[] = [
  { over: 0, upTo: 150_000, rate: 0 },
  { over: 150_000, upTo: 300_000, rate: 0.05 },
  { over: 300_000, upTo: 500_000, rate: 0.1 },
  { over: 500_000, upTo: 750_000, rate: 0.15 },
  { over: 750_000, upTo: 1_000_000, rate: 0.2 },
  { over: 1_000_000, upTo: 2_000_000, rate: 0.25 },
  { over: 2_000_000, upTo: 5_000_000, rate: 0.3 },
  { over: 5_000_000, upTo: Infinity, rate: 0.35 },
];

export type IncomeCategory =
  | "40_1" // เงินเดือน
  | "40_2" // รับจ้างทั่วไป/ค่านายหน้า
  | "40_3" // ค่าลิขสิทธิ์/กู๊ดวิลล์
  | "40_4" // ดอกเบี้ย/เงินปันผล
  | "40_5" // ค่าเช่าทรัพย์สิน
  | "40_6" // วิชาชีพอิสระ
  | "40_7" // รับเหมา (ผู้รับเหมาจัดหาสัมภาระ)
  | "40_8"; // ธุรกิจ/พาณิชย์/อื่นๆ

export const CATEGORY_META: Record<
  IncomeCategory,
  { label: string; expenseRate: number; expenseCap: number | null; note?: string }
> = {
  "40_1": { label: "40(1) เงินเดือน", expenseRate: 0.5, expenseCap: 100_000, note: "เหมา 50% — เพดานรวมกับ 40(2) 100,000" },
  "40_2": { label: "40(2) รับจ้าง/นายหน้า", expenseRate: 0.5, expenseCap: 100_000, note: "เหมา 50% — เพดานรวมกับ 40(1) 100,000" },
  "40_3": { label: "40(3) ค่าลิขสิทธิ์", expenseRate: 0.5, expenseCap: 100_000 },
  "40_4": { label: "40(4) ดอกเบี้ย/ปันผล", expenseRate: 0, expenseCap: 0, note: "หักค่าใช้จ่ายไม่ได้" },
  "40_5": { label: "40(5) ค่าเช่า", expenseRate: 0.3, expenseCap: null, note: "บ้าน/อาคาร เหมา 30% (ทรัพย์สินอื่นมีอัตราต่างกัน)" },
  "40_6": { label: "40(6) วิชาชีพอิสระ", expenseRate: 0.3, expenseCap: null, note: "เหมา 30% (ประกอบโรคศิลปะ 60%)" },
  "40_7": { label: "40(7) รับเหมา", expenseRate: 0.6, expenseCap: null },
  "40_8": { label: "40(8) ธุรกิจ/อื่นๆ", expenseRate: 0.6, expenseCap: null, note: "เหมา 60% เฉพาะประเภทที่กฎหมายกำหนด (หรือหักตามจริง)" },
};

/** 40(1)+40(2) ใช้เพดานค่าใช้จ่ายร่วมกัน */
export const SALARY_EXPENSE_COMBINED_CAP = 100_000;

export type DeductionType =
  | "spouse"
  | "child"
  | "parent"
  | "sso"
  | "life_insurance"
  | "health_insurance"
  | "rmf"
  | "thaiesg"
  | "home_interest"
  | "donation"
  | "donation_edu";

export const PERSONAL_ALLOWANCE = 60_000; // ลดหย่อนส่วนตัว — ใส่ให้อัตโนมัติ

export const DEDUCTION_META: Record<
  DeductionType,
  { label: string; cap: number | null; note?: string }
> = {
  spouse: { label: "คู่สมรส (ไม่มีเงินได้)", cap: 60_000 },
  child: { label: "บุตร", cap: null, note: "30,000/คน (คนที่ 2 เกิดปี 2561+ ได้ 60,000) — กรอกยอดรวม" },
  parent: { label: "บิดามารดา", cap: 120_000, note: "30,000/คน สูงสุด 4 คน" },
  sso: { label: "ประกันสังคม", cap: 9_000 },
  life_insurance: { label: "เบี้ยประกันชีวิต", cap: 100_000 },
  health_insurance: { label: "เบี้ยประกันสุขภาพ", cap: 25_000, note: "รวมกับประกันชีวิตแล้วไม่เกิน 100,000" },
  rmf: { label: "RMF", cap: 500_000, note: "ไม่เกิน 30% ของเงินได้ และรวมกลุ่มเกษียณไม่เกิน 500,000" },
  thaiesg: { label: "ThaiESG", cap: 300_000, note: "ไม่เกิน 30% ของเงินได้" },
  home_interest: { label: "ดอกเบี้ยบ้าน", cap: 100_000 },
  donation: { label: "เงินบริจาคทั่วไป", cap: null, note: "ไม่เกิน 10% ของเงินได้หลังหักลดหย่อน" },
  donation_edu: { label: "บริจาคการศึกษา/กีฬา (×2)", cap: null, note: "นับสองเท่า ไม่เกิน 10% ของเงินได้หลังหักลดหย่อน" },
};

/** ประกันชีวิต + สุขภาพ รวมกันไม่เกิน */
export const LIFE_HEALTH_COMBINED_CAP = 100_000;
/** RMF/ThaiESG คิดเป็นสัดส่วนของเงินได้พึงประเมิน */
export const RMF_INCOME_RATE = 0.3;
export const THAIESG_INCOME_RATE = 0.3;

/**
 * วิธีคำนวณที่ 2 (ภาษีขั้นต่ำ): เงินได้ 40(2)–(8) รวมเกิน 120,000 →
 * ภาษี ≥ 0.5% ของยอดนั้น เฉพาะเมื่อยอดวิธีนี้เกิน 5,000
 */
export const ALT_MIN_RATE = 0.005;
export const ALT_MIN_INCOME_THRESHOLD = 120_000;
export const ALT_MIN_TAX_FLOOR = 5_000;

export const VAT_RATE = 0.07;
/** รายได้สะสมต่อปีที่ต้องจดทะเบียน VAT */
export const VAT_REGISTRATION_THRESHOLD = 1_800_000;
