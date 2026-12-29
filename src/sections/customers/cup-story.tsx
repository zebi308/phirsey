"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { StampRow } from "@/components/product/stamp-row";

/** One big cup, filled by scrolling. Five visits, then the reward. */
export function CupStory() {
  const ref = useRef<HTMLElement>(null);
  const [level, setLevel] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Full a little before the end, so the reward has a moment on screen.
  useMotionValueEvent(scrollYProgress, "change", (p) => setLevel(Math.min(5, Math.round((p / 0.86) * 50) / 10)));
  const visits = Math.floor(level);
  const done = visits === 5;

  return (
    <>
      <section ref={ref} aria-label="Five visits to a free coffee" className="relative hidden h-[340svh] bg-burgundy text-white pinned:block">
        <div className="sticky top-0 flex h-svh flex-col overflow-clip pt-[76px]">
          <div className="shell grid flex-1 content-center items-center gap-4 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div>
              <h2 className="h-section max-w-[15ch]">Five visits to Coffee House. The coffee’s on them.</h2>
              <p className="lead mt-5 hidden max-w-[42ch] text-white/90 sm:block">Scan the same QR code on each visit and the cup fills a little more.</p>
              <p className="mt-4 font-display text-[clamp(4rem,13vw,10rem)] font-extrabold leading-none tracking-[-0.05em] tabular-nums lg:mt-8">{visits}<span className="opacity-60">/5</span></p>
              <StampRow total={5} filled={visits} tone="burgundy" category="coffee" size="lg" className="mt-4 lg:mt-6" />
              <p className="mt-4 text-lg font-bold lg:mt-6 lg:text-xl">{done ? "Free coffee unlocked" : `${5 - visits} to go`}</p>
            </div>
            <ProgressArt kind="coffee" filled={level} total={5} className="mx-auto h-[min(38svh,340px)] lg:h-[min(68svh,600px)]" />
          </div>
        </div>
      </section>
      <section className="section-y pinned:hidden">
        <div className="shell">
          <h2 className="h-section reveal max-w-[17ch]">Five visits to Coffee House. The coffee’s on them.</h2>
          <p className="lead mt-5 max-w-[56ch] text-slate">A coffee shop offers one free coffee after five eligible visits. Scan the same QR code on each visit and the cup fills a little more.</p>
          <ol className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <li key={n} className={n === 5 ? "leaf-lg col-span-2 flex flex-col items-center bg-ink p-5 pb-6 text-white sm:col-span-2 lg:col-span-1" : "leaf-lg flex flex-col items-center bg-burgundy p-5 pb-6 text-white"}>
                <ProgressArt kind="coffee" filled={n} total={5} className="w-full max-w-36" />
                <p className="mt-3 font-display text-3xl font-extrabold tabular-nums tracking-tight">{n}/5</p>
                <p className="mt-1 text-center text-[0.9375rem] font-medium">{n === 5 ? "Free coffee unlocked" : `${5 - n} to go`}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
