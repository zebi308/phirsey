import { Gift } from "lucide-react";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { CardFace } from "@/components/app/card-face";
import { CardRefresh, Offers, WalletButtons } from "@/components/app/card-live";
import { CustomerShell } from "@/components/app/customer-shell";
import { Notice } from "@/components/app/parts";
import { ago, firstName, formatDate, localDay, plural, showCode } from "@/lib/format";
import { serverDb } from "@/lib/server/db";
import { getPass, lastMessages, logoUrl, readyRewards } from "@/lib/server/pass";
import { appleReady } from "@/lib/server/wallet/apple";
import { googleReady } from "@/lib/server/wallet/google";

export const metadata = { title: "Your card", robots: { index: false }, referrer: "no-referrer" as const };

const actionText = (t: { kind: string; stamps_delta: number; points_delta: number; note: string | null }) =>
  t.kind === "stamp" ? "Stamp added" : t.kind === "points" ? `${plural(t.points_delta, "point")} added` : t.kind === "coupon" ? "Coupon used" : `Enjoyed: ${t.note}`;

export default async function CardPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ new?: string }> }) {
  const pass = await getPass((await params).token);
  if (!pass) notFound();
  const isNew = (await searchParams).new === "1";
  const { card, business } = pass;
  const [qr, messages, { data: history }] = await Promise.all([
    QRCode.toString(`phirsay:${pass.scan_token}`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0f0f11" } }),
    pass.membership.offers_consent ? lastMessages(pass.membership.id, 3) : [],
    serverDb().from("transactions").select("id, kind, stamps_delta, points_delta, note, created_at, local_day").eq("pass_id", pass.id).is("undone_at", null).order("created_at", { ascending: false }).limit(6),
  ]);
  const ready = readyRewards(pass.rewards);
  const stampedToday = card.type === "stamp" && history?.some((t) => t.kind === "stamp" && t.local_day === localDay());
  const box = "leaf-md bg-white p-5 ring-1 ring-silver-200";
  return (
    <CustomerShell link={{ href: "/join", label: "My cards" }}>
      <CardRefresh />
      <h1 className="sr-only">Your {business.name} card</h1>
      <div className="grid gap-4">
        {isNew && <Notice tone="dark"><strong>Your card is ready, {firstName(pass.customer.name)}.</strong> Show it to the staff now for your first {card.type === "stamp" ? "stamp" : card.type === "points" ? "points" : "offer"}.</Notice>}
        {ready.map((r) => <div key={r.id} className="leaf-md flex items-center gap-4 bg-burgundy p-5 text-white"><Gift aria-hidden className="size-8 shrink-0" /><div><p className="font-display text-xl font-extrabold leading-tight">{r.title}</p><p className="text-white/90">Ready now. Show this card to the staff.{r.expires_at && ` Use it by ${formatDate(r.expires_at)}.`}</p></div></div>)}
        <CardFace business={business.name} logo={logoUrl(business.logo_path)} card={card} stamps={pass.stamps} points={pass.points} uses={pass.uses} className="shadow-card" />
        <div className={`${box} text-center`}>
          <p className="font-bold">Show this code at the counter</p>
          <div role="img" aria-label={`QR code for card ${showCode(pass.code)}`} className="mx-auto mt-4 w-full max-w-56 [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="mt-4 font-display text-3xl font-extrabold tracking-[0.08em]">{showCode(pass.code)}</p>
          <p className="mt-1 text-sm text-slate">{stampedToday ? "You’ve had today’s stamp. Phir zaroor aana!" : "No camera? Staff can type this code."}</p>
        </div>
        <WalletButtons token={pass.token} apple={appleReady} google={googleReady} />
        {messages.length > 0 && <section className={box}><h2 className="font-display text-lg font-bold">From {business.name}</h2><ul className="mt-2 divide-y divide-silver-200">{messages.map((m) => <li key={m.id} className="py-3"><p>{m.body}</p><p className="mt-0.5 text-sm text-slate">{ago(m.created_at)}</p></li>)}</ul></section>}
        {Boolean(history?.length) && <section className={box}><h2 className="font-display text-lg font-bold">Your visits</h2><ul className="mt-2 divide-y divide-silver-200">{history!.map((t) => <li key={t.id} className="flex justify-between gap-4 py-3"><span>{actionText(t)}</span><span className="shrink-0 text-slate">{formatDate(t.created_at)}</span></li>)}</ul></section>}
        <section className={box}><Offers token={pass.token} business={business.name} on={pass.membership.offers_consent} /></section>
        {(card.terms || card.valid_until) && <p className="px-1 text-sm text-slate">{card.valid_until && `Valid until ${formatDate(card.valid_until)}. `}{card.terms}</p>}
        <p className="px-1 text-sm text-slate">Save this page or add it to your home screen. Your number and PIN open your cards on any phone.</p>
      </div>
    </CustomerShell>
  );
}
