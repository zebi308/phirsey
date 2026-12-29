"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DiscoverScreen, RegisterScreen, RewardScreen, StampScreen } from "@/components/product/app-screens";
import { PhoneFrame } from "@/components/product/phone-frame";

const steps: { title: string; text: string; points: string[]; screen: ReactNode }[] = [
  { title: "Register", text: "Create a free account with your name and mobile number. You verify the number once, and that single account works everywhere on PhirSay.", points: ["Name and mobile number", "Verified by a code", "Free for customers"], screen: <RegisterScreen /> },
  { title: "Discover", text: "Browse participating cafés, restaurants, bakeries and other businesses. Check what each one offers before you go.", points: ["Browse by category", "See stamps needed and rewards", "Join as many programmes as you like"], screen: <DiscoverScreen /> },
  { title: "Collect stamps", text: "Make an eligible purchase and request your stamp while you’re there. Once the business verifies it, the stamp lands on your card.", points: ["One stamp per business per day", "Confirmed by staff", "Progress updates on your card"], screen: <StampScreen /> },
  { title: "Redeem rewards", text: "Fill the card and your reward unlocks in your wallet. Show it at the business that issued it, and a staff member verifies it.", points: ["Kept in your rewards wallet", "Verified at the counter", "Saved to your history"], screen: <RewardScreen /> },
];

export function Journey() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(refs.current.indexOf(e.target as HTMLLIElement)); }),
      { rootMargin: "-49% 0px -49% 0px" },
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section-y !pt-0 lg:!pt-0">
      <div className="shell grid gap-10 lg:grid-cols-2 lg:gap-20">
        <ol>
          {steps.map((step, i) => (
            <li key={step.title} ref={(el) => { refs.current[i] = el; }} className="flex flex-col justify-center border-b border-ink/12 py-16 last:border-0 lg:min-h-[78vh] lg:border-0 lg:py-10">
              <div>
                <span className={clsx("leaf-dot grid size-14 place-items-center bg-burgundy font-display text-2xl font-extrabold text-white transition-colors duration-500", active !== i && "lg:bg-silver-200 lg:text-ink")}>{i + 1}</span>
                <h2 className="h-section mt-6">{step.title}</h2>
                <p className="lead mt-4 max-w-[44ch] text-slate">{step.text}</p>
                <ul className="mt-6 grid gap-2.5">
                  {step.points.map((p) => <li key={p} className="flex items-center gap-3 font-bold"><span aria-hidden className="leaf-dot size-2.5 bg-burgundy" />{p}</li>)}
                </ul>
              </div>
              <div className="leaf-xl mt-10 flex justify-center overflow-clip bg-silver-100 pt-10 lg:hidden">
                <div className="-mb-28"><PhoneFrame label={`${step.title} screen preview`}>{step.screen}</PhoneFrame></div>
              </div>
            </li>
          ))}
        </ol>
        <div className="hidden lg:block">
          <div className="sticky top-[76px] flex h-[calc(100dvh-76px)] items-center justify-center">
            <div aria-hidden className="leaf-xl absolute inset-x-0 inset-y-12 bg-silver-100" />
            <PhoneFrame label="PhirSay app preview for the current step" className="max-h-[calc(100dvh-110px)]">
              {steps.map((step, i) => (
                <div key={step.title} aria-hidden={active !== i} className={clsx("absolute inset-x-0 bottom-0 top-11 flex flex-col bg-white transition-[opacity,transform] duration-500 ease-out-soft", active === i ? "z-10 opacity-100" : i < active ? "-translate-y-6 opacity-0" : "translate-y-6 opacity-0")}>{step.screen}</div>
              ))}
            </PhoneFrame>
          </div>
        </div>
      </div>
    </section>
  );
}
