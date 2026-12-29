import clsx from "clsx";
import { categories, type Programme, type Tone } from "@/data/businesses";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { StampRow } from "./stamp-row";

export const cardTone: Record<Tone, string> = {
  burgundy: "bg-burgundy text-white",
  ink: "bg-ink-800 text-white ring-1 ring-inset ring-white/12",
  silver: "bg-silver text-ink",
};

export function LoyaltyCard({ programme, filled, showArt = true, className }: { programme: Programme; filled: number; showArt?: boolean; className?: string }) {
  const { business, category, stamps, reward, tone, id } = programme;
  const left = stamps - filled;
  return (
    <article className={clsx("leaf-md flex flex-col overflow-clip p-5", cardTone[tone], className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-display text-xl font-extrabold leading-tight tracking-tight">{business}</h3>
          <p className="mt-0.5 text-sm opacity-80">{categories.find((c) => c.id === category)?.label}</p>
        </div>
        {showArt && <ProgressArt kind={id} filled={filled} total={stamps} className="-mr-1 -mt-1 size-20 shrink-0" />}
      </div>
      <StampRow total={stamps} filled={filled} tone={tone} category={category} className="mt-auto pt-4" size={stamps > 6 ? "sm" : "md"} />
      <div className="mt-4 flex items-end justify-between gap-3 text-sm">
        <span className="font-bold">{reward}</span>
        <span className="shrink-0 tabular-nums opacity-85">{left === 0 ? "Unlocked" : `${left} to go`}</span>
      </div>
    </article>
  );
}
