/** Creates (or promotes) a PhirSay admin login.  Run: npm run admin:create */
import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline/promises";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const ask = createInterface({ input: process.stdin, output: process.stdout });
const email = (await ask.question("Admin email: ")).trim().toLowerCase();
let id;
const { data: list, error: listError } = await db.auth.admin.listUsers({ perPage: 1000 });
if (listError) throw listError;
id = list.users.find((u) => u.email === email)?.id;
if (id) console.log("That login exists already, so its password stays the same.");
else {
  const password = await ask.question("Choose a password (8 or more characters): ");
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) { console.error(error.message); process.exit(1); }
  id = data.user.id;
}
ask.close();
const { error } = await db.from("platform_admins").upsert({ user_id: id });
console.log(error ? error.message : "Done. Log in at /login to open the admin area.");
