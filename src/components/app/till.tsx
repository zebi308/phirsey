"use client";

import clsx from "clsx";
import { Camera, CameraOff, Check, Delete, Gift, Keyboard, LoaderCircle, RotateCcw, Stamp } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { connectDevice, findCard, runTill, staffSignIn, staffSignOut, type TillAction, type TillCard } from "@/app/till/actions";
import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/fields";
import type { Result } from "@/lib/result";
import { plural } from "@/lib/format";
import { useRun, useToast } from "./feedback";
import { CardFace } from "./card-face";

type Mode = "device" | "dashboard";

function Scanner({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState("");
  const report = useRef(onCode);
  useEffect(() => { report.current = onCode; }, [onCode]);
  useEffect(() => {
    let stream: MediaStream | undefined, timer: ReturnType<typeof setTimeout>, stopped = false;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    (async () => {
      try {
        if (!navigator.mediaDevices) throw new Error("unsupported");
        const { default: jsQR } = await import("jsqr");
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } } });
        if (stopped || !video.current) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.current.srcObject = stream;
        await video.current.play();
        const look = () => {
          const v = video.current;
          if (stopped || !v) return;
          if (v.videoWidth && context) {
            const scale = Math.min(1, 640 / v.videoWidth);
            canvas.width = v.videoWidth * scale; canvas.height = v.videoHeight * scale;
            context.drawImage(v, 0, 0, canvas.width, canvas.height);
            const found = jsQR(context.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: "dontInvert" });
            if (found?.data) { navigator.vibrate?.(60); report.current(found.data); return; }
          }
          timer = setTimeout(look, 160);
        };
        look();
      } catch (error) {
        if (!stopped) setProblem((error as Error).name === "NotAllowedError" ? "Camera access is blocked. Allow it in your browser settings, or type the code below." : "No camera found. Type the code below instead.");
      }
    })();
    return () => { stopped = true; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, []);
  if (problem) return <div className="leaf-md grid aspect-[4/3] place-items-center bg-ink p-6 text-center text-silver"><div><CameraOff aria-hidden className="mx-auto size-8" /><p role="alert" className="mt-3">{problem}</p></div></div>;
  return (
    <div className="leaf-md relative aspect-[4/3] overflow-clip bg-ink">
      <video ref={video} muted playsInline aria-label="Camera view" className="size-full object-cover" />
      <div aria-hidden className="leaf-md absolute inset-[14%] border-2 border-white/80"><span className="scan-line absolute inset-x-3 h-0.5 rounded-full bg-burgundy-bright shadow-[0_0_14px_2px_var(--color-burgundy-bright)]" /></div>
    </div>
  );
}

