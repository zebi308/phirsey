"use client";

import clsx from "clsx";
import { motion } from "motion/react";
import { useId, type ReactNode } from "react";

type Option<T extends string> = { value: T; label: ReactNode };

/** A row of mutually exclusive choices with a sliding highlight. */
export function Segmented<T extends string>({ label, options, value, onChange, dark = false, compact = false, className }: {
  label: string; options: Option<T>[]; value: T; onChange: (value: T) => void; dark?: boolean; compact?: boolean; className?: string;
}) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className={clsx("leaf-sm no-scrollbar flex max-w-full overflow-x-auto p-1", dark ? "bg-white/10" : "bg-silver-100", className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={clsx(
              "relative flex-1 whitespace-nowrap font-bold transition-colors",
              compact ? "min-h-9 px-3 text-xs" : "min-h-11 px-4 text-[0.9375rem] sm:px-5",
              active ? (dark ? "text-ink" : "text-white") : dark ? "text-white/80 hover:text-white" : "text-slate hover:text-ink",
            )}
          >
            {active && (
              <motion.span layoutId={id} className={clsx("leaf-xs absolute inset-0", dark ? "bg-white" : "bg-ink")} transition={{ type: "spring", bounce: 0.15, duration: 0.45 }} />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
