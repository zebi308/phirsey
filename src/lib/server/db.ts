import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** False until the Supabase settings are in place, so the marketing site still works without them. */
export const isConfigured = Boolean(url && anon && process.env.SUPABASE_SERVICE_ROLE_KEY);

function need(value: string | undefined, name: string) {
  if (!value) throw new Error(`${name} is not set. See docs/SETUP.md.`);
  return value;
}

/** Failed reads are easy to mistake for "nothing there", so each one is logged. */
const logged: typeof fetch = async (input, init) => {
  const response = await fetch(input, init);
  const address = input instanceof Request ? input.url : String(input);
  if (!response.ok && response.status !== 416 && address.includes("/rest/")) console.error("[database]", response.status, new URL(address).pathname, init?.method === "HEAD" ? "" : (await response.clone().text()).slice(0, 300));
  return response;
};

/** Acts as the signed-in person. Row level security decides what they can reach. */
export async function userDb() {
  const store = await cookies();
  return createServerClient<Database>(need(url, "NEXT_PUBLIC_SUPABASE_URL"), need(anon, "NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    global: { fetch: logged },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* Pages can't set cookies. The proxy refreshes them instead. */ }
      },
    },
  });
}

let service: ReturnType<typeof createClient<Database>> | undefined;
/** Full access. Only use after checking who is asking and that the record belongs to them. */
export function serverDb() {
  service ??= createClient<Database>(need(url, "NEXT_PUBLIC_SUPABASE_URL"), need(process.env.SUPABASE_SERVICE_ROLE_KEY, "SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: logged } });
  return service;
}
