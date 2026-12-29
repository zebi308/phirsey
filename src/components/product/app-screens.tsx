import clsx from "clsx";
import { Bell, Check, Compass, Gift, House, Search, ShieldCheck, Smartphone, UserRound, Wallet } from "lucide-react";
import { bakery, coffeeHouse, listings, pizzaRestaurant, type Programme } from "@/data/businesses";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { CategoryIcon } from "./category-icon";
import { StampRow } from "./stamp-row";
import { cardTone } from "./loyalty-card";

type Tab = "Home" | "Discover" | "Wallet" | "Profile";
const tabs = [["Home", House], ["Discover", Compass], ["Wallet", Wallet], ["Profile", UserRound]] as const;

export function TabBar({ active }: { active: Tab }) {
  return (
    <div aria-hidden className="mt-auto grid shrink-0 grid-cols-4 border-t border-silver-200 bg-white px-3 pb-4 pt-2.5">
      {tabs.map(([label, Icon]) => (
        <span key={label} className={clsx("flex flex-col items-center gap-1 text-[0.6875rem] font-medium", active === label ? "text-burgundy" : "text-slate")}>
          <Icon className="size-5" strokeWidth={active === label ? 2.4 : 1.8} />{label}
        </span>
      ))}
    </div>
  );
}

function MiniCard({ programme, filled }: { programme: Programme; filled: number }) {
  return (
    <div className={clsx("leaf-sm p-3.5", cardTone[programme.tone])}>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-display font-extrabold">{programme.business}</span>
        <span className="text-xs tabular-nums opacity-85">{filled}/{programme.stamps}</span>
      </div>
      <StampRow className="mt-2.5" size="sm" total={programme.stamps} filled={filled} tone={programme.tone} category={programme.category} />
    </div>
  );
}

export function HomeScreen() {
  return (
    <>
      <div className="px-5 pt-3">
        <div className="flex items-center justify-between">
          <p className="font-display text-xl font-extrabold tracking-tight">Salam, Ayesha</p>
          <span className="relative"><Bell aria-hidden className="size-5" /><span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-burgundy ring-2 ring-white" /></span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {[["11", "Stamps collected"], ["2", "Rewards ready"]].map(([n, l]) => (
            <div key={l} className="leaf-sm bg-silver-100 p-3"><p className="font-display text-2xl font-extrabold leading-none">{n}</p><p className="mt-1.5 text-xs text-slate">{l}</p></div>
          ))}
        </div>
        <p className="mb-2.5 mt-5 text-sm font-bold">Your loyalty cards</p>
        <div className="grid gap-2.5">
          <MiniCard programme={coffeeHouse} filled={4} /><MiniCard programme={pizzaRestaurant} filled={5} /><MiniCard programme={bakery} filled={2} />
        </div>
      </div>
      <TabBar active="Home" />
    </>
  );
}

