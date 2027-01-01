# PhirSay

The website and loyalty platform for **PhirSay (پھر سے)**.

Customers scan a shop's QR code once to join, then show their card on each visit. Staff scan the card to add a stamp or points. There is no app to install.

Setting up a live copy is covered in [docs/SETUP.md](docs/SETUP.md). What has been tested and what is left is in [docs/STATUS.md](docs/STATUS.md).

## The parts

| Address | Who uses it |
| --- | --- |
| `/` and the other public pages | Visitors |
| `/register`, `/login` | Business owners and managers |
| `/dashboard` | Owners and managers: customers, cards, QR codes, rewards, messages, reports, team, billing |
| `/till` | Staff at the counter, on a connected phone or tablet, signed in with a PIN |
| `/c/<code>`, `/card/<token>`, `/join` | Customers: join, show a card, see all cards |
| `/b/<name>` | A business's public page |
| `/admin` | PhirSay: approve businesses, confirm payments, reset customer PINs |

## Technology

Next.js 16 and React 19 with TypeScript, Tailwind CSS 4, and Supabase for the database, logins and logo storage.

## Run it

Requires Node.js 20.19 or newer. Copy `.env.example` to `.env.local` and fill it in first.

```bash
npm install
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run build`, `npm run start` | Build and serve the live version |
| `npm run typecheck`, `npm run lint` | Code checks |
| `npm run admin:create` | Create a PhirSay admin login |
| `npm run test:seed` | Add two test businesses with customers and visits. Logins go to `.env.test.local` |
| `npm run test:smoke` | Open every page as each kind of user and check who sees what (needs the seed and a running site) |
| `npm run test:db` | Check the database rules. It always ends in an error on purpose, which undoes its changes. `ALL_PASSED` means success |
| `npm run test:clean` | Remove the test data |

Test commands use the database in `.env.local`. They only touch `@phirsay.test` logins, the businesses those logins own, and customers numbered `+92 300 999…`.

## Structure

```
src/
  app/(site)/       Public pages
  app/(forms)/      Register, log in, customer sign-in
  app/dashboard/    Business dashboard
  app/till/         Counter screen
  app/card/, c/, b/ Customer pages
  app/admin/        PhirSay admin
  app/api/          Scheduled job and wallet passes
  components/app/   Dashboard building blocks
  components/, sections/, data/   Public website
  lib/server/       Code that only runs on the server
supabase/
  migrations/       Tables, rules and database functions
  tests/rules.sql   Database rule checks
scripts/            Test data, admin login, smoke test
```

Stamps, points, rewards and undo are database functions, so two tills can never add the same stamp twice. Every table has row-level security, and a business can only read its own rows.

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
