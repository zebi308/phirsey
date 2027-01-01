import type { ReactNode } from "react";
import { AppShell } from "@/components/app/shell";
import { requireAdmin } from "@/lib/server/auth";

export const metadata = { title: { default: "Admin", template: "%s | PhirSay admin" }, robots: { index: false } };
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return <AppShell title="PhirSay admin" name={user.email ?? "Admin"} role="Admin" items={[{ href: "/admin", label: "Businesses", icon: "businesses" }, { href: "/admin/payments", label: "Payments", icon: "payments" }, { href: "/admin/customers", label: "Customer help", icon: "customers" }, { href: "/admin/settings", label: "Settings", icon: "settings" }]}>{children}</AppShell>;
}
