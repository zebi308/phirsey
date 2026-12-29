"use client";

import clsx from "clsx";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { programmes, type ArtKind } from "@/data/businesses";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { DemoNote } from "@/components/ui/demo-note";
import { StampRow } from "./stamp-row";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const surface = { burgundy: "bg-burgundy text-white", ink: "bg-ink text-white", silver: "bg-silver text-ink" };

/** Three programmes, three pictures of progress. Each press is a visit on a new day. */
export function StampPlayground() {
  const [kind, setKind] = useState<ArtKind>("coffee");
  const [progress, setProgress] = useState<Record<ArtKind, number>>({ coffee: 1, pizza: 3, bakery: 2 });
  const [blocked, setBlocked] = useState(false);
  const programme = programmes.find((p) => p.id === kind)!;
  const filled = progress[kind];
  const left = programme.stamps - filled;
  const done = left === 0;
  const today = days[(filled + 6) % 7];

  const set = (value: number) => { setBlocked(false); setProgress({ ...progress, [kind]: value }); };

  const message = done
    ? `Your ${programme.rewardShort} is ready.`
    : blocked
      ? `Already stamped on ${today}. Come back tomorrow for the next one.`
      : filled === 0
        ? "A fresh card. Add the first visit."
        : `${today}'s visit is stamped. ${left} more to your ${programme.rewardShort}.`;

  return (
    <div>
      <Segmented
        label="Choose a sample programme"
        className="sm:inline-flex"
        value={kind}
        onChange={(k) => { setKind(k); setBlocked(false); }}
        options={programmes.map((p) => ({ value: p.id, label: p.business === "Pizza Restaurant" ? "Pizza" : p.business }))}
      />
      <div className={clsx("leaf-xl mt-6 grid items-center gap-8 p-6 transition-colors duration-500 sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:p-14", surface[programme.tone])}>
        <ProgressArt key={kind} kind={kind} filled={filled} total={programme.stamps} className="mx-auto w-full max-w-[17rem] sm:max-w-[22rem]" />
        <div>
          <p className="font-display text-[clamp(3.5rem,9vw,6.5rem)] font-extrabold leading-none tracking-[-0.05em] tabular-nums">
            {filled}<span className="opacity-50">/{programme.stamps}</span>
          </p>
          <h3 className="mt-3 font-display text-2xl font-bold tracking-tight">{programme.business}: {programme.stamps} stamps for {programme.reward.toLowerCase()}</h3>
          <StampRow key={`${kind}-row`} total={programme.stamps} filled={filled} tone={programme.tone} category={programme.category} size="lg" className="mt-6" />
          <p aria-live="polite" className="mt-6 min-h-14 text-lg font-medium">{message}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            {done ? (
              <Button variant={programme.tone === "silver" ? "dark" : "light"} onClick={() => set(0)}><RotateCcw aria-hidden className="size-4" />Start again</Button>
            ) : (
              <>
                <Button variant={programme.tone === "silver" ? "dark" : "light"} onClick={() => set(filled + 1)}>Visit on a new day</Button>
                <Button variant={programme.tone === "silver" ? "outline" : "outline-dark"} disabled={filled === 0} onClick={() => setBlocked(true)}>Visit again same day</Button>
              </>
            )}
          </div>
        </div>
      </div>
      <DemoNote className="mt-4">Sample programmes. Every business on PhirSay sets its own stamps and rewards.</DemoNote>
    </div>
  );
}
