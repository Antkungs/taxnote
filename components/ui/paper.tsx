import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/* -------------------------------------------------------------- PaperCard */

/** A sheet of paper: warm white, hairline border, soft shadow. */
export function PaperCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-xl border border-line bg-white shadow-paper", className)}
      {...props}
    />
  );
}

/* --------------------------------------------------------------- StatTile */

export function StatTile({
  label,
  value,
  tone = "ink",
  sub,
}: {
  label: string;
  value: ReactNode;
  tone?: "ink" | "pen" | "red" | "green";
  sub?: string;
}) {
  const toneClass = {
    ink: "text-ink",
    pen: "text-pen",
    red: "text-redpen",
    green: "text-okgreen",
  }[tone];
  return (
    <PaperCard className="px-5 py-4">
      <p className="text-[12.5px] font-semibold text-ink-3">{label}</p>
      <p className={cn("num mt-1 text-[26px] font-bold leading-tight", toneClass)}>{value}</p>
      {sub && <p className="mt-0.5 text-[12.5px] text-ink-3">{sub}</p>}
    </PaperCard>
  );
}

/* -------------------------------------------------------------- MoneyText */

const baht = new Intl.NumberFormat("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Ledger-style money: tabular numerals; red only when negative-ish. */
export function MoneyText({
  amount,
  className,
  redWhenPositive = false,
}: {
  amount: number;
  className?: string;
  /** Tax-due style: a positive amount is money OUT, so it reads in red pen. */
  redWhenPositive?: boolean;
}) {
  const red = redWhenPositive ? amount > 0 : amount < 0;
  return <span className={cn("num", red && "text-redpen", className)}>฿ {baht.format(amount)}</span>;
}

/* ------------------------------------------------------------- EmptyState */

export function EmptyState({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="text-[17px] font-semibold text-ink-2">{title}</p>
      {sub && <p className="mx-auto mt-1.5 max-w-[380px] text-sm text-ink-3">{sub}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------ PageHeading */

export function PageHeading({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-[14.5px] text-ink-2">{sub}</p>}
      </div>
      {action}
    </header>
  );
}
