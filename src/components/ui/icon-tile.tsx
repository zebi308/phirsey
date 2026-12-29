import clsx from "clsx";
import type { LucideIcon } from "lucide-react";

export function IconTile({ icon: Icon, dark = false, className }: { icon: LucideIcon; dark?: boolean; className?: string }) {
  return (
    <span className={clsx("leaf-dot grid size-12 shrink-0 place-items-center", dark ? "bg-burgundy text-white" : "bg-burgundy-100 text-burgundy", className)}>
      <Icon aria-hidden className="size-5.5" strokeWidth={2} />
    </span>
  );
}
