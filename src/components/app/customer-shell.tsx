import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { ToastProvider } from "./feedback";

/** Simple, phone-first frame for everything customers open from a QR code. */
export function CustomerShell({ children, link }: { children: ReactNode; link?: { href: string; label: string } }) {
  return (
    <ToastProvider>
      <div className="min-h-dvh bg-silver-50">
        <header className="bg-ink text-white"><div className="mx-auto flex h-16 max-w-xl items-center justify-between px-4"><Link href="/" aria-label="PhirSay home"><Logo priority className="h-11" /></Link>{link && <Link href={link.href} className="inline-flex min-h-11 items-center font-bold text-silver hover:text-white">{link.label}</Link>}</div></header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-4 py-7 focus:outline-none">{children}</main>
      </div>
    </ToastProvider>
  );
}
