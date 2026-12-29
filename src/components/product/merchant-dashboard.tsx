"use client";

import clsx from "clsx";
import { Check, ChartColumn, Gift, Stamp, Users, X } from "lucide-react";
import { useState } from "react";

type View = "overview" | "approvals" | "rewards" | "team";
const views = [
  { id: "overview", label: "Overview", icon: ChartColumn },
  { id: "approvals", label: "Stamp requests", icon: Stamp },
  { id: "rewards", label: "Rewards", icon: Gift },
  { id: "team", label: "Team", icon: Users },
] as const;

const week = [
  { day: "Mon", full: "Monday", stamps: 38 }, { day: "Tue", full: "Tuesday", stamps: 31 }, { day: "Wed", full: "Wednesday", stamps: 42 },
  { day: "Thu", full: "Thursday", stamps: 45 }, { day: "Fri", full: "Friday", stamps: 58 }, { day: "Sat", full: "Saturday", stamps: 71 }, { day: "Sun", full: "Sunday", stamps: 64 },
];
const total = week.reduce((sum, d) => sum + d.stamps, 0);
const AXIS = 80;

function Overview() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Stamps approved", String(total)], ["Rewards redeemed", "41"], ["Active customers", "212"], ["Came back this week", "134"]].map(([label, value]) => (
          <div key={label} className="leaf-sm flex flex-col-reverse justify-end bg-silver-50 p-4">
            <dd className="mt-1 font-display text-3xl font-extrabold tracking-tight">{value}</dd><dt className="text-sm text-slate">{label}</dt>
          </div>
        ))}
      </dl>
      <div className="mt-6">
        <p className="font-display text-lg font-bold">Stamps approved by day</p>
        <p className="text-sm text-slate">Saturday is the busiest day in this sample week.</p>
        <div className="relative mt-5 h-48 pl-8">
          {[0, 40, 80].map((tick) => (
            <div key={tick} aria-hidden className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: `calc(1.75rem + (100% - 1.75rem) * ${tick / AXIS} - 0.5rem)` }}>
              <span className="w-6 text-right text-xs leading-4 text-slate tabular-nums">{tick}</span><span className="h-px flex-1 bg-silver-200" />
            </div>
          ))}
          <ul className="relative flex h-full">
            {week.map((d, i) => (
              <li key={d.day} className="flex-1">
                <button type="button" aria-label={`${d.full}: ${d.stamps} stamps`} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} onClick={() => setActive(i)} className="flex h-full w-full flex-col items-center">
                  <span className="relative flex w-full flex-1 items-end justify-center">
                    <span className={clsx("w-[22px] max-w-[70%] rounded-t-[4px] transition-colors", active === null || active === i ? "bg-burgundy" : "bg-burgundy/35")} style={{ height: `${(d.stamps / AXIS) * 100}%` }} />
                    {active === i && (
                      <span className="pointer-events-none absolute z-10 whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-xs text-white" style={{ bottom: `calc(${(d.stamps / AXIS) * 100}% + 6px)` }}><strong className="text-sm">{d.stamps}</strong> stamps</span>
                    )}
                  </span>
                  <span className="h-7 pt-2 text-xs font-medium text-slate">{d.day}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const requests = [
  { id: 1, name: "Ayesha K.", text: "Stamp 4 of 5, at the counter now" },
  { id: 2, name: "Bilal A.", text: "Stamp 1 of 5, new card" },
  { id: 3, name: "Hina R.", text: "Stamp 5 of 5, unlocks a free coffee" },
];

function Approvals() {
  const [state, setState] = useState<Record<number, "approved" | "declined">>({});
  return (
    <div>
      <p className="font-display text-lg font-bold">Waiting for confirmation</p>
      <p className="text-sm text-slate">Staff approve a stamp after an eligible purchase.</p>
      <ul aria-live="polite" className="mt-4 divide-y divide-silver-200 border-y border-silver-200">
        {requests.map((r) => (
          <li key={r.id} className="flex min-h-20 flex-wrap items-center gap-x-4 gap-y-3 py-4">
            <span aria-hidden className="leaf-dot grid size-11 shrink-0 place-items-center bg-silver-200 font-display font-extrabold">{r.name[0]}</span>
            <span className="flex-1 basis-40"><span className="block font-bold">{r.name}</span><span className="block text-sm text-slate">{r.text}</span></span>
            {state[r.id] ? (
              <span className={clsx("inline-flex items-center gap-1.5 font-bold", state[r.id] === "approved" ? "text-ink" : "text-burgundy")}>
                {state[r.id] === "approved" ? <Check aria-hidden className="size-4" strokeWidth={3} /> : <X aria-hidden className="size-4" strokeWidth={3} />}{state[r.id] === "approved" ? "Stamp approved" : "Declined"}
              </span>
            ) : (
              <span className="flex gap-2">
                <button type="button" aria-label={`Approve ${r.name}`} onClick={() => setState({ ...state, [r.id]: "approved" })} className="leaf-xs min-h-11 bg-burgundy px-4 text-[0.9375rem] font-bold text-white hover:bg-burgundy-dark">Approve</button>
                <button type="button" aria-label={`Decline ${r.name}`} onClick={() => setState({ ...state, [r.id]: "declined" })} className="leaf-xs min-h-11 px-4 text-[0.9375rem] font-bold ring-1 ring-inset ring-ink/25 hover:ring-ink">Decline</button>
              </span>
            )}
          </li>
        ))}
      </ul>
      {Object.keys(state).length === requests.length && <button type="button" onClick={() => setState({})} className="mt-3 min-h-11 font-bold text-burgundy underline underline-offset-4">Reset the sample requests</button>}
    </div>
  );
}

function Rewards() {
  const [verified, setVerified] = useState(false);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <p className="font-display text-lg font-bold">Verify a reward</p>
        <p className="text-sm text-slate">Match the code on the customer’s wallet card, then confirm.</p>
        <div className="leaf-md mt-4 bg-burgundy p-5 text-white">
          <p className="font-display text-3xl font-extrabold tracking-[0.08em] tabular-nums">48 21 07</p>
          <p className="mt-2 font-bold">One free coffee</p><p className="text-sm text-white/85">Ayesha K., five eligible visits</p>
          <button type="button" onClick={() => setVerified(!verified)} className="leaf-xs mt-5 min-h-11 bg-white px-5 font-bold text-ink hover:bg-silver-200">{verified ? "Undo" : "Confirm redemption"}</button>
        </div>
      </div>
      <div>
        <p className="font-display text-lg font-bold">Redemption history</p>
        <ul aria-live="polite" className="mt-3 divide-y divide-silver-200 border-y border-silver-200">
          {[...(verified ? [["Ayesha K.", "Just now"]] : []), ["Omar S.", "Today, 11:20"], ["Sana M.", "Yesterday"], ["Hamza T.", "2 days ago"]].map(([name, when]) => (
            <li key={name} className="flex justify-between py-3 text-[0.9375rem]"><span className="font-bold">{name}</span><span className="text-slate">{when}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const permissions = ["Approve stamps", "Verify rewards", "Edit programme", "View analytics"];
function Team() {
  const [team, setTeam] = useState([
    { name: "Usman", role: "Manager", access: [true, true, true, true] },
    { name: "Maham", role: "Cashier", access: [true, true, false, false] },
    { name: "Danish", role: "Barista", access: [true, false, false, false] },
  ]);
  const toggle = (m: number, p: number) => setTeam(team.map((t, i) => (i === m ? { ...t, access: t.access.map((a, j) => (j === p ? !a : a)) } : t)));
  return (
    <div>
      <p className="font-display text-lg font-bold">Staff permissions</p>
      <p className="text-sm text-slate">Give each person only the access they need.</p>
      <ul className="mt-4 divide-y divide-silver-200 border-y border-silver-200">
        {team.map((member, m) => (
          <li key={member.name} className="grid gap-3 py-4 lg:grid-cols-[8rem_1fr] lg:items-center">
            <span><span className="block font-bold">{member.name}</span><span className="block text-sm text-slate">{member.role}</span></span>
            <span className="flex flex-wrap gap-2">
              {permissions.map((label, p) => (
                <button key={label} type="button" role="switch" aria-checked={member.access[p]} aria-label={`${member.name}: ${label}`} onClick={() => toggle(m, p)}
                  className={clsx("leaf-xs inline-flex min-h-10 items-center gap-1.5 px-3 text-sm font-bold transition-colors", member.access[p] ? "bg-ink text-white" : "text-slate ring-1 ring-inset ring-ink/20 hover:ring-ink")}>
                  {member.access[p] ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : <X aria-hidden className="size-3.5" />}{label}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MerchantDashboard({ initialView = "overview" }: { initialView?: View }) {
  const [view, setView] = useState<View>(initialView);
  return (
    <div className="leaf-lg overflow-clip bg-white text-ink shadow-phone">
      <div className="flex items-center justify-between gap-3 border-b border-silver-200 px-5 py-4 sm:px-7">
        <p className="font-display text-lg font-extrabold tracking-tight">Coffee House <span className="font-medium text-slate">dashboard</span></p>
        <p className="leaf-xs bg-silver-100 px-3 py-1.5 text-xs font-bold">Sample data</p>
      </div>
      <div className="grid md:grid-cols-[13rem_minmax(0,1fr)]">
        <div role="group" aria-label="Dashboard sections" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-silver-200 p-3 md:flex-col md:border-b-0 md:border-r">
          {views.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}
              className={clsx("leaf-xs flex min-h-11 shrink-0 items-center gap-2.5 px-3.5 text-[0.9375rem] font-bold transition-colors", view === id ? "bg-ink text-white" : "text-slate hover:bg-silver-100 hover:text-ink")}>
              <Icon aria-hidden className="size-4.5" />{label}
            </button>
          ))}
        </div>
        <div className="min-h-[27rem] p-5 sm:p-7">
          {view === "overview" && <Overview />}{view === "approvals" && <Approvals />}{view === "rewards" && <Rewards />}{view === "team" && <Team />}
        </div>
      </div>
    </div>
  );
}
