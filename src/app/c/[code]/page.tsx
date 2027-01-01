import { redirect } from "next/navigation";
import { after } from "next/server";
import { CardFace } from "@/components/app/card-face";
import { CustomerShell } from "@/components/app/customer-shell";
import { JoinFlow } from "@/components/app/join-flow";
import { ButtonLink } from "@/components/ui/button";
import { localDay } from "@/lib/format";
import { isOpen, type Access } from "@/lib/server/auth";
import { getCustomer } from "@/lib/server/customer";
import { serverDb } from "@/lib/server/db";
import { logoUrl } from "@/lib/server/pass";

export const metadata = { title: "Get your card", robots: { index: false } };

function Closed({ title, text }: { title: string; text: string }) {
  return <CustomerShell link={{ href: "/join", label: "My cards" }}><h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1><p className="lead mt-3 text-slate">{text}</p><div className="mt-6"><ButtonLink href="/join" arrow>Open my cards</ButtonLink></div></CustomerShell>;
}

/** Where a shop's QR code leads. New customers join here. Returning ones go straight to their card. */
export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const db = serverDb();
  const { data: qr } = await db.from("qr_codes").select("card:cards!inner(*), business:businesses!inner(id, name, logo_path)").eq("code", code).maybeSingle();
  if (!qr) return <Closed title="This QR code isn’t in use" text="It may have been replaced. Ask the staff to show you the new one." />;
  const { card, business } = qr;
  after(async () => { await db.rpc("count_scan", { p_code: code }); });
  const customer = await getCustomer();
  if (customer) {
    const { data: pass } = await db.from("passes").select("token").eq("card_id", card.id).eq("customer_id", customer.id).maybeSingle();
    if (pass) redirect(`/card/${pass.token}`);
  }
  const { data: access } = await db.rpc("business_access", { p_business: business.id });
  if (!isOpen(access as Access) || card.status !== "live" || (card.valid_until && card.valid_until < localDay())) return <Closed title={`${business.name} isn’t taking new members right now`} text="Please check again on your next visit. Any card you already hold is safe." />;
  return (
    <CustomerShell link={{ href: "/join", label: "My cards" }}>
      <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Get your {business.name} card</h1>
      <p className="mt-2 text-slate">{card.description ?? "Free to join, with no app to download."}</p>
      <CardFace business={business.name} logo={logoUrl(business.logo_path)} card={card} stamps={card.start_stamps} className="mx-auto my-6 max-w-sm shadow-card" />
      <div className="leaf-md bg-white p-5 ring-1 ring-silver-200 sm:p-7"><JoinFlow code={code} business={business.name} signedInAs={customer?.name} /></div>
    </CustomerShell>
  );
}
