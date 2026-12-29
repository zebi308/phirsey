"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { programmes, type ArtKind } from "@/data/businesses";
import { cardTone } from "./loyalty-card";
import { PhoneFrame } from "./phone-frame";
import { PassHeader, WalletPass } from "./wallet-pass";

const start: Record<ArtKind, number> = { coffee: 5, pizza: 5, bakery: 2 };
const codes: Record<ArtKind, string> = { coffee: "48 21 07", pizza: "35 90 14", bakery: "90 36 52" };

/** Loyalty cards in a phone wallet: open one to check progress or redeem its reward. */
export function WalletDemo() {
  const [stamps, setStamps] = useState(start);
  const [openId, setOpenId] = useState<ArtKind | null>(null);
  const [redeemed, setRedeemed] = useState(false);
  const open = programmes.find((p) => p.id === openId);
  const filled = open ? stamps[open.id] : 0;
  const ready = open && filled === open.stamps;

  const show = (id: ArtKind | null) => { setRedeemed(false); setOpenId(id); };

  return (
    <PhoneFrame label="Interactive preview of loyalty cards in a phone wallet">
      <div className="flex min-h-0 flex-1 flex-col px-4 pt-2">
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.div key="pass" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.22 }} className="flex flex-1 flex-col pb-5">
              <button type="button" onClick={() => show(null)} className="inline-flex min-h-10 items-center gap-1.5 self-start text-sm font-bold"><ArrowLeft aria-hidden className="size-4" />All cards</button>
              <WalletPass programme={open} filled={filled} code={codes[open.id]} className="mt-1" />
              <p aria-live="polite" className="mt-3 text-sm leading-relaxed text-slate">
                {redeemed ? "Reward redeemed. Your card is ready to fill again." : ready ? `Show this card at ${open.business}. Staff check the code and confirm.` : `Scan the QR code at ${open.business} on your next visit to add a stamp.`}
              </p>
              {ready && <button type="button" onClick={() => { setStamps({ ...stamps, [open.id]: 0 }); setRedeemed(true); }} className="leaf-sm mt-auto min-h-12 bg-ink font-bold text-white transition-colors hover:bg-burgundy">Preview staff confirming</button>}
            </motion.div>
          ) : (
            <motion.div key="stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <p className="px-1 font-display text-2xl font-extrabold tracking-tight">Wallet</p>
              <p className="px-1 text-sm text-slate">Tap a card to open it</p>
              <ul className="mt-4">
                {programmes.map((p, i) => (
                  <li key={p.id} className={clsx("relative", i > 0 && "-mt-5")}>
                    <button type="button" onClick={() => show(p.id)} className={clsx("block w-full rounded-[16px] text-left transition-transform hover:-translate-y-1", cardTone[p.tone])}>
                      <PassHeader programme={p} filled={stamps[p.id]} />
                      <span className="block px-4 pb-9 text-sm"><span className="block font-bold">{p.reward}</span>{stamps[p.id] === p.stamps ? "Ready to redeem" : `${p.stamps - stamps[p.id]} more to go`}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PhoneFrame>
  );
}
