import clsx from "clsx";
import { Gift } from "lucide-react";
import type { CategoryId, Tone } from "@/data/businesses";
import { CategoryIcon } from "./category-icon";

const tones = {
  burgundy: { on: "bg-white text-burgundy", off: "border-white/45 text-white/80" },
  ink: { on: "bg-burgundy text-white", off: "border-white/30 text-white/70" },
  silver: { on: "bg-ink text-white", off: "border-ink/35 text-ink/70" },
};

/** Leaf-shaped stamps. The last one always holds the reward. */
export function StampRow({ total, filled, tone, category, size = "md", className }: {
  total: number; filled: number; tone: Tone; category: CategoryId; size?: "sm" | "md" | "lg"; className?: string;
}) {
  const box = { sm: "size-[1.375rem]", md: "size-9", lg: "size-11 sm:size-12" }[size];
  const icon = { sm: "size-3", md: "size-4.5", lg: "size-5.5" }[size];
  return (
    <div role="img" aria-label={`${filled} of ${total} stamps collected`} className={clsx("flex flex-wrap", size === "sm" ? "gap-1" : size === "lg" ? "gap-2" : "gap-1.5", className)}>
      {Array.from({ length: total }, (_, i) => {
        const on = i < filled;
        const last = i === total - 1;
        return (
          <span key={i} className={clsx("leaf-dot grid shrink-0 place-items-center", box, on ? clsx(tones[tone].on, "motion-safe:animate-stamp") : clsx("border-[1.5px] border-dashed", tones[tone].off))}>
            {last ? <Gift aria-hidden className={icon} /> : on ? <CategoryIcon category={category} className={icon} /> : <span className={clsx("font-bold tabular-nums", size === "sm" ? "text-[0.625rem]" : "text-xs")}>{i + 1}</span>}
          </span>
        );
      })}
    </div>
  );
}
