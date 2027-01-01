import { PageHead } from "@/components/app/parts";
import { Till } from "@/components/app/till";
import { isOpen, requireMember } from "@/lib/server/auth";

export const metadata = { title: "Till" };
export default async function DashboardTill() {
  const m = await requireMember();
  return <><PageHead title="Till" text="Scan a customer’s card, or type the code under it." />{isOpen(m.access) ? <Till mode="dashboard" canStamp canRedeem /> : <p className="leaf-md bg-white p-6 ring-1 ring-silver-200">The till opens when your business is approved and your plan is active.</p>}</>;
}
