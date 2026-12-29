import Link from "next/link";
import { footerNav, legalNav } from "@/data/navigation";
import { site, socialChannels } from "@/data/site";
import { Logo } from "@/components/brand/logo";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="shell pb-10 pt-16 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Logo className="h-28" />
            <p className="mt-6 max-w-sm leading-relaxed text-mist">Scan, register once, add your card to your phone’s wallet and start collecting rewards. No app to download.</p>
            <p className="mt-4 font-display text-lg font-bold">{site.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {footerNav.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="font-display font-bold">{group.title}</h2>
                <ul className="mt-3">
                  {group.links.map((link) => (
                    <li key={link.label}><Link href={link.href} className="inline-flex min-h-10 items-center text-mist transition-colors hover:text-white">{link.label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-white/12 pt-6 text-[0.9375rem]">
          <span className="text-mist">Social channels, coming soon:</span>
          {socialChannels.map((s) => (
            <Link key={s.label} href={s.href ?? "/contact#social"} className="inline-flex min-h-10 items-center font-medium hover:underline hover:underline-offset-4">{s.label}</Link>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-[0.9375rem] text-mist">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-6">
            {legalNav.map((l) => <Link key={l.href} href={l.href} className="inline-flex min-h-10 items-center hover:text-white">{l.label}</Link>)}
          </div>
        </div>
      </div>
    </footer>
  );
}
