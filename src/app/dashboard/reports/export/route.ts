import type { NextRequest } from "next/server";
import { csv, csvResponse } from "@/lib/csv";
import { getMember } from "@/lib/server/auth";
import { loadReport } from "@/lib/server/report";

export async function GET(request: NextRequest) {
  const m = await getMember();
  if (!m?.canReports) return new Response("You don’t have permission to download reports.", { status: 403 });
  const { report, from, to } = await loadReport(m.business.id, Object.fromEntries(request.nextUrl.searchParams));
  return csvResponse(`${m.business.slug}-report-${from}-to-${to}`, csv([["Day", "Visits", "New members"], ...report.daily.map((d) => [d.day, d.visits, d.joined])]));
}
