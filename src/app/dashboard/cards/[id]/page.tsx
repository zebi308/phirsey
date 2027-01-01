import { notFound } from "next/navigation";
import { CardEditor } from "@/components/app/card-editor";
import { CardFace } from "@/components/app/card-face";
import { ConfirmButton, RunButton } from "@/components/app/feedback";
import { Badge, Notice, PageHead, Panel } from "@/components/app/parts";
import { ButtonLink } from "@/components/ui/button";
import type { CategoryId } from "@/data/businesses";
import { plural } from "@/lib/format";
import { typeLabel } from "@/lib/cards";
import { requireMember } from "@/lib/server/auth";
import { serverDb, userDb } from "@/lib/server/db";
import { logoUrl } from "@/lib/server/pass";
import { deleteCard, setCardStatus } from "../../actions";

export const metadata = { title: "Card" };
export default async function CardDetail({ params }: { params: Promise<{ id: string }> }) {
  const m = await requireMember();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await userDb();
  const { data: card } = await db.from("cards").select("*").eq("id", id).eq("business_id", m.business.id).maybeSingle();
  if (!card) notFound();
  const [{ data: sub }, { count }] = await Promise.all([serverDb().from("subscriptions").select("plan").eq("business_id", m.business.id).single(), db.from("passes").select("id", { count: "exact", head: true }).eq("card_id", id)]);
  const held = count ?? 0;
  return (
    <>
      <PageHead back={{ href: "/dashboard/cards", label: "Cards" }} title={card.name} text={<span className="flex flex-wrap items-center gap-3"><Badge tone={card.status === "live" ? "brand" : "plain"}>{card.status === "live" ? "Live" : card.status === "draft" ? "Draft" : "Archived"}</Badge>{typeLabel(card.type)}, held by {plural(held, "customer")}</span>}
        action={m.canEdit && <>{card.status === "live" ? <><ButtonLink href="/dashboard/qr" size="sm" variant="outline">QR codes</ButtonLink><ConfirmButton label="Archive" title="Archive this card?" text="New customers can’t join it any more. People who already hold it can keep collecting and using rewards." confirm="Archive" action={setCardStatus.bind(null, id, "archived")} /></> : <RunButton variant="primary" action={setCardStatus.bind(null, id, "live")}>Publish</RunButton>}{held === 0 && card.status !== "live" && <ConfirmButton label="Delete" title="Delete this card?" text="The card and its QR codes are deleted for good." confirm="Delete for good" action={deleteCard.bind(null, id)} />}</>} />
      {card.status === "live" && held > 0 && card.type === "stamp" && m.canEdit && <div className="mb-5"><Notice>{plural(held, "customer")} {held === 1 ? "is" : "are"} collecting on this card. If you change the stamps needed or the reward, it changes for them too.</Notice></div>}
      <Panel>{m.canEdit ? <CardEditor key={card.updated_at} card={card} business={m.business.name} logo={logoUrl(m.business.logo_path)} category={m.business.category as CategoryId} plan={sub?.plan ?? "starter"} /> : <CardFace business={m.business.name} logo={logoUrl(m.business.logo_path)} card={card} className="max-w-sm" />}</Panel>
    </>
  );
}
