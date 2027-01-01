"use server";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { levelsOf } from "@/lib/cards";
import { localDay, plural } from "@/lib/format";
import { dbFail, done, fail, type Result } from "@/lib/result";
import { serverDb } from "@/lib/server/db";
import { passChanged } from "@/lib/server/notify";
import { getPassById, readyRewards, type Pass } from "@/lib/server/pass";
import { allow, origin, sha256, tooMany } from "@/lib/server/request";
import { getDevice, getOperator, TILL_COOKIE, type Operator, type TillMode } from "@/lib/server/till";

const signedOut = "You’ve been signed out. Enter your PIN again.";
const uuid = /^[0-9a-f-]{36}$/;

async function view(pass: Pass, who: Operator) {
  const { data: last } = await serverDb().from("transactions").select("id, kind, points_delta, note, created_at, local_day, staff_id").eq("pass_id", pass.id).is("undone_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const { data: stamp } = pass.card.type === "stamp" ? await serverDb().from("transactions").select("id").eq("business_id", who.businessId).eq("customer_id", pass.customer.id).eq("kind", "stamp").eq("local_day", localDay()).is("undone_at", null).limit(1).maybeSingle() : { data: null };
  return {
    passId: pass.id, code: pass.code, customer: pass.customer.name, visits: pass.membership.visits, business: pass.business.name,
    card: pass.card, levels: levelsOf(pass.card), stamps: pass.stamps, points: pass.points, uses: pass.uses, stampedToday: Boolean(stamp),
    rewards: readyRewards(pass.rewards).map((r) => ({ id: r.id, title: r.title })),
    last: last && Date.parse(last.created_at) > Date.now() - 86400000 && (who.userId || last.staff_id === who.staffId)
      ? { id: last.id, at: last.created_at, text: last.kind === "stamp" ? "Stamp added" : last.kind === "points" ? `${plural(last.points_delta, "point")} added` : last.kind === "coupon" ? "Coupon used" : `Given: ${last.note}` } : null,
  };
}
export type TillCard = Awaited<ReturnType<typeof view>>;

/** Finds a card from a scanned QR code or the six letters typed by hand. */
export async function findCard(mode: TillMode, input: string): Promise<Result<TillCard>> {
  const who = await getOperator(mode);
  if (!who) return fail(signedOut);
  const db = serverDb();
  const scanned = /^phirsay:([0-9a-f]{24})$/.exec(input.trim())?.[1];
  const code = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!scanned && code.length !== 6) return fail(input.startsWith("http") ? "That’s the join code. Scan the QR code on the customer’s card instead." : "That isn’t a PhirSay card. Codes have 6 letters and numbers, like K7M-4QX.");
  if (!scanned && !(await allow("till-code", 60, 600, who.staffId ?? who.userId ?? ""))) return fail(tooMany);
  const query = db.from("passes").select("id, business_id");
  const { data } = await (scanned ? query.eq("scan_token", scanned) : query.eq("business_id", who.businessId).eq("code", code)).maybeSingle();
  if (!data) return fail("No card matches that code. Check it and try again.");
  if (data.business_id !== who.businessId) return fail("This card belongs to a different business.");
  const pass = await getPassById(data.id);
  return pass ? done(undefined, await view(pass, who)) : fail("No card matches that code.");
}

export type TillAction = { type: "stamp" } | { type: "points"; amount: number } | { type: "coupon" } | { type: "reward"; rewardId: string } | { type: "level"; points: number } | { type: "undo"; transactionId: string };