/** Scan a customer's card, then add a stamp, points or a reward. */
export function Till({ mode, canStamp, canRedeem }: { mode: Mode; canStamp: boolean; canRedeem: boolean }) {
  const [card, setCard] = useState<TillCard | null>(null);
  const [camera, setCamera] = useState(false);
  const [code, setCode] = useState("");
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const [pending, start] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const passId = card?.passId;
  useEffect(() => { if (passId) heading.current?.focus(); }, [passId]);

  const handle = (action: () => Promise<Result<TillCard>>) => start(async () => {
    try {
      const result = await action();
      if (result.ok) { if (result.data) setCard(result.data); setNote(result.message ? { text: result.message, bad: false } : null); setCode(""); setCamera(false); }
      else setNote({ text: result.error, bad: true });
    } catch { setNote({ text: "No connection. Nothing was added. Check the internet and try again.", bad: true }); }
  });
  const find = (value: string) => { setCamera(false); setNote(null); handle(() => findCard(mode, value)); };
  const act = (action: TillAction) => card && handle(() => runTill(mode, card.passId, action));
  const message = <p role="status" aria-live="assertive" className={clsx("leaf-sm p-4 text-lg font-bold empty:hidden", note?.bad ? "bg-burgundy-50 text-burgundy-dark" : "bg-ink text-white")}>{note?.text}</p>;

  if (!card) return (
    <div className="mx-auto grid max-w-md gap-4">
      {camera ? <Scanner onCode={find} /> : <button type="button" disabled={pending} onClick={() => { setNote(null); setCamera(true); }} className="leaf-lg grid aspect-[4/3] w-full place-items-center bg-burgundy text-white transition-colors hover:bg-burgundy-dark disabled:opacity-70"><span className="text-center">{pending ? <LoaderCircle aria-hidden className="mx-auto size-14 animate-spin" /> : <Camera aria-hidden className="mx-auto size-14" />}<span className="mt-3 block font-display text-2xl font-extrabold">{pending ? "Finding the card" : "Scan a card"}</span></span></button>}
      {message}
      {camera && <Button variant="outline" onClick={() => setCamera(false)}>Stop the camera</Button>}
      <form onSubmit={(e) => { e.preventDefault(); find(code); }} className="flex gap-2">
        <label className="relative flex-1"><span className="sr-only">Card code</span><Keyboard aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate" /><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Or type K7M-4QX" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={9} className={clsx(controlClass(), "!pl-12 font-bold uppercase tracking-widest placeholder:font-normal placeholder:normal-case placeholder:tracking-normal")} /></label>
        <Button type="submit" variant="dark" disabled={pending || code.length < 6}>Find</Button>
      </form>
    </div>
  );
  return (
    <div className="mx-auto grid max-w-md gap-4">
      <div><h2 ref={heading} tabIndex={-1} className="break-words font-display text-3xl font-extrabold tracking-tight focus:outline-none">{card.customer}</h2><p className="text-slate">{card.visits === 0 ? "First visit" : plural(card.visits, "visit")} so far</p></div>
      {message}
      {card.rewards.map((r) => <div key={r.id} className="leaf-md flex items-center gap-4 bg-burgundy-50 p-4 ring-1 ring-inset ring-burgundy-100"><Gift aria-hidden className="size-7 shrink-0 text-burgundy" /><p className="flex-1 font-display text-lg font-bold leading-tight">{r.title}</p><Button size="sm" disabled={pending || !canRedeem} onClick={() => act({ type: "reward", rewardId: r.id })}>Give reward</Button></div>)}
      {card.card.type === "stamp" && <Button size="lg" disabled={pending || !canStamp || card.stampedToday} onClick={() => act({ type: "stamp" })} className="!min-h-20 !text-xl">{pending ? <LoaderCircle aria-hidden className="size-7 animate-spin" /> : card.stampedToday ? <Check aria-hidden className="size-7" /> : <Stamp aria-hidden className="size-7" />}{card.stampedToday ? "Stamped today" : "Add stamp"}</Button>}
      {card.card.type === "points" && <PointsForm key={card.points} per={card.card.rupees_per_point!} disabled={pending || !canStamp} onAdd={(amount) => act({ type: "points", amount })} />}
      {card.card.type === "points" && card.levels.filter((l) => l.points <= card.points).map((l) => <Button key={l.points} variant="outline" disabled={pending || !canRedeem} onClick={() => act({ type: "level", points: l.points })}><Gift aria-hidden className="size-5" />Give {l.reward} for {l.points} points</Button>)}
      {card.card.type === "coupon" && <Button size="lg" disabled={pending || !canRedeem || card.uses >= card.card.use_limit!} onClick={() => act({ type: "coupon" })}>{card.uses >= card.card.use_limit! ? "Coupon already used" : "Use coupon"}</Button>}
      {!canRedeem && (card.rewards.length > 0 || card.card.type === "coupon") && <p className="text-slate">A manager needs to give rewards.</p>}
      <CardFace business={card.business} card={card.card} stamps={card.stamps} points={card.points} uses={card.uses} />
      {card.last && <div className="flex items-center justify-between gap-3 border-y border-silver-200 py-3"><p><span className="text-slate">Last action:</span> <strong>{card.last.text}</strong></p><Button variant="outline" size="sm" disabled={pending} onClick={() => act({ type: "undo", transactionId: card.last!.id })}><RotateCcw aria-hidden className="size-4" />Undo</Button></div>}
      <Button variant="dark" size="lg" onClick={() => { setCard(null); setNote(null); setCamera(true); }}>Next customer</Button>
    </div>
  );
}

