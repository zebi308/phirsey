"use client";

import clsx from "clsx";
import { CircleAlert, CircleCheck, LoaderCircle, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, useTransition, type ComponentProps, type ReactNode } from "react";
import type { Result } from "@/lib/result";
import { Button } from "@/components/ui/button";
import { Field as BaseField, controlClass, describedBy } from "@/components/ui/fields";

type Toast = { id: number; text: string; bad: boolean };
const ToastContext = createContext<(text: string, bad?: boolean) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const next = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const show = useCallback((text: string, bad = false) => {
    const id = ++next.current;
    setList((l) => [...l.slice(-2), { id, text, bad }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), bad ? 8000 : 4500);
  }, []);
  // A popover sits above open dialogs, so messages are never hidden behind one.
  useEffect(() => {
    const el = box.current;
    if (!el?.showPopover) return;
    if (el.matches(":popover-open")) el.hidePopover();
    if (list.length) el.showPopover();
  }, [list]);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div ref={box} popover="manual" role="status" aria-live="polite" className="fixed inset-x-4 bottom-4 top-auto m-0 mx-auto w-auto max-w-md bg-transparent p-0 print:hidden">
        <div className="grid gap-2">
          {list.map((t) => (
            <div key={t.id} className={clsx("leaf-sm flex items-start gap-3 p-4 font-medium text-white shadow-lift", t.bad ? "bg-burgundy" : "bg-ink")}>
              {t.bad ? <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" /> : <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0" />}
              <span className="flex-1">{t.text}</span>
              <button type="button" aria-label="Dismiss" onClick={() => setList((l) => l.filter((x) => x.id !== t.id))} className="-m-2 grid size-9 place-items-center"><X aria-hidden className="size-4" /></button>
            </div>
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}

const offline = "We couldn’t reach PhirSay. Check your connection and try again.";

/** Runs a server action, shows what happened and refreshes the page data. */
export function useRun() {
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const run = <T,>(action: () => Promise<Result<T>>, after?: (data: T | undefined) => void) =>
    start(async () => {
      let result: Result<T>;
      try { result = await action(); } catch (error) { if (isRedirect(error)) throw error; toast(offline, true); return; }
      if (!result.ok) { toast(result.error, true); return; }
      if (result.message) toast(result.message);
      after?.(result.data);
      router.refresh();
    });
  return [pending, run] as const;
}
const isRedirect = (error: unknown) => typeof error === "object" && error !== null && String((error as { digest?: unknown }).digest).startsWith("NEXT_");

const FieldContext = createContext<Record<string, string>>({});

/** A form that keeps what was typed when something is wrong, and puts the cursor on the first problem. */
export function ActionForm<T>({ action, onDone, children, submit, submitting = "Saving", footer, className, ...props }: {
  action: (data: FormData) => Promise<Result<T>>; onDone?: (data: T | undefined) => void; submit: ReactNode; submitting?: string; footer?: ReactNode; children?: ReactNode;
} & Omit<ComponentProps<"form">, "action" | "onSubmit">) {
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const toast = useToast();
  const router = useRouter();
  return (
    <form ref={form} noValidate className={clsx("grid grid-cols-1 gap-5", className)} {...props} onSubmit={(event) => {
      event.preventDefault();
      if (pending) return;
      const data = new FormData(event.currentTarget);
      start(async () => {
        let result: Result<T>;
        try { result = await action(data); } catch (error) { if (isRedirect(error)) throw error; setProblem(offline); return; }
        if (!result.ok) {
          setErrors(result.fields ?? {});
          setProblem(result.fields ? "" : result.error);
          const first = Object.keys(result.fields ?? {})[0];
          if (first) (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus?.();
          return;
        }
        setErrors({}); setProblem("");
        if (result.message) toast(result.message);
        onDone?.(result.data);
        router.refresh();
      });
    }}>
      <FieldContext.Provider value={errors}>{children}</FieldContext.Provider>
      {problem && <p role="alert" className="leaf-sm flex gap-3 bg-burgundy-50 p-4 font-medium text-burgundy-dark"><CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />{problem}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>{pending && <LoaderCircle aria-hidden className="size-5 animate-spin" />}{pending ? submitting : submit}</Button>
        {footer}
      </div>
    </form>
  );
}

type Base = { name: string; label: string; hint?: string; optional?: boolean; wrap?: string };
function useField(name: string, hint?: string) {
  const id = `${useId()}-${name}`;
  const error = useContext(FieldContext)[name];
  return { id, error, aria: { id, name, "aria-invalid": Boolean(error), "aria-describedby": describedBy(id, error, Boolean(hint)) } };
}
export function TextField({ name, label, hint, optional, wrap, className, ...props }: Base & Omit<ComponentProps<"input">, "name">) {
  const f = useField(name, hint);
  return <BaseField id={f.id} label={label} hint={hint} optional={optional} error={f.error} className={wrap}><input {...f.aria} className={clsx(controlClass(Boolean(f.error)), className)} {...props} /></BaseField>;
}
export function AreaField({ name, label, hint, optional, wrap, className, ...props }: Base & Omit<ComponentProps<"textarea">, "name">) {
  const f = useField(name, hint);
  return <BaseField id={f.id} label={label} hint={hint} optional={optional} error={f.error} className={wrap}><textarea rows={3} {...f.aria} className={clsx(controlClass(Boolean(f.error)), "py-3", className)} {...props} /></BaseField>;
}
export function SelectField({ name, label, hint, optional, wrap, className, children, ...props }: Base & Omit<ComponentProps<"select">, "name">) {
  const f = useField(name, hint);
  return <BaseField id={f.id} label={label} hint={hint} optional={optional} error={f.error} className={wrap}><select {...f.aria} className={clsx(controlClass(Boolean(f.error)), className)} {...props}>{children}</select></BaseField>;
}
export function CheckField({ name, label, hint, ...props }: { name: string; label: ReactNode; hint?: string } & Omit<ComponentProps<"input">, "name">) {
  const f = useField(name, hint);
  return (
    <div>
      <label htmlFor={f.id} className="flex items-start gap-3 leading-relaxed"><input type="checkbox" {...f.aria} className="mt-0.5 size-5.5 shrink-0 accent-burgundy" {...props} /><span><span className="font-medium">{label}</span>{hint && <span id={`${f.id}-hint`} className="block text-sm text-slate">{hint}</span>}</span></label>
      {f.error && <p id={`${f.id}-error`} className="mt-2 text-sm font-medium text-burgundy">{f.error}</p>}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} className="leaf-lg fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto bg-white text-ink shadow-lift backdrop:bg-ink/60">
      {open && (
        <div className="p-6 sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4"><h2 id={id} className="font-display text-2xl font-extrabold tracking-tight">{title}</h2><button type="button" aria-label="Close" onClick={onClose} className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center"><X aria-hidden className="size-5" /></button></div>
          {children}
        </div>
      )}
    </dialog>
  );
}
export function ModalButton({ label, title, children, ...button }: { label: ReactNode; title: string; children: (close: () => void) => ReactNode } & Omit<ComponentProps<typeof Button>, "children" | "title">) {
  const [open, setOpen] = useState(false);
  return <><Button {...button} onClick={() => setOpen(true)}>{label}</Button><Modal open={open} onClose={() => setOpen(false)} title={title}>{children(() => setOpen(false))}</Modal></>;
}

/** Asks first when something can't be undone. */
export function ConfirmButton({ label, title, text, confirm, action, onDone, ...button }: { label: ReactNode; title: string; text: ReactNode; confirm: string; action: () => Promise<Result<unknown>>; onDone?: () => void } & Omit<ComponentProps<typeof Button>, "children" | "title" | "action">) {
  const [open, setOpen] = useState(false);
  const [pending, run] = useRun();
  return (
    <>
      <Button variant="outline" size="sm" {...button} onClick={() => setOpen(true)}>{label}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={title}>
        <div className="leading-relaxed text-slate">{text}</div>
        <div className="mt-6 flex flex-wrap gap-3"><Button disabled={pending} onClick={() => run(action, () => { setOpen(false); onDone?.(); })}>{pending ? "Working" : confirm}</Button><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button></div>
      </Modal>
    </>
  );
}
export function RunButton({ action, children, ...button }: { action: () => Promise<Result<unknown>>; children: ReactNode } & Omit<ComponentProps<typeof Button>, "action">) {
  const [pending, run] = useRun();
  return <Button variant="outline" size="sm" {...button} disabled={pending || button.disabled} onClick={() => run(action)}>{pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}{children}</Button>;
}
export function Switch({ checked, label, action, disabled }: { checked: boolean; label: string; action: (on: boolean) => Promise<Result<unknown>>; disabled?: boolean }) {
  const [pending, run] = useRun();
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={pending || disabled} onClick={() => run(() => action(!checked))} className={clsx("leaf-xs relative h-8 w-14 shrink-0 transition-colors disabled:opacity-50", checked ? "bg-burgundy" : "bg-[#8b8e95]")}>
      <span className={clsx("leaf-xs absolute top-1 size-6 bg-white transition-[left]", checked ? "left-7" : "left-1")} />
    </button>
  );
}
export function CopyButton({ text, label = "Copy link" }: { text: string; label?: string }) {
  const toast = useToast();
  return <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(text).then(() => toast("Copied."), () => toast("Your browser blocked copying. Select the text instead.", true))}>{label}</Button>;
}
