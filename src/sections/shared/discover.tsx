import { DiscoverGrid } from "@/components/product/discover-grid";

export function Discover({ search, title = "From your morning coffee to your next haircut", lead = "PhirSay is made for the places people return to. Browse by category to see how different businesses could reward you." }: { search?: boolean; title?: string; lead?: string }) {
  return (
    <section id="discover" className="section-y">
      <div className="shell">
        <div className="reveal mb-10">
          <h2 className="h-section max-w-[18ch]">{title}</h2>
          <p className="lead mt-5 max-w-[56ch] text-slate">{lead}</p>
        </div>
        <DiscoverGrid search={search} />
      </div>
    </section>
  );
}
