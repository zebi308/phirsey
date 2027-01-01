"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { after } from "next/server";
import QRCode from "qrcode";
import sharp from "sharp";
import { z } from "zod";
import { categories } from "@/data/businesses";
import { dbFail, done, fail, fieldErrors, type Result } from "@/lib/result";
import { getMember, type Member } from "@/lib/server/auth";
import { serverDb, userDb } from "@/lib/server/db";
import { branchesMoved, passChanged } from "@/lib/server/notify";
import { origin, scanOrigin, sha256 } from "@/lib/server/request";
import { parsePlace } from "@/lib/location";
import { parsePhone } from "@/lib/validation";

const noAccess = "You don’t have permission to do that. Ask the owner.";
const uuid = z.uuid();
const text = (max: number) => z.string().trim().max(max, `Use ${max} characters or fewer.`).transform((v) => v || null);
const categoryIds = categories.map((c) => c.id);

async function allowed(level: "any" | "edit" | "owner"): Promise<Member | null> {
  const m = await getMember();
  return m && (level === "any" || (level === "edit" ? m.canEdit : m.isOwner)) ? m : null;
}
async function log(m: Member, action: string, detail?: string) {
  await serverDb().from("audit_log").insert({ business_id: m.business.id, actor: m.name, action, detail: detail ?? null });
}

// ---------- cards ----------
const whole = (label: string, min: number, max: number) => z.coerce.number({ error: `Enter ${label}.` }).int("Use a whole number.").min(min, `Use ${min} or more.`).max(max, `Use ${max.toLocaleString("en-US")} or fewer.`);
const base = { name: z.string().trim().min(2, "Give the card a name.").max(60), tone: z.enum(["burgundy", "ink", "silver"]), icon: z.enum(categoryIds), description: text(200), terms: text(600), birthday_reward: text(80) };
const reward = z.string().trim().min(2, "Say what the customer gets.").max(80);
const optionalDate = z.union([z.literal("").transform(() => null), z.iso.date("Choose a date.")]);
const cardSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("stamp"), ...base, reward, goal: whole("the number of stamps", 2, 20), start_stamps: whole("the starting stamps", 0, 19), reward_days: z.union([z.literal("").transform(() => null), whole("the number of days", 1, 365)]) }),
  z.object({ type: z.literal("points"), ...base, rupees_per_point: whole("the rupees per point", 1, 100000), levels: z.string().transform((v, c) => { try { return JSON.parse(v) as unknown; } catch { c.addIssue("Check the rewards."); return z.NEVER; } }).pipe(z.array(z.object({ points: whole("the points", 1, 1000000), reward })).min(1, "Add at least one reward.").max(6, "Use 6 rewards or fewer.")).refine((l) => new Set(l.map((x) => x.points)).size === l.length, "Each reward needs a different number of points.") }),
  z.object({ type: z.literal("coupon"), ...base, reward, use_limit: whole("the number of uses", 1, 50), valid_until: optionalDate }),
]);

export async function saveCard(id: string | null, data: FormData): Promise<Result> {
  const m = await allowed("edit");
  if (!m) return fail(noAccess);
  const input = cardSchema.safeParse({ birthday_reward: "", ...Object.fromEntries(data) });
  if (!input.success) return fieldErrors(input.error.issues);
  if (input.data.type === "stamp" && input.data.start_stamps >= input.data.goal) return fail("Check the form.", { start_stamps: "This must be lower than the stamps needed." });
  const db = await userDb();
  if (id) {
    const { data: saved, error } = await db.from("cards").update(input.data).eq("id", id).eq("business_id", m.business.id).select("id");
    if (error) return dbFail(error);
    if (!saved.length) return fail("We couldn’t find that card.");
    await log(m, "Card updated", input.data.name);
    return done("Card saved. Customers see the change straight away.");
  }
  const { data: made, error } = await db.from("cards").insert({ ...input.data, business_id: m.business.id, status: "draft" }).select("id").single();
  if (error) return dbFail(error);
  await log(m, "Card created", input.data.name);
  redirect(`/dashboard/cards/${made.id}`);
}
export async function setCardStatus(id: string, status: "draft" | "live" | "archived"): Promise<Result> {
  const m = await allowed("edit");
  if (!m) return fail(noAccess);
  const db = await userDb();
  const { data: card, error } = await db.from("cards").update({ status }).eq("id", id).eq("business_id", m.business.id).select("name").maybeSingle();
  if (error) return dbFail(error);
  if (!card) return fail("We couldn’t find that card.");
  if (status === "live") {
    const { count } = await db.from("qr_codes").select("id", { count: "exact", head: true }).eq("card_id", id);
    if (!count) await db.from("qr_codes").insert({ business_id: m.business.id, card_id: id, label: card.name.slice(0, 40) });
  }
  await log(m, status === "live" ? "Card published" : status === "archived" ? "Card archived" : "Card unpublished", card.name);
  return done(status === "live" ? "Your card is live. Its QR code is ready to print." : status === "archived" ? "Card archived. People who hold it can still use it." : "Card moved back to draft.");
}
export async function deleteCard(id: string): Promise<Result> {
  const m = await allowed("edit");
  if (!m) return fail(noAccess);
  const { data, error } = await (await userDb()).from("cards").delete().eq("id", id).eq("business_id", m.business.id).select("name");
  if (error) return dbFail(error);
  if (!data.length) return fail("We couldn’t find that card.");
  await log(m, "Card deleted", data[0]!.name);
  redirect("/dashboard/cards");
}

