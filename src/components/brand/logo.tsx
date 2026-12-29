import Image from "next/image";
import clsx from "clsx";

/**
 * The official logo, untouched. Its lettering is silver, so it is only ever
 * placed on the near-black it was designed for.
 */
export function Logo({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Image src="/logo/phirsay-logo.svg" alt="PhirSay" width={612} height={292} unoptimized priority={priority} className={clsx("w-auto", className)} />
  );
}
