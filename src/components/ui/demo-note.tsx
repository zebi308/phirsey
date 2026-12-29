import clsx from "clsx";
import type { ReactNode } from "react";

/** Marks product previews so nobody mistakes them for live functionality. */
export function DemoNote({ children, dark = false, className }: { children: ReactNode; dark?: boolean; className?: string }) {
  return <p className={clsx("text-sm leading-relaxed", dark ? "text-mist" : "text-slate", className)}>{children}</p>;
}
