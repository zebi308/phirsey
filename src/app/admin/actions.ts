"use server";

import { z } from "zod";
import { dbFail, done, fail, fieldErrors, type Result } from "@/lib/result";
import { getUser, isAdmin } from "@/lib/server/auth";
import { serverDb } from "@/lib/server/db";
import { origin } from "@/lib/server/request";
import { parsePhone } from "@/lib/validation";

const uuid = z.uuid();
const noAccess = "Only PhirSay admins can do that.";
const actor = async () => ((await isAdmin()) ? `PhirSay (${(await getUser())?.email})` : null);
const record = (business: string | null, who: string, action: string, detail?: string) => serverDb().from("audit_log").insert({ business_id: business, actor: business ? "PhirSay" : who, action, detail: detail ?? null });

export async function approve(id: string): Promise<Result> {
  if (!(await actor())) return fail(noAccess);
  const { error } = await serverDb().rpc("approve_business", { p_business: uuid.parse(id), p_actor: "PhirSay" });
  return error ? dbFail(error) : done("Approved. Their 14-day trial starts now.");
}
export async function setStatus(id: string, status: "active" | "suspended" | "closed"): Promise<Result> {
  const who = await actor();
  if (!who) return fail(noAccess);
  const s = z.enum(["active", "suspended", "closed"]).parse(status);
  const { error } = await serverDb().from("businesses").update({ status: s }).eq("id", uuid.parse(id));
  if (error) return dbFail(error);
  await record(id, who, s === "active" ? "Account reopened" : s === "suspended" ? "Account suspended" : "Account closed");
  return done("Status changed.");
}
export async function extendTrial(id: string, data: FormData): Promise<Result> {
  const who = await actor();
  if (!who) return fail(noAccess);
  const days = z.coerce.number().int().min(1, "Use 1 day or more.").max(90, "Use 90 days or fewer.").safeParse(data.get("days"));
  if (!days.success) return fail("Check the form.", { days: days.error.issues[0]!.message });
  const db = serverDb();
  const { data: sub } = await db.from("subscriptions").select("trial_ends_at").eq("business_id", uuid.parse(id)).single();
  const from = Math.max(Date.now(), Date.parse(sub?.trial_ends_at ?? "") || 0);
  const { error } = await db.from("subscriptions").update({ trial_ends_at: new Date(from + days.data * 86400000).toISOString() }).eq("business_id", id);
  if (error) return dbFail(error);
  await record(id, who, "Trial extended", `${days.data} days`);
  return done("Trial extended.");
}
export async function confirmPayment(id: string): Promise<Result> {
  if (!(await actor())) return fail(noAccess);
  const { error } = await serverDb().rpc("mark_invoice_paid", { p_invoice: uuid.parse(id), p_actor: "PhirSay" });
  return error ? dbFail(error) : done("Payment confirmed. Their plan is active.");
}
export async function rejectPayment(id: string): Promise<Result> {
  const who = await actor();
  if (!who) return fail(noAccess);
  const { data, error } = await serverDb().from("invoices").update({ status: "open", reference: null, submitted_at: null }).eq("id", uuid.parse(id)).eq("status", "submitted").select("business_id, number").maybeSingle();
  if (error || !data) return error ? dbFail(error) : fail("This invoice isn’t waiting for a check.");
  await record(data.business_id, who, "Payment not found", `Invoice ${data.number}`);
  return done("Sent back to the owner.");
}
/** For people who forgot their PIN. Check who they are before using this. */
export async function resetPin(data: FormData): Promise<Result> {
  const who = await actor();
  if (!who) return fail(noAccess);
  const phone = parsePhone(String(data.get("phone") ?? ""));
  const pin = String(data.get("pin") ?? "");
  if (!phone.ok || !/^\d{4}$/.test(pin)) return fail("Check the form.", { ...(phone.ok ? {} : { phone: phone.error }), ...(/^\d{4}$/.test(pin) ? {} : { pin: "Use exactly 4 digits." }) });
  const db = serverDb();
  const { data: c } = await db.from("customers").select("id").eq("phone", phone.e164).maybeSingle();
  if (!c) return fail("No customer has that number.", { phone: "No customer has that number." });
  const { error } = await db.rpc("set_customer_pin", { p_customer: c.id, p_pin: pin });
  if (error) return dbFail(error);
  await record(null, who, "Customer PIN reset");
  return done("New PIN set. Their other phones are signed out.");
}
export async function savePlatform(data: FormData): Promise<Result> {
  const who = await actor();
  if (!who) return fail(noAccess);
  const input = z.object({ payment_instructions: z.string().trim().max(1000, "Use 1,000 characters or fewer."), support_email: z.union([z.literal("").transform(() => null), z.email("Enter a valid email.")]), support_phone: z.string().trim().max(30).transform((v) => v || null) }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  const { error } = await serverDb().from("platform_settings").update({ ...input.data, updated_at: new Date().toISOString() }).eq("id", true);
  if (error) return dbFail(error);
  await record(null, who, "Platform settings changed");
  return done("Settings saved.");
}
/** Tells the database where this site lives, so its 10-minute job can call it and send waiting alerts to phones. */
export async function connectJob(): Promise<Result> {
  const who = await actor();
  if (!who) return fail(noAccess);
  const site = await origin();
  if (!site.startsWith("https://")) return fail("This only works on the live site, because the database can’t reach this computer.");
  if (!process.env.CRON_SECRET) return fail("Add CRON_SECRET to the site’s settings first.");
  const { error } = await serverDb().from("platform_settings").update({ cron_url: `${site}/api/cron`, cron_secret: process.env.CRON_SECRET }).eq("id", true);
  if (error) return dbFail(error);
  await record(null, who, "Message alerts connected", site);
  return done("Connected. Automatic messages now reach phones too.");
}
