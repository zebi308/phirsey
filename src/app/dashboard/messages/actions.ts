"use server";

import { after } from "next/server";
import { z } from "zod";
import { segments } from "@/lib/cards";
import { dbFail, done, fail, fieldErrors, type Result } from "@/lib/result";
import { getMember } from "@/lib/server/auth";
import { serverDb, userDb } from "@/lib/server/db";
import { deliverWaiting } from "@/lib/server/notify";
import { origin } from "@/lib/server/request";
import { plural } from "@/lib/format";

const noAccess = "You don’t have permission to send messages. Ask the owner.";
/** The form sends "all", "segment:lost", "card:<id>", "tag:VIP" and so on. */
function parseAudience(value: unknown) {
  const [type = "", ...rest] = String(value ?? "").split(":");
  const v = rest.join(":");
  if (type === "all" || type === "reward" || type === "birthday") return { type };
  if (type === "segment" && segments.some((s) => s.id === v)) return { type, value: v };
  if (type === "card" && /^[0-9a-f-]{36}$/.test(v)) return { type, value: v };
  if (type === "tag" && v && v.length <= 24) return { type, value: v };
  return null;
}
async function editor() { const m = await getMember(); return m?.canEdit ? m : null; }

export async function countAudience(value: string): Promise<number | null> {
  const m = await getMember();
  const audience = parseAudience(value);
  if (!m || !audience) return null;
  const { data, error } = await (await userDb()).rpc("audience_count", { p_business: m.business.id, p_audience: audience });
  return error ? null : data;
}
export async function sendMessage(data: FormData): Promise<Result> {
  const m = await editor();
  if (!m) return fail(noAccess);
  const body = z.string().trim().min(1, "Write your message.").max(150, "Use 150 characters or fewer.").safeParse(data.get("body"));
  const audience = parseAudience(data.get("audience"));
  if (!body.success) return fieldErrors([{ path: ["body"], message: body.error.issues[0]!.message }]);
  if (!audience) return fail("Choose who gets it.", { audience: "Choose who gets it." });
  let at: string | null = null;
  if (data.get("when") === "later") {
    const local = String(data.get("at") ?? "");
    const date = new Date(`${local}:00+05:00`); // Pakistan has no clock changes.
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local) || Number.isNaN(date.getTime())) return fail("Choose a day and time.", { at: "Choose a day and time." });
    const hour = Number(local.slice(11, 13));
    if (hour < 9 || hour >= 20) return fail("Choose a time between 9am and 8pm.", { at: "Choose a time between 9am and 8pm." });
    at = date.toISOString();
  }
  const { data: sent, error } = await serverDb().rpc("send_message", { p_business: m.business.id, p_user: m.userId, p_body: body.data, p_audience: audience, p_at: at as string });
  if (error) return dbFail(error);
  if (at) return done("Message scheduled.");
  const site = await origin();
  after(() => deliverWaiting(site));
  return done(`Sent to ${plural((sent as { recipients: number }).recipients, "customer")}.`);
}
export async function cancelMessage(id: string): Promise<Result> {
  const m = await editor();
  if (!m) return fail(noAccess);
  const { data, error } = await serverDb().from("messages").update({ status: "cancelled" }).eq("id", id).eq("business_id", m.business.id).eq("status", "scheduled").select("id");
  if (error) return dbFail(error);
  return data.length ? done("Message cancelled.") : fail("It’s too late to cancel this one.");
}
const kind = z.enum(["welcome", "almost", "reward", "birthday", "winback"]);
export async function toggleAutomation(k: string, on: boolean): Promise<Result> {
  const m = await editor();
  const which = kind.safeParse(k);
  if (!m || !which.success) return fail(noAccess);
  const { data: sub } = await serverDb().from("subscriptions").select("plan").eq("business_id", m.business.id).single();
  if (on && sub?.plan !== "growth" && (k === "birthday" || k === "winback")) return fail("Birthday and win-back messages are part of the Growth plan.");
  const { error } = await (await userDb()).from("automations").update({ enabled: on, enabled_at: on ? new Date().toISOString() : null }).eq("business_id", m.business.id).eq("kind", which.data);
  return error ? dbFail(error) : done(on ? "Switched on." : "Switched off.");
}
export async function saveAutomation(k: string, data: FormData): Promise<Result> {
  const m = await editor();
  const which = kind.safeParse(k);
  if (!m || !which.success) return fail(noAccess);
  const input = z.object({ body: z.string().trim().min(1, "Write the message.").max(150, "Use 150 characters or fewer."), days: z.coerce.number().int().min(7, "Use 7 days or more.").max(365, "Use 365 days or fewer.").optional() }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  const { error } = await (await userDb()).from("automations").update(input.data).eq("business_id", m.business.id).eq("kind", which.data);
  return error ? dbFail(error) : done("Saved.");
}
