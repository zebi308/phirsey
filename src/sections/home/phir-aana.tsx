"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LoyaltyCard } from "@/components/product/loyalty-card";
import { ButtonLink } from "@/components/ui/button";
import { coffeeHouse } from "@/data/businesses";
import { cta } from "@/data/navigation";

function Message({ filled }: { filled: number }) {
  return (
    <div className="shell grid items-center gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
      <div>
        <h2 className="h-page max-w-[13ch]">Give them a reason to come back</h2>
        <p className="lead mt-5 max-w-[44ch] text-white/90">A stamp today, a free coffee a few visits from now. Your customers can see how close they are every time they open their wallet.</p>
        <ButtonLink href={cta.register.href} variant="light" size="lg" arrow className="mt-6 lg:mt-8">{cta.register.label}</ButtonLink>
      </div>
      <LoyaltyCard programme={{ ...coffeeHouse, tone: "ink" }} filled={filled} className="mx-auto h-52 w-full lg:h-56 max-w-sm shadow-phone" />
    </div>
  );
}

/**
 * "Phir zaroor aana" ("do come again") crosses the screen, then its full stop, the leaf
 * from the logo, grows until it fills the view.
 */
export function PhirAana() {
  const section = useRef<HTMLElement>(null);
  const leaf = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState({ shift: 1500, scale: 40, start: 100 });
  const [at, setAt] = useState(0);
  useEffect(() => {
    const el = leaf.current;
    if (!el) return;
    const measure = () => {
      if (!el.offsetWidth) return;
      const w = document.documentElement.clientWidth, h = window.innerHeight;
      setBox({ shift: el.offsetLeft + el.offsetWidth / 2 - w / 2, scale: (Math.hypot(w, h) * 1.7) / el.offsetWidth, start: w * 0.35 });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(() => box.start - Math.min(1, scrollYProgress.get() / 0.52) * (box.start + box.shift));
  // Squared, so the leaf starts slowly and then rushes in.
  const scale = useTransform(() => 1 + Math.min(1, Math.max(0, (scrollYProgress.get() - 0.5) / 0.22)) ** 2 * (box.scale - 1));
  const rotate = useTransform(scrollYProgress, [0.3, 0.72], [-60, 0]);
  const caption = useTransform(scrollYProgress, [0.46, 0.56], [1, 0]);
  const message = useTransform(scrollYProgress, [0.7, 0.78], [0, 1]);
  const rise = useTransform(scrollYProgress, [0.7, 0.8], [50, 0]);
  const visibility = useTransform(message, (v) => (v > 0.02 ? "visible" : "hidden"));
  useMotionValueEvent(scrollYProgress, "change", (p) => setAt(Math.min(5, Math.max(0, Math.floor((p - 0.74) / 0.04)))));

  return (
    <>
      <section ref={section} aria-label="Phir zaroor aana, do come again" className="relative hidden h-[460svh] bg-ink text-white pinned:block">
        <div className="sticky top-0 h-svh overflow-clip">
          <div className="absolute inset-0 flex items-center">
            <motion.p lang="ur-Latn" style={{ x }} className="relative shrink-0 whitespace-nowrap font-display text-[max(30vw,38svh)] font-extrabold leading-none tracking-[-0.05em]">
              Phir zaroor aana<motion.span ref={leaf} aria-hidden style={{ scale, rotate }} className="leaf-dot relative z-10 ml-[0.05em] inline-block size-[0.2em] bg-burgundy" />
            </motion.p>
          </div>
          <motion.p style={{ opacity: caption }} className="shell lead absolute inset-x-0 bottom-[7svh] text-silver"><span className="block max-w-[34ch]">“Phir zaroor aana” means “do come again”. It’s how a good shopkeeper says goodbye.</span></motion.p>
          <motion.div style={{ opacity: message, y: rise, visibility }} className="absolute inset-0 z-20 flex items-center pt-[76px]"><Message filled={at} /></motion.div>
        </div>
      </section>
      <section className="section-y bg-burgundy text-white pinned:hidden"><Message filled={4} /></section>
    </>
  );
}
