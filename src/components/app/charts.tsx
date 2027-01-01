"use client";

import clsx from "clsx";
import { useState } from "react";

const nice = (max: number) => { const top = Math.max(4, max); const unit = 10 ** Math.floor(Math.log10(top)); return [1, 2, 4, 5, 10].map((n) => n * unit).find((n) => n >= top && n % 2 === 0) ?? 10 * unit; };

/** One series over time. Hover, focus or tap a bar to read it. */
export function BarChart({ data, unit }: { data: { label: string; short: string; value: number }[]; unit: string }) {
  const [active, setActive] = useState<number | null>(null);
  const axis = nice(Math.max(0, ...data.map((d) => d.value)));
  const every = Math.ceil(data.length / 7);
  const shown = active !== null ? data[active] : undefined;
  return (
    <div>
      <p aria-live="polite" className="h-6 text-sm text-slate">{shown ? <><strong className="text-ink">{shown.value.toLocaleString("en-US")}</strong> {unit}, {shown.label}</> : "Point at a bar to see the day."}</p>
      <div className="relative mt-2 h-52 pl-9" onPointerLeave={() => setActive(null)}>
        {[0, axis / 2, axis].map((tick) => <div key={tick} aria-hidden className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: `calc(1.75rem + (100% - 1.75rem) * ${tick / axis} - 0.5rem)` }}><span className="w-7 text-right text-xs leading-4 text-slate tabular-nums">{tick.toLocaleString("en-US")}</span><span className="h-px flex-1 bg-silver-200" /></div>)}
        <ul className="relative flex h-full gap-0.5">
          {data.map((d, i) => (
            <li key={d.label} className="min-w-0 flex-1">
              <button type="button" tabIndex={data.length > 31 ? -1 : 0} aria-label={`${d.label}: ${d.value} ${unit}`} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} onClick={() => setActive(i)} className="flex h-full w-full flex-col items-center">
                <span className="flex w-full flex-1 items-end justify-center"><span className={clsx("w-full max-w-6 rounded-t-[4px] transition-colors", active === null || active === i ? "bg-burgundy" : "bg-burgundy/35")} style={{ height: d.value ? `max(3px, ${(d.value / axis) * 100}%)` : 0 }} /></span>
                <span className="h-7 whitespace-nowrap pt-2 text-xs text-slate">{i % every === 0 ? d.short : ""}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <details className="mt-2 text-sm"><summary className="min-h-10 py-2 font-bold text-slate">Show as a table</summary><div className="max-h-64 overflow-y-auto"><table className="w-full text-left"><thead className="text-slate"><tr><th scope="col" className="py-1.5 font-medium">Day</th><th scope="col" className="font-medium">{unit[0]!.toUpperCase() + unit.slice(1)}</th></tr></thead><tbody>{data.map((d) => <tr key={d.label} className="border-t border-silver-200"><td className="py-1.5">{d.label}</td><td className="tabular-nums">{d.value}</td></tr>)}</tbody></table></div></details>
    </div>
  );
}

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hour = (h: number) => `${h % 12 || 12}${h < 12 ? "am" : "pm"}`;
/** Darker squares are busier. */
export function Heatmap({ data }: { data: { dow: number; hour: number; n: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  const used = data.map((d) => d.hour);
  const from = Math.min(9, ...used), to = Math.max(21, ...used);
  const hours = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Busiest times">
      <table className="w-full min-w-[34rem] table-fixed border-separate border-spacing-0.5 text-xs">
        <thead><tr><th className="w-10"><span className="sr-only">Day</span></th>{hours.map((h) => <th key={h} scope="col" className="pb-1 font-medium text-slate">{h % 3 === 0 ? hour(h) : <span className="sr-only">{hour(h)}</span>}</th>)}</tr></thead>
        <tbody>{days.map((day, i) => <tr key={day}><th scope="row" className="text-left font-medium text-slate">{day}</th>{hours.map((h) => { const n = data.find((d) => d.dow === i + 1 && d.hour === h)?.n ?? 0; return <td key={h} title={`${day} ${hour(h)}: ${n}`} className={clsx("h-8 rounded-[3px] text-center tabular-nums", !n && "bg-silver-50", n / max > 0.5 ? "text-white" : "text-ink")} style={n ? { background: `color-mix(in oklab, #9a213d ${Math.round(18 + (n / max) * 82)}%, #f3dfe4)` } : undefined}>{n || ""}</td>; })}</tr>)}</tbody>
      </table>
    </div>
  );
}
