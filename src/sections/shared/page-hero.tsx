import type { ReactNode } from "react";

export function PageHero({ title, lead, actions, aside }: { title: ReactNode; lead: ReactNode; actions?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="overflow-clip bg-ink text-white">
      <div className={aside ? "shell grid items-center gap-14 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28" : "shell pb-20 pt-14 sm:pb-24 sm:pt-20"}>
        <div>
          <h1 className="h-page max-w-[15ch]">{title}</h1>
          <p className="lead mt-6 max-w-[54ch] text-silver">{lead}</p>
          {actions && <div className="mt-9 flex flex-wrap gap-3">{actions}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}
