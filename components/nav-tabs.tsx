"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/app", label: "ภาพรวม" },
  { href: "/app/incomes", label: "รายได้" },
  { href: "/app/deductions", label: "ค่าลดหย่อน" },
  { href: "/app/settings", label: "ตั้งค่า" },
];

export function NavTabs() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1">
      {TABS.map((tab) => {
        const active = tab.href === "/app" ? pathname === "/app" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "rounded-md px-3 py-1.5 text-[14px] font-medium transition-colors",
              active ? "bg-pen-soft text-pen" : "text-ink-2 hover:text-pen",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
