import Link from "next/link";
import { CardFace } from "@/components/app/card-face";
import { Badge, Empty, PageHead } from "@/components/app/parts";
import { ButtonLink } from "@/components/ui/button";
import { cardPromise } from "@/lib/cards";
import { plural } from "@/lib/format";
import { requireMember } from "@/lib/server/auth";
import { userDb } from "@/lib/server/db";
import { logoUrl } from "@/lib/server/pass";

export const metadata = { title: "Cards" };
const statusTone = { live: "brand", draft: "plain", archived: "dark" } as const;
const statusLabel = { live: "Live", draft: "Draft", archived: "Archived" } as const;

export default async function Cards() {
  const m = await requireMember();
  const db = await userDb();
  const { data, error } = await db.from("cards").select("*").eq("business_id", m.business.id).order("created_at");
  if (error) throw error;
  const held = Object.fromEntries(await Promise.all(data.map(async (c) => [c.id, (await db.from("passes").select("id", { count: "exact", head: true }).eq("card_id", c.id)).count ?? 0] as const)));
  const order = { live: 0, draft: 1, archived: 2 };
  const cards = data.sort((a, b) => order[a.status as keyof typeof order] - order[b.status as keyof typeof order]);
  return (
    <>
      <PageHead title="Cards" text="Your loyalty programme. Each card has its own rules, look and QR code." action={m.canEdit && <ButtonLink href="/dashboard/cards/new" size="sm">New card</ButtonLink>} />
      {cards.length === 0 && <Empty title="No cards yet" text="Create a card to start rewarding regulars." />}
      <ul className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => <li key={c.id} className="group relative"><CardFace business={m.business.name} logo={logoUrl(m.business.logo_path)} card={c} stamps={c.type === "stamp" ? Math.ceil(c.goal! / 2) : 0} className="shadow-card" /><div className="mt-4 flex items-start justify-between gap-3"><div><Link href={`/dashboard/cards/${c.id}`} className="font-display text-lg font-bold after:absolute after:inset-0 group-hover:text-burgundy">{c.name}</Link><p className="text-sm text-slate">{cardPromise(c)}</p><p className="text-sm text-slate">{plural(held[c.id] ?? 0, "customer")}</p></div><Badge tone={statusTone[c.status as keyof typeof statusTone]}>{statusLabel[c.status as keyof typeof statusLabel]}</Badge></div></li>)}
      </ul>
    </>
  );
}
