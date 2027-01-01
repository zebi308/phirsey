import "server-only";
import type { Query } from "@/components/app/parts";
import { addDays, formatDate, localDay } from "@/lib/format";
import type { Report } from "@/lib/report";
import { serverDb, userDb } from "./db";

export const ranges = [{ value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }, { value: "90", label: "Last 90 days" }, { value: "365", label: "Last 12 months" }];

/** Row level security and the report function both check that this person may see these numbers. */
export async function loadReport(businessId: string, all: Query) {
  const days = Number(ranges.find((r) => r.value === all.range)?.value ?? 30);
  const db = await userDb();
  const [{ data: branches }, { data: sub }] = await Promise.all([db.from("branches").select("id, name").eq("business_id", businessId).order("created_at"), serverDb().from("subscriptions").select("plan").eq("business_id", businessId).single()]);
  const branch = branches?.find((b) => b.id === all.branch)?.id;
  const to = localDay(), from = addDays(to, 1 - days);
  const { data, error } = await db.rpc("report", { p_business: businessId, p_from: from, p_to: to, ...(branch ? { p_branch: branch } : {}) });
  if (error) throw error;
  return { report: data as unknown as Report, query: { range: all.range && String(days), branch } as Query, plan: sub?.plan ?? "starter", branches: branches ?? [], from, to, label: `${formatDate(from)} to ${formatDate(to)}` };
}
