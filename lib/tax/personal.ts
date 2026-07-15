import {
  ALT_MIN_INCOME_THRESHOLD,
  ALT_MIN_RATE,
  ALT_MIN_TAX_FLOOR,
  BRACKETS_2568,
  CATEGORY_META,
  DEDUCTION_META,
  LIFE_HEALTH_COMBINED_CAP,
  PERSONAL_ALLOWANCE,
  RMF_INCOME_RATE,
  SALARY_EXPENSE_COMBINED_CAP,
  THAIESG_INCOME_RATE,
  type DeductionType,
  type IncomeCategory,
} from "./year2568";

export interface IncomeLine {
  category: IncomeCategory;
  amount: number;
  whtAmount: number;
}

export type DeductionInput = Partial<Record<DeductionType, number>>;

export interface BracketRow {
  over: number;
  upTo: number;
  rate: number;
  /** เงินได้สุทธิที่ตกในขั้นนี้ */
  taxedAmount: number;
  tax: number;
}

export interface PersonalTaxResult {
  grossIncome: number;
  /** รวม 40(2)–(8) — ฐานของวิธีคำนวณที่ 2 */
  grossNonSalary: number;
  totalExpense: number;
  expenseByCategory: Partial<Record<IncomeCategory, { gross: number; expense: number }>>;
  totalDeductions: number;
  deductionApplied: Array<{ type: DeductionType | "personal"; label: string; claimed: number; applied: number }>;
  donationApplied: number;
  netIncome: number;
  bracketRows: BracketRow[];
  bracketTax: number;
  /** ภาษีวิธีที่ 2 (0.5%) ที่นำมาเทียบ — null ถ้าไม่เข้าเงื่อนไข */
  altMinTax: number | null;
  taxBeforeCredit: number;
  whtCredit: number;
  /** บวก = ต้องจ่ายเพิ่ม, ลบ = ได้เงินคืน */
  taxPayable: number;
  effectiveRate: number;
}

/** ค่าใช้จ่ายเหมาต่อประเภท — 40(1)+40(2) ใช้เพดานร่วม 100,000 */
export function computeExpenses(lines: IncomeLine[]) {
  const byCat = new Map<IncomeCategory, number>();
  for (const line of lines) {
    byCat.set(line.category, (byCat.get(line.category) ?? 0) + line.amount);
  }

  const result: Partial<Record<IncomeCategory, { gross: number; expense: number }>> = {};
  let total = 0;

  // เพดานร่วมของกลุ่มเงินเดือน/รับจ้าง
  const salaryGross = (byCat.get("40_1") ?? 0) + (byCat.get("40_2") ?? 0);
  const salaryExpense = Math.min(salaryGross * 0.5, SALARY_EXPENSE_COMBINED_CAP);
  if (byCat.has("40_1") || byCat.has("40_2")) {
    // แบ่ง expense ตามสัดส่วน gross เพื่อรายงานรายประเภท (ผลรวมเท่าเดิม)
    for (const cat of ["40_1", "40_2"] as const) {
      const gross = byCat.get(cat);
      if (gross == null) continue;
      const share = salaryGross > 0 ? (gross / salaryGross) * salaryExpense : 0;
      result[cat] = { gross, expense: share };
    }
    total += salaryExpense;
  }

  for (const [cat, gross] of byCat) {
    if (cat === "40_1" || cat === "40_2") continue;
    const meta = CATEGORY_META[cat];
    let expense = gross * meta.expenseRate;
    if (meta.expenseCap != null) expense = Math.min(expense, meta.expenseCap);
    result[cat] = { gross, expense };
    total += expense;
  }

  return { byCategory: result, total };
}

