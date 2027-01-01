"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { dbFail, done, fail, fieldErrors, type Result } from "@/lib/result";
import { endCustomerSession, getCustomer, startCustomerSession } from "@/lib/server/customer";
import { serverDb } from "@/lib/server/db";
import { allow, tooMany } from "@/lib/server/request";
import { localDay } from "@/lib/format";
import { parsePhone, validateBirthDate } from "@/lib/validation";

const pin = z.string().regex(/^\d{4}$/, "Choose a PIN of exactly 4 digits.");
const codeOf = (data: FormData) => String(data.get("code") ?? "");

async function cardFor(code: string) {
  const { data } = await serverDb().from("qr_codes").select("card_id, branch_id").eq("code", code).maybeSingle();
  return data;
}
async function openCard(customerId: string, code: string, consent: boolean): Promise<Result> {
  const qr = await cardFor(code);
  if (!qr) return fail("This QR code is no longer in use. Ask the staff for the new one.");
  const { data: token, error } = await serverDb().rpc("join_card", { p_customer: customerId, p_card: qr.card_id, p_branch: qr.branch_id as string, p_consent: consent });
  if (error) return dbFail(error);
  redirect(`/card/${token}?new=1`);
}

/** First visit: creates the customer, then their card. */
export async function joinNew(data: FormData): Promise<Result> {
  if (data.get("company")) return fail("Something went wrong. Please try again."); // Only robots fill this in.
  const input = z.object({ name: z.string().trim().min(2, "Enter your full name.").max(80, "That name is too long."), pin }).safeParse({ name: data.get("name"), pin: data.get("pin") });
  const phone = parsePhone(String(data.get("phone") ?? ""));
  const [day = "", month = "", year = ""] = ["day", "month", "year"].map((k) => String(data.get(k) ?? "").trim());
  const birthProblem = day || month || year ? validateBirthDate(day, month, year) : undefined;
  const fields = { ...(input.success ? {} : fieldErrors(input.error.issues).fields), ...(birthProblem ? { day: birthProblem } : {}), ...(phone.ok ? {} : { phone: phone.error }) };
  if (!input.success || !phone.ok || birthProblem) return fail("Check the form.", fields);
  if (!(await allow("join", 15, 3600))) return fail(tooMany);
  const birthday = year ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` : null;
  const { data: id, error } = await serverDb().rpc("create_customer", { p_phone: phone.e164, p_name: input.data.name, p_birthday: birthday as string, p_pin: input.data.pin });
  if (error) return error.message === "PHONE_TAKEN" ? fail("taken", { phone: "This number already has a PhirSay account. Choose “I have an account” and enter your PIN." }) : dbFail(error);
  await startCustomerSession(id);
  return openCard(id, codeOf(data), data.get("consent") === "on");
}

async function checkPin(data: FormData): Promise<Result<string>> {
  const phone = parsePhone(String(data.get("phone") ?? ""));
  const code = pin.safeParse(data.get("pin"));
  if (!phone.ok || !code.success) return fail("Check the form.", { ...(phone.ok ? {} : { phone: phone.error }), ...(code.success ? {} : { pin: "Enter your 4-digit PIN." }) });
  if (!(await allow("pin", 20, 900))) return fail(tooMany);
  const { data: id, error } = await serverDb().rpc("check_customer_pin", { p_phone: phone.e164, p_pin: code.data });
  if (error) return dbFail(error);
  if (!id) return fail("That number and PIN don’t match.");
  await startCustomerSession(id);
  return done(undefined, id);
}
export async function joinReturning(data: FormData): Promise<Result> {
  const result = await checkPin(data);
  return result.ok ? openCard(result.data!, codeOf(data), data.get("consent") === "on") : result;
}
export async function joinSignedIn(data: FormData): Promise<Result> {
  const customer = await getCustomer();
  return customer ? openCard(customer.id, codeOf(data), data.get("consent") === "on") : fail("Your session ended. Refresh the page and sign in again.");
}
export async function openMyCards(data: FormData): Promise<Result> {
  const result = await checkPin(data);
  return result.ok ? done() : result;
}
export async function customerSignOut() {
  await endCustomerSession();
  redirect("/join");
}

export async function updateProfile(data: FormData): Promise<Result> {
  const customer = await getCustomer();
  if (!customer) return fail("Your session ended. Sign in again.");
  const input = z.object({ name: z.string().trim().min(2, "Enter your full name.").max(80), birthday: z.union([z.literal(""), z.iso.date("Enter a real date.")]), newPin: z.union([z.literal(""), pin]) }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  if (input.data.birthday > localDay() || (input.data.birthday && input.data.birthday < "1900-01-01")) return fail("Check your birthday.", { birthday: "Enter a real date." });
  const db = serverDb();
  const { error } = await db.from("customers").update({ name: input.data.name, birthday: input.data.birthday || null }).eq("id", customer.id);
  if (error) return dbFail(error);
  if (input.data.newPin) {
    const { error: failed } = await db.rpc("set_customer_pin", { p_customer: customer.id, p_pin: input.data.newPin });
    if (failed) return dbFail(failed);
    await startCustomerSession(customer.id);
  }
  return done("Your details are saved.");
}

const tokenShape = /^[0-9a-f]{32}$/;
export async function setOffers(token: string, on: boolean): Promise<Result> {
  if (!tokenShape.test(token)) return fail("We couldn’t find that card.");
  const db = serverDb();
  const { data: pass } = await db.from("passes").select("membership_id").eq("token", token).maybeSingle();
  if (!pass) return fail("We couldn’t find that card.");
  const { error } = await db.from("memberships").update({ offers_consent: on, consent_at: on ? new Date().toISOString() : null }).eq("id", pass.membership_id);
  return error ? dbFail(error) : done(on ? "You’ll get offers from this business." : "You won’t get offers from this business any more.");
}

export async function savePush(token: string, subscription: unknown): Promise<Result> {
  const input = z.object({ endpoint: z.url({ protocol: /^https$/ }).max(1000), keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }) }).safeParse(subscription);
  if (!input.success || !tokenShape.test(token)) return fail("This browser can’t receive alerts.");
  // Only the phone companies' own servers, so this can't be used to make us call other addresses.
  if (!/(^|\.)(googleapis\.com|push\.apple\.com|mozilla\.com|windows\.com)$/.test(new URL(input.data.endpoint).hostname)) return fail("This browser can’t receive alerts.");
  const db = serverDb();
  const { data: pass } = await db.from("passes").select("customer_id").eq("token", token).maybeSingle();
  if (!pass) return fail("We couldn’t find that card.");
  const { error } = await db.from("push_subscriptions").upsert({ endpoint: input.data.endpoint, customer_id: pass.customer_id, ...input.data.keys });
  return error ? dbFail(error) : done("Alerts are on for this phone.");
}
