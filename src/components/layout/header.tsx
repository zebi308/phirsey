"use client";

import clsx from "clsx";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cta, mainNav } from "@/data/navigation";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export function Header() {
  const pathname = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();

  // Close after navigation and when the layout grows past the drawer breakpoint.
  useEffect(() => { drawer.current?.close(); }, [pathname]);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1240px)");
    const onChange = () => wide.matches && drawer.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="shell flex h-[76px] items-center justify-between gap-3">
        <Link href="/" aria-label="PhirSay home" className="shrink-0"><Logo priority className="h-[46px] min-[360px]:h-[52px]" /></Link>
        <nav aria-label="Main" className="hidden min-[1240px]:block">
          <ul className="flex items-center gap-0.5">
            {mainNav.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={active ? "page" : undefined} className={clsx("relative flex min-h-11 items-center px-3 text-[0.9375rem] font-medium transition-colors", active ? "text-white" : "text-white/75 hover:text-white")}>
                    {item.label}
                    {active && <span aria-hidden className="leaf-dot absolute bottom-0.5 left-1/2 size-1.5 -translate-x-1/2 bg-burgundy-bright" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-1 min-[360px]:gap-2">
          <Link href={cta.login.href} className="hidden min-h-11 items-center px-3 text-[0.9375rem] font-medium text-white/75 hover:text-white min-[1240px]:flex" aria-label={cta.login.label}>Login</Link>
          <ButtonLink href={cta.join.href} size="sm" variant="outline-dark" className="whitespace-nowrap">{cta.join.label}</ButtonLink>
          <span className="hidden md:block"><ButtonLink href={cta.register.href} size="sm" className="whitespace-nowrap">{cta.register.label}</ButtonLink></span>
          <button type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()} className="-mr-2 grid size-12 place-items-center min-[1240px]:hidden"><Menu aria-hidden className="size-6" /></button>
        </div>
      </div>

      <dialog ref={drawer} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()} className="drawer fixed inset-y-0 left-auto right-0 h-dvh w-full max-w-[420px] bg-ink text-white">
        <div className="flex min-h-full flex-col px-5 pb-8 sm:px-8">
          <div className="flex h-[76px] shrink-0 items-center justify-between">
            <Link href="/" onClick={close} aria-label="PhirSay home"><Logo className="h-[52px]" /></Link>
            <button type="button" aria-label="Close menu" onClick={close} className="-mr-2 grid size-12 place-items-center"><X aria-hidden className="size-6" /></button>
          </div>
          <nav aria-label="Mobile" className="mt-4">
            <ul>
              {[...mainNav, cta.login].map((item) => (
                <li key={item.href} className="border-b border-white/12">
                  <Link href={item.href} onClick={close} aria-current={pathname === item.href ? "page" : undefined} className="flex min-h-15 items-center justify-between font-display text-2xl font-bold tracking-tight">
                    {item.label}
                    {pathname === item.href && <span aria-hidden className="leaf-dot size-3 bg-burgundy-bright" />}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-3 pt-8">
            <ButtonLink href={cta.join.href} onClick={close} variant="light">{cta.join.label}</ButtonLink>
            <ButtonLink href={cta.register.href} onClick={close}>{cta.register.label}</ButtonLink>
          </div>
        </div>
      </dialog>
    </header>
  );
}
