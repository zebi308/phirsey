import clsx from "clsx";

const cards = [
  { name: "COFFEE CARD", total: 10, done: 3, note: "Lost since March", className: "left-[2%] top-[6%] -rotate-12" },
  { name: "PIZZA CLUB", total: 8, done: 6, note: "Faded by the wash", className: "right-[1%] top-[14%] rotate-[9deg] opacity-90" },
  { name: "BAKERY CARD", total: 6, done: 1, note: "Third one this year", className: "left-[14%] bottom-[5%] rotate-[5deg]" },
];

/** The drawer full of half-used paper cards everyone has at home. */
export function PaperCards({ className }: { className?: string }) {
  return (
    <div aria-hidden className={clsx("relative mx-auto h-72 w-full max-w-md select-none sm:h-80", className)}>
      {cards.map((card, index) => (
        <div key={card.name} className={clsx("absolute w-[62%] rounded-[5px] bg-white p-4 shadow-lift", card.className)}>
          {index === 0 && <span className="absolute -right-5 -top-6 size-20 rounded-full border-[7px] border-burgundy-dark/15" />}
          {index === 1 && <span className="absolute inset-y-0 left-1/2 w-px bg-gradient-to-b from-ink/25 via-ink/5 to-ink/25" />}
          <p className="font-display text-xs font-extrabold tracking-wide text-ink/80">{card.name}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {Array.from({ length: card.total }, (_, i) => (
              <span key={i} className="relative size-6 rounded-full border-[1.5px] border-ink/25">
                {i < card.done && <span className={clsx("absolute inset-0.5 rounded-full bg-ink", index === 1 ? "opacity-15 blur-[1px]" : "opacity-55")} style={{ transform: `translate(${(i % 3) - 1}px, ${(i % 2) * 2 - 1}px) rotate(${i * 31}deg)` }} />}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[0.8125rem] font-medium italic text-slate">{card.note}</p>
        </div>
      ))}
    </div>
  );
}
