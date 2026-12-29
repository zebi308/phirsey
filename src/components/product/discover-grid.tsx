"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { MapPin, Search } from "lucide-react";
import { useState } from "react";
import { categories, listings, type CategoryId } from "@/data/businesses";
import { DemoNote } from "@/components/ui/demo-note";
import { CategoryIcon } from "./category-icon";

const tile = ["bg-burgundy text-white", "bg-ink text-white", "bg-silver text-ink"];

export function DiscoverGrid({ search = false }: { search?: boolean }) {
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const results = listings.filter((l) => (category === "all" || l.category === category) && (!q || `${l.name} ${l.area} ${l.offer}`.toLowerCase().includes(q)));
  const chip = (active: boolean) => clsx("leaf-xs inline-flex min-h-11 shrink-0 items-center gap-2 px-4 text-[0.9375rem] font-bold transition-colors", active ? "bg-ink text-white" : "bg-silver-100 hover:bg-silver-200");

  return (
    <div>
      {search && (
        <div className="relative mb-5 max-w-md">
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate" />
          <label htmlFor="discover-search" className="sr-only">Search sample businesses</label>
          <input id="discover-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, area or reward" className="min-h-13 w-full rounded-[10px] border border-[#8b8e95] pl-12 pr-4 placeholder:text-[#74767d] focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/10" />
        </div>
      )}
      <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")} className={chip(category === "all")}>All</button>
        {categories.map((c) => (
          <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)} className={chip(category === c.id)}>
            <CategoryIcon category={c.id} className="size-4" />{c.plural}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">{results.length} sample businesses shown</p>
      <ul className="mt-7 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {results.map((item) => (
            <motion.li layout key={item.name} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }} className="flex items-center gap-4 border-t border-ink/12 py-4">
              <span className={clsx("leaf-dot grid size-14 shrink-0 place-items-center", tile[listings.indexOf(item) % 3])}><CategoryIcon category={item.category} className="size-6" /></span>
              <span className="min-w-0">
                <span className="block font-display text-lg font-bold leading-tight">{item.name}</span>
                <span className="mt-1 flex items-center gap-1 text-sm text-slate"><MapPin aria-hidden className="size-3.5 shrink-0" />{item.area}</span>
                <span className="mt-0.5 block text-sm font-medium text-burgundy">{item.stamps} stamps: {item.offer.toLowerCase()}</span>
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {results.length === 0 && (
        <div className="leaf-md bg-silver-50 p-8 text-center">
          <p className="font-bold">No sample business matches that.</p>
          <button type="button" onClick={() => { setQuery(""); setCategory("all"); }} className="mt-2 min-h-11 font-bold text-burgundy underline underline-offset-4">Show all</button>
        </div>
      )}
      <DemoNote className="mt-6">Sample listings to show how discovery works. Participating businesses will appear here after launch.</DemoNote>
    </div>
  );
}
