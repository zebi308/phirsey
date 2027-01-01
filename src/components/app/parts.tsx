import clsx from "clsx";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronsUpDown, Search } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { controlClass } from "@/components/ui/fields";

export function PageHead({ title, text, action, back }: { title: string; text?: ReactNode; action?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-7">
      {back && <Link href={back.href} className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold text-slate hover:text-ink"><ArrowLeft aria-hidden className="size-4" />{back.label}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0"><h1 className="break-words font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h1>{text && <div className="mt-2 max-w-[62ch] text-slate">{text}</div>}</div>
        {action && <div className="flex flex-wrap gap-2 print:hidden">{action}</div>}
      </div>
    </div>
  );
}

export function Panel({ title, text, action, children, className, id }: { title?: string; text?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={clsx("leaf-md min-w-0 bg-white p-5 ring-1 ring-silver-200 sm:p-7", className)}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>{title && <h2 className="font-display text-xl font-bold tracking-tight">{title}</h2>}{text && <p className="mt-1 max-w-[62ch] text-sm text-slate">{text}</p>}</div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stats({ children }: { children: ReactNode }) { return <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">{children}</dl>; }
/** `before` is the same number for the previous period. */
export function Stat({ label, value, before, note }: { label: string; value: number | string; before?: number; note?: string }) {
  const change = typeof value === "number" && before ? Math.round(((value - before) / before) * 100) : null;
  return (
    <div className="leaf-sm flex flex-col bg-white p-4 ring-1 ring-silver-200 sm:p-5">
      <dt className="text-sm text-slate">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-extrabold tracking-tight">{typeof value === "number" ? value.toLocaleString("en-US") : value}</dd>
      {change !== null && <dd className="mt-1 flex items-center gap-1 text-sm font-medium text-slate">{change !== 0 && (change > 0 ? <ArrowUp aria-hidden className="size-4 text-ink" /> : <ArrowDown aria-hidden className="size-4 text-burgundy" />)}{change === 0 ? "Same as before" : `${Math.abs(change)}% ${change > 0 ? "up" : "down"} on the period before`}</dd>}
      {note && <dd className="mt-1 text-sm text-slate">{note}</dd>}
    </div>
  );
}

const tones = { dark: "bg-ink text-white", brand: "bg-burgundy text-white", soft: "bg-burgundy-50 text-burgundy-dark ring-1 ring-inset ring-burgundy-100", plain: "bg-silver-100 text-ink" };
export function Badge({ children, tone = "plain" }: { children: ReactNode; tone?: keyof typeof tones }) {
  return <span className={clsx("leaf-xs inline-flex items-center whitespace-nowrap px-2.5 py-1 text-xs font-bold", tones[tone])}>{children}</span>;
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="leaf-sm bg-silver-50 px-6 py-12 text-center">
      <span aria-hidden className="leaf-dot mx-auto block size-9 border-2 border-dashed border-burgundy/50" />
      <p className="mt-4 font-display text-lg font-bold">{title}</p><p className="mx-auto mt-1 max-w-[46ch] text-slate">{text}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Notice({ children, action, tone = "soft" }: { children: ReactNode; action?: ReactNode; tone?: "soft" | "dark" }) {
  return <div className={clsx("leaf-sm flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 sm:px-5", tone === "soft" ? "bg-burgundy-50 text-ink ring-1 ring-inset ring-burgundy-100" : "bg-ink text-white")}><div className="min-w-0 flex-1 basis-60 leading-relaxed">{children}</div>{action}</div>;
}

export function Table({ head, children, label, narrow }: { head: ReactNode[]; children: ReactNode; label: string; narrow?: boolean }) {
  return (
    <div className="relative -mx-5 overflow-x-auto px-5 sm:-mx-7 sm:px-7" tabIndex={0} role="region" aria-label={label}>
      <table className={clsx("w-full text-left text-[0.9375rem]", !narrow && "min-w-[38rem]")}>
        <thead><tr className="border-b border-silver-200 text-sm text-slate">{head.map((h, i) => <th key={i} scope="col" className="py-3 pr-4 font-medium last:pr-0">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-silver-200 [&_td]:py-3.5 [&_td]:pr-4 [&_td:last-child]:pr-0">{children}</tbody>
      </table>
    </div>
  );
}

export type Query = Record<string, string | undefined>;
export const withQuery = (path: string, query: Query, change: Query) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...query, ...change })) if (v) q.set(k, v);
  const s = q.toString();
  return s ? `${path}?${s}` : path;
};
export function SortLink({ path, query, field, children }: { path: string; query: Query; field: string; children: ReactNode }) {
  const active = query.sort === field;
  const down = active && query.dir !== "asc";
  return <Link href={withQuery(path, query, { sort: field, dir: down ? "asc" : undefined, page: undefined })} className="inline-flex items-center gap-1 hover:text-ink">{children}{active && (down ? <ArrowDown aria-label="highest first" className="size-3.5" /> : <ArrowUp aria-label="lowest first" className="size-3.5" />)}{!active && <ChevronsUpDown aria-hidden className="size-3.5 opacity-60" />}</Link>;
}
export function Filters({ path, query, search, children }: { path: string; query: Query; search?: string; children?: ReactNode }) {
  return (
    <form action={path} className="mb-5 flex flex-wrap items-end gap-3">
      {search && <label className="relative min-w-52 flex-1"><span className="sr-only">{search}</span><Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-slate" /><input type="search" name="q" defaultValue={query.q} placeholder={search} className={clsx(controlClass(), "!min-h-11 !pl-11")} /></label>}
      {children}
      <button className="leaf-sm min-h-11 bg-ink px-5 font-bold text-white hover:bg-ink-600">Apply</button>
      {Object.entries(query).some(([k, v]) => v && k !== "page") && <Link href={path} className="inline-flex min-h-11 items-center font-bold text-burgundy underline underline-offset-4">Clear</Link>}
    </form>
  );
}
export function FilterSelect({ name, label, value, options }: { name: string; label: string; value?: string; options: { value: string; label: string }[] }) {
  return <label className="text-sm text-slate"><span className="mb-1 block">{label}</span><select key={value} name={name} defaultValue={value ?? ""} className={clsx(controlClass(), "!min-h-11 !w-auto max-w-full")}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
}
export function Pager({ path, query, page, size, total }: { path: string; query: Query; page: number; size: number; total: number }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (total === 0) return null;
  const link = "inline-flex min-h-11 items-center gap-2 font-bold hover:text-burgundy";
  return (
    <nav aria-label="Pages" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[0.9375rem]">
      <p className="text-slate">{((page - 1) * size + 1).toLocaleString("en-US")} to {Math.min(page * size, total).toLocaleString("en-US")} of {total.toLocaleString("en-US")}</p>
      <div className="flex gap-5">
        {page > 1 && <Link href={withQuery(path, query, { page: String(page - 1) })} className={link}><ArrowLeft aria-hidden className="size-4" />Previous</Link>}
        {page < pages && <Link href={withQuery(path, query, { page: String(page + 1) })} className={link}>Next<ArrowRight aria-hidden className="size-4" /></Link>}
      </div>
    </nav>
  );
}
export const pageOf = (value: string | undefined) => Math.max(1, Math.min(10000, Number.parseInt(value ?? "1", 10) || 1));
