"use client";

import clsx from "clsx";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { AddToWalletScreen, CollectScreen, RegisterScreen, ScanScreen, WalletScreen } from "@/components/product/journey-screens";
import { PhoneFrame } from "@/components/product/phone-frame";
import { useFitScale } from "@/components/scroll/use-fit-scale";
import { ButtonLink } from "@/components/ui/button";
import { cta } from "@/data/navigation";
import { QuickStart } from "./quick-start";

/** `t` runs from 0 to 1 while a step is on screen. */
const steps: { title: string; text: string; screen: (t: number) => ReactNode }[] = [
  { title: "Scan the QR code.", text: "Point your phone camera at the code on the counter. There’s no app to download.", screen: (t) => <ScanScreen found={t > 0.45} /> },
  { title: "Register once.", text: "Your full name, date of birth and phone number. You only do this on your first visit.", screen: (t) => <RegisterScreen typed={Math.min(1, Math.max(0, (t - 0.15) / 0.6))} /> },
  { title: "Add it to your wallet.", text: "Your loyalty card goes into Apple Wallet or Google Wallet, right on your phone.", screen: (t) => <AddToWalletScreen added={t > 0.55} /> },
  { title: "Scan, stamp, repeat.", text: "Next time, scan the same code, verify it’s you and collect your stamp.", screen: (t) => <CollectScreen filled={Math.min(4, 1 + Math.floor(t * 4.6))} /> },
  { title: "Enjoy the reward.", text: "Your card shows your stamps and any reward that’s ready. Show it at the counter.", screen: () => <WalletScreen /> },
];
const n = steps.length;

function Segment({ progress, index }: { progress: MotionValue<number>; index: number }) {
  const scaleX = useTransform(progress, [index / n, (index + 1) / n], [0, 1]);
  return <span className="h-1 w-9 overflow-clip rounded-full bg-white/30 sm:w-12"><motion.span style={{ scaleX }} className="block size-full origin-left bg-white" /></span>;
}

/** The customer journey on one pinned phone. Scrolling moves it along. */
export function ScrollStory() {
  const section = useRef<HTMLElement>(null);
  const { ref: phoneArea, scale } = useFitScale<HTMLDivElement>(624);
  const [{ step, t }, setAt] = useState({ step: 0, t: 0 });
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const at = Math.min(p * n, n - 0.001);
    const next = { step: Math.floor(at), t: Math.round((at % 1) * 24) / 24 };
    setAt((now) => (now.step === next.step && now.t === next.t ? now : next));
  });
  const leafTurn = useTransform(scrollYProgress, [0, 1], [-30, 150]);
  const leafGrow = useTransform(scrollYProgress, [0, 1], [0.85, 1.25]);
  const tilt = useTransform(scrollYProgress, [0, 0.5, 1], [-5, 0, 5]);

  return (
    <>
      <section ref={section} aria-label="How PhirSay works" className="relative hidden h-[480svh] bg-burgundy text-white pinned:block">
        <div className="sticky top-0 h-svh overflow-clip pt-[76px]">
          <motion.div aria-hidden style={{ rotate: leafTurn, scale: leafGrow }} className="leaf-dot absolute left-1/2 top-1/2 -ml-[45vmax] -mt-[45vmax] size-[90vmax] bg-burgundy-dark/60 lg:left-[72%] lg:-ml-[32vmax] lg:-mt-[32vmax] lg:size-[64vmax]" />
          <div className="shell relative flex h-full flex-col pb-4 pt-6 lg:grid lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12 lg:py-6">
            <div>
              <div aria-hidden className="flex gap-2">{steps.map((s, i) => <Segment key={s.title} progress={scrollYProgress} index={i} />)}</div>
              <ol className="mt-5 grid lg:mt-8">
                {steps.map((s, i) => (
                  <li key={s.title} className={clsx("col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out-soft", i === step ? "opacity-100" : i < step ? "-translate-y-8 opacity-0" : "translate-y-8 opacity-0")}>
                    <h2 className="font-display text-[clamp(2.1rem,6.6vw,5.4rem)] font-extrabold leading-none tracking-[-0.042em] lg:max-w-[9ch]">{s.title}</h2>
                    <p className="mt-3 max-w-[38ch] leading-snug text-white/90 sm:text-lg lg:mt-6 lg:text-xl lg:leading-relaxed">{s.text}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-9 hidden gap-3 lg:flex">
                <ButtonLink href={cta.join.href} variant="light" size="lg" arrow>{cta.join.label}</ButtonLink>
                <ButtonLink href="/how-it-works" variant="outline-dark" size="lg">See every step</ButtonLink>
              </div>
            </div>
            <div ref={phoneArea} className="mt-6 flex min-h-0 flex-1 items-start justify-center lg:mt-0 lg:h-full lg:items-center">
              <motion.div style={{ rotate: tilt }}>
                <div style={{ transform: `scale(${scale})` }} className="origin-top lg:origin-center">
                  <PhoneFrame label={`Phone preview: ${steps[step]!.title}`}>
                    {steps.map((s, i) => (
                      <div key={s.title} aria-hidden={i !== step} className={clsx("absolute inset-x-0 bottom-0 top-11 flex flex-col bg-white transition-[opacity,transform] duration-500 ease-out-soft", i === 0 && "!bg-ink-800", i === step ? "z-10 opacity-100" : i < step ? "-translate-y-10 scale-95 opacity-0" : "translate-y-24 opacity-0")}>
                        {s.screen(i === step ? t : i < step ? 1 : 0)}
                      </div>
                    ))}
                  </PhoneFrame>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
      <QuickStart />
    </>
  );
}
