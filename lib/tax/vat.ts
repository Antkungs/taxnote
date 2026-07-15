import { VAT_RATE, VAT_REGISTRATION_THRESHOLD } from "./year2568";

export interface VatMonth {
  month: string; // "YYYY-MM"
  outputVat: number; // ภาษีขาย
  inputVat: number; // ภาษีซื้อ
  /** บวก = ต้องนำส่ง ภ.พ.30, ลบ = ภาษีซื้อเกิน (ขอคืน/ยกยอด) */
  payable: number;
}

export function computeVatMonth(outputVat: number, inputVat: number): number {
  return outputVat - inputVat;
}

export function vatFromAmount(amount: number): number {
  return amount * VAT_RATE;
}

/** เตือนเมื่อรายได้สะสมของปีใกล้/ถึงเกณฑ์ต้องจดทะเบียน VAT */
export function vatRegistrationStatus(annualGross: number): "none" | "approaching" | "required" {
  if (annualGross >= VAT_REGISTRATION_THRESHOLD) return "required";
  if (annualGross >= VAT_REGISTRATION_THRESHOLD * 0.8) return "approaching";
  return "none";
}
