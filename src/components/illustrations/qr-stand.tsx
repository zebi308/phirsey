import clsx from "clsx";
import { coffeeHouse } from "@/data/businesses";

const SIZE = 21;
const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);

/** A fixed pattern that looks like a QR code but doesn't encode anything. */
const modules = Array.from({ length: SIZE * SIZE }, (_, i) => ({ x: i % SIZE, y: Math.floor(i / SIZE) }))
  .filter(({ x, y }) => !inFinder(x, y) && (x * 7 + y * 13 + ((x * y) % 5) * 3 + ((x ^ y) % 3)) % 9 < 4);

export function QrArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 21 21" aria-hidden className={className} fill="currentColor" shapeRendering="crispEdges">
      {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path fillRule="evenodd" d="M0 0h7v7H0zM1 1v5h5V1z" />
          <path d="M2 2h3v3H2z" className="text-burgundy" />
        </g>
      ))}
      {modules.map(({ x, y }) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
    </svg>
  );
}

/** The sign a customer finds on the counter. */
export function QrStand({ business = coffeeHouse.business, className }: { business?: string; className?: string }) {
  return (
    <div aria-hidden className={clsx("flex w-44 flex-col items-center", className)}>
      <div className="leaf-md w-full bg-white p-4 text-center text-ink shadow-phone">
        <p className="font-display text-lg font-extrabold leading-tight tracking-tight">{business}</p>
        <QrArt className="mx-auto mt-3 w-full max-w-32" />
        <p className="mt-3 text-sm font-bold leading-tight text-burgundy">Scan for your card</p>
      </div>
      <div className="h-3 w-3/5 rounded-b-lg bg-silver" />
    </div>
  );
}
