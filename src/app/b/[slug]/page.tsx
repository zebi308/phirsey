import { notFound } from "next/navigation";
import { CardFace } from "@/components/app/card-face";
import { CustomerShell } from "@/components/app/customer-shell";
import { Empty } from "@/components/app/parts";
import { ButtonLink } from "@/components/ui/button";
import { categories } from "@/data/businesses";
import { isOpen, type Access } from "@/lib/server/auth";
import { isConfigured, serverDb } from "@/lib/server/db";
import { logoUrl } from "@/lib/server/pass";

async function load(slug: string) {
  if (!isConfigured) return null;
  const { data } = await serverDb().from("businesses").select("id, name, category, area, about, logo_path, instagram, website, listed, cards(*, qr_codes(code))").eq("slug", slug).eq("status", "active").maybeSingle();
  if (!data?.listed) return null;
  const { data: access } = await serverDb().rpc("business_access", { p_business: data.id });
  return isOpen(access as Access) ? data : null;
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const shop = await load((await params).slug);
  return shop ? { title: shop.name, description: shop.about ?? `Collect rewards at ${shop.name} with PhirSay.` } : { title: "Not found" };
}

/** A shop's public page, linked from the list of places. */
export default async function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  const shop = await load((await params).slug);
  if (!shop) notFound();
  const cards = shop.cards.filter((c) => c.status === "live" && c.qr_codes[0]);
  return (
    <CustomerShell link={{ href: "/join", label: "My cards" }}>
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">{shop.name}</h1>
      <p className="mt-1 text-slate">{[categories.find((c) => c.id === shop.category)?.label, shop.area].filter(Boolean).join(", ")}</p>
      {shop.about && <p className="mt-4 leading-relaxed">{shop.about}</p>}
      <p className="mt-3 flex flex-wrap gap-5 font-bold text-burgundy">{shop.website && <a href={shop.website} rel="noopener nofollow" className="underline underline-offset-4">Website</a>}{shop.instagram && <a href={`https://instagram.com/${shop.instagram}`} rel="noopener nofollow" className="underline underline-offset-4">Instagram</a>}</p>
      <div className="mt-7 grid gap-8">
        {cards.length === 0 && <Empty title="No open cards yet" text="Check back soon, or ask at the counter." />}
        {cards.map((card) => <div key={card.id} className="grid gap-4"><CardFace business={shop.name} logo={logoUrl(shop.logo_path)} card={card} stamps={card.start_stamps} className="shadow-card" /><ButtonLink href={`/c/${card.qr_codes[0]!.code}`} prefetch={false} arrow>Get this card</ButtonLink></div>)}
      </div>
    </CustomerShell>
  );
}
