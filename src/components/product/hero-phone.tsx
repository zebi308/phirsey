"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { coffeeHouse, pizzaRestaurant } from "@/data/businesses";
import { QrStand } from "@/components/illustrations/qr-stand";
import { LoyaltyCard } from "./loyalty-card";
import { PhoneFrame } from "./phone-frame";
import { WalletPass } from "./wallet-pass";

/** The hero demo: scan on each visit, watch the wallet card fill and unlock the reward. */
export function HeroPhone() {
  const [filled, setFilled] = useState(3);
  const total = coffeeHouse.stamps;
  const done = filled === total;

  return (
    <div className="relative mx-auto h-[620px] w-full max-w-[560px]">
      <div aria-hidden className="absolute -left-2 top-16 hidden w-64 -rotate-[14deg] sm:block lg:left-2 lg:top-2 xl:-left-2">
        <LoyaltyCard programme={pizzaRestaurant} filled={5} className="h-44 shadow-phone" />
      </div>
      <QrStand className="absolute -right-2 bottom-24 z-10 !hidden !w-40 rotate-[7deg] sm:!flex lg:-right-9" />

      <PhoneFrame label="Interactive preview of a loyalty card in a phone wallet" className="absolute left-1/2 top-0 -translate-x-1/2">
        <div className="flex flex-1 flex-col px-4 pt-2">
          <p className="px-1 font-display text-2xl font-extrabold tracking-tight">Wallet</p>
          <WalletPass programme={coffeeHouse} filled={filled} className="mt-3" />
          <div aria-live="polite" className="relative mt-4 h-[5.5rem] px-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={filled} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
                <p className="font-display text-[1.35rem] font-extrabold leading-tight tracking-tight">
                  {done ? "Free coffee unlocked" : `${total - filled} ${total - filled === 1 ? "visit" : "visits"} to a free coffee`}
                </p>
                <p className="mt-1.5 text-sm leading-snug text-slate">
                  {done ? "Show your card at the counter to redeem it." : "Scan the same QR code each time you visit."}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
          <button type="button" onClick={() => setFilled(done ? 0 : filled + 1)} className="leaf-sm mb-6 mt-auto min-h-12 bg-ink font-bold text-white transition-colors hover:bg-burgundy">
            {done ? "Start a new card" : "Try it: scan and collect"}
          </button>
        </div>
      </PhoneFrame>
    </div>
  );
}