/** ลดหย่อน (ไม่รวมบริจาค) — บังคับเพดานทุกตัว + เพดานร่วมชีวิต/สุขภาพ + สัดส่วนเงินได้ RMF/ThaiESG */
export function computeDeductions(input: DeductionInput, grossIncome: number) {
  const applied: PersonalTaxResult["deductionApplied"] = [
    { type: "personal", label: "ลดหย่อนส่วนตัว", claimed: PERSONAL_ALLOWANCE, applied: PERSONAL_ALLOWANCE },
  ];
  let total = PERSONAL_ALLOWANCE;

  const capOf = (type: DeductionType, claimed: number): number => {
    const meta = DEDUCTION_META[type];
    let value = meta.cap != null ? Math.min(claimed, meta.cap) : claimed;
    if (type === "rmf") value = Math.min(value, grossIncome * RMF_INCOME_RATE);
    if (type === "thaiesg") value = Math.min(value, grossIncome * THAIESG_INCOME_RATE);
    return value;
  };

  // ชีวิต+สุขภาพ: สุขภาพ cap 25k ก่อน แล้วรวมกันไม่เกิน 100k (ชีวิตได้สิทธิ์ก่อน)
  const life = capOf("life_insurance", input.life_insurance ?? 0);
  const health = capOf("health_insurance", input.health_insurance ?? 0);
  const combined = Math.min(life + health, LIFE_HEALTH_COMBINED_CAP);
  const healthApplied = Math.min(health, Math.max(0, combined - life));
  const lifeApplied = combined - healthApplied;

  for (const [type, claimed] of Object.entries(input) as Array<[DeductionType, number]>) {
    if (!claimed || claimed <= 0) continue;
    if (type === "donation" || type === "donation_edu") continue; // คิดทีหลัง — ฐานต่างกัน
    let value: number;
    if (type === "life_insurance") value = lifeApplied;
    else if (type === "health_insurance") value = healthApplied;
    else value = capOf(type, claimed);
    applied.push({ type, label: DEDUCTION_META[type].label, claimed, applied: value });
    total += value;
  }

  return { applied, total };
}

/** บริจาค: การศึกษา ×2 หักก่อน (cap 10%) แล้วบริจาคทั่วไป cap 10% ของฐานที่เหลือ */
export function computeDonations(input: DeductionInput, netBeforeDonation: number) {
  const eduClaim = (input.donation_edu ?? 0) * 2;
  const edu = Math.min(eduClaim, netBeforeDonation * 0.1);
  const afterEdu = netBeforeDonation - edu;
  const general = Math.min(input.donation ?? 0, afterEdu * 0.1);
  return { edu, general, total: edu + general };
}

/** ภาษีขั้นบันได + breakdown รายขั้น */
export function computeBracketTax(netIncome: number) {
  const rows: BracketRow[] = [];
  let tax = 0;
  for (const bracket of BRACKETS_2568) {
    if (netIncome <= bracket.over) break;
    const taxedAmount = Math.min(netIncome, bracket.upTo) - bracket.over;
    const rowTax = taxedAmount * bracket.rate;
    rows.push({ over: bracket.over, upTo: bracket.upTo, rate: bracket.rate, taxedAmount, tax: rowTax });
    tax += rowTax;
  }
  return { rows, tax };
}

export function computePersonalTax(
  lines: IncomeLine[],
  deductionInput: DeductionInput,
): PersonalTaxResult {
  const grossIncome = lines.reduce((sum, line) => sum + line.amount, 0);
  const whtCredit = lines.reduce((sum, line) => sum + line.whtAmount, 0);
  const grossNonSalary = lines
    .filter((line) => line.category !== "40_1")
    .reduce((sum, line) => sum + line.amount, 0);

  const expenses = computeExpenses(lines);
  const afterExpense = Math.max(0, grossIncome - expenses.total);

  const deductions = computeDeductions(deductionInput, grossIncome);
  const netBeforeDonation = Math.max(0, afterExpense - deductions.total);

  const donations = computeDonations(deductionInput, netBeforeDonation);
  const netIncome = Math.max(0, netBeforeDonation - donations.total);

  const { rows, tax: bracketTax } = computeBracketTax(netIncome);

  // วิธีคำนวณที่ 2 — ภาษีขั้นต่ำ 0.5% ของเงินได้ 40(2)–(8)
  let altMinTax: number | null = null;
  let taxBeforeCredit = bracketTax;
  if (grossNonSalary > ALT_MIN_INCOME_THRESHOLD) {
    const alt = grossNonSalary * ALT_MIN_RATE;
    altMinTax = alt;
    if (alt > ALT_MIN_TAX_FLOOR) taxBeforeCredit = Math.max(bracketTax, alt);
  }

  return {
    grossIncome,
    grossNonSalary,
    totalExpense: expenses.total,
    expenseByCategory: expenses.byCategory,
    totalDeductions: deductions.total,
    deductionApplied: deductions.applied,
    donationApplied: donations.total,
    netIncome,
    bracketRows: rows,
    bracketTax,
    altMinTax,
    taxBeforeCredit,
    whtCredit,
    taxPayable: taxBeforeCredit - whtCredit,
    effectiveRate: grossIncome > 0 ? taxBeforeCredit / grossIncome : 0,
  };
}
