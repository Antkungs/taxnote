import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";

/* ----------------------------------------------------------------- Button */

const BUTTON_VARIANTS = {
  primary: "bg-pen text-white hover:bg-[#193f61] shadow-paper",
  ghost: "bg-transparent text-pen border border-line hover:border-pen/50 hover:bg-pen-soft",
  danger: "bg-transparent text-redpen border border-line hover:bg-redpen-soft",
} as const;

const BUTTON_SIZES = {
  md: "px-5 py-2.5 text-[15px]",
  sm: "px-3.5 py-1.5 text-[13.5px]",
  lg: "px-7 py-3 text-base",
} as const;

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof BUTTON_VARIANTS;
  size?: keyof typeof BUTTON_SIZES;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-45",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
      {...props}
    />
  );
}

/** Same look as Button but for <a>/<Link> children via className. */
export const buttonClass = (
  variant: keyof typeof BUTTON_VARIANTS = "primary",
  size: keyof typeof BUTTON_SIZES = "md",
) =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors",
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
  );

/* ------------------------------------------------------------------ Input */

/** Notebook-style input: underline only, like writing on a ruled line. */
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full border-0 border-b border-line bg-transparent px-1 py-2 text-[15px]",
        "placeholder:text-ink-3 focus:border-pen focus:outline-none focus:ring-0",
        "disabled:opacity-45",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full border-0 border-b border-line bg-transparent px-1 py-2 text-[15px]",
        "focus:border-pen focus:outline-none",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

/* ------------------------------------------------------------------ Field */

export function Field({
  label,
  hint,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1 block text-[13px] font-semibold text-ink-2">
        {label}
        {hint && <span className="ml-2 font-normal text-ink-3">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------- Chip */

export function Chip({
  on = false,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-[13.5px] font-medium transition-colors",
        on
          ? "border-pen bg-pen-soft text-pen"
          : "border-line bg-transparent text-ink-2 hover:border-pen/40",
        className,
      )}
      {...props}
    />
  );
}
