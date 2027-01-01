import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { userDb } from "./db";

export type Access = "pending" | "suspended" | "closed" | "trial" | "paid" | "grace" | "expired";

export const getUser = cache(async () => (await (await userDb()).auth.getUser()).data.user);

export const isAdmin = cache(async () => {
  const user = await getUser();
  if (!user) return false;
  const { data } = await (await userDb()).from("platform_admins").select("user_id").maybeSingle();
  return Boolean(data);
});

/** The signed-in person, their business and what they may do there. */
export const getMember = cache(async () => {
  const user = await getUser();
  if (!user) return null;
  const db = await userDb();
  const { data } = await db.from("business_members").select("name, email, role, can_edit, can_reports, business:businesses!inner(*)").eq("user_id", user.id).order("created_at").limit(1).maybeSingle();
  if (!data) return null;
  const { data: access } = await db.rpc("business_access", { p_business: data.business.id });
  const owner = data.role === "owner";
  return { userId: user.id, name: data.name, email: data.email, role: data.role as "owner" | "manager", business: data.business, access: (access ?? "expired") as Access, isOwner: owner, canEdit: owner || data.can_edit, canReports: owner || data.can_reports };
});
export type Member = NonNullable<Awaited<ReturnType<typeof getMember>>>;
export const isOpen = (access: Access) => access === "trial" || access === "paid" || access === "grace";

export async function requireMember() {
  const member = await getMember();
  if (member) return member;
  if (!(await getUser())) redirect("/login");
  redirect((await isAdmin()) ? "/admin" : "/login?problem=no-business");
}
export async function requireAdmin() {
  const user = await getUser();
  if (!user) redirect("/login");
  if (!(await isAdmin())) redirect("/dashboard");
  return user;
}
