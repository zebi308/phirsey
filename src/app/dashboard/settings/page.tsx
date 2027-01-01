import { ActionForm, AreaField, CheckField, RunButton, SelectField, TextField } from "@/components/app/feedback";
import { Badge, PageHead, Panel } from "@/components/app/parts";
import { BranchForm } from "@/components/app/team-tools";
import { categories } from "@/data/businesses";
import { requireMember } from "@/lib/server/auth";
import { userDb } from "@/lib/server/db";
import { logoUrl } from "@/lib/server/pass";
import { origin } from "@/lib/server/request";
import { changePassword, removeLogo, saveBusiness, saveLogo, setBranchActive } from "../actions";

export const metadata = { title: "Settings" };
export default async function Settings() {
  const m = await requireMember();
  const b = m.business;
  const { data: branches } = await (await userDb()).from("branches").select("*").eq("business_id", b.id).order("created_at");
  const logo = logoUrl(b.logo_path);
  return (
    <>
      <PageHead title="Settings" />
      <div className="grid grid-cols-1 gap-5">
        {m.isOwner && (
          <>
            <Panel title="Business details" text="Customers see these on your card and your page.">
              <ActionForm action={saveBusiness} submit="Save details" className="sm:grid-cols-2 [&>*:nth-last-child(-n+4)]:sm:col-span-2">
                <TextField name="name" label="Business name" defaultValue={b.name} /><SelectField name="category" label="Type" defaultValue={b.category}>{categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</SelectField>
                <TextField name="phone" label="Phone or WhatsApp" type="tel" defaultValue={b.phone ?? ""} /><TextField name="area" label="Area" optional defaultValue={b.area ?? ""} placeholder="F-7, Islamabad" />
                <TextField name="website" label="Website" optional type="url" defaultValue={b.website ?? ""} placeholder="https://" /><TextField name="instagram" label="Instagram" optional defaultValue={b.instagram ?? ""} placeholder="@yourshop" />
                <TextField name="slug" label="Your page address" defaultValue={b.slug} hint={`${(await origin()).replace(/^https?:\/\//, "")}/b/${b.slug}`} />
                <AreaField name="about" label="About" optional maxLength={400} defaultValue={b.about ?? ""} />
                <CheckField name="listed" label="Show my business in PhirSay’s list of places" defaultChecked={b.listed} />
              </ActionForm>
            </Panel>
            <Panel title="Logo" text="Shown on cards and print kits. A square image works best.">
              <div className="flex flex-wrap items-start gap-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {logo ? <div className="grid justify-items-center gap-2"><img src={logo} alt="Your logo" className="leaf-sm size-28 object-contain ring-1 ring-silver-200" /><RunButton action={removeLogo}>Remove</RunButton></div> : <div aria-hidden className="leaf-sm size-28 border-2 border-dashed border-silver" />}
                <ActionForm action={saveLogo} submit="Upload" submitting="Uploading" className="flex-1 basis-64"><TextField name="logo" label="Choose an image" type="file" accept="image/png,image/jpeg,image/webp" hint="PNG, JPG or WebP, up to 4 MB." className="!py-3" /></ActionForm>
              </div>
            </Panel>
            <Panel title="Branches" text="Mark each one on the map so wallet cards can appear when customers are nearby." action={<BranchForm />}><ul className="divide-y divide-silver-200 border-y border-silver-200">{branches?.map((x) => <li key={x.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-bold">{x.name} {!x.active && <Badge>Closed</Badge>}</p>{x.address && <p className="text-sm text-slate">{x.address}</p>}<p className="text-sm text-slate">{x.latitude === null ? "Not on the map yet" : "On the map"}</p></div><div className="flex gap-2"><BranchForm branch={x} /><RunButton action={setBranchActive.bind(null, x.id, !x.active)}>{x.active ? "Close" : "Open"}</RunButton></div></li>)}</ul></Panel>
          </>
        )}
        <Panel title="Your login" text={m.email}><ActionForm action={changePassword} submit="Change password" className="max-w-md"><TextField name="current" label="Current password" type="password" autoComplete="current-password" /><TextField name="password" label="New password" type="password" autoComplete="new-password" hint="At least 8 characters." /></ActionForm></Panel>
      </div>
    </>
  );
}
