/**
 * Fake data for trying PhirSay out.
 *   npm run test:seed    creates two test businesses, an admin and customers with 60 days of visits
 *   npm run test:clean   removes exactly what the seed made, and nothing else
 * Everything uses @phirsay.test emails and +92300999xxxx numbers. Logins are written to .env.test.local.
 */
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { existsSync, rmSync, writeFileSync } from "node:fs";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const must = async (p) => { const { data, error } = await p; if (error) throw new Error(error.message); return data; };
const DOMAIN = "@phirsay.test";
const PHONE = "+92300999";

async function clean() {
  const { users } = await must(db.auth.admin.listUsers({ perPage: 1000 }));
  const mine = users.filter((u) => u.email?.endsWith(DOMAIN));
  const ids = mine.map((u) => u.id);
  const owned = ids.length ? await must(db.from("business_members").select("business_id").in("user_id", ids).eq("role", "owner")) : [];
  if (owned.length) await must(db.from("businesses").delete().in("id", owned.map((o) => o.business_id)));
  await must(db.from("customers").delete().like("phone", `${PHONE}%`));
  for (const u of mine) await must(db.auth.admin.deleteUser(u.id));
  if (existsSync(".env.test.local")) rmSync(".env.test.local");
  console.log(`Removed ${owned.length} test businesses and ${mine.length} test logins.`);
}

async function user(name) {
  const password = randomBytes(9).toString("base64url");
  const email = `${name}${DOMAIN}`;
  const { user } = await must(db.auth.admin.createUser({ email, password, email_confirm: true }));
  return { id: user.id, email, password };
}
async function seed() {
  await clean();
  const [owner, other, admin] = [await user("owner"), await user("other"), await user("admin")];
  await must(db.from("platform_admins").insert({ user_id: admin.id }));
  const shop = (u, contact, name, slug, category, plan) => must(db.rpc("register_business", { p_user: u.id, p_contact: contact, p_email: u.email, p_name: name, p_slug: slug, p_category: category, p_phone: "+923009990000", p_plan: plan, p_billing: "monthly", p_note: null }));
  const a = await shop(owner, "Test Owner", "Test Coffee House", "test-coffee-house", "coffee", "growth");
  await shop(other, "Other Owner", "Test Bakery", "test-bakery", "bakery", "starter");
  await must(db.rpc("approve_business", { p_business: a, p_actor: "seed" }));
  const [card] = await must(db.from("cards").select("id, goal, reward").eq("business_id", a));
  const [branch] = await must(db.from("branches").select("id").eq("business_id", a));
  const [qr] = await must(db.from("qr_codes").select("code").eq("business_id", a));
  const pin = String(1000 + (randomBytes(2).readUInt16BE() % 9000));
  const staff = await must(db.rpc("save_staff", { p_business: a, p_staff: null, p_name: "Maham", p_job: "Cashier", p_stamp: true, p_redeem: true, p_pin: pin }));
  const names = ["Ayesha Khan", "Bilal Ahmed", "Hina Raza", "Omar Siddiqui", "Sana Malik", "Hamza Tariq", "Zara Hussain", "Usman Ali", "Mahnoor Iqbal", "Danish Sheikh", "Fatima Noor", "Ali Haider", "Maryam Aslam", "Saad Qureshi", "Nida Farooq", "Kamran Javed", "Rabia Yousaf", "Faisal Mehmood", "Iqra Shah", "Taimoor Abbas", "Amna Rauf", "Junaid Akram", "Laiba Saleem", "Shahid Nawaz", "Komal Zafar", "Asad Mirza", "Sidra Batool", "Waqas Anwar"];
  const rows = [];
  for (const [i, name] of names.entries()) {
    const c = await must(db.rpc("create_customer", { p_phone: `${PHONE}${String(i).padStart(4, "0")}`, p_name: name, p_birthday: i % 3 ? `199${i % 10}-0${1 + (i % 9)}-1${i % 10}` : null, p_pin: pin }));
    const token = await must(db.rpc("join_card", { p_customer: c, p_card: card.id, p_branch: branch.id, p_consent: i % 4 !== 3 }));
    const [pass] = await must(db.from("passes").select("id, membership_id").eq("token", token));
    const first = 5 + ((i * 7) % 55), gap = 2 + (i % 6), stop = i % 5 === 4 ? 33 : 1;
    const visits = [];
    for (let d = first; d >= stop; d -= gap) visits.push(d);
    let stamps = 0;
    for (const d of visits) {
      const at = new Date(Date.now() - d * 86400000); at.setUTCHours(4 + ((i * 5 + d) % 12), (i * 13) % 60);
      let reward = null;
      if (++stamps === card.goal) { [reward] = await must(db.from("rewards").insert({ business_id: a, card_id: card.id, pass_id: pass.id, customer_id: c, title: card.reward, source: "card", earned_at: at.toISOString() }).select("id")); stamps = 0; }
      rows.push({ business_id: a, card_id: card.id, pass_id: pass.id, customer_id: c, branch_id: branch.id, staff_id: staff, kind: "stamp", stamps_delta: reward ? 1 - card.goal : 1, reward_id: reward?.id ?? null, local_day: new Date(at.getTime() + 5 * 3600000).toISOString().slice(0, 10), created_at: at.toISOString() });
    }
    const last = rows.at(-1);
    await must(db.from("passes").update({ stamps }).eq("id", pass.id));
    await must(db.from("memberships").update({ visits: visits.length, last_visit_at: visits.length ? last.created_at : null, joined_at: new Date(Date.now() - (first + 0.1) * 86400000).toISOString() }).eq("id", pass.membership_id));
  }
  await must(db.from("transactions").insert(rows));
  const phone = `0300999${"0000"}`;
  writeFileSync(".env.test.local", Object.entries({ TEST_OWNER_EMAIL: owner.email, TEST_OWNER_PASSWORD: owner.password, TEST_OTHER_EMAIL: other.email, TEST_OTHER_PASSWORD: other.password, TEST_ADMIN_EMAIL: admin.email, TEST_ADMIN_PASSWORD: admin.password, TEST_PIN: pin, TEST_CUSTOMER_PHONE: phone, TEST_QR: qr.code }).map(([k, v]) => `${k}=${v}`).join("\n") + "\n", { mode: 0o600 });
  console.log(`Made 2 test businesses, ${names.length} customers and ${rows.length} visits. Logins are in .env.test.local.`);
}
await (process.argv[2] === "clean" ? clean() : seed());
