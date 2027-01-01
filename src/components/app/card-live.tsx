"use client";

import { Bell, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { savePush, setOffers } from "@/app/c/actions";
import { Button } from "@/components/ui/button";
import { Switch, useRun, useToast } from "./feedback";

/** Checks for new stamps while the card is on screen, so it updates as staff scan it. */
export function CardRefresh() {
  const router = useRouter();
  useEffect(() => {
    const check = () => { if (document.visibilityState === "visible") router.refresh(); };
    const timer = setInterval(check, 8000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, [router]);
  return null;
}

const never = () => () => {};
const device = () => { const ua = navigator.userAgent; return /iphone|ipad|ipod/i.test(ua) ? "ios" : /android/i.test(ua) ? "android" : "desktop"; };
const canPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** Each phone only sees its own wallet. Computers see both. */
export function WalletButtons({ token, apple, google }: { token: string; apple: boolean; google: boolean }) {
  const kind = useSyncExternalStore(never, device, () => "desktop");
  const button = "leaf-sm inline-flex min-h-12 w-full items-center justify-center gap-2.5 bg-ink px-6 font-bold text-white hover:bg-ink-600";
  return (
    <>
      {apple && kind !== "android" && <a href={`/api/wallet/apple/${token}`} className={button}><Wallet aria-hidden className="size-4.5" />Add to Apple Wallet</a>}
      {google && kind !== "ios" && <a href={`/api/wallet/google/${token}`} className={button}><Wallet aria-hidden className="size-4.5" />Add to Google Wallet</a>}
    </>
  );
}

const bytes = (base64: string) => Uint8Array.from(atob(base64.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
export function Offers({ token, business, on }: { token: string; business: string; on: boolean }) {
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const supported = useSyncExternalStore(never, canPush, () => false);
  const kind = useSyncExternalStore(never, device, () => "desktop");
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [, run] = useRun();
  const toast = useToast();
  useEffect(() => { if (supported) void navigator.serviceWorker.getRegistration().then((r) => r?.pushManager.getSubscription()).then((s) => setActive(Boolean(s))); }, [supported]);
  const enable = async () => {
    setBusy(true);
    try {
      if ((await Notification.requestPermission()) !== "granted") { toast("Alerts are blocked. Allow notifications for this site in your browser settings.", true); return; }
      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key!) });
      run(() => savePush(token, subscription.toJSON()), () => setActive(true));
    } catch { toast("This browser couldn’t turn on alerts.", true); } finally { setBusy(false); }
  };
  return (
    <div>
      <div className="flex items-center justify-between gap-4"><div><p className="font-bold">Offers from {business}</p><p className="text-sm text-slate">{on ? "You’ll see them here and on your phone if alerts are on." : "Off. Your stamps and rewards still work."}</p></div><Switch checked={on} label={`Offers from ${business}`} action={(next) => setOffers(token, next)} /></div>
      {on && key && !active && (supported
        ? <Button variant="outline" size="sm" disabled={busy} onClick={enable} className="mt-4"><Bell aria-hidden className="size-4" />Show alerts on this phone</Button>
        : kind === "ios" && <p className="mt-3 text-sm text-slate">To get alerts on iPhone, tap Share, then Add to Home Screen, and open PhirSay from there.</p>)}
    </div>
  );
}
