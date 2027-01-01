"use client";

import { useState } from "react";
import { addDevice, renewDevice, saveBranch, saveManager, saveStaff, type DeviceLink } from "@/app/dashboard/actions";
import { ActionForm, CheckField, CopyButton, Modal, ModalButton, SelectField, TextField, useRun } from "./feedback";
import { Button } from "@/components/ui/button";
import { PlacePicker } from "./place-picker";

type Staff = { id: string; name: string; job: string | null; can_stamp: boolean; can_redeem: boolean };
export function StaffForm({ staff }: { staff?: Staff }) {
  return (
    <ModalButton size="sm" variant={staff ? "outline" : "primary"} label={staff ? "Edit" : "Add staff"} title={staff ? `Edit ${staff.name}` : "Add staff"}>
      {(close) => (
        <ActionForm action={saveStaff.bind(null, staff?.id ?? null)} submit={staff ? "Save" : "Add"} onDone={close}>
          <TextField name="name" label="Name" defaultValue={staff?.name} maxLength={60} /><TextField name="job" label="Job" optional defaultValue={staff?.job ?? ""} placeholder="Cashier" maxLength={40} />
          <TextField name="pin" label={staff ? "New PIN" : "4-digit PIN"} optional={Boolean(staff)} inputMode="numeric" maxLength={4} autoComplete="off" hint={staff ? "Leave empty to keep their PIN." : "They type this at the till. Tell it to them in private."} className="max-w-40" />
          <CheckField name="can_stamp" label="Can add stamps and points" defaultChecked={staff?.can_stamp ?? true} /><CheckField name="can_redeem" label="Can give rewards and use coupons" defaultChecked={staff?.can_redeem ?? false} />
        </ActionForm>
      )}
    </ModalButton>
  );
}
type Manager = { user_id: string; name: string; can_edit: boolean; can_reports: boolean };
export function ManagerForm({ manager }: { manager?: Manager }) {
  return (
    <ModalButton size="sm" variant={manager ? "outline" : "primary"} label={manager ? "Permissions" : "Add manager"} title={manager ? `${manager.name}’s permissions` : "Add a manager"}>
      {(close) => (
        <ActionForm action={saveManager.bind(null, manager?.user_id ?? null)} submit={manager ? "Save" : "Add"} onDone={close}>
          {!manager && <><TextField name="name" label="Name" autoComplete="off" /><TextField name="email" label="Email" type="email" autoComplete="off" /><TextField name="password" label="First password" type="text" autoComplete="off" hint="At least 8 characters. Share it with them in private. They can change it in Settings." /></>}
          <p className="text-slate">Managers can use the till and see customers.</p>
          <CheckField name="can_edit" label="Can edit cards and send messages" defaultChecked={manager?.can_edit} /><CheckField name="can_reports" label="Can see reports" defaultChecked={manager?.can_reports ?? true} />
        </ActionForm>
      )}
    </ModalButton>
  );
}
function Link({ link }: { link: DeviceLink }) {
  return <div className="text-center"><p className="text-slate">On the phone or tablet at your counter, scan this with the camera and tap Connect.</p><div role="img" aria-label="QR code to connect the device" className="mx-auto my-5 w-52 [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: link.qr }} /><CopyButton text={link.url} /><p className="mt-4 text-sm text-slate">The link works once. Don’t share it with anyone else.</p></div>;
}
export function AddDevice({ branches }: { branches: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState<DeviceLink | null>(null);
  const close = () => { setOpen(false); setLink(null); };
  return (
    <><Button size="sm" onClick={() => setOpen(true)}>Add till device</Button>
      <Modal open={open} onClose={close} title={link ? "Connect your device" : "Add a till device"}>
        {link ? <Link link={link} /> : <ActionForm action={addDevice} submit="Get the link" onDone={(d) => d && setLink(d)}><TextField name="name" label="Device name" placeholder="Counter tablet" maxLength={60} /><SelectField name="branch_id" label="Branch">{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</SelectField></ActionForm>}
      </Modal></>
  );
}
export function NewDeviceLink({ id }: { id: string }) {
  const [link, setLink] = useState<DeviceLink | null>(null);
  const [pending, run] = useRun();
  return <><Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => renewDevice(id), (d) => d && setLink(d))}>New link</Button><Modal open={Boolean(link)} onClose={() => setLink(null)} title="Connect your device">{link && <Link link={link} />}</Modal></>;
}
export function BranchForm({ branch }: { branch?: { id: string; name: string; address: string | null; latitude: number | null; longitude: number | null } }) {
  return <ModalButton size="sm" variant="outline" label={branch ? "Edit" : "Add branch"} title={branch ? "Edit branch" : "Add a branch"}>{(close) => <ActionForm action={saveBranch.bind(null, branch?.id ?? null)} submit="Save" onDone={close}><TextField name="name" label="Branch name" defaultValue={branch?.name} placeholder="F-7 Markaz" maxLength={60} /><TextField name="address" label="Address" optional defaultValue={branch?.address ?? ""} maxLength={160} /><PlacePicker start={branch?.latitude != null && branch.longitude != null ? { latitude: branch.latitude, longitude: branch.longitude } : null} /></ActionForm>}</ModalButton>;
}
