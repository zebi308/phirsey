"use client";

import clsx from "clsx";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 1.5);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}
      className={clsx("leaf-dot fixed bottom-5 right-5 z-30 grid size-12 place-items-center bg-burgundy text-white shadow-lift ring-2 ring-white transition-[opacity,visibility,transform] duration-300 hover:bg-burgundy-dark", visible ? "visible" : "invisible translate-y-3 opacity-0")}>
      <ArrowUp aria-hidden className="size-5" />
    </button>
  );
}
