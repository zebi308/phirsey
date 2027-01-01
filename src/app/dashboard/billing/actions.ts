"use server";

import { z } from "zod";
import { getPlan } from "@/data/pricing";
import { dbFail, done, fail, fieldErrors, type Result } from "@/lib/result";
import { getMember } from "@/lib/server/auth";
import { serverDb } from "@/lib/server/db";

/** Prices always come from the price list on the server, never from the form. */
export async function createInvoice(data: FormData): Promise<Result> {
  const m = await getMember();
  if (!m?.isOwner) return fail("Only the owner can manage billing.");
  const input = z.object({ plan: z.enum(["starter", "growth"]), billing: z.enum(["monthly", "annual"]) }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  const db = serverDb();
  const plan = getPlan(input.data.plan)!;
  const [{ data: sub }, { count }] = await Promise.all([db.from("subscriptions").select("setup_paid").eq("business_id", m.business.id).single(), db.from("branches").select("id", { count: "exact", head: true }).eq("business_id", m.business.id).eq("active", true)]);
  const branches = Math.max(1, count ?? 1);
  const limit = input.data.plan === "starter" ? 2 : 5;
  if (branches > limit) return fail(`${plan.name} covers ${limit} branches and you have ${branches} open. Close some in Settings first, or choose Growth.`);
  const { error } = await db.from("invoices").insert({ business_id: m.business.id, ...input.data, branches, plan_amount: input.data.billing === "annual" ? plan.annualTotal : plan.monthly, setup_amount: sub?.setup_paid ? 0 : plan.setup.base + plan.setup.perBranch * branches });
  if (error) return error.code === "23505" ? fail("You already have an open invoice. Pay or cancel it first.") : dbFail(error);
  return done("Invoice ready.");
}
export async function submitPayment(id: string, data: FormData): Promise<Result> {
  const m = await getMember();
  if (!m?.isOwner) return fail("Only the owner can manage billing.");
  const ref = z.string().trim().min(3, "Enter the transaction number.").max(100).safeParse(data.get("reference"));
  if (!ref.success) return fail("Check the form.", { reference: ref.error.issues[0]!.message });
  const { data: saved, error } = await serverDb().from("invoices").update({ status: "submitted", reference: ref.data, submitted_at: new Date().toISOString() }).eq("id", id).eq("business_id", m.business.id).in("status", ["open", "submitted"]).select("id");
  if (error) return dbFail(error);
  return saved.length ? done("Thank you. We’ll confirm your payment soon.") : fail("This invoice is already settled.");
}
export async function cancelInvoice(id: string): Promise<Result> {
  const m = await getMember();
  if (!m?.isOwner) return fail("Only the owner can manage billing.");
  const { data, error } = await serverDb().from("invoices").update({ status: "void" }).eq("id", id).eq("business_id", m.business.id).eq("status", "open").select("id");
  if (error) return dbFail(error);
  return data.length ? done("Invoice cancelled.") : fail("This invoice can’t be cancelled now.");
}
