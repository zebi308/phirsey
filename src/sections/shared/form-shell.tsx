import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";

/** Split layout for focused tasks: brand on the left, form on the right. */
export function FormShell({ title, text, art, children }: { title: string; text: string; art: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.15fr]">
      <aside className="relative flex flex-col overflow-clip bg-ink px-5 pb-8 pt-5 text-white sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:p-12">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="PhirSay home"><Logo priority className="h-14 lg:h-20" /></Link>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 font-medium text-silver hover:text-white"><ArrowLeft aria-hidden className="size-4" />Back to site</Link>
        </div>
        <p className="mt-7 max-w-[14ch] font-display text-[clamp(1.9rem,3.6vw,3.3rem)] font-extrabold leading-[1.05] tracking-[-0.035em] lg:mt-12">{title}</p>
        <p className="mt-3 max-w-[38ch] text-silver lg:mt-5 lg:text-lg">{text}</p>
        <div className="relative mt-auto hidden pt-10 lg:block">{art}</div>
      </aside>
      <main id="main" tabIndex={-1} className="flex items-center px-5 py-10 focus:outline-none sm:px-10 lg:px-16 lg:py-14">
        <div className="mx-auto w-full max-w-[40rem]">{children}</div>
      </main>
    </div>
  );
}