// ---------- QR codes ----------
export async function saveQr(id: string | null, data: FormData): Promise<Result> {
  const m = await allowed("edit");
  if (!m) return fail(noAccess);
  const input = z.object({ label: z.string().trim().min(1, "Name this QR code.").max(40), card_id: uuid, branch_id: z.union([z.literal("").transform(() => null), uuid]) }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  const db = await userDb();
  const { error } = id ? await db.from("qr_codes").update(input.data).eq("id", id).eq("business_id", m.business.id) : await db.from("qr_codes").insert({ ...input.data, business_id: m.business.id });
  return error ? dbFail(error) : done(id ? "QR code updated. Printed copies keep working." : "QR code created.");
}
export async function deleteQr(id: string): Promise<Result> {
  const m = await allowed("edit");
  if (!m) return fail(noAccess);
  const { error } = await (await userDb()).from("qr_codes").delete().eq("id", id).eq("business_id", m.business.id);
  if (error) return dbFail(error);
  await log(m, "QR code deleted");
  return done("QR code deleted.");
}

// ---------- customers ----------
export async function saveMember(id: string, data: FormData): Promise<Result> {
  const m = await allowed("any");
  if (!m) return fail(noAccess);
  const note = text(500).safeParse(data.get("note") ?? "");
  const tags = [...new Set(String(data.get("tags") ?? "").split(",").map((t) => t.trim().slice(0, 24)).filter(Boolean))].slice(0, 10);
  if (!note.success) return fail("Use 500 characters or fewer.", { note: "Use 500 characters or fewer." });
  const { data: saved, error } = await (await userDb()).from("memberships").update({ note: note.data, tags }).eq("id", id).eq("business_id", m.business.id).select("id");
  if (error) return dbFail(error);
  return saved.length ? done("Saved.") : fail("We couldn’t find that customer.");
}
export async function giftReward(passId: string, data: FormData): Promise<Result> {
  const m = await allowed("edit");
  if (!m) return fail(noAccess);
  const title = reward.safeParse(data.get("title"));
  if (!title.success) return fail("Say what the customer gets.", { title: "Say what the customer gets." });
  const { data: pass } = await (await userDb()).from("passes").select("id").eq("id", passId).eq("business_id", m.business.id).maybeSingle();
  if (!pass) return fail("We couldn’t find that card.");
  const { error } = await serverDb().rpc("give_reward", { p_pass: pass.id, p_title: title.data });
  if (error) return dbFail(error);
  await log(m, "Reward gifted", title.data);
  const site = await origin();
  after(() => passChanged(pass.id, site));
  return done("Reward added to their card.");
}
export async function removeMember(id: string): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const { data } = await (await userDb()).from("memberships").select("id").eq("id", id).eq("business_id", m.business.id).maybeSingle();
  if (!data) return fail("We couldn’t find that customer.");
  const { error } = await serverDb().rpc("remove_member", { p_membership: id });
  if (error) return dbFail(error);
  await log(m, "Customer removed");
  redirect("/dashboard/customers?removed=1");
}

// ---------- team ----------
export async function saveStaff(id: string | null, data: FormData): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const input = z.object({ name: z.string().trim().min(2, "Enter their name.").max(60), job: text(40), pin: id ? z.union([z.literal("").transform(() => null), z.string().regex(/^\d{4}$/, "Use exactly 4 digits.")]) : z.string().regex(/^\d{4}$/, "Use exactly 4 digits.") }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  const { error } = await serverDb().rpc("save_staff", { p_business: m.business.id, p_staff: id as string, p_name: input.data.name, p_job: input.data.job as string, p_stamp: data.get("can_stamp") === "on", p_redeem: data.get("can_redeem") === "on", p_pin: input.data.pin as string });
  if (error) return dbFail(error);
  await log(m, id ? "Staff member updated" : "Staff member added", input.data.name);
  return done(id ? "Saved." : `${input.data.name} can now sign in at the till.`);
}
export async function setStaffActive(id: string, active: boolean): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const { data, error } = await (await userDb()).from("staff").update({ active }).eq("id", id).eq("business_id", m.business.id).select("name").maybeSingle();
  if (error || !data) return error ? dbFail(error) : fail("We couldn’t find that person.");
  await log(m, active ? "Staff member switched on" : "Staff member switched off", data.name);
  return done(active ? `${data.name} can sign in again.` : `${data.name} can’t sign in any more.`);
}
export async function deleteStaff(id: string): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const { error } = await (await userDb()).from("staff").delete().eq("id", id).eq("business_id", m.business.id);
  if (error) return dbFail(error);
  await log(m, "Staff member deleted");
  return done("Staff member deleted. Their past actions stay in your history.");
}

