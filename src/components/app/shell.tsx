"use client";

import clsx from "clsx";
import { Activity, Building2, ChartColumn, CreditCard, Gift, House, LogOut, Menu, MessageSquare, QrCode, ReceiptText, ScanLine, Settings, Ticket, UserRound, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { signOut } from "@/app/(forms)/login/actions";
import { Logo } from "@/components/brand/logo";
import { ToastProvider } from "./feedback";

const icons = { home: House, scan: ScanLine, customers: Users, cards: Ticket, qr: QrCode, rewards: Gift, messages: MessageSquare, reports: ChartColumn, activity: Activity, team: UserRound, settings: Settings, billing: CreditCard, businesses: Building2, payments: ReceiptText };
export type NavItem = { href: string; label: string; icon: keyof typeof icons };

function Links({ items, close }: { items: NavItem[]; close?: () => void }) {
  const path = usePathname();
  return (
    <ul className="grid gap-1">
      {items.map(({ href, label, icon }) => {
        const Icon = icons[icon];
        const active = href === items[0]?.href ? path === href : path === href || path.startsWith(`${href}/`);
        return <li key={href}><Link href={href} onClick={close} aria-current={active ? "page" : undefined} className={clsx("leaf-xs flex min-h-11 items-center gap-3 px-3.5 font-bold transition-colors", active ? "bg-burgundy text-white" : "text-silver hover:bg-white/8 hover:text-white")}><Icon aria-hidden className="size-4.5" />{label}</Link></li>;
      })}
    </ul>
  );
}
function Foot({ name, role }: { name: string; role: string }) {
  return <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/12 pt-4"><p className="min-w-0 text-sm"><span className="block truncate font-bold text-white">{name}</span><span className="text-mist">{role}</span></p><form action={signOut}><button aria-label="Log out" title="Log out" className="grid size-11 place-items-center text-silver hover:text-white"><LogOut aria-hidden className="size-5" /></button></form></div>;
}

export function AppShell({ title, items, name, role, children }: { title: string; items: NavItem[]; name: string; role: string; children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const close = () => drawer.current?.close();
  useEffect(() => { drawer.current?.close(); }, [path]);
  return (
    <ToastProvider>
      <div className="min-h-dvh bg-silver-50 lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] print:bg-white">
        <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-ink p-5 lg:flex print:!hidden">
          <Link href={items[0]!.href} aria-label="PhirSay dashboard home" className="w-fit"><Logo priority className="h-14" /></Link>
          <p className="mb-5 mt-5 break-words px-1 font-display text-lg font-extrabold leading-tight tracking-tight text-white">{title}</p>
          <nav aria-label="Dashboard" className="mb-6"><Links items={items} /></nav>
          <Foot name={name} role={role} />
        </aside>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 bg-ink px-4 text-white lg:hidden print:hidden">
          <Link href={items[0]!.href} aria-label="PhirSay dashboard home"><Logo priority className="h-11" /></Link>
          <p className="min-w-0 flex-1 truncate text-right font-display font-bold">{title}</p>
          <button type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()} className="-mr-2 grid size-12 place-items-center"><Menu aria-hidden className="size-6" /></button>
        </header>
        <dialog ref={drawer} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()} className="drawer fixed inset-y-0 left-auto right-0 h-dvh w-full max-w-80 bg-ink text-white">
          <div className="flex min-h-full flex-col p-5">
            <div className="mb-4 flex items-center justify-between"><Logo className="h-11" /><button type="button" aria-label="Close menu" onClick={close} className="-mr-2 grid size-12 place-items-center"><X aria-hidden className="size-6" /></button></div>
            <nav aria-label="Dashboard menu" className="mb-6"><Links items={items} close={close} /></nav><Foot name={name} role={role} />
          </div>
        </dialog>
        <main id="main" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[76rem] px-4 py-7 focus:outline-none sm:px-8 sm:py-10">{children}</main>
      </div>
    </ToastProvider>
  );
}
export function PageSkeleton() {
  return <div role="status" aria-label="Loading" className="animate-pulse"><div className="h-10 w-56 rounded bg-silver-200" /><div className="mt-7 grid grid-cols-2 gap-3 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="leaf-sm h-28 bg-silver-200/70" />)}</div><div className="leaf-md mt-5 h-80 bg-silver-200/70" /></div>;
}
