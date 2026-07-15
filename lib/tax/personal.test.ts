import { describe, expect, it } from "vitest";
import {
  computeBracketTax,
  computeDeductions,
  computeDonations,
  computeExpenses,
  computePersonalTax,
  type IncomeLine,
} from "./personal";

/*
 * ทุกเคสคำนวณมือจากบัญชีอัตราปีภาษี 2568 ก่อนเขียนโค้ด —
 * ขั้นสะสม: 300k→7,500 · 500k→27,500 · 750k→65,000 · 1M→115,000 ·
 * 2M→365,000 · 5M→1,265,000
 */

const salary = (amount: number, wht = 0): IncomeLine => ({ category: "40_1", amount, whtAmount: wht });
const biz = (amount: number, wht = 0): IncomeLine => ({ category: "40_8", amount, whtAmount: wht });

describe("computeBracketTax", () => {
  it("เงินได้สุทธิ 150,000 พอดี = ยกเว้นทั้งก้อน", () => {
    expect(computeBracketTax(150_000).tax).toBe(0);
  });

  it("เงินได้สุทธิ 440,000 → 7,500 + 140,000×10% = 21,500", () => {
    const { tax, rows } = computeBracketTax(440_000);
    expect(tax).toBe(21_500);
    expect(rows).toHaveLength(3);
    expect(rows[2]).toMatchObject({ rate: 0.1, taxedAmount: 140_000, tax: 14_000 });
  });

  it("เงินได้สุทธิ 6,000,000 → 1,265,000 + 1M×35% = 1,615,000", () => {
    expect(computeBracketTax(6_000_000).tax).toBe(1_615_000);
  });
});

describe("computeExpenses", () => {
  it("เงินเดือน 600,000: เหมา 50% แต่ชนเพดาน 100,000", () => {
    expect(computeExpenses([salary(600_000)]).total).toBe(100_000);
  });

  it("40(1) 300k + 40(2) 200k ใช้เพดานร่วม 100,000", () => {
    const lines: IncomeLine[] = [salary(300_000), { category: "40_2", amount: 200_000, whtAmount: 0 }];
    expect(computeExpenses(lines).total).toBe(100_000);
  });

  it("40(8) เหมา 60% ไม่มีเพดาน: 1,000,000 → 600,000", () => {
    expect(computeExpenses([biz(1_000_000)]).total).toBe(600_000);
  });

  it("40(4) ดอกเบี้ย หักค่าใช้จ่ายไม่ได้", () => {
    expect(computeExpenses([{ category: "40_4", amount: 50_000, whtAmount: 0 }]).total).toBe(0);
  });
});

describe("computeDeductions — เพดานทุกตัว", () => {
  it("ประกันสังคมกรอก 15,000 → ใช้ได้ 9,000", () => {
    const { total } = computeDeductions({ sso: 15_000 }, 1_000_000);
    expect(total).toBe(60_000 + 9_000); // ส่วนตัว 60k อัตโนมัติ
  });

  it("ประกันชีวิต 150,000 → 100,000; สุขภาพ 40,000 → รวมชีวิตแล้วไม่เกิน 100,000", () => {
    const { applied } = computeDeductions(
      { life_insurance: 150_000, health_insurance: 40_000 },
      1_000_000,
    );
    const life = applied.find((a) => a.type === "life_insurance")!;
    const health = applied.find((a) => a.type === "health_insurance")!;
    expect(life.applied + health.applied).toBe(100_000);
    expect(health.applied).toBeLessThanOrEqual(25_000);
  });

  it("RMF 400,000 บนเงินได้ 1,000,000 → ชนเพดาน 30% = 300,000", () => {
    const { applied } = computeDeductions({ rmf: 400_000 }, 1_000_000);
    expect(applied.find((a) => a.type === "rmf")!.applied).toBe(300_000);
  });

  it("ThaiESG 400,000 บนเงินได้ 1,000,000 → 300,000 (30%)", () => {
    const { applied } = computeDeductions({ thaiesg: 400_000 }, 1_000_000);
    expect(applied.find((a) => a.type === "thaiesg")!.applied).toBe(300_000);
  });
});

describe("computeDonations", () => {
  it("บริจาคทั่วไป 100,000 บนฐาน 500,000 → เพดาน 10% = 50,000", () => {
    expect(computeDonations({ donation: 100_000 }, 500_000).total).toBe(50_000);
  });

  it("บริจาคการศึกษา 30,000 นับสองเท่า = 60,000 (ไม่ชนเพดาน 10% ของ 1M)", () => {
    const { edu } = computeDonations({ donation_edu: 30_000 }, 1_000_000);
    expect(edu).toBe(60_000);
  });
});

describe("computePersonalTax — ประกอบร่างทั้งสาย", () => {
  it("เงินเดือน 600,000 ลดหย่อนพื้นฐานอย่างเดียว → ภาษี 21,500", () => {
    // 600k − expense 100k − ส่วนตัว 60k = 440k → 21,500
    const r = computePersonalTax([salary(600_000)], {});
    expect(r.netIncome).toBe(440_000);
    expect(r.taxBeforeCredit).toBe(21_500);
    expect(r.taxPayable).toBe(21_500);
  });

  it("มีหัก ณ ที่จ่าย 30,000 → ได้เงินคืน 8,500", () => {
    const r = computePersonalTax([salary(600_000, 30_000)], {});
    expect(r.taxPayable).toBe(-8_500);
  });

  it("ฟรีแลนซ์ 40(8) 1,000,000: ขั้นบันได 11,500 > วิธี 0.5% (5,000 ไม่เกินเกณฑ์) → 11,500", () => {
    // 1M − 600k − 60k = 340k → 7,500 + 40k×10% = 11,500 · alt = 5,000 (ไม่ > 5,000)
    const r = computePersonalTax([biz(1_000_000)], {});
    expect(r.taxBeforeCredit).toBe(11_500);
    expect(r.altMinTax).toBe(5_000);
  });

  it("40(8) 3,000,000: ขั้นบันได 150,000 ชนะวิธี 0.5% (15,000)", () => {
    // 3M − 1.8M − 60k = 1,140,000 → 115,000 + 140k×25% = 150,000
    const r = computePersonalTax([biz(3_000_000)], {});
    expect(r.netIncome).toBe(1_140_000);
    expect(r.bracketTax).toBe(150_000);
    expect(r.altMinTax).toBe(15_000);
    expect(r.taxBeforeCredit).toBe(150_000);
  });

  it("รายได้ต่ำ: 40(8) 200,000 → ขั้นบันได 0 แต่วิธี 0.5% = 1,000 ไม่เกิน 5,000 → ภาษี 0", () => {
    // 200k − 120k − 60k = 20k สุทธิ → ขั้นแรกยกเว้น
    const r = computePersonalTax([biz(200_000)], {});
    expect(r.taxBeforeCredit).toBe(0);
  });
});
