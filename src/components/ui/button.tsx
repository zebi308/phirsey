import Link from "next/link";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

const variants = {
  primary: "bg-burgundy text-white hover:bg-burgundy-dark",
  dark: "bg-ink text-white hover:bg-ink-600",
  light: "bg-white text-ink hover:bg-silver-200",
  outline: "text-ink ring-1 ring-inset ring-ink/25 hover:ring-ink hover:bg-silver-50",
  "outline-dark": "text-white ring-1 ring-inset ring-white/30 hover:ring-white hover:bg-white/5",
};
const sizes = {
  sm: "min-h-11 px-4 text-[0.9375rem]",
  md: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-7 text-[1.0625rem]",
};

type Style = { variant?: keyof typeof variants; size?: keyof typeof sizes; arrow?: boolean; children: ReactNode };

const styles = (variant: keyof typeof variants, size: keyof typeof sizes, className?: string) =>
  clsx(
    "group/btn leaf-sm inline-flex items-center justify-center gap-2.5 text-center font-bold transition-[background-color,box-shadow,transform] duration-200 active:translate-y-px disabled:opacity-60",
    variants[variant], sizes[size], className,
  );

const Arrow = () => (
  <ArrowRight aria-hidden className="size-[1.15em] shrink-0 transition-transform duration-300 ease-out-soft group-hover/btn:translate-x-1" />
);

export function ButtonLink({ variant = "primary", size = "md", arrow, children, className, ...props }: Style & ComponentProps<typeof Link>) {
  return <Link className={styles(variant, size, className)} {...props}>{children}{arrow && <Arrow />}</Link>;
}

export function Button({ variant = "primary", size = "md", arrow, children, className, type = "button", ...props }: Style & ComponentProps<"button">) {
  return <button type={type} className={styles(variant, size, className)} {...props}>{children}{arrow && <Arrow />}</button>;
}
