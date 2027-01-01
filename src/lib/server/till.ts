import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { getMember, type Access } from "./auth";
import { serverDb } from "./db";
import { sha256 } from "./request";

export const TILL_COOKIE = "phirsay_till";
export type TillMode = "device" | "dashboard";

export const getDevice = cache(async () => {
  const token = (await cookies()).get(TILL_COOKIE)?.value;
  if (!token) return null;
  const { data } = await serverDb().from("till_secrets").select("device:till_devices!inner(id, name, business_id, branch_id, staff_until, revoked_at, staff(id, name, can_stamp, can_redeem, active), branch:branches(name), business:businesses!inner(name))").eq("token_hash", sha256(token)).maybeSingle();
  return data && !data.device.revoked_at ? data.device : null;
});

/** Who is at the till: an owner or manager in the dashboard, or a staff member on a connected device. */
export async function getOperator(mode: TillMode) {
  if (mode === "dashboard") {
    const m = await getMember();
    return m && { businessId: m.business.id, branchId: null, staffId: null, userId: m.userId, canStamp: true, canRedeem: true, name: m.name };
  }
  const d = await getDevice();
  if (!d?.staff?.active || !d.staff_until || Date.parse(d.staff_until) < Date.now()) return null;
  return { businessId: d.business_id, branchId: d.branch_id, staffId: d.staff.id, userId: null, canStamp: d.staff.can_stamp, canRedeem: d.staff.can_redeem, name: d.staff.name };
}
export type Operator = NonNullable<Awaited<ReturnType<typeof getOperator>>>;
export const accessOf = async (businessId: string) => ((await serverDb().rpc("business_access", { p_business: businessId })).data ?? "expired") as Access;
