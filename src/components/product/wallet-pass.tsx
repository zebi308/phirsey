import clsx from "clsx";
import { type Programme } from "@/data/businesses";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { CategoryIcon } from "./category-icon";
import { cardTone } from "./loyalty-card";
import { StampRow } from "./stamp-row";

const iconTone = { burgundy: "bg-white text-burgundy", ink: "bg-burgundy text-white", silver: "bg-ink text-white" };

export function PassHeader({ programme, filled }: { programme: Programme; filled: number }) {
  return (
    <span className="flex w-full items-center gap-2.5 px-4 py-3 text-left">
      <span className={clsx("leaf-dot grid size-8 shrink-0 place-items-center", iconTone[programme.tone])}><CategoryIcon category={programme.category} className="size-4" /></span>
      <span className="min-w-0 flex-1 truncate font-display font-extrabold tracking-tight">{programme.business}</span>
      <span className="shrink-0 text-right text-[0.6875rem] leading-tight">Stamps<span className="block text-base font-bold leading-none tabular-nums">{filled}/{programme.stamps}</span></span>
    </span>
  );
}

/** A loyalty card as it could look inside Apple Wallet or Google Wallet. */
export function WalletPass({ programme, filled, name = "Ayesha Khan", code, className }: { programme: Programme; filled: number; name?: string; code?: string; className?: string }) {
  const left = programme.stamps - filled;
  return (
    <div className={clsx("overflow-clip rounded-[16px]", cardTone[programme.tone], className)}>
      <PassHeader programme={programme} filled={filled} />
      <div className="bg-black/10 px-4 py-3">
        <ProgressArt kind={programme.id} filled={filled} total={programme.stamps} className="mx-auto size-28" />
        <StampRow total={programme.stamps} filled={filled} tone={programme.tone} category={programme.category} size={programme.stamps > 5 ? "sm" : "md"} className="mt-2 justify-center" />
      </div>
      <div className="flex justify-between gap-3 px-4 py-3 text-sm">
        <p className="min-w-0"><span className="block text-[0.6875rem]">Name</span><span className="block truncate font-bold">{name}</span></p>
        <p className="shrink-0 text-right"><span className="block text-[0.6875rem]">{left ? "Next reward" : "Reward ready"}</span><span className="block font-bold">{left ? `${left} ${left === 1 ? "visit" : "visits"} to go` : programme.rewardShort.replace(/^./, (c) => c.toUpperCase())}</span></p>
      </div>
      {code && left === 0 && (
        <div className="px-4 pb-4"><div className="rounded-[10px] bg-white px-4 py-2.5 text-center text-ink">
          <p className="text-xs text-slate">Show this to staff</p>
          <p className="font-display text-2xl font-extrabold tracking-[0.08em] tabular-nums">{code}</p>
        </div></div>
      )}
    </div>
  );
}
