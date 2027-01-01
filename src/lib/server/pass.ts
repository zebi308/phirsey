import "server-only";
import { cache } from "react";
import { serverDb } from "./db";

/** Everything needed to draw one customer's card. */
const columns = "id, code, token, scan_token, apple_auth, stamps, points, uses, updated_at, created_at, google_saved, card:cards!inner(*), business:businesses!inner(id, name, slug, category, logo_path, phone, instagram, website, area, status, branches(latitude, longitude, active, created_at)), customer:customers!inner(id, name, phone), membership:memberships!inner(id, offers_consent, visits, last_visit_at), rewards(id, title, status, source, earned_at, expires_at)" as const;

export const logoUrl = (path: string | null) => (path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/logos/${path}` : null);

export const getPass = cache(async (token: string) => {
  if (!/^[0-9a-f]{32}$/.test(token)) return null;
  const { data } = await serverDb().from("passes").select(columns).eq("token", token).maybeSingle();
  return data;
});
export async function getPassById(id: string) {
  const { data } = await serverDb().from("passes").select(columns).eq("id", id).maybeSingle();
  return data;
}
export type Pass = NonNullable<Awaited<ReturnType<typeof getPass>>>;
/** Open branches on the map. Apple and Google both take ten at most. */
export const placesOf = (pass: Pass) => pass.business.branches.filter((b) => b.active).sort((a, b) => a.created_at.localeCompare(b.created_at))
  .flatMap(({ latitude, longitude }) => (latitude !== null && longitude !== null ? [{ latitude, longitude }] : [])).slice(0, 10);
export const readyRewards = (rewards: Pass["rewards"]) => rewards.filter((r) => r.status === "ready" && (!r.expires_at || Date.parse(r.expires_at) > Date.now()));

export async function lastMessages(membershipId: string, limit: number) {
  const { data } = await serverDb().from("message_recipients").select("id, body, created_at").eq("membership_id", membershipId).order("created_at", { ascending: false }).limit(limit);
  return data ?? [];
}
