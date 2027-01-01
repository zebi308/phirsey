import type { ReactNode } from "react";
import { ToastProvider } from "@/components/app/feedback";

export const metadata = { title: "Till", robots: { index: false }, referrer: "no-referrer" as const };
export default function TillLayout({ children }: { children: ReactNode }) { return <ToastProvider><div className="min-h-dvh bg-silver-50">{children}</div></ToastProvider>; }
