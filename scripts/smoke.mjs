/** Opens every page as each kind of user and checks who can see what.  Run with the app running: npm run test:smoke */
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

const site = process.env.TEST_SITE ?? "http://localhost:3000";
const env = process.env;
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
async function login(email, password) {
  const jar = new Map();
  const db = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (l) => l.forEach(({ name, value }) => (value ? jar.set(name, value) : jar.delete(name))) } });
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
}
let bad = 0, good = 0;
const check = (ok, name, extra = "") => { if (ok) good++; else { bad++; console.log("FAIL", name, extra); } };
/** want: a status code, or a path it should redirect to. */
async function open(who, cookie, path, want = 200, has) {
  const r = await fetch(site + path, { headers: { cookie }, redirect: "manual", signal: AbortSignal.timeout(50000) });
  const body = await r.text();
  const to = r.headers.get("location") ?? /NEXT_REDIRECT;\w+;([^;]+);/.exec(body)?.[1] ?? "";
  const broken = body.includes("This page didn’t load") || /"digest":"\d+/.test(body) || (r.status === 200 && body.includes('data-dgst="NEXT_HTTP_ERROR'));
  // Dashboard pages start streaming before we know a record is missing, so "not found" arrives in the page with status 200.
  if (want === 404 && who === "other") check(body.includes("NEXT_HTTP_ERROR_FALLBACK;404") && !/Ayesha Khan|Test Coffee House/.test(body), `${who} ${path}`, "should say not found and show nothing from the other shop");
  else if (typeof want === "string") check(to.replace(site, "").startsWith(want), `${who} ${path}`, `wanted redirect to ${want}, got ${r.status} ${to}`);
  else check(r.status === want && !(want === 200 && (broken || to)) && (!has || body.includes(has)), `${who} ${path}`, `${r.status} ${to} ${broken ? "error on page" : ""} ${has && !body.includes(has) ? `missing "${has}"` : ""}`);
}
const one = async (q) => (await q).data;
const [owner, other, boss] = await Promise.all([login(env.TEST_OWNER_EMAIL, env.TEST_OWNER_PASSWORD), login(env.TEST_OTHER_EMAIL, env.TEST_OTHER_PASSWORD), login(env.TEST_ADMIN_EMAIL, env.TEST_ADMIN_PASSWORD)]);
const shop = await one(admin.from("businesses").select("id").eq("slug", "test-coffee-house").single());
const [member, card, qr, pass] = await Promise.all([one(admin.from("memberships").select("id").eq("business_id", shop.id).limit(1).single()), one(admin.from("cards").select("id").eq("business_id", shop.id).limit(1).single()), one(admin.from("qr_codes").select("id, code").eq("business_id", shop.id).limit(1).single()), one(admin.from("passes").select("token").eq("business_id", shop.id).limit(1).single())]);
// A manager with no extra permissions, made for this run and removed at the end.
await admin.auth.admin.listUsers({ perPage: 1000 }).then(({ data }) => Promise.all(data.users.filter((u) => u.email === "smoke-manager@phirsay.test").map((u) => admin.auth.admin.deleteUser(u.id))));
const pass1 = crypto.randomUUID();
const helper = (await admin.auth.admin.createUser({ email: "smoke-manager@phirsay.test", password: pass1, email_confirm: true })).data.user;
await admin.from("business_members").insert({ business_id: shop.id, user_id: helper.id, name: "Smoke", email: helper.email, role: "manager", can_edit: false, can_reports: false });
const manager = await login(helper.email, pass1);
const jobs = [
  ...["", "/till", "/customers", `/customers/${member.id}`, "/cards", `/cards/${card.id}`, "/qr", "/rewards", "/messages", "/activity", "/settings"].map((p) => ["manager", manager, `/dashboard${p}`]),
  ["manager", manager, "/dashboard/customers/export", 403], ["manager", manager, "/dashboard/reports/export", 403], ["manager", manager, "/dashboard/reports", "/dashboard"], ["manager", manager, "/dashboard/team", "/dashboard"], ["manager", manager, "/dashboard/billing", "/dashboard"], ["manager", manager, "/dashboard/cards/new", "/dashboard/cards"], ["manager", manager, "/admin", "/dashboard"],
  ...["/", "/how-it-works", "/for-customers", "/for-businesses", "/pricing", "/about", "/contact", "/privacy", "/terms", "/join", "/register", "/login", "/forgot-password", "/till", "/b/test-coffee-house", `/c/${qr.code}`, `/card/${pass.token}`, "/manifest.webmanifest", "/sitemap.xml", "/robots.txt"].map((p) => ["visitor", "", p]),
  ["visitor", "", "/c/nope", 200, "isn’t in use"], ["visitor", "", `/card/${"0".repeat(32)}`, 404], ["visitor", "", "/b/nope", 404], ["visitor", "", "/b/test-bakery", 404], ["visitor", "", "/dashboard", "/login"], ["visitor", "", "/admin", "/login"], ["visitor", "", "/dashboard/customers/export", "/login"], ["visitor", "", "/api/wallet/apple/x", 404],
  ...["", "/till", "/customers", "/customers?q=Ayesha&segment=regular&sort=visits", `/customers?q=${encodeURIComponent('",)(%')}`, "/customers?page=99", `/customers/${member.id}`, "/customers/export", "/cards", "/cards/new", `/cards/${card.id}`, "/qr", `/qr/${qr.id}`, `/qr/${qr.id}?kind=counter`, `/qr/${qr.id}?kind=stickers`, "/rewards", "/rewards?status=redeemed", "/rewards?status=expired&source=card", "/messages", "/reports", "/reports?range=7", "/reports?range=365", "/reports/export", "/activity", "/activity?kind=stamp", "/activity?view=account", "/team", "/settings", "/billing"].map((p) => ["owner", owner, `/dashboard${p}`]),
  ["owner", owner, "/admin", "/dashboard"], ["owner", owner, "/dashboard/customers", 200, "Ayesha Khan"],
  ["other", other, `/dashboard/customers/${member.id}`, 404], ["other", other, `/dashboard/cards/${card.id}`, 404], ["other", other, `/dashboard/qr/${qr.id}`, 404], ["other", other, "/dashboard", 200, "reviewing your business"], ["other", other, `/admin/${shop.id}`, "/dashboard"], ["other", other, "/dashboard/reports", 200, "Growth plan"],
  ...["", "?status=pending", `/${shop.id}`, "/payments", "/payments?status=paid", "/customers", "/settings"].map((p) => ["admin", boss, `/admin${p}`]), ["admin", boss, "/dashboard", "/admin"],
];
// A few at a time, so the development server isn't flooded.
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift()); ) await open(...j).catch((e) => check(false, `${j[0]} ${j[2]}`, e.message)); }));
const cron = await fetch(`${site}/api/cron`, { method: "POST" }); check(cron.status === 401, "cron without the secret", cron.status);
const tick = await fetch(`${site}/api/cron`, { method: "POST", headers: { authorization: `Bearer ${env.CRON_SECRET}` } }); check(tick.status === 200, "cron with the secret", tick.status);
await admin.auth.admin.deleteUser(helper.id);
console.log(`${good} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
