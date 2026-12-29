import clsx from "clsx";
import { useId } from "react";
import type { ArtKind } from "@/data/businesses";

type ArtProps = { filled: number; total: number; className?: string };

/** The cup fills a little more with every eligible visit. */
function CoffeeArt({ filled, total, className }: ArtProps) {
  const level = filled / total;
  // Unique per cup: a shared id breaks whenever the first cup on the page is hidden.
  const clip = `cup-${useId().replace(/[^\w-]/g, "")}`;
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className}>
      <defs><clipPath id={clip}><path d="M44 62h100l-7 88a18 18 0 0 1-18 17H69a18 18 0 0 1-18-17Z" /></clipPath></defs>
      <ellipse cx="96" cy="180" rx="76" ry="9" fill="#000" opacity=".22" />
      <path d="M146 82h12a24 24 0 0 1 0 48h-15" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
      <path d="M36 54h116l-8 98a26 26 0 0 1-26 23H70a26 26 0 0 1-26-23Z" fill="#fff" />
      <path d="M44 62h100l-7 88a18 18 0 0 1-18 17H69a18 18 0 0 1-18-17Z" fill="#e8eaee" />
      <g clipPath={`url(#${clip})`}>
        <g className="transition-transform duration-700 ease-out-soft" style={{ transform: `translateY(${(1 - level) * 108}px)` }}>
          <rect x="30" y="66" width="130" height="120" fill="#3f0d1a" />
          <path d="M30 66q16-9 32 0t32 0 32 0 34 0v12H30Z" fill="#7b1830" />
        </g>
        {Array.from({ length: total - 1 }, (_, i) => (
          <path key={i} d={`M118 ${167 - ((i + 1) / total) * 101}h30`} stroke="#0f0f11" strokeOpacity=".22" strokeWidth="2" />
        ))}
      </g>
      <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" className={clsx("transition-opacity duration-700", filled === total ? "opacity-90" : "opacity-0")}>
        <path d="M74 40q-9-10 0-19t0-17" /><path d="M98 40q-9-10 0-19t0-17" /><path d="M122 40q-9-10 0-19t0-17" />
      </g>
    </svg>
  );
}

const point = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
};
const wedge = (from: number, to: number, r: number) => `M100 100L${point(from, r)}A${r} ${r} 0 0 1 ${point(to, r)}Z`;

/** One visit, one slice. */
function PizzaArt({ filled, total, className }: ArtProps) {
  const step = 360 / total;
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className}>
      <circle cx="100" cy="100" r="97" fill="#242428" />
      <circle cx="100" cy="100" r="97" fill="none" stroke="#fff" strokeOpacity=".14" />
      {Array.from({ length: total }, (_, i) => {
        const a = i * step;
        const mid = ((a + step / 2 - 90) * Math.PI) / 180;
        const on = i < filled;
        const dx = Math.cos(mid), dy = Math.sin(mid);
        return (
          <g key={i} style={{ transform: `translate(${(dx * 2.4).toFixed(2)}px, ${(dy * 2.4).toFixed(2)}px)` }}>
            <path d={wedge(a, a + step, 86)} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.5" strokeDasharray="4 5" />
            <g className={clsx("transition-[opacity,transform] duration-500 ease-out-soft", on ? "opacity-100" : "opacity-0")} style={{ transform: on ? "none" : `translate(${(dx * 26).toFixed(2)}px, ${(dy * 26).toFixed(2)}px)` }}>
              <path d={wedge(a, a + step, 87)} fill="#cbcfd5" />
              <path d={wedge(a, a + step, 76)} fill="#9a213d" />
              <path d={wedge(a + 3, a + step - 3, 71)} fill="#f6f7f8" />
              <circle cx={(100 + dx * 52).toFixed(2)} cy={(100 + dy * 52).toFixed(2)} r="9.5" fill="#9a213d" />
              <circle cx={(100 + dx * 52 - 2.5).toFixed(2)} cy={(100 + dy * 52 - 2.5).toFixed(2)} r="3" fill="#d63d5f" />
              <path d={`M${point(a + step * 0.24, 62)}L${point(a + step * 0.34, 67)}M${point(a + step * 0.62, 31)}L${point(a + step * 0.4, 35)}`} stroke="#0f0f11" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/** A tray of six rolls, added one visit at a time. */
function BakeryArt({ filled, total, className }: ArtProps) {
  const cols = 3;
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className}>
      <rect x="8" y="32" width="184" height="136" rx="22" fill="#0f0f11" />
      <rect x="15" y="39" width="170" height="122" rx="16" fill="#242428" />
      {Array.from({ length: total }, (_, i) => {
        const x = 46 + (i % cols) * 54, y = 71 + Math.floor(i / cols) * 58;
        const on = i < filled;
        return (
          <g key={i} style={{ transform: `translate(${x}px, ${y}px)` }}>
            <circle r="21" fill="none" stroke="#fff" strokeOpacity=".32" strokeWidth="1.5" strokeDasharray="4 5" />
            <g className={clsx("transition-[opacity,transform] duration-500 ease-out-soft", on ? "scale-100 opacity-100" : "scale-50 opacity-0")}>
              <circle r="24" fill="#cbcfd5" /><circle r="21" fill="#fff" />
              <path d="M0 0c3-3 7 1 5 5-3 6-13 4-13-4C-8-9 4-13 10-7c8 8 3 21-8 21-13 0-19-13-13-23" fill="none" stroke="#9a213d" strokeWidth="4.6" strokeLinecap="round" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

const art = { coffee: CoffeeArt, pizza: PizzaArt, bakery: BakeryArt };

export function ProgressArt({ kind, ...props }: ArtProps & { kind: ArtKind }) {
  const Art = art[kind];
  return <Art {...props} />;
}
