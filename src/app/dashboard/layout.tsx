import type { ReactNode } from "react";
import { Notice } from "@/components/app/parts";
import { AppShell, type NavItem } from "@/components/app/shell";
import { ButtonLink } from "@/components/ui/button";
import { formatDate, plural } from "@/lib/format";
import { requireMember } from "@/lib/server/auth";
import { serverDb } from "@/lib/server/db";

export const metadata = { title: { default: "Dashboard", template: "%s | PhirSay" }, robots: { index: false } };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const m = await requireMember();
  const items: NavItem[] = [
    { href: "/dashboard", label: "Overview", icon: "home" }, { href: "/dashboard/till", label: "Till", icon: "scan" }, { href: "/dashboard/customers", label: "Customers", icon: "customers" },
    { href: "/dashboard/cards", label: "Cards", icon: "cards" }, { href: "/dashboard/qr", label: "QR codes", icon: "qr" }, { href: "/dashboard/rewards", label: "Rewards", icon: "rewards" }, { href: "/dashboard/messages", label: "Messages", icon: "messages" },
    ...(m.canReports ? [{ href: "/dashboard/reports", label: "Reports", icon: "reports" } as const] : []), { href: "/dashboard/activity", label: "Activity", icon: "activity" },
    ...(m.isOwner ? [{ href: "/dashboard/team", label: "Team", icon: "team" } as const] : []), { href: "/dashboard/settings", label: "Settings", icon: "settings" }, ...(m.isOwner ? [{ href: "/dashboard/billing", label: "Billing", icon: "billing" } as const] : []),
  ];
  const { data: sub } = await serverDb().from("subscriptions").select("trial_ends_at, period_ends_at").eq("business_id", m.business.id).single();
  const daysLeft = Math.ceil((Date.parse(sub?.trial_ends_at ?? "") - new Date().getTime()) / 86400000);
  const pay = m.isOwner && <ButtonLink href="/dashboard/billing" size="sm">Go to billing</ButtonLink>;
  return (
    <AppShell title={m.business.name} items={items} name={m.name} role={m.isOwner ? "Owner" : "Manager"}>
      <div className="mb-6 empty:hidden print:hidden">
        {m.access === "pending" && <Notice><strong>We’re reviewing your business.</strong> Set up your card, staff and QR code now. Customers can join, and your 14-day trial starts, once we approve it.</Notice>}
        {m.access === "trial" && daysLeft <= 7 && <Notice action={pay}><strong>{daysLeft <= 1 ? "Your free trial ends today." : `Your free trial ends in ${plural(daysLeft, "day")}.`}</strong> Choose a plan to keep your till running.</Notice>}
        {m.access === "grace" && <Notice action={pay}><strong>Your plan ended on {formatDate(sub?.period_ends_at ?? null)}.</strong> Everything keeps working for 7 days so you have time to renew.</Notice>}
        {m.access === "expired" && <Notice tone="dark" action={pay}><strong>Your programme is paused.</strong> Nothing has been deleted. Stamps, sign-ups and messages start again as soon as you renew.</Notice>}
        {(m.access === "suspended" || m.access === "closed") && <Notice tone="dark"><strong>This account is {m.access}.</strong> Please contact PhirSay.</Notice>}
      </div>
      {children}
    </AppShell>
  );
}
