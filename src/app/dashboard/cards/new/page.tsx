import { redirect } from "next/navigation";
import { CardEditor } from "@/components/app/card-editor";
import { PageHead, Panel } from "@/components/app/parts";
import type { CategoryId } from "@/data/businesses";
import { requireMember } from "@/lib/server/auth";
import { serverDb } from "@/lib/server/db";
import { logoUrl } from "@/lib/server/pass";

export const metadata = { title: "New card" };
export default async function NewCard() {
  const m = await requireMember();
  if (!m.canEdit) redirect("/dashboard/cards");
  const { data } = await serverDb().from("subscriptions").select("plan").eq("business_id", m.business.id).single();
  return <><PageHead back={{ href: "/dashboard/cards", label: "Cards" }} title="New card" text="It’s saved as a draft first, so nothing goes live until you publish it." /><Panel><CardEditor business={m.business.name} logo={logoUrl(m.business.logo_path)} category={m.business.category as CategoryId} plan={data?.plan ?? "starter"} /></Panel></>;
}
