"use client";

import clsx from "clsx";
import { ArrowRight, MapPin, Plus } from "lucide-react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { listings, programmes, type Listing, type Tone } from "@/data/businesses";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { CategoryIcon } from "@/components/product/category-icon";
import { cardTone } from "@/components/product/loyalty-card";
import { StampRow } from "@/components/product/stamp-row";
import { ButtonLink } from "@/components/ui/button";
import { DemoNote } from "@/components/ui/demo-note";
import { cta } from "@/data/navigation";

const tones: Tone[] = ["burgundy", "ink", "silver"];
const stamped = [4, 5, 2, 3, 6, 4, 1, 5];
const size = "leaf-lg h-[clamp(20rem,52svh,29rem)] w-[min(76vw,20rem)] shrink-0 snap-center";

function RailCard({ item, index }: { item: Listing; index: number }) {
  const tone = tones[index % 3]!;
  const art = programmes.find((p) => p.business === item.name);
  const filled = stamped[index]!;
  return (
    <li className={clsx(size, "flex flex-col p-6 shadow-lift", cardTone[tone])}>
      <h3 className="font-display text-2xl font-extrabold leading-tight tracking-tight">{item.name}</h3>
      <p className="mt-1 flex items-center gap-1 text-sm"><MapPin aria-hidden className="size-3.5" />{item.area}</p>
      <div className="grid min-h-0 flex-1 place-items-center py-3">
        {art ? <ProgressArt kind={art.id} filled={filled} total={item.stamps} className="h-full max-h-44 min-h-0" /> : (
          <span className={clsx("leaf-dot grid size-28 place-items-center", tone === "burgundy" ? "bg-white text-burgundy" : tone === "ink" ? "bg-burgundy text-white" : "bg-ink text-white")}><CategoryIcon category={item.category} className="size-14" /></span>
        )}
      </div>
      <StampRow total={item.stamps} filled={filled} tone={tone} category={item.category} size={item.stamps > 5 ? "sm" : "md"} />
      <p className="mt-4 flex justify-between text-[0.9375rem] font-bold"><span>{item.offer}</span><span className="tabular-nums">{item.stamps - filled} to go</span></p>
    </li>
  );
}

/** Scroll down, cards travel sideways. Without pinning it is a normal swipeable row. */
export function CardRail() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [travel, setTravel] = useState(2000);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setTravel(Math.max(0, el.scrollWidth - document.documentElement.clientWidth));
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useSpring(useTransform(() => -scrollYProgress.get() * travel), { stiffness: 260, damping: 42, mass: 0.35 });

  // The last card holds a link. Bring it on screen when someone tabs to it.
  const showEnd = () => {
    const el = section.current;
    if (el && el.offsetHeight > window.innerHeight * 1.2) window.scrollTo({ top: el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight });
  };

  return (
    <section ref={section} id="discover" style={{ "--travel": `${travel}px` } as React.CSSProperties} className="relative unpinned:section-y pinned:h-[calc(100svh+var(--travel))]">
      <div className="pinned:sticky pinned:top-0 pinned:flex pinned:h-svh pinned:flex-col pinned:justify-center pinned:overflow-clip pinned:pt-[76px]">
        <div className="shell flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h2 className="h-section max-w-[17ch]">From your morning coffee to your next haircut</h2>
          <span className="hidden sm:block"><ButtonLink href="/for-customers#discover" variant="outline" arrow>Browse by category</ButtonLink></span>
        </div>
        <div className="mt-6 unpinned:snap-x unpinned:overflow-x-auto lg:mt-10">
          <motion.ul ref={track} style={{ x }} className="flex w-max gap-5 px-[max(1.25rem,calc((100vw-1200px)/2))] pb-10 unpinned:!transform-none">
            {listings.slice(0, stamped.length).map((item, i) => <RailCard key={item.name} item={item} index={i} />)}
            <li className={clsx(size, "border-2 border-dashed border-burgundy bg-burgundy-50")}>
              <Link href={cta.register.href} onFocus={(e) => e.currentTarget.matches(":focus-visible") && showEnd()} className="group flex size-full flex-col p-6">
                <span className="leaf-dot grid size-16 place-items-center bg-burgundy text-white transition-transform duration-500 group-hover:rotate-90"><Plus aria-hidden className="size-8" /></span>
                <span className="mt-auto font-display text-3xl font-extrabold leading-[1.05] tracking-tight">Your business could be next</span>
                <span className="mt-4 inline-flex items-center gap-2 font-bold text-burgundy">{cta.register.label}<ArrowRight aria-hidden className="size-4" /></span>
              </Link>
            </li>
          </motion.ul>
        </div>
        <div className="shell"><DemoNote>Sample businesses and rewards for illustration.</DemoNote></div>
      </div>
    </section>
  );
}