function PointsForm({ per, disabled, onAdd }: { per: number; disabled: boolean; onAdd: (amount: number) => void }) {
  const [amount, setAmount] = useState("");
  const value = Number(amount.replace(/,/g, ""));
  const points = value > 0 ? Math.floor(value / per) : 0;
  return (
    <form onSubmit={(e) => { e.preventDefault(); onAdd(value); }} className="leaf-md grid gap-3 bg-white p-5 ring-1 ring-silver-200">
      <label className="font-bold">Bill amount in rupees<input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" autoComplete="off" placeholder="1500" className={clsx(controlClass(), "mt-2 !text-2xl font-bold")} /></label>
      <Button type="submit" size="lg" disabled={disabled || points < 1}>{points > 0 ? `Add ${plural(points, "point")}` : "Add points"}</Button>
    </form>
  );
}

export function PinPad({ staff }: { staff: { id: string; name: string; job: string | null }[] }) {
  const [who, setWho] = useState<string | null>(staff.length === 1 ? staff[0]!.id : null);
  const [pin, setPin] = useState("");
  const [pending, run] = useRun();
  const toast = useToast();
  const person = staff.find((s) => s.id === who);
  const press = (digit: string) => {
    if (!who || pending) return;
    const next = (pin + digit).slice(0, 4);
    setPin(next);
    if (next.length === 4) run(async () => { const r = await staffSignIn(who, next); setPin(""); return r; });
  };
  if (!person) return (
    <div className="mx-auto max-w-md"><h1 className="font-display text-3xl font-extrabold tracking-tight">Who’s at the counter?</h1>
      <ul className="mt-5 grid gap-3">{staff.map((s) => <li key={s.id}><button type="button" onClick={() => setWho(s.id)} className="leaf-sm flex min-h-16 w-full items-center gap-4 bg-white px-5 text-left ring-1 ring-silver-200 hover:ring-ink"><span aria-hidden className="leaf-dot grid size-10 place-items-center bg-burgundy font-display font-extrabold text-white">{s.name[0]}</span><span><span className="block font-bold">{s.name}</span>{s.job && <span className="text-sm text-slate">{s.job}</span>}</span></button></li>)}</ul>
      {staff.length === 0 && <p className="mt-4 text-slate">No staff yet. The owner can add people under Team in the dashboard.</p>}
    </div>
  );
  return (
    <div className="mx-auto max-w-xs text-center" onKeyDown={(e) => { if (/^\d$/.test(e.key)) press(e.key); if (e.key === "Backspace") setPin(pin.slice(0, -1)); }}>
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Salam, {person.name}</h1><p className="mt-1 text-slate">Enter your 4-digit PIN</p>
      <p role="status" aria-label={`${pin.length} of 4 digits entered`} className="my-6 flex justify-center gap-3">{[0, 1, 2, 3].map((i) => <span key={i} className={clsx("leaf-dot size-5", i < pin.length ? "bg-burgundy" : "border-2 border-silver")} />)}</p>
      <div className="grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => <button key={d} type="button" disabled={pending} onClick={() => press(d)} className="leaf-sm min-h-16 bg-white font-display text-2xl font-bold ring-1 ring-silver-200 hover:ring-ink">{d}</button>)}
        {staff.length > 1 ? <button type="button" onClick={() => { setWho(null); setPin(""); }} className="min-h-16 font-bold text-burgundy">Not me</button> : <span />}
        <button type="button" disabled={pending} onClick={() => press("0")} className="leaf-sm min-h-16 bg-white font-display text-2xl font-bold ring-1 ring-silver-200 hover:ring-ink">0</button>
        <button type="button" aria-label="Delete the last digit" onClick={() => setPin(pin.slice(0, -1))} className="grid min-h-16 place-items-center"><Delete aria-hidden className="size-6" /></button>
      </div>
      <button type="button" className="mt-4 min-h-11 font-bold text-burgundy underline underline-offset-4" onClick={() => toast("Ask the owner to set a new PIN under Team.")}>Forgotten your PIN?</button>
    </div>
  );
}
export function LockTill() {
  const [pending, run] = useRun();
  return <button type="button" disabled={pending} onClick={() => run(staffSignOut)} className="inline-flex min-h-11 items-center font-bold text-silver hover:text-white">Lock</button>;
}
export function ConnectDevice({ token }: { token: string }) {
  const [pending, run] = useRun();
  return <Button size="lg" disabled={pending} onClick={() => run(() => connectDevice(token))}>{pending ? "Connecting" : "Connect this device"}</Button>;
}