export async function runTill(mode: TillMode, passId: string, action: TillAction): Promise<Result<TillCard>> {
  const who = await getOperator(mode);
  if (!who) return fail(signedOut);
  if (!uuid.test(passId)) return fail("No card matches that code.");
  const db = serverDb();
  const { data: owned } = await db.from("passes").select("id").eq("id", passId).eq("business_id", who.businessId).maybeSingle();
  if (!owned) return fail("This card belongs to a different business.");
  const giving = action.type === "reward" || action.type === "level" || action.type === "coupon";
  if (giving ? !who.canRedeem : !who.canStamp && action.type !== "undo") return fail(giving ? "You don’t have permission to give rewards. Ask a manager." : "You don’t have permission to add stamps. Ask a manager.");
  const by = { p_branch: who.branchId as string, p_staff: who.staffId as string, p_user: who.userId as string };
  let message = "";
  if (action.type === "stamp") {
    const { data, error } = await db.rpc("add_stamp", { p_pass: passId, ...by });
    if (error) return dbFail(error);
    const reward = (data as { reward: string | null }).reward;
    message = reward ? `Card full! Reward unlocked: ${reward}` : "Stamp added.";
  } else if (action.type === "points") {
    const { data, error } = await db.rpc("add_points", { p_pass: passId, p_amount: Number(action.amount), ...by });
    if (error) return dbFail(error);
    message = `${plural((data as { points: number }).points, "point")} added.`;
  } else if (action.type === "coupon") {
    const { error } = await db.rpc("use_coupon", { p_pass: passId, ...by });
    if (error) return dbFail(error);
    message = "Coupon used.";
  } else if (action.type === "reward") {
    const { data: r } = await db.from("rewards").select("id").eq("id", action.rewardId).eq("pass_id", passId).maybeSingle();
    if (!r) return fail("We couldn’t find that reward.");
    const { data, error } = await db.rpc("redeem_reward", { p_reward: r.id, ...by });
    if (error) return dbFail(error);
    message = `Given: ${(data as { title: string }).title}`;
  } else if (action.type === "level") {
    const { data, error } = await db.rpc("redeem_points", { p_pass: passId, p_points: Math.trunc(Number(action.points)), ...by });
    if (error) return dbFail(error);
    message = `Given: ${(data as { title: string }).title}`;
  } else {
    const { data: t } = await db.from("transactions").select("id, staff_id").eq("id", action.transactionId).eq("pass_id", passId).maybeSingle();
    if (!t || (who.staffId && t.staff_id !== who.staffId)) return fail("You can only undo your own actions. Ask a manager.");
    const { error } = await db.rpc("undo_last", { p_pass: passId, p_transaction: t.id });
    if (error) return dbFail(error);
    message = "Undone.";
  }
  const site = await origin();
  after(() => passChanged(passId, site));
  const pass = await getPassById(passId);
  return done(message, pass ? await view(pass, who) : undefined);
}

export async function staffSignIn(staffId: string, pin: string): Promise<Result> {
  const device = await getDevice();
  if (!device) return fail("This device isn’t connected any more. Ask the owner for a new link.");
  if (!uuid.test(staffId) || !/^\d{4}$/.test(pin)) return fail("Enter your 4-digit PIN.");
  const { data, error } = await serverDb().rpc("till_sign_in", { p_device: device.id, p_staff: staffId, p_pin: pin });
  if (error) return dbFail(error);
  return data ? done() : fail("That PIN isn’t right.");
}
export async function staffSignOut(): Promise<Result> {
  const device = await getDevice();
  if (device) await serverDb().from("till_devices").update({ staff_id: null, staff_until: null }).eq("id", device.id);
  return done();
}

/** Uses up the one-time link and remembers this device. */
export async function connectDevice(token: string): Promise<Result> {
  if (!/^[0-9a-f]{48}$/.test(token) || !(await allow("connect", 20, 900))) return fail("This link doesn’t work. Ask the owner for a new one.");
  const fresh = randomBytes(32).toString("hex");
  const db = serverDb();
  const { data: device } = await db.from("till_secrets").select("device:till_devices!inner(id, revoked_at, last_seen_at)").eq("token_hash", sha256(token)).maybeSingle();
  if (!device || device.device.revoked_at) return fail("This link was already used or has been cancelled. Ask the owner for a new one.");
  const { data: swapped } = await db.from("till_secrets").update({ token_hash: sha256(fresh) }).eq("token_hash", sha256(token)).select("device_id");
  if (!swapped?.length) return fail("This link was already used. Ask the owner for a new one.");
  await db.from("till_devices").update({ last_seen_at: new Date().toISOString() }).eq("id", device.device.id);
  (await cookies()).set(TILL_COOKIE, fresh, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/till", maxAge: 60 * 60 * 24 * 365 });
  redirect("/till");
}
