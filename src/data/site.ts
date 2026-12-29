/**
 * Site-wide facts. Anything that is not confirmed yet is `null`, and the UI
 * shows a clearly marked placeholder instead of an invented detail.
 */
export const site = {
  name: "PhirSay",
  urduName: "پھر سے",
  tagline: "Come Back. Get Rewarded.",
  headline: "Har visit par kuch khaas.",
  subheadline: "Come again. Earn again. Enjoy more.",
  description:
    "PhirSay is a shared digital loyalty platform for Pakistan. Scan a QR code, register once, add your card to Apple Wallet or Google Wallet and start collecting rewards. No app to download.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  trialDays: 14,
} as const;

export type ContactChannel = { label: string; value: string | null; href: string | null };

export const contactChannels: ContactChannel[] = [
  { label: "Email", value: null, href: null },
  { label: "Phone and WhatsApp", value: null, href: null },
  { label: "Office address", value: null, href: null },
];

export type SocialChannel = { label: string; href: string | null };

export const socialChannels: SocialChannel[] = [
  { label: "Instagram", href: null },
  { label: "Facebook", href: null },
  { label: "LinkedIn", href: null },
  { label: "TikTok", href: null },
];