async function linkFor(deviceId: string) {
  const token = randomBytes(24).toString("hex");
  const { error } = await serverDb().from("till_secrets").upsert({ device_id: deviceId, token_hash: sha256(token) });
  if (error) throw error;
  const path = `/till/connect/${token}`;
  return { url: `${await origin()}${path}`, qr: await QRCode.toString(`${await scanOrigin()}${path}`, { type: "svg", margin: 0 }) };
}
export type DeviceLink = Awaited<ReturnType<typeof linkFor>>;
export async function addDevice(data: FormData): Promise<Result<DeviceLink>> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const input = z.object({ name: z.string().trim().min(2, "Name this device.").max(60), branch_id: uuid }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  const { data: branch } = await (await userDb()).from("branches").select("id").eq("id", input.data.branch_id).eq("business_id", m.business.id).maybeSingle();
  if (!branch) return fail("Choose a branch.", { branch_id: "Choose a branch." });
  const { data: device, error } = await serverDb().from("till_devices").insert({ ...input.data, business_id: m.business.id }).select("id").single();
  if (error) return dbFail(error);
  await log(m, "Till device added", input.data.name);
  return done(undefined, await linkFor(device.id));
}
export async function renewDevice(id: string): Promise<Result<DeviceLink>> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const { data } = await (await userDb()).from("till_devices").select("id").eq("id", id).eq("business_id", m.business.id).is("revoked_at", null).maybeSingle();
  return data ? done(undefined, await linkFor(data.id)) : fail("We couldn’t find that device.");
}
export async function revokeDevice(id: string): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const { error } = await (await userDb()).from("till_devices").update({ revoked_at: new Date().toISOString() }).eq("id", id).eq("business_id", m.business.id);
  if (error) return dbFail(error);
  await log(m, "Till device disconnected");
  return done("Device disconnected.");
}

export async function saveManager(userId: string | null, data: FormData): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const rights = { can_edit: data.get("can_edit") === "on", can_reports: data.get("can_reports") === "on" };
  const db = serverDb();
  if (userId) {
    const { error } = await db.from("business_members").update(rights).eq("user_id", userId).eq("business_id", m.business.id).eq("role", "manager");
    if (error) return dbFail(error);
    await log(m, "Manager permissions changed");
    return done("Permissions saved.");
  }
  const input = z.object({ name: z.string().trim().min(2, "Enter their name.").max(80), email: z.email("Enter a valid email."), password: z.string().min(8, "Use at least 8 characters.").max(72) }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  const email = input.data.email.toLowerCase();
  const { data: made, error } = await db.auth.admin.createUser({ email, password: input.data.password, email_confirm: true });
  if (error || !made.user) return error?.code === "email_exists" ? fail("This email already has a PhirSay login.", { email: "This email already has a PhirSay login." }) : fail("We couldn’t create that login. Try a stronger password.");
  const { error: failed } = await db.from("business_members").insert({ business_id: m.business.id, user_id: made.user.id, name: input.data.name, email, role: "manager", ...rights });
  if (failed) { await db.auth.admin.deleteUser(made.user.id); return dbFail(failed); }
  await log(m, "Manager added", input.data.name);
  return done(`${input.data.name} can now log in.`);
}
export async function removeManager(userId: string): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const { data } = await serverDb().from("business_members").delete().eq("user_id", userId).eq("business_id", m.business.id).eq("role", "manager").select("name");
  if (!data?.length) return fail("We couldn’t find that manager.");
  await serverDb().auth.admin.deleteUser(userId);
  await log(m, "Manager removed", data[0]!.name);
  return done("Manager removed. They can’t log in any more.");
}

