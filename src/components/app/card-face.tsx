import clsx from "clsx";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { CategoryIcon } from "@/components/product/category-icon";
import { cardTone } from "@/components/product/loyalty-card";
import { StampRow } from "@/components/product/stamp-row";
import type { ArtKind, CategoryId, Tone } from "@/data/businesses";
import { levelsOf, type Card } from "@/lib/cards";

const art: Partial<Record<CategoryId, ArtKind>> = { coffee: "coffee", cafe: "coffee", juice: "coffee", restaurant: "pizza", "fast-food": "pizza", bakery: "bakery", dessert: "bakery", "ice-cream": "bakery" };
const iconTone = { burgundy: "bg-white text-burgundy", ink: "bg-burgundy text-white", silver: "bg-ink text-white" };

export type FaceCard = Pick<Card, "type" | "name" | "tone" | "icon" | "goal" | "reward" | "rupees_per_point" | "levels" | "use_limit">;

/** The card a customer sees. Also the live preview in the card editor. */
export function CardFace({ business, logo, card, stamps = 0, points = 0, uses = 0, className }: { business: string; logo?: string | null; card: FaceCard; stamps?: number; points?: number; uses?: number; className?: string }) {
  const tone = card.tone as Tone;
  const icon = card.icon as CategoryId;
  const goal = card.goal ?? 5;
  const kind = art[icon];
  const levels = levelsOf(card);
  const next = levels.find((l) => l.points > points);
  const top = next ?? levels.at(-1);
  const left = Math.max(0, (card.use_limit ?? 1) - uses);
  return (
    <article className={clsx("leaf-md overflow-clip", cardTone[tone], className)}>
      <div className="flex items-center gap-3 px-5 pt-5">
        {/* Customer logos come from Supabase storage and are already small. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {logo ? <img src={logo} alt="" className="leaf-xs size-11 shrink-0 bg-white object-contain p-0.5" /> : <span className={clsx("leaf-dot grid size-11 shrink-0 place-items-center", iconTone[tone])}><CategoryIcon category={icon} className="size-5" /></span>}
        <div className="min-w-0 flex-1"><p className="break-words font-display text-xl font-extrabold leading-tight tracking-tight">{business}</p><p className="text-sm opacity-85">{card.name}</p></div>
        <p className="shrink-0 text-right text-xs">{card.type === "stamp" ? "Stamps" : card.type === "points" ? "Points" : "Uses left"}<span className="block font-display text-2xl font-extrabold leading-tight tabular-nums">{card.type === "stamp" ? `${stamps}/${goal}` : card.type === "points" ? points.toLocaleString("en-US") : left}</span></p>
      </div>
      {card.type === "stamp" && (
        <div className="px-5 py-4">
          {kind && <ProgressArt kind={kind} filled={stamps} total={goal} className="mx-auto mb-3 size-32" />}
          {/* More than one row: split it evenly, so the reward never sits alone. */}
          <div className="mx-auto" style={goal > 7 ? { maxWidth: `${Math.ceil(goal / 2) * (goal > 12 ? 1.625 : 2.625)}rem` } : undefined}><StampRow total={goal} filled={stamps} tone={tone} category={icon} size={goal > 12 ? "sm" : "md"} className="justify-center" /></div>
        </div>
      )}
      {card.type === "points" && (
        <div className="px-5 py-5">
          <div className="h-3 overflow-clip rounded-full bg-current/20"><div className="h-full rounded-full bg-current transition-[width] duration-700" style={{ width: `${Math.min(100, (points / (top?.points || 1)) * 100)}%` }} /></div>
          <ul className="mt-4 grid gap-1.5 text-sm">{levels.map((l) => <li key={l.points} className="flex justify-between gap-3"><span className={clsx(points >= l.points && "font-bold")}>{l.reward}</span><span className="shrink-0 tabular-nums">{l.points} points</span></li>)}</ul>
        </div>
      )}
      {card.type === "coupon" && <p className="px-5 py-8 text-center font-display text-3xl font-extrabold leading-tight tracking-tight">{card.reward || "Your offer"}</p>}
      <div className="flex justify-between gap-3 bg-black/10 px-5 py-3.5 text-sm">
        <span className="font-bold">{card.type === "stamp" ? card.reward : card.type === "points" ? (next?.reward ?? "Ready to spend") : left ? "Ready to use" : "Used"}</span>
        <span className="shrink-0 tabular-nums opacity-90">{card.type === "stamp" ? `${Math.max(0, goal - stamps)} to go` : card.type === "points" ? (next ? `${next.points - points} to go` : "") : ""}</span>
      </div>
    </article>
  );
}
