import "server-only";
import { sendNotification } from "web-push";
import { serverDb } from "./db";
import { getPassById } from "./pass";
import { appleReady, pushApple } from "./wallet/apple";
import { googleReady, updateGoogle, updateGooglePlaces } from "./wallet/google";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
export const pushReady = Boolean(publicKey && privateKey);

/** Call after a stamp, reward or undo so saved wallet cards show the new numbers. Never throws. */
export async function passChanged(passId: string, site: string, message?: string) {
  try {
    const pass = await getPassById(passId);
    if (pass) await Promise.all([pushApple([passId]), updateGoogle(pass, site, message)]);
  } catch (error) { console.error("[wallet]", error instanceof Error ? error.message : error); }
}

/** Call when a branch moves, opens or closes, so cards already saved use the new places. Never throws. */
export async function branchesMoved(businessId: string, site: string) {
  const db = serverDb();
  try {
    if (googleReady) {
      const { data: cards } = await db.from("cards").select("id").eq("business_id", businessId).neq("status", "draft");
      for (const card of cards ?? []) {
        const { data } = await db.from("passes").select("id").eq("card_id", card.id).eq("google_saved", true).limit(1).maybeSingle();
        const pass = data && (await getPassById(data.id));
        if (pass) await updateGooglePlaces(pass, site);
      }
    }
  } catch (error) { console.error("[wallet]", error instanceof Error ? error.message : error); }
  try {
    for (let from = 0; appleReady; from += 100) {
      const { data } = await db.from("passes").select("id, apple_registrations!inner(pass_id)").eq("business_id", businessId).order("id").range(from, from + 99);
      if (!data?.length) break;
      const ids = data.map((p) => p.id);
      await db.from("passes").update({ updated_at: new Date().toISOString() }).in("id", ids);
      await pushApple(ids);
    }
  } catch (error) { console.error("[wallet]", error instanceof Error ? error.message : error); }
}

async function pushTo(customerId: string, payload: { title: string; body: string; url: string }) {
  if (!pushReady) return 0;
  const db = serverDb();
  const { data } = await db.from("push_subscriptions").select("endpoint, p256dh, auth").eq("customer_id", customerId);
  let sent = 0;
  for (const s of data ?? []) {
    try {
      await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { vapidDetails: { subject: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https") ? process.env.NEXT_PUBLIC_SITE_URL : "https://phirsay.invalid", publicKey: publicKey!, privateKey: privateKey! }, TTL: 86400, timeout: 8000 });
      sent++;
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) await db.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
      else console.error("[push]", status ?? (error as Error).message);
    }
  }
  return sent;
}

/** Sends waiting messages to phones. Each row is claimed first, so two runs never notify twice. */
export async function deliverWaiting(site: string, budget = 400) {
  const db = serverDb();
  let handled = 0;
  while (handled < budget) {
    const { data: rows } = await db.from("message_recipients").select("id, body, membership_id, created_at, membership:memberships!inner(customer_id, offers_consent, passes(id, token)), message:messages!inner(business:businesses!inner(name))").eq("push_status", "pending").order("created_at").limit(40);
    if (!rows?.length) break;
    const { data: claimed } = await db.from("message_recipients").update({ push_status: "none", pushed_at: new Date().toISOString() }).in("id", rows.map((r) => r.id)).eq("push_status", "pending").select("id");
    const mine = new Set(claimed?.map((c) => c.id));
    await Promise.all(rows.filter((r) => mine.has(r.id)).map(async (r) => {
      if (!r.membership.offers_consent || Date.parse(r.created_at) < Date.now() - 86400000) return;
      const pass = r.membership.passes[0];
      const sent = await pushTo(r.membership.customer_id, { title: r.message.business.name, body: r.body, url: pass ? `/card/${pass.token}` : "/join" });
      // iPhones only fetch a card again when it looks newer than the one they hold.
      if (pass) { await db.from("passes").update({ updated_at: new Date().toISOString() }).eq("id", pass.id); await passChanged(pass.id, site, r.body); }
      if (sent) await db.from("message_recipients").update({ push_status: "sent" }).eq("id", r.id);
    }));
    handled += rows.length;
  }
  return handled;
}
