# RentReceipt changelog

## 2026-12-26 elite

- Anchor Card added: saved code binds lease terms, chain head, event count and confirmed total. Rewrite check forges the whole chain and the saved anchor rejects it. Export version 3 carries lease fingerprint and anchor stamps. 26 tests.

## 2026-12-25 improvement pass
- Light and dark modes with a theme switch before the menu button, menu
  rightmost, dark palette checked for readable contrast.
- Mobile hero reordered so the 3D receipt card lands in the first screen.
- Core hardening: JSON canonical hashing, period, date and action target
  validation, stricter import checks, edited copies stay read only.
- Proof and roadmap copy cleaned across the page and docs. Dead audit
  and logo assets removed. Tests now 16.

## 2026-12-25 receipt ticket nav
- Replaced the dual level nav with a single following receipt ticket bar in RentReceipt cream, teal and amber fintech style.
- Desktop icon links plus Verify chain CTA. Mobile Menu button opens a receipt sheet with icon tiles.
- Every link lands below the bar, closes the sheet, single active state, Escape and outside tap close.
- Hero, 3D receipt card, colours, features and copy preserved. Proof and roadmap wording cleaned.

## 0.1.0, 2026-12-23

- First build.
- Core: SHA-256 implementation, hash chained event ledger, verification
  with broken event localisation, derived balances and arrears, export
  and import verification, tamper copy helper, revenue model.
- Interface: paper receipt identity, 3D tilted receipt card with pointer
  tilt, hamburger menu (lines to X, words with small arrows), timeline
  with landlord confirm, dispute and resolve actions, add payment form,
  verify and tamper check, JSON export and paste to verify, pricing and
  revenue sliders, proof section (implemented, example ledger, roadmap).
- Tests: 10 of 10 passing, including the published SHA-256 vector,
  tamper and removal detection, dispute state changes, arrears maths,
  export and import round trip, and invalid payment refusal.
- Roadmap: Amplify hosting, Builder Center article, accounts, bank
  feed, billing.
