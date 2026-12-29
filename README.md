# PhirSay website

Marketing website and business registration experience for **PhirSay (پھر سے)**, a shared digital loyalty platform launching in Pakistan.

Customers never install an app. They scan a business’s QR code, register once (full name, date of birth, phone number), add their loyalty card to Apple Wallet or Google Wallet, and scan the same code on later visits to collect stamps.

This is phase one: a complete frontend. Product screens are interactive demonstrations with sample data. There is no authentication, database, payment or trial activation, and the forms send nothing.

## Technology

- [Next.js 16](https://nextjs.org) (App Router, every page prerendered) and React 19
- TypeScript in strict mode
- Tailwind CSS 4, with design tokens in `src/styles/globals.css`
- [Motion](https://motion.dev) (formerly Framer Motion) for interface transitions, CSS for scroll reveals
- Lucide icons

## Run it

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (fetches Google Fonts, so it needs internet access) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (run a build or the dev server once first) |

Copy `.env.example` to `.env.local` to set the public site address. On Vercel the live domain is picked up automatically. On any other host, set `NEXT_PUBLIC_SITE_URL` so canonical links, the sitemap and social previews are correct.

## Structure

```
public/logo/            Official logo: original upload and a vector trace of it
src/
  app/(site)/           Pages with the main header and footer
  app/(forms)/          Business registration, customer card preview and business login (focused split layout)
  components/
    brand/              Logo and ribbon
    forms/              Business registration and customer card forms
    illustrations/      Cup, pizza, bakery tray, paper cards, QR stand
    layout/             Header, footer, back to top
    product/            Interactive demos: journey screens, phone wallet, dashboard, stamp checks, builder
    scroll/             Helpers for the pinned scroll scenes
    ui/                 Buttons, fields, accordion, tabs
  sections/             Page sections, grouped by page, plus shared ones
  data/                 All editable content
  lib/                  Validation, registration gateway, metadata
  styles/               Design tokens and base styles
```

## Common changes

| To change | Edit |
| --- | --- |
| Prices, plan features, setup fees, trial button label | `src/data/pricing.ts` |
| Contact details and social links (placeholders until set) | `src/data/site.ts` |
| FAQs | `src/data/faqs.ts` |
| Menus and footer links | `src/data/navigation.ts` |
| Sample businesses and programmes | `src/data/businesses.ts` |
| Registration form options | `src/data/registration.ts` |

The trial length is `trialDays` in `src/data/site.ts`. It also appears in written copy, so search for "14-day" and "14 days" if it changes.

### Using the logo

The lettering is silver, so the logo is always placed on near-black (`#0f0f11`), the background it was supplied on. A version for white backgrounds would need to come from the brand designer.

## Connecting a backend

**Business registration.** All submissions go through `submitRegistration()` in `src/lib/registration.ts`.

- By default it returns `{ status: "demo" }` and sends nothing.
- Set `NEXT_PUBLIC_REGISTRATION_API_URL` and it will POST the validated `RegistrationPayload` as JSON. Any 2xx response shows a confirmation. Anything else shows an error and keeps the person's details.
- Remove the "Preview form" note in `register-form.tsx` and update the Privacy Policy when you switch it on.
- Validate everything again on the server, and add rate limiting and spam protection there.

**Still to build in later phases:** customer registration and identity verification, Apple Wallet and Google Wallet passes, merchant accounts, stamp transactions, network verification, reward redemption, subscriptions and trials, and the admin system. The rule of one stamp per verified customer, per business, per calendar day must be enforced on the server.

## Before going live

- [ ] Add real contact details and social links
- [ ] Replace the draft Privacy Policy and Terms with approved legal text
- [ ] Use Apple’s and Google’s official “Add to Wallet” buttons once the passes are live (the preview uses plain ones)
- [ ] Set `NEXT_PUBLIC_SITE_URL` if the site isn't hosted on Vercel