// ---------- settings ----------
export async function saveBusiness(data: FormData): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const phone = parsePhone(String(data.get("phone") ?? ""));
  const input = z.object({
    name: z.string().trim().min(2, "Enter your business name.").max(80), category: z.enum(categoryIds), area: text(80), about: text(400),
    website: z.union([z.literal("").transform(() => null), z.url({ protocol: /^https?$/, error: "Enter the full address, starting with https://" }).max(200)]),
    instagram: z.string().trim().transform((v) => v.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/.*$/, "") || null).refine((v) => !v || /^[\w.]{1,30}$/.test(v), "Enter your Instagram username."),
    slug: z.string().trim().toLowerCase().regex(/^[a-z0-9](?:[a-z0-9-]{1,48}[a-z0-9])$/, "Use 3 to 50 small letters, numbers and dashes."),
  }).safeParse(Object.fromEntries(data));
  const fields = { ...(input.success ? {} : fieldErrors(input.error.issues).fields), ...(phone.ok ? {} : { phone: phone.error }) };
  if (!input.success || !phone.ok) return fail("Check the form.", fields);
  const { error } = await (await userDb()).from("businesses").update({ ...input.data, phone: phone.e164, listed: data.get("listed") === "on" }).eq("id", m.business.id);
  if (error) return error.code === "23505" ? fail("Check the form.", { slug: "Another business already uses this address." }) : dbFail(error);
  await log(m, "Business details updated");
  return done("Business details saved.");
}
export async function saveLogo(data: FormData): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const file = data.get("logo");
  if (!(file instanceof File) || !file.size) return fail("Choose an image.", { logo: "Choose an image." });
  if (file.size > 4 * 1024 * 1024) return fail("Use an image under 4 MB.", { logo: "Use an image under 4 MB." });
  let image: Buffer;
  // Redrawing the picture makes it small and strips anything hidden inside the file.
  try { image = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 }).rotate().resize(512, 512, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer(); }
  catch { return fail("We couldn’t read that image.", { logo: "Use a PNG, JPG or WebP image." }); }
  const db = await userDb();
  const path = `${m.business.id}/${Date.now()}.png`;
  const { error } = await db.storage.from("logos").upload(path, image, { contentType: "image/png", cacheControl: "31536000" });
  if (error) { console.error("[logo]", error.message); return fail("The upload didn’t work. Please try again."); }
  const { error: failed } = await db.from("businesses").update({ logo_path: path }).eq("id", m.business.id);
  if (failed) return dbFail(failed);
  if (m.business.logo_path) await db.storage.from("logos").remove([m.business.logo_path]);
  return done("Logo updated.");
}
export async function removeLogo(): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const db = await userDb();
  const { error } = await db.from("businesses").update({ logo_path: null }).eq("id", m.business.id);
  if (error) return dbFail(error);
  if (m.business.logo_path) await db.storage.from("logos").remove([m.business.logo_path]);
  return done("Logo removed.");
}
export async function saveBranch(id: string | null, data: FormData): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const input = z.object({ name: z.string().trim().min(2, "Name this branch.").max(60), address: text(160), location: z.string().trim().refine((v) => !v || parsePlace(v), "Tap the map, or paste two numbers like 33.7205, 73.0563.") }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  const db = await userDb();
  const { location, ...rest } = input.data;
  const place = parsePlace(location) ?? { latitude: null, longitude: null };
  const { data: before } = id ? await db.from("branches").select("latitude, longitude").eq("id", id).eq("business_id", m.business.id).maybeSingle() : { data: null };
  const { error } = id ? await db.from("branches").update({ ...rest, ...place }).eq("id", id).eq("business_id", m.business.id) : await db.from("branches").insert({ ...rest, ...place, business_id: m.business.id });
  if (error) return dbFail(error);
  if ((before?.latitude ?? null) !== place.latitude || (before?.longitude ?? null) !== place.longitude) {
    const site = await origin();
    after(() => branchesMoved(m.business.id, site));
  }
  await log(m, id ? "Branch updated" : "Branch added", input.data.name);
  return done("Branch saved.");
}
export async function setBranchActive(id: string, active: boolean): Promise<Result> {
  const m = await allowed("owner");
  if (!m) return fail(noAccess);
  const { error } = await (await userDb()).from("branches").update({ active }).eq("id", id).eq("business_id", m.business.id);
  if (error) return dbFail(error);
  const site = await origin();
  after(() => branchesMoved(m.business.id, site));
  return done(active ? "Branch is open." : "Branch is closed.");
}
export async function changePassword(data: FormData): Promise<Result> {
  const m = await allowed("any");
  if (!m) return fail(noAccess);
  const input = z.object({ current: z.string().min(1, "Enter your current password."), password: z.string().min(8, "Use at least 8 characters.").max(72) }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  const db = await userDb();
  const { error: wrong } = await db.auth.signInWithPassword({ email: m.email, password: input.data.current });
  if (wrong) return fail("Check the form.", { current: "That isn’t your current password." });
  const { error } = await db.auth.updateUser({ password: input.data.password });
  return error ? fail(error.code === "same_password" ? "Choose a different password." : "Choose a stronger password.") : done("Password changed.");
}
