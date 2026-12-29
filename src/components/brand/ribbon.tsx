/** A sweeping tail that echoes the swash under "Say" in the logo. Decorative only. */
export function Ribbon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1200 700" preserveAspectRatio="none" className={className}>
      <defs>
        <linearGradient id="ribbon-fill" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#7b1830" /><stop offset=".55" stopColor="#9a213d" /><stop offset="1" stopColor="#7b1830" />
        </linearGradient>
      </defs>
      <path fill="url(#ribbon-fill)" d="M0 668C170 520 360 470 590 500c250 33 400 10 470-150C1110 236 1130 110 1200 0v330c-40 190-130 320-330 342-250 27-560-142-870-4Z" />
    </svg>
  );
}
