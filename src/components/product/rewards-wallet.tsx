"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { CategoryId } from "@/data/businesses";
import { Segmented } from "@/components/ui/segmented";
import { CategoryIcon } from "./category-icon";
import { PhoneFrame } from "./phone-frame";
import { StampRow } from "./stamp-row";
import { TabBar } from "./app-screens";

type Status = "unlocked" | "redeemed" | "expired";
type Reward = { id: string; title: string; business: string; category: CategoryId; detail: string; date: string; code: string; status: Status };

const initial: Reward[] = [
  { id: "a", title: "One free coffee", business: "Coffee House", category: "coffee", detail: "Any regular hot coffee. For completing five eligible visits.", date: "Unlocked today", code: "48 21 07", status: "unlocked" },
  { id: "b", title: "Bakery item", business: "Bakery", category: "bakery", detail: "One complimentary item from the counter. For six eligible visits.", date: "Unlocked 3 days ago", code: "90 36 52", status: "unlocked" },
  { id: "c", title: "One free pizza", business: "Pizza Restaurant", category: "restaurant", detail: "One regular pizza. For eight eligible visits.", date: "Redeemed 12 June", code: "", status: "redeemed" },
  { id: "d", title: "One free coffee", business: "Coffee House", category: "coffee", detail: "Any regular hot coffee.", date: "Redeemed 28 May", code: "", status: "redeemed" },
  { id: "e", title: "Free juice", business: "Fresh Juice Bar", category: "juice", detail: "One regular juice.", date: "Expired 1 May", code: "", status: "expired" },
];

export function RewardsWallet() {
  const [rewards, setRewards] = useState(initial);
  const [tab, setTab] = useState<Status>("unlocked");
  const [openId, setOpenId] = useState<string | null>(null);
  const open = rewards.find((r) => r.id === openId);
  const visible = rewards.filter((r) => r.status === tab);

  const redeem = (id: string) => {
    setRewards(rewards.map((r) => (r.id === id ? { ...r, status: "redeemed", date: "Redeemed just now" } : r)));
    setOpenId(null);
    setTab("redeemed");
  };

  return (
    <PhoneFrame label="Interactive rewards wallet preview">
      <div className="flex min-h-0 flex-1 flex-col px-5 pt-3">
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.div key="ticket" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.22 }} className="flex flex-1 flex-col pb-4">
              <button type="button" onClick={() => setOpenId(null)} className="-ml-1 inline-flex min-h-10 items-center gap-1.5 self-start text-sm font-bold"><ArrowLeft aria-hidden className="size-4" />Wallet</button>
              <div className="leaf-md mt-2 bg-burgundy p-5 text-white">
                <span className="leaf-dot grid size-14 place-items-center bg-white text-burgundy"><CategoryIcon category={open.category} className="size-7" /></span>
                <p className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight">{open.title}</p>
                <p className="mt-1 text-sm opacity-85">{open.business}</p>
                <p className="mt-3 text-sm leading-relaxed opacity-90">{open.detail}</p>
                <div className="mt-5 border-t border-dashed border-white/40 pt-4">
                  <p className="text-xs opacity-85">Reward code</p>
                  <p className="font-display text-3xl font-extrabold tracking-[0.08em] tabular-nums">{open.code}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate">Show this at {open.business}. A staff member checks it and confirms.</p>
              <button type="button" onClick={() => redeem(open.id)} className="leaf-sm mt-auto min-h-12 bg-ink font-bold text-white transition-colors hover:bg-burgundy">Preview staff confirming</button>
            </motion.div>
          ) : (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <p className="font-display text-xl font-extrabold tracking-tight">Rewards wallet</p>
              <Segmented compact label="Reward status" className="mt-3" value={tab} onChange={setTab} options={[{ value: "unlocked", label: "Unlocked" }, { value: "redeemed", label: "Redeemed" }, { value: "expired", label: "Expired" }]} />
              <ul className="mt-4 grid gap-2.5">
                {visible.map((r) => {
                  const body = (
                    <>
                      <span className={clsx("leaf-dot grid size-11 shrink-0 place-items-center", tab === "unlocked" ? "bg-burgundy text-white" : "bg-silver-200 text-ink")}><CategoryIcon category={r.category} className="size-5" /></span>
                      <span className="min-w-0 flex-1 text-left"><span className="block font-bold leading-tight">{r.title}</span><span className="mt-0.5 block text-xs text-slate">{r.business}</span><span className="block text-xs text-slate">{r.date}</span></span>
                    </>
                  );
                  const cls = "leaf-sm flex w-full items-center gap-3 bg-silver-50 p-3 ring-1 ring-inset ring-silver-200";
                  return (
                    <li key={r.id}>
                      {tab === "unlocked"
                        ? <button type="button" onClick={() => setOpenId(r.id)} className={clsx(cls, "transition-shadow hover:ring-burgundy")}>{body}<ChevronRight aria-hidden className="size-4 text-burgundy" /></button>
                        : <div className={cls}>{body}</div>}
                    </li>
                  );
                })}
              </ul>
              {visible.length === 0 && (
                <div className="mt-8 text-center text-sm text-slate">
                  <p>Everything here has been redeemed.</p>
                  <button type="button" onClick={() => setRewards(initial)} className="mt-2 min-h-10 font-bold text-burgundy underline underline-offset-4">Reset the preview</button>
                </div>
              )}
              {tab === "unlocked" && visible.length > 0 && (
                <>
                  <p className="mt-3 text-center text-xs text-slate">Tap a reward to redeem it</p>
                  <div className="leaf-sm mt-5 bg-ink p-4 text-white">
                    <p className="text-sm font-bold">Next up: a free pizza</p>
                    <p className="mt-0.5 text-xs text-mist">3 more visits to Pizza Restaurant</p>
                    <StampRow total={8} filled={5} tone="ink" category="restaurant" size="sm" className="mt-3" />
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <TabBar active="Wallet" />
    </PhoneFrame>
  );
}
