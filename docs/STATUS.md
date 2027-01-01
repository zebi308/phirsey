# Status

Last updated 1 January 2027. All the work is on the branch `build/loyalty-platform`.

## Tested

- Every page, as visitor, owner, limited manager, another business's owner and admin (`npm run test:smoke`, 93 checks, on the live-style build)
- Database rules: daily stamp limit, rewards, points, undo, and businesses kept apart (`npm run test:db`)
- In the browser: registration, login, password reset, cards, QR codes, print kit, staff, devices, managers, branches, messages, invoices, exports, and the till with its camera scanner
- Customer side: join, card, sign in, offers switch, new PIN
- Admin: approve, confirm a payment, suspend, reopen, extend a trial, reset a PIN
- Widths of 360, 768 and 1100 pixels on every page
- Branch map, and branch locations included in both kinds of wallet pass
- Wallet passes are built and signed, using throwaway certificates

## Not tested, because it needs something outside the project

- Alerts arriving on a real phone
- Cards appearing near a shop, and saved cards picking up a moved branch
- Passes opening in a real Apple or Google Wallet
- Password reset emails being delivered (the link itself works)
- The build on Hostinger

## Before launch

- Steps 1 to 4 in [SETUP.md](SETUP.md)
- Contact details in `src/data/site.ts` are still placeholders
- The Privacy Policy and Terms are drafts for a lawyer to approve