export function RegisterScreen() {
  return (
    <div className="flex flex-1 flex-col px-6 pb-8 pt-8">
      <p className="font-display text-[1.7rem] font-extrabold leading-[1.1] tracking-tight">Create your free account</p>
      <div className="mt-6 space-y-3.5 text-sm">
        <div><p className="mb-1.5 font-bold">Name</p><div className="rounded-[10px] border border-silver px-3.5 py-3">Ayesha Khan</div></div>
        <div><p className="mb-1.5 font-bold">Mobile number</p><div className="rounded-[10px] border border-silver px-3.5 py-3 tabular-nums">+92 3•• •••••67</div></div>
        <div>
          <p className="mb-1.5 font-bold">Verification code</p>
          <div className="grid grid-cols-6 gap-1.5">
            {["4", "0", "7", "1", "", ""].map((d, i) => (
              <span key={i} className={clsx("grid h-12 place-items-center rounded-[8px] border text-lg font-bold", i === 4 ? "border-burgundy ring-4 ring-burgundy/10" : "border-silver")}>{d}</span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-5 flex gap-2 text-xs leading-relaxed text-slate"><Smartphone aria-hidden className="size-4 shrink-0 text-burgundy" />One verified number means one account, and one fair stamp count.</p>
      <div className="leaf-sm mt-auto bg-burgundy py-3.5 text-center font-bold text-white">Create account</div>
    </div>
  );
}

export function DiscoverScreen() {
  return (
    <>
      <div className="px-5 pt-3">
        <p className="font-display text-xl font-extrabold tracking-tight">Discover</p>
        <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-silver-100 px-3.5 py-2.5 text-sm text-slate"><Search aria-hidden className="size-4" />Cafés, bakeries, salons</div>
        <div className="mt-3 flex gap-1.5 text-xs font-bold">
          <span className="leaf-xs bg-ink px-3 py-1.5 text-white">All</span><span className="leaf-xs bg-silver-100 px-3 py-1.5">Coffee</span><span className="leaf-xs bg-silver-100 px-3 py-1.5">Food</span><span className="leaf-xs bg-silver-100 px-3 py-1.5">Bakery</span>
        </div>
        <ul className="mt-3 divide-y divide-silver-200">
          {listings.slice(0, 6).map((item, i) => (
            <li key={item.name} className="flex items-center gap-3 py-2.5">
              <span className={clsx("leaf-dot grid size-10 shrink-0 place-items-center", i % 3 === 0 ? "bg-burgundy text-white" : i % 3 === 1 ? "bg-ink text-white" : "bg-silver text-ink")}><CategoryIcon category={item.category} className="size-4.5" /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-tight">{item.name}</span><span className="block text-xs text-slate">{item.stamps} stamps, {item.offer.toLowerCase()}</span></span>
              {i < 3 && <span className="text-xs font-bold text-burgundy">Joined</span>}
            </li>
          ))}
        </ul>
      </div>
      <TabBar active="Discover" />
    </>
  );
}

export function StampScreen({ filled = 4, status }: { filled?: number; status?: string }) {
  return (
    <>
      <div className="px-5 pt-3">
        <div className="leaf-md bg-burgundy p-5 text-white">
          <p className="font-display text-xl font-extrabold">Coffee House</p>
          <ProgressArt kind="coffee" filled={filled} total={5} className="mx-auto my-3 size-36" />
          <StampRow total={5} filled={filled} tone="burgundy" category="coffee" className="justify-center" />
        </div>
        <ul className="mt-4 space-y-2.5 text-sm">
          {["Signed in with a verified number", "Connected at Coffee House", "First stamp here today"].map((t) => (
            <li key={t} className="flex items-center gap-2.5"><span className="grid size-5 place-items-center rounded-full bg-ink text-white"><Check aria-hidden className="size-3" strokeWidth={3} /></span>{t}</li>
          ))}
        </ul>
        <p className="leaf-sm mt-4 bg-burgundy-100 px-4 py-3 text-sm font-bold text-burgundy-dark">{status ?? "Staff confirmed. Stamp added."}</p>
      </div>
      <TabBar active="Home" />
    </>
  );
}

export function RewardScreen() {
  return (
    <div className="flex flex-1 flex-col bg-burgundy px-6 pb-8 pt-6 text-center text-white">
      <ProgressArt kind="coffee" filled={5} total={5} className="mx-auto size-40" />
      <p className="mt-3 font-display text-[1.7rem] font-extrabold leading-[1.1] tracking-tight">Your free coffee is ready</p>
      <p className="mt-2 text-sm opacity-85">Five visits to Coffee House, complete.</p>
      <div className="leaf-md mt-6 bg-white p-4 text-left text-ink">
        <p className="text-xs text-slate">Show this to a staff member</p>
        <p className="mt-1 font-display text-3xl font-extrabold tracking-[0.08em] tabular-nums">48 21 07</p>
        <p className="mt-3 flex items-center gap-2 border-t border-dashed border-silver pt-3 text-xs text-slate"><ShieldCheck aria-hidden className="size-4 text-burgundy" />Staff verify it before you redeem</p>
      </div>
      <p className="mt-auto flex items-center justify-center gap-2 text-xs opacity-85"><Gift aria-hidden className="size-4" />Only valid at Coffee House</p>
    </div>
  );
}
