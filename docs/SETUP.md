# Setting up PhirSay

The database is already set up in the `phir-say` Supabase project. Steps 1 to 4 put the site live. The rest are optional.

## 1. Add the settings on Hostinger

Add every filled-in line from `.env.local` as an environment variable, with two changes:

- `NEXT_PUBLIC_SITE_URL`: the live address, such as `https://example.com`, with no slash at the end
- `CRON_SECRET`: a new long random text

Names starting with `NEXT_PUBLIC_` are read while the site builds, so add them before building. Never put `SUPABASE_SERVICE_ROLE_KEY` anywhere public.

Use Node.js 22, build with `npm run build` and start with `npm run start`.

## 2. Tell Supabase the live address

In Supabase, open Authentication > URL Configuration. Set the Site URL to the live address and add `https://<live address>/**` to the redirect list. Password links go to the wrong place without this.

## 3. Create your admin login

On this computer:

```bash
npm run admin:create
```

Log in at `/login`. Open **Settings** to add how businesses pay you and how they reach support. Then press **Connect message alerts**, on the live site, so scheduled and automatic messages also reach phones.

## 4. Turn on email for password resets

Supabase's built-in email only reaches your own team. In Supabase, open Authentication > Emails > SMTP Settings and add an email provider. Business owners can't reset a forgotten password until this is done.

To make the link work on any device, set the "Reset password" template link to:

```
{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}
```

## 5. Apple Wallet (optional)

Needs a paid Apple Developer account. Create a Pass Type ID and its certificate, then fill in the `APPLE_` settings. Each certificate is a PEM file turned into one line with `base64 -i file.pem | tr -d '\n'`. The button appears on cards once all are set.

## 6. Google Wallet (optional)

Needs a Google Wallet issuer account and a service account that is allowed to use it. Fill in the `GOOGLE_WALLET_` settings. The button appears on cards once both are set.

## Showing cards near a shop

Needs step 5 or 6. Each owner marks their branches in **Settings > Branches > Edit**, by tapping the map. Saved cards get the new place the next time they update, and phones then show the card nearby. Apple and Google decide the distance and timing.

The map comes from OpenStreetMap's free public service, which has no guarantee. If many owners use it at once, move to a paid map provider in `src/components/app/place-picker.tsx`.

## Changing the database

Add a new file in `supabase/migrations`, then run `supabase db push` and `npm run test:db`. Don't edit files that have already been pushed.

## Day to day

- **New business:** approve it in `/admin`. The 14-day trial starts then.
- **Payment:** the owner creates an invoice and enters a payment reference. Check your bank, then confirm it in Admin > Payments.
- **Forgotten customer PIN:** Admin > Customer help. Check who you're talking to first, because a phone number is not verified when someone joins.
- **Phone alerts on iPhone** only work after the customer adds their card page to the Home Screen.
