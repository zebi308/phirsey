import "server-only";
import type { Query } from "@/components/app/parts";
import { segments } from "@/lib/cards";
import type { userDb } from "./db";

const sorts = ["name", "visits", "last_visit_at", "joined_at"] as const;
/** The customer list with the page's search, filters and order. Shared by the page and the CSV download. */
export function customerQuery(db: Awaited<ReturnType<typeof userDb>>, businessId: string, q: Query) {
  let query = db.from("member_list").select("*", { count: "exact" }).eq("business_id", businessId);
  const words = (q.q ?? "").replace(/[^\p{L}\p{N}\s+@.-]/gu, "").trim().slice(0, 60);
  if (words) {
    const digits = words.replace(/\D/g, "").replace(/^(92|0)/, "");
    query = query.or([`name.ilike."%${words}%"`, ...(digits.length >= 3 ? [`phone.ilike."%${digits}%"`] : [])].join(","));
  }
  if (segments.some((s) => s.id === q.segment)) query = query.eq("segment", q.segment!);
  if (q.offers === "yes") query = query.eq("offers_consent", true);
  if (q.reward === "yes") query = query.gt("rewards_ready", 0);
  if (q.tag) query = query.contains("tags", [q.tag]);
  const sort = sorts.find((s) => s === q.sort) ?? "joined_at";
  return query.order(sort, { ascending: q.dir === "asc", nullsFirst: false }).order("id");
}
