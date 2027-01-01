import { Download } from "lucide-react";
import Link from "next/link";
import { Notice, Badge, Empty, FilterSelect, Filters, PageHead, Pager, Panel, SortLink, Table, pageOf, withQuery, type Query } from "@/components/app/parts";
import { ButtonLink } from "@/components/ui/button";
import { segmentLabel, segments } from "@/lib/cards";
import { ago, formatDate, plural, showPhone } from "@/lib/format";
import { requireMember } from "@/lib/server/auth";
import { customerQuery } from "@/lib/server/customers";
import { userDb } from "@/lib/server/db";

export const metadata = { title: "Customers" };
const size = 25;
const path = "/dashboard/customers";
const segmentTone = { regular: "brand", active: "dark", new: "soft", at_risk: "plain", lost: "plain" } as const;

export default async function Customers({ searchParams }: { searchParams: Promise<Query> }) {
  const m = await requireMember();
  const all = await searchParams;
  const q: Query = { q: all.q, segment: all.segment, offers: all.offers, reward: all.reward, tag: all.tag, sort: all.sort, dir: all.dir };
  const page = pageOf(all.page);
  const { data, count, error } = await customerQuery(await userDb(), m.business.id, q).range((page - 1) * size, page * size - 1);
  if (error && error.code !== "PGRST103") throw error;
  const filtered = Object.values(q).some(Boolean);
  return (
    <>
      <PageHead title="Customers" text="Everyone who holds one of your cards." action={m.isOwner && Boolean(count) && <ButtonLink href={withQuery("/dashboard/customers/export", q, {})} prefetch={false} size="sm" variant="outline"><Download aria-hidden className="size-4" />Download CSV</ButtonLink>} />
      {all.removed && <div className="mb-5" role="status"><Notice>Customer removed. Their details at your business are deleted.</Notice></div>}
      <Panel>
        <Filters path={path} query={q} search="Search by name or number">
          <FilterSelect name="segment" label="Group" value={q.segment} options={[{ value: "", label: "Everyone" }, ...segments.map((s) => ({ value: s.id, label: s.label }))]} />
          <FilterSelect name="reward" label="Rewards" value={q.reward} options={[{ value: "", label: "Any" }, { value: "yes", label: "Reward ready" }]} />
          <FilterSelect name="offers" label="Offers" value={q.offers} options={[{ value: "", label: "Any" }, { value: "yes", label: "Said yes to offers" }]} />
          {q.tag && <input type="hidden" name="tag" value={q.tag} />}
        </Filters>
        {q.tag && <p className="mb-4">Tagged <Badge tone="soft">{q.tag}</Badge></p>}
        {!data?.length ? <Empty title={filtered ? "No one matches that" : "No customers yet"} text={filtered ? "Try a different name, number or group." : "Put your QR code on the counter. People appear here as soon as they join."} action={!filtered && <ButtonLink href="/dashboard/qr" size="sm">Get your QR code</ButtonLink>} /> : (
          <Table label="Customers" head={[<SortLink key="n" path={path} query={q} field="name">Name</SortLink>, "Group", <SortLink key="v" path={path} query={q} field="visits">Visits</SortLink>, <SortLink key="l" path={path} query={q} field="last_visit_at">Last visit</SortLink>, <SortLink key="j" path={path} query={q} field="joined_at">Joined</SortLink>]}>
            {data.map((c) => <tr key={c.id}><td><Link href={`${path}/${c.id}`} className="font-bold hover:text-burgundy">{c.name}</Link><span className="block text-sm text-slate">{showPhone(c.phone)}{Boolean(c.rewards_ready) && `, ${plural(c.rewards_ready!, "reward")} ready`}</span></td><td><Badge tone={segmentTone[c.segment as keyof typeof segmentTone]}>{segmentLabel(c.segment)}</Badge></td><td className="tabular-nums">{c.visits}</td><td className="text-slate">{ago(c.last_visit_at)}</td><td className="text-slate">{formatDate(c.joined_at)}</td></tr>)}
          </Table>
        )}
        <Pager path={path} query={q} page={page} size={size} total={count ?? 0} />
      </Panel>
    </>
  );
}
