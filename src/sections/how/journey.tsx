"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AddToWalletScreen, CollectScreen, RegisterScreen, ScanScreen, WalletScreen } from "@/components/product/journey-screens";
import { PhoneFrame } from "@/components/product/phone-frame";

const steps: { title: string; text: string; points: string[]; screen: ReactNode }[] = [
  { title: "Scan the QR code", text: "Find the PhirSay QR code at the café and point your phone camera at it. Tap the link and a web page opens.", points: ["Works with your phone camera", "No app to download"], screen: <ScanScreen /> },
  { title: "Register on your first visit", text: "The first time you scan, you’ll fill in a short registration page. You only do this once.", points: ["Full name", "Date of birth", "Phone number"], screen: <RegisterScreen /> },
  { title: "Add your card to your wallet", text: "Your digital loyalty card is ready as soon as you’ve registered. Add it to the wallet that’s already on your phone.", points: ["Apple Wallet on iPhone", "Google Wallet on Android"], screen: <AddToWalletScreen /> },
  { title: "Collect rewards", text: "On your next visits, scan the same QR code, verify your identity and collect your stamp.", points: ["Same QR code every time", "One stamp per business per day"], screen: <CollectScreen /> },
  { title: "Track your progress", text: "Open your card in Apple Wallet or Google Wallet whenever you want to see where you stand. When a reward is ready, show the card at the counter.", points: ["Stamps collected", "Rewards available", "Visits left until the next one"], screen: <WalletScreen /> },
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
            <PhoneFrame label="Phone preview for the current step" className="max-h-[calc(100dvh-110px)]">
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
