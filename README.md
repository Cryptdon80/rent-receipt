# RentReceipt

Rent paid. Both sides can prove it.

A tenant and landlord payment proof timeline. Every claim, confirmation,
dispute and resolution is one event, sealed into a SHA-256 hash chain.
Edit an old amount and verification breaks at that exact event, in front
of everyone. No silent edits, no screenshot arguments.

Build for **Amplify Your Ideas** (AWS Builder Center), Commercial
Potential category. Prize pool $100,000 across five categories, category
champion $15,000 cash plus $5,000 AWS credits, runner-up $5,000 plus
$5,000. Deadline 15 January 2027, 23:59 PT. The eligibility check on
2026-12-23 found Nigeria absent from the excluded list. Recheck the
official rules at registration.

## Event route

- Builder Center profile, with the #commercial-potential category tag.
- Live web app hosted on AWS Amplify.
- Article about the build, about 500 words, opening on the tamper check.
- Confirm the AWS account route and any card requirement with the
  account owner before registration.

## Run it

```bash
npm start          # serves on http://localhost:4174
npm test           # 26 tests, core logic plus navigation and theme
```

No build step, no dependencies, no network calls. Open index.html through
any static server.

## Implemented and tested

- Hash chained event ledger: lease started, payment claimed, payment
  confirmed, dispute raised, dispute resolved, note added.
- Pure JavaScript SHA-256, checked against the published "abc" test vector.
- Verification that recomputes every hash and names the broken event.
- Tamper check: edit the September payment in a copy and watch it fail.
  The edited copy stays read only until the sealed copy is restored.
- Derived state: confirmed, claimed and disputed totals, months confirmed,
  arrears against rent due counting confirmed money only.
- Part payments and disputes as first class events, because rent in
  Nigeria often lands in parts and arguments need a record.
- Export to JSON and independent import verification, including a head
  hash stamp so trimming events off the end is also caught, a lease
  fingerprint so edited rent or parties are caught, and an anchor stamp.
- Two-Party Rent Checkpoint, the signature mechanism: at a period
  boundary tenant and landlord accept one checkpoint code binding
  confirmed money through that period, balance owed, lease terms,
  chain head and event count. It seals only on identical acceptance.
  A fully rewritten chain recomputes its own hashes and passes
  internal verification, and the sealed checkpoint reopens. The
  on page walkthrough proves this in under 30 seconds.
- Commercial Potential pitch built in: per unit pricing and a revenue
  model with sliders whose maths anyone can check.
- Receipt ticket navigation, light and dark modes, modern icons.

## Example ledger

Flat 4B in Yaba, the tenant, the landlord and the September to December
2026 payments form the example ledger that ships with the build, labelled
on the page. Pricing shows the commercial path.

## Roadmap

- AWS Amplify hosting for the production release, with the Builder
  Center article.
- Accounts and role based sign in for tenant and landlord. Every event
  already names its actor, so roles slot into the same chain.
- Bank transfer feed matched to claim references, notifications, billing,
  receipt PDF and a multi unit landlord desk.

## Walkthrough, 60 seconds

1. Hero receipt: November paid in two parts, dispute resolved on record.
2. Timeline: December claim is amber, awaiting landlord. Confirm it.
3. Verify: chain passes. Then press the tamper check and watch event 1 fail.
4. Anchor Card: save the code, run the rewrite check, watch the forged
   chain pass internally and fail the saved anchor. Restore.
5. Export the JSON, paste it back, edit an amount, verify fails.
6. Business: move the sliders. Landlords pay per unit, tenants stay free.

## Files

- `core.js` pure logic, no DOM. `app.js` interface. `styles.css` design.
- `rent-nav.css` and `rent-nav.js` receipt ticket navigation and theme switch.
- `theme.css` light and dark palettes. `tests/` 26 automated tests.
- `RESEARCH.md` rubric and winner notes.
