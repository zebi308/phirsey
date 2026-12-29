import type { ReactNode } from "react";
import { QrStand } from "@/components/illustrations/qr-stand";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { WalletPass } from "@/components/product/wallet-pass";
import { ButtonLink } from "@/components/ui/button";
import { coffeeHouse } from "@/data/businesses";

const steps: { title: string; text: string; surface: string; art: ReactNode }[] = [
  { title: "Scan", text: "Point your phone camera at the café’s QR code.", surface: "bg-ink text-white", art: <QrStand className="mt-8" /> },
  {
    title: "Register once", text: "Your full name, date of birth and phone number, on your first visit only.", surface: "bg-silver-200",
    art: (
      <div className="leaf-md mt-8 w-56 bg-white p-5 text-sm shadow-card">
        {[["Full name", "Ayesha Khan"], ["Date of birth", "14 March 1998"], ["Phone number", "+92 3•• •••••67"]].map(([l, v]) => <div key={l} className="border-b border-silver-200 py-2.5 first:pt-0 last:border-0 last:pb-0"><p className="text-xs text-slate">{l}</p><p className="font-bold">{v}</p></div>)}
      </div>
    ),
  },
  { title: "Add to wallet", text: "Your loyalty card goes into Apple Wallet or Google Wallet.", surface: "bg-silver-100", art: <WalletPass programme={coffeeHouse} filled={2} className="mt-8 w-60 shadow-phone" /> },
  { title: "Start collecting", text: "Scan the same code each visit and watch your card fill up.", surface: "bg-burgundy text-white", art: <ProgressArt kind="coffee" filled={5} total={5} className="mt-6 w-52" /> },
];

/** The same story as ScrollStory, for short screens and reduced motion. */
export function QuickStart() {
  return (
    <section className="section-y !pb-0 pinned:hidden">
      <div className="shell">
        <div className="reveal mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="h-section max-w-[18ch]">Your phone already has everything you need</h2>
            <p className="lead mt-5 max-w-[52ch] text-slate">There’s no app to download. Scan, register once, add your card to your wallet and start collecting rewards.</p>
          </div>
          <ButtonLink href="/how-it-works" variant="outline" arrow>See every step</ButtonLink>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className={`leaf-xl flex flex-col overflow-clip ${s.surface}`}>
              <div className="p-7 pb-0">
                <h3 className="flex items-center gap-3 font-display text-2xl font-extrabold tracking-tight"><span className={`leaf-dot grid size-9 shrink-0 place-items-center text-base ${i === 3 ? "bg-white text-burgundy" : "bg-burgundy text-white"}`}>{i + 1}</span>{s.title}</h3>
                <p className="mt-3 leading-relaxed">{s.text}</p>
              </div>
              <div aria-hidden className="mt-auto flex h-64 justify-center overflow-clip">{s.art}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
