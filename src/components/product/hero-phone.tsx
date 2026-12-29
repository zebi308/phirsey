"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { bakery, coffeeHouse, pizzaRestaurant } from "@/data/businesses";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { LoyaltyCard } from "./loyalty-card";
import { PhoneFrame } from "./phone-frame";
import { StampRow } from "./stamp-row";
import { TabBar } from "./app-screens";

/** The hero demo: collect the last stamps yourself and unlock the reward. */
export function HeroPhone() {
  const [filled, setFilled] = useState(3);
  const total = coffeeHouse.stamps;
  const done = filled === total;

  return (
    <div className="relative mx-auto h-[620px] w-full max-w-[560px]">
      <div aria-hidden className="absolute -left-2 top-16 hidden w-64 -rotate-[14deg] sm:block lg:left-2 lg:top-2 xl:-left-2">
        <LoyaltyCard programme={pizzaRestaurant} filled={5} className="h-44 shadow-phone" />
      </div>
      <div aria-hidden className="absolute -right-2 bottom-20 hidden w-64 rotate-[11deg] sm:block lg:-right-6">
        <LoyaltyCard programme={bakery} filled={2} className="h-44 shadow-phone" />
      </div>

      <PhoneFrame label="Interactive PhirSay app preview" className="absolute left-1/2 top-0 -translate-x-1/2">
        <div className="flex flex-1 flex-col px-5 pt-3">
          <p className="font-display text-xl font-extrabold tracking-tight">Coffee House</p>
          <div className="leaf-md relative mt-3 bg-burgundy px-4 pb-5 pt-3 text-white">
            <ProgressArt kind="coffee" filled={filled} total={total} className="mx-auto size-36" />
            <StampRow total={total} filled={filled} tone="burgundy" category="coffee" className="mt-3 justify-center" />
          </div>
          <div aria-live="polite" className="relative mt-4 h-[5.5rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={filled} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
                <p className="font-display text-[1.35rem] font-extrabold leading-tight tracking-tight">
                  {done ? "Free coffee unlocked" : `${total - filled} ${total - filled === 1 ? "visit" : "visits"} to a free coffee`}
                </p>
                <p className="mt-1.5 text-sm leading-snug text-slate">
                  {done ? "Show it at the counter. Staff verify it, and it’s yours." : "One eligible stamp per day at each business."}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
          <button
            type="button"
            onClick={() => setFilled(done ? 0 : filled + 1)}
            className="leaf-sm mb-4 mt-auto min-h-12 bg-ink font-bold text-white transition-colors hover:bg-burgundy"
          >
            {done ? "Start a new card" : "Try it: add a visit"}
          </button>
        </div>
        <TabBar active="Home" />
      </PhoneFrame>
    </div>
  );
}
