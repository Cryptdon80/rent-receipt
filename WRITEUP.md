# RentReceipt writeup, Amplify Your Ideas, Commercial Potential

Rent paid. Both sides can prove it.

RentReceipt turns a tenant and landlord payment history into one sealed
timeline. Claims, confirmations, disputes and resolutions are events in
a SHA-256 hash chain. Part payments are first class, arrears count
confirmed money only, and every event carries a receipt code.

The signature mechanism is the Two-Party Rent Checkpoint. At a period
boundary both sides accept one checkpoint code, saved outside the app
in a chat thread or on paper. The code binds confirmed money through
that period, the balance still owed, the lease terms, the chain head
and the event count. It seals only when tenant and landlord accept
the identical code.
Editing an old amount breaks the chain at that exact event. Rewriting
the whole history and recomputing every hash passes internal
verification, and the saved anchor still rejects it, because the anchor
was shared before the rewrite. Judges can run the full check on the
page in under 30 seconds: save the anchor, press the rewrite check,
then press Check anchor.

Exports carry a head hash stamp, a lease fingerprint and the anchor, so
an exported ledger verifies independently anywhere, and edited lease
terms are caught even when the events are untouched.

Commercial path: tenants stay free, landlords pay per unit, agencies
pay per unit at volume. The revenue model on the page shows its maths
in full with sliders anyone can move.

Proof and roadmap: hash chain, verification, Two-Party Rent
Checkpoint with its anchor code, derived
balances, export and import verification, receipt ticket navigation,
light and dark modes, 26 automated tests. Roadmap: AWS Amplify hosting
for the production release with the Builder Center article, accounts
and role based sign in, bank transfer feed matched to claim references,
notifications, billing, receipt PDF and a multi unit landlord desk.
