import clsx from "clsx";
import { Check, LockKeyhole, Wallet } from "lucide-react";
import { bakery, coffeeHouse, pizzaRestaurant } from "@/data/businesses";
import { QrStand } from "@/components/illustrations/qr-stand";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { cardTone } from "./loyalty-card";
import { StampRow } from "./stamp-row";
import { PassHeader, WalletPass } from "./wallet-pass";

/** Pages opened from the QR code run in the phone's browser, so they carry an address bar. */
function BrowserBar() {
  return <p className="mx-4 mt-1 flex items-center justify-center gap-1.5 rounded-full bg-silver-100 py-2 text-xs font-medium text-slate"><LockKeyhole aria-hidden className="size-3" />Coffee House on PhirSay</p>;
}

export function ScanScreen({ found = true }: { found?: boolean }) {
  return (
    <div className="-mt-11 flex flex-1 flex-col items-center bg-ink-800 px-6 pb-7 pt-16 text-white">
      <p className="text-sm font-bold">Camera</p>
      <div className="relative my-auto p-5">
        {["left-0 top-0 border-l-4 border-t-4 rounded-tl-2xl", "right-0 top-0 border-r-4 border-t-4 rounded-tr-2xl", "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-2xl", "bottom-0 right-0 border-b-4 border-r-4 rounded-br-2xl"].map((c) => <span key={c} aria-hidden className={`absolute size-9 border-white ${c}`} />)}
        <QrStand />
        <span aria-hidden className="scan-line absolute inset-x-3 h-0.5 rounded-full bg-burgundy-bright shadow-[0_0_14px_2px_var(--color-burgundy-bright)]" />
      </div>
      <p className={clsx("rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink transition-[opacity,transform] duration-300", !found && "translate-y-3 scale-90 opacity-0")}>Open Coffee House card</p>
      <span aria-hidden className="mt-6 size-14 rounded-full border-4 border-white p-1"><span className="block size-full rounded-full bg-white" /></span>
    </div>
  );
}

const formFields = [["Full name", "Ayesha Khan"], ["Date of birth", "14 March 1998"], ["Phone number", "+92 3•• •••••67"]] as const;
const formLength = formFields.reduce((n, [, v]) => n + v.length, 0);

/** `typed` runs from 0 to 1 and fills the form in, field by field. */
export function RegisterScreen({ typed = 1 }: { typed?: number }) {
  const count = Math.round(typed * formLength);
  const fields = formFields.map(([label, value], i) => {
    const before = formFields.slice(0, i).reduce((n, [, v]) => n + v.length, 0);
    const shown = Math.min(Math.max(count - before, 0), value.length);
    return { label, text: value.slice(0, shown), active: typed < 1 && count >= before && shown < value.length };
  });
  return (
    <>
      <BrowserBar />
      <div className="flex flex-1 flex-col px-6 pb-8 pt-6">
        <p className="font-display text-[1.7rem] font-extrabold leading-[1.1] tracking-tight">Get your Coffee House card</p>
        <div className="mt-6 space-y-4 text-sm">
          {fields.map(({ label, text, active }) => (
            <div key={label}><p className="mb-1.5 font-bold">{label}</p><div className={clsx("min-h-[46px] rounded-[10px] border px-3.5 py-3 tabular-nums", active ? "border-burgundy ring-4 ring-burgundy/10" : "border-silver")}>{text}{active && <span aria-hidden className="ml-px inline-block h-4 w-0.5 translate-y-0.5 bg-burgundy" />}</div></div>
          ))}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-slate">You only fill this in on your first visit.</p>
        <div className="leaf-sm mt-auto bg-burgundy py-3.5 text-center font-bold text-white">Register</div>
      </div>
    </>
  );
}

export function AddToWalletScreen({ added = false }: { added?: boolean }) {
  return (
    <>
      <BrowserBar />
      <div className="flex flex-1 flex-col px-5 pb-7 pt-5">
        <p className="font-display text-[1.5rem] font-extrabold leading-[1.1] tracking-tight">Your card is ready, Ayesha</p>
        <WalletPass programme={coffeeHouse} filled={0} className="mt-4" />
        <div className={clsx("mt-auto flex items-center justify-center gap-2 rounded-[12px] py-3.5 font-bold text-white transition-colors duration-300", added ? "bg-burgundy" : "bg-ink")}>{added ? <Check aria-hidden className="size-4.5" strokeWidth={3} /> : <Wallet aria-hidden className="size-4.5" />}{added ? "Added to your wallet" : "Add to Apple Wallet"}</div>
        <p className="mt-2.5 text-center text-xs text-slate">On Android, it’s Google Wallet.</p>
      </div>
    </>
  );
}

export function CollectScreen({ filled = 4 }: { filled?: number }) {
  return (
    <>
      <BrowserBar />
      <div className="px-5 pt-5">
        <p className="font-display text-[1.5rem] font-extrabold leading-[1.1] tracking-tight">Welcome back, Ayesha</p>
        <div className="leaf-md mt-4 bg-burgundy p-4 text-white">
          <ProgressArt kind="coffee" filled={filled} total={5} className="mx-auto mb-3 size-32" />
          <StampRow total={5} filled={filled} tone="burgundy" category="coffee" className="justify-center" />
        </div>
        <ul className="mt-4 space-y-2.5 text-sm">
          {["QR code scanned", "Identity verified", "First stamp here today"].map((t) => (
            <li key={t} className="flex items-center gap-2.5"><span className="grid size-5 place-items-center rounded-full bg-ink text-white"><Check aria-hidden className="size-3" strokeWidth={3} /></span>{t}</li>
          ))}
        </ul>
        <p className="leaf-sm mt-4 bg-burgundy-100 px-4 py-3 text-sm font-bold text-burgundy-dark">Stamp {filled} added to your card</p>
      </div>
    </>
  );
}

export function WalletScreen({ filled = 5 }: { filled?: number }) {
  return (
    <div className="flex flex-1 flex-col px-4 pt-2">
      <p className="px-1 font-display text-2xl font-extrabold tracking-tight">Wallet</p>
      <div className="mt-3">
        <div className={`rounded-t-[16px] pb-3 ${cardTone.ink}`}><PassHeader programme={pizzaRestaurant} filled={5} /></div>
        <div className={`-mt-3 rounded-t-[16px] pb-3 ${cardTone.silver}`}><PassHeader programme={bakery} filled={2} /></div>
        <WalletPass programme={coffeeHouse} filled={filled} code="48 21 07" className="relative -mt-3" />
      </div>
    </div>
  );
}
