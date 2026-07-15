import type { Metadata } from "next";
import { Sarabun } from "next/font/google";
import "./globals.css";

const sarabun = Sarabun({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-sarabun",
});

export const metadata: Metadata = {
  title: "TaxNote — สมุดจดรายได้และภาษี",
  description: "จดรายได้ ดูภาษีที่ต้องจ่ายแบบสดๆ เหมือนจดลงสมุด",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning on BOTH html and body — browser extensions
    // (e.g. Grammarly) mutate them before React hydrates.
    <html lang="th" suppressHydrationWarning className={`${sarabun.variable} h-full antialiased`}>
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
