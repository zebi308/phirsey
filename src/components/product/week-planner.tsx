"use client";

import clsx from "clsx";
import { useState } from "react";
import { programmes, type ArtKind } from "@/data/businesses";
import { DemoNote } from "@/components/ui/demo-note";
import { CategoryIcon } from "./category-icon";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const on = { burgundy: "bg-burgundy text-white", ink: "bg-ink text-white", silver: "bg-silver text-ink" };
const start: Record<ArtKind, number[]> = { coffee: [0, 1, 3], pizza: [3], bakery: [1, 5] };

/** Makes the one-stamp-per-business-per-day rule something you can poke at. */
export function WeekPlanner() {
  const [visits, setVisits] = useState(start);
  const [message, setMessage] = useState("Thursday has two stamps because they come from two different businesses.");

  const visit = (id: ArtKind, business: string, day: number) => {
    if (visits[id].includes(day)) {
      setMessage(`${business} already gave a stamp on ${days[day]}. One per business per day.`);
      return;
    }
    setVisits({ ...visits, [id]: [...visits[id], day] });
    const others = programmes.filter((p) => p.id !== id && visits[p.id].includes(day)).length;
    setMessage(others ? `Stamped at ${business}. That’s ${others + 1} stamps on ${days[day]}, each from a different business.` : `Stamped at ${business} on ${days[day]}.`);
  };

  return (
    <div className="leaf-lg bg-white p-4 shadow-card sm:p-9">
      <table className="w-full table-fixed border-separate border-spacing-x-1 border-spacing-y-2 sm:border-spacing-x-2">
        <caption className="sr-only">Sample week. Select a day to add a visit at a business.</caption>
        <thead>
          <tr className="text-xs font-bold text-slate sm:text-sm">
            <th scope="col" className="hidden w-40 sm:table-cell"><span className="sr-only">Business</span></th>
            {days.map((d) => <th key={d} scope="col" className="pb-1">{d}</th>)}
          </tr>
        </thead>
        {programmes.map((p) => (
          <tbody key={p.id}>
            <tr className="sm:hidden"><th scope="rowgroup" colSpan={7} className="pt-2 text-left font-display font-bold">{p.business}</th></tr>
            <tr>
              <th scope="row" className="hidden text-left font-display text-lg font-bold leading-tight sm:table-cell">{p.business}</th>
              {days.map((d, i) => {
                const stamped = visits[p.id].includes(i);
                return (
                  <td key={d} className="p-0">
                    <button type="button" onClick={() => visit(p.id, p.business, i)} aria-label={`${p.business}, ${d}: ${stamped ? "stamped" : "add a visit"}`}
                      className={clsx("leaf-dot grid aspect-square w-full max-w-16 place-items-center transition-colors", stamped ? clsx(on[p.tone], "motion-safe:animate-stamp") : "border-[1.5px] border-dashed border-ink/25 hover:border-burgundy hover:bg-burgundy-50")}>
                      {stamped && <CategoryIcon category={p.category} className="size-1/2" />}
                    </button>
                  </td>
                );
              })}
            </tr>
          </tbody>
        ))}
      </table>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-silver-200 pt-5">
        <p aria-live="polite" className="min-h-12 flex-1 basis-64 font-medium leading-snug">{message}</p>
        <button type="button" onClick={() => { setVisits({ coffee: [], pizza: [], bakery: [] }); setMessage("A clear week. Tap any day to add a visit."); }} className="min-h-11 font-bold text-burgundy underline underline-offset-4">Clear the week</button>
      </div>
      <DemoNote className="mt-2">Sample week for illustration.</DemoNote>
    </div>
  );
}
