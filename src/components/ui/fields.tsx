import clsx from "clsx";
import { ChevronDown, CircleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export const controlClass = (invalid?: boolean) =>
  clsx(
    "w-full min-h-13 rounded-[10px] border bg-white px-4 text-base text-ink transition-[border-color,box-shadow] placeholder:text-[#74767d]",
    "focus:outline-none focus:ring-4",
    invalid ? "border-burgundy ring-burgundy/15 focus:ring-burgundy/20" : "border-[#8b8e95] hover:border-ink focus:border-ink focus:ring-ink/10",
  );

export function Field({ id, label, required, optional, hint, error, children, className }: {
  id: string; label: string; required?: boolean; optional?: boolean; hint?: string; error?: string; children: ReactNode; className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-bold">
        {label}
        {required && <span className="text-burgundy" aria-hidden> *</span>}
        {optional && <span className="font-normal text-slate"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-2 text-sm text-slate">{hint}</p>}
      <FieldError id={id} error={error} />
    </div>
  );
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-burgundy">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{error}
    </p>
  );
}

export const describedBy = (id: string, error?: string, hint?: boolean) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={clsx(controlClass(), "appearance-none truncate pr-10", className)} {...props}>{children}</select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-slate" />
    </div>
  );
}
