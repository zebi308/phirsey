import type { NextRequest } from "next/server";
import { csv, csvResponse } from "@/lib/csv";
import { segmentLabel } from "@/lib/cards";
import { localDay } from "@/lib/format";
import { getMember } from "@/lib/server/auth";
import { customerQuery } from "@/lib/server/customers";
import { serverDb, userDb } from "@/lib/server/db";

export async function GET(request: NextRequest) {
  const m = await getMember();
  if (!m?.isOwner) return new Response("Only the owner can download customers.", { status: 403 });
  const q = Object.fromEntries(request.nextUrl.searchParams);
  const db = await userDb();
  const rows: (string | number | null)[][] = [["Name", "Phone", "Birthday", "Group", "Visits", "Last visit", "Joined", "Offers", "Tags", "Note"]];
  for (let from = 0; from < 50000; from += 1000) {
    const { data, error } = await customerQuery(db, m.business.id, q).range(from, from + 999);
    if (error && error.code !== "PGRST103") return new Response("The download didn’t work. Please try again.", { status: 500 });
    for (const c of data ?? []) rows.push([c.name, c.phone, c.birthday, segmentLabel(c.segment), c.visits, c.last_visit_at && localDay(new Date(c.last_visit_at)), localDay(new Date(c.joined_at!)), c.offers_consent ? "Yes" : "No", c.tags?.join("; ") ?? "", c.note]);
    if ((data?.length ?? 0) < 1000) break;
  }
  await serverDb().from("audit_log").insert({ business_id: m.business.id, actor: m.name, action: "Customers downloaded", detail: `${rows.length - 1} people` });
  return csvResponse(`${m.business.slug}-customers-${localDay()}`, csv(rows));
}
