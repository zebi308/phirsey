import { useEffect, useRef, useState } from "react";

/** Shrinks something of a known height to fit its container. Never enlarges it. */
export function useFitScale<T extends HTMLElement>(height: number) {
  const ref = useRef<T>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => { if (el.clientHeight) setScale(Math.min(1, el.clientHeight / height)); });
    observer.observe(el);
    return () => observer.disconnect();
  }, [height]);
  return { ref, scale };
}
