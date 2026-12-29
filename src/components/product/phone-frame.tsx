import clsx from "clsx";
import type { ReactNode } from "react";

export function PhoneFrame({ children, label, className, screenClassName }: { children: ReactNode; label: string; className?: string; screenClassName?: string }) {
  return (
    <figure aria-label={label} className={clsx("relative w-[min(300px,calc(100vw-2.5rem))] shrink-0 rounded-[50px] bg-[#1d1d21] p-[9px] shadow-phone ring-1 ring-white/20", className)}>
      <span aria-hidden className="absolute -right-[3px] top-36 h-16 w-[3px] rounded-r bg-[#37373d]" />
      <span aria-hidden className="absolute -left-[3px] top-28 h-10 w-[3px] rounded-l bg-[#37373d]" />
      <div className={clsx("relative flex h-[590px] flex-col overflow-clip rounded-[42px] bg-white text-ink", screenClassName)}>
        <div aria-hidden className="flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-xs font-bold">
          <span>9:41</span>
          <span className="absolute left-1/2 top-2.5 h-6 w-20 -translate-x-1/2 rounded-full bg-black" />
          <span className="flex h-3 w-6 items-center rounded-[4px] border-[1.5px] border-current p-px opacity-80"><span className="h-full w-3/4 rounded-[1.5px] bg-current" /></span>
        </div>
        {children}
      </div>
    </figure>
  );
}
