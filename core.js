// RentReceipt core logic. Pure functions, no DOM, no network.
// Every fact is an event. Events are hash chained with SHA-256 so any
// later edit to an old event breaks verification at that exact index.

const K = [
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
];

export function sha256Hex(input) {
  const bytes = new TextEncoder().encode(String(input));
  const bitLen = bytes.length * 8;
  const padded = new Uint8Array((((bytes.length + 9 + 63) >> 6) << 6));
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, bitLen >>> 0);
  view.setUint32(padded.length - 8, Math.floor(bitLen / 4294967296));
  let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let block = 0; block < padded.length; block += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(block + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i-15],7) ^ rotr(w[i-15],18) ^ (w[i-15] >>> 3);
      const s1 = rotr(w[i-2],17) ^ rotr(w[i-2],19) ^ (w[i-2] >>> 10);
      w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
    }
    let [a,b,c,d,e,f,g,hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h = h.map((v, i) => (v + [a,b,c,d,e,f,g,hh][i]) >>> 0);
  }
  return h.map(v => v.toString(16).padStart(8, "0")).join("");
}

export const GENESIS = "0".repeat(64);
export const EVENT_TYPES = ["lease_started", "payment_claimed", "payment_confirmed", "dispute_raised", "dispute_resolved", "note_added"];

export function canonicalEvent(event) {
  // Fixed field order, JSON encoded so field boundaries can never blur
  // into each other, whatever characters a note or reference contains.
  return JSON.stringify([
    event.seq, event.type, event.at, event.actor, event.period || "",
    event.amount == null ? "" : Number(event.amount).toFixed(2),
    event.method || "", event.ref || "", event.note || "", event.prevHash
  ]);
}

export function hashEvent(event) {
  return sha256Hex(canonicalEvent(event));
}

export function receiptCode(hash) {
  return "RR-" + String(hash).slice(0, 4).toUpperCase() + "-" + String(hash).slice(4, 8).toUpperCase();
}

export function createLedger(lease) {
  const ledger = { lease, events: [] };
  return appendEvent(ledger, {
    type: "lease_started", actor: "system", at: lease.startDate,
    note: `${lease.unit} for ${lease.tenant} with ${lease.landlord}. Rent ${lease.monthlyRent} ${lease.currency} monthly.`
  });
}

export function appendEvent(ledger, partial) {
  if (!EVENT_TYPES.includes(partial.type)) throw new Error("Unknown event type: " + partial.type);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(partial.at || "")) throw new Error("Event date must look like 2027-01-02");
  if (partial.type === "payment_claimed") {
    if (!(Number(partial.amount) > 0) || !Number.isFinite(Number(partial.amount))) throw new Error("Payment amount must be above zero");
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(partial.period || "")) throw new Error("Payment period must look like 2027-01");
  }
  if (["payment_confirmed", "dispute_raised", "dispute_resolved"].includes(partial.type)) {
    const target = ledger.events[Number(partial.ref)];
    if (!target || target.type !== "payment_claimed") throw new Error("That action must point at a payment claim on the timeline");
  }
  const prev = ledger.events[ledger.events.length - 1];
  const event = {
    seq: ledger.events.length,
    type: partial.type,
    at: partial.at,
    actor: partial.actor || "tenant",
    period: partial.period || "",
    amount: partial.amount == null ? null : Number(partial.amount),
    method: partial.method || "",
    ref: partial.ref || "",
    note: partial.note || "",
    prevHash: prev ? prev.hash : GENESIS
  };
  event.hash = hashEvent(event);
  event.code = receiptCode(event.hash);
  return { lease: ledger.lease, events: [...ledger.events, event] };
}

export function verifyChain(events) {
  let prevHash = GENESIS;
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (event.seq !== i) return { ok: false, brokenAt: i, reason: "Sequence gap at event " + i };
    if (event.prevHash !== prevHash) return { ok: false, brokenAt: i, reason: "Previous hash link broken at event " + i };
    if (hashEvent(event) !== event.hash) return { ok: false, brokenAt: i, reason: "Event " + i + " content does not match its hash. It was edited after the fact." };
    prevHash = event.hash;
  }
  return { ok: true, brokenAt: -1, reason: "All " + events.length + " events verify in order.", headHash: prevHash };
}

export function deriveState(ledger) {
  const payments = new Map();
  for (const event of ledger.events) {
    if (event.type === "payment_claimed") {
      payments.set(event.seq, { seq: event.seq, period: event.period, amount: event.amount, method: event.method, ref: event.ref, at: event.at, code: event.code, status: "claimed", history: [event.seq] });
    }
    if (event.type === "payment_confirmed" || event.type === "dispute_raised" || event.type === "dispute_resolved") {
      const target = payments.get(Number(event.ref));
      if (target) {
        target.history.push(event.seq);
        if (event.type === "payment_confirmed") target.status = "confirmed";
        if (event.type === "dispute_raised") target.status = "disputed";
        if (event.type === "dispute_resolved") target.status = "confirmed";
      }
    }
  }
  const list = [...payments.values()].sort((a, b) => a.period.localeCompare(b.period) || a.seq - b.seq);
  const confirmed = list.filter(p => p.status === "confirmed");
  const claimed = list.filter(p => p.status === "claimed");
  const disputed = list.filter(p => p.status === "disputed");
  const sum = rows => rows.reduce((total, p) => total + p.amount, 0);
  const periodsPaid = [...new Set(confirmed.map(p => p.period))].sort();
  return {
    payments: list,
    confirmedTotal: sum(confirmed),
    claimedTotal: sum(claimed),
    disputedTotal: sum(disputed),
    periodsPaid,
    monthsConfirmed: periodsPaid.length,
    openDisputes: disputed.length,
    awaitingLandlord: claimed.length
  };
}

export function arrears(ledger, throughPeriod) {
  // Rent due from lease start month through throughPeriod, minus confirmed.
  const [sy, sm] = ledger.lease.startDate.slice(0, 7).split("-").map(Number);
  const [ty, tm] = throughPeriod.split("-").map(Number);
  const monthsDue = Math.max(0, (ty - sy) * 12 + (tm - sm) + 1);
  const due = monthsDue * ledger.lease.monthlyRent;
  const state = deriveState(ledger);
  return {
    monthsDue,
    due,
    confirmed: state.confirmedTotal,
    balance: due - state.confirmedTotal,
    status: due - state.confirmedTotal <= 0 ? "paid up" : "in arrears"
  };
}

export function leaseFingerprint(lease) {
  return sha256Hex(JSON.stringify([
    lease.unit || "", lease.tenant || "", lease.landlord || "",
    Number(lease.monthlyRent).toFixed(2), lease.currency || "", lease.startDate || ""
  ]));
}

// The Anchor Card: one short code both sides keep outside the app, in a
// chat thread, on paper, anywhere the other side cannot quietly rewrite.
// It binds the lease terms, the chain head, the event count and the
// confirmed total into a single check value. A rewritten history can
// recompute its own hashes, but it cannot reproduce an anchor that was
// shared before the rewrite.
export function anchorFor(ledger) {
  const check = verifyChain(ledger.events);
  const state = deriveState(ledger);
  const digest = sha256Hex(JSON.stringify([
    "RentReceipt anchor v1", leaseFingerprint(ledger.lease),
    check.headHash || "", ledger.events.length, state.confirmedTotal.toFixed(2)
  ]));
  const code = "ANCHOR-" + digest.slice(0, 16).toUpperCase().match(/.{4}/g).join("-");
  return {
    code, headHash: check.headHash || "", events: ledger.events.length,
    confirmedTotal: state.confirmedTotal, leaseFingerprint: leaseFingerprint(ledger.lease),
    chainOk: check.ok
  };
}

export function normaliseAnchor(code) {
  return String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function verifyAgainstAnchor(ledger, expectedCode) {
  const anchor = anchorFor(ledger);
  const expected = normaliseAnchor(expectedCode);
  if (!expected) return { ok: false, anchor, reason: "Paste the anchor code both sides saved when the ledger was shared." };
  if (!anchor.chainOk) return { ok: false, anchor, reason: "The chain itself fails verification, before the anchor check." };
  if (normaliseAnchor(anchor.code) !== expected) {
    return { ok: false, anchor, reason: "Anchor mismatch. This history is internally consistent, but it is not the history the saved anchor was made from. Lease terms, an amount, the event count or the confirmed total changed after the anchor was shared." };
  }
  return { ok: true, anchor, reason: "Anchor match. Lease terms, chain head, event count and confirmed total all match the code both sides saved." };
}

// Integrity check helper for the Anchor Card walkthrough. Edits one amount
// and recomputes every later hash, the strongest rewrite a spreadsheet
// style edit can attempt. Internal verification passes on the result.
// The saved anchor still rejects it.
export function forgeCopy(ledger, seq, newAmount) {
  let prevHash = GENESIS;
  const events = ledger.events.map(event => {
    const next = { ...event, amount: event.seq === seq ? newAmount : event.amount, prevHash };
    next.hash = hashEvent(next);
    next.code = receiptCode(next.hash);
    prevHash = next.hash;
    return next;
  });
  return { lease: ledger.lease, events };
}

export function exportLedger(ledger) {
  const anchor = anchorFor(ledger);
  return JSON.stringify({
    app: "RentReceipt", version: 3,
    exportedHead: ledger.events.at(-1)?.hash || GENESIS,
    leaseFingerprint: anchor.leaseFingerprint,
    anchor: anchor.code,
    lease: ledger.lease, events: ledger.events
  }, null, 2);
}

export function importAndVerify(text) {
  let parsed;
  try { parsed = JSON.parse(text); } catch { return { ok: false, reason: "That is not valid JSON." }; }
  if (!parsed || !Array.isArray(parsed.events) || !parsed.lease) return { ok: false, reason: "Missing lease or events. This is not a RentReceipt export." };
  if (!parsed.events.length) return { ok: false, reason: "The export carries no events." };
  if (!parsed.exportedHead) return { ok: false, reason: "Missing head hash stamp. This is not a complete RentReceipt export." };
  if (!Number.isFinite(Number(parsed.lease.monthlyRent))) return { ok: false, reason: "Lease rent is missing or unreadable." };
  for (const event of parsed.events) {
    if (!event || !EVENT_TYPES.includes(event.type) || typeof event.hash !== "string" || typeof event.prevHash !== "string"
      || (event.amount != null && !Number.isFinite(Number(event.amount)))) {
      return { ok: false, reason: "An event in the export is malformed." };
    }
  }
  const check = verifyChain(parsed.events);
  if (!check.ok) return { ok: false, reason: check.reason, brokenAt: check.brokenAt };
  if (parsed.exportedHead !== check.headHash) return { ok: false, reason: "Head hash does not match the export stamp. Events may have been removed from the end." };
  const ledger = { lease: parsed.lease, events: parsed.events };
  if (parsed.leaseFingerprint && parsed.leaseFingerprint !== leaseFingerprint(parsed.lease)) {
    return { ok: false, reason: "Lease terms do not match the fingerprint stamped into the export. Rent, parties or unit changed after export." };
  }
  const anchor = anchorFor(ledger);
  if (parsed.anchor && normaliseAnchor(parsed.anchor) !== normaliseAnchor(anchor.code)) {
    return { ok: false, reason: "Anchor stamped into the export does not match its contents. The export was edited after the anchor was made.", anchor };
  }
  return { ok: true, reason: check.reason, ledger, state: deriveState(ledger), anchor };
}

export function tamperCopy(ledger, seq, newAmount) {
  // Integrity check helper. Returns a copy with one amount edited, hashes stale.
  const events = ledger.events.map(e => e.seq === seq ? { ...e, amount: newAmount } : { ...e });
  return { lease: ledger.lease, events };
}

export function exampleLedger() {
  let ledger = createLedger({
    unit: "Flat 4B, Adeola Close, Yaba, Lagos (example ledger)",
    tenant: "Tenant: Adaeze O.",
    landlord: "Landlord: Mr. Bello",
    monthlyRent: 180000,
    currency: "NGN",
    startDate: "2026-09-01"
  });
  const rows = [
    ["payment_claimed", "tenant", "2026-09-02", "2026-09", 180000, "bank transfer", "TRF-8841", "September rent"],
    ["payment_confirmed", "landlord", "2026-09-02", "", null, "", "1", "Received, thank you"],
    ["payment_claimed", "tenant", "2026-10-01", "2026-10", 180000, "bank transfer", "TRF-9102", "October rent"],
    ["payment_confirmed", "landlord", "2026-10-03", "", null, "", "3", "Confirmed"],
    ["payment_claimed", "tenant", "2026-11-04", "2026-11", 120000, "bank transfer", "TRF-9550", "Part payment, balance on the 15th"],
    ["dispute_raised", "landlord", "2026-11-05", "", null, "", "5", "Short by 60,000. Please complete November."],
    ["payment_claimed", "tenant", "2026-11-15", "2026-11", 60000, "bank transfer", "TRF-9611", "November balance"],
    ["dispute_resolved", "landlord", "2026-11-16", "", null, "", "5", "November complete. Dispute closed."],
    ["payment_confirmed", "landlord", "2026-11-16", "", null, "", "7", "Confirmed"],
    ["payment_claimed", "tenant", "2026-12-01", "2026-12", 180000, "bank transfer", "TRF-9907", "December rent, awaiting landlord confirmation"]
  ];
  for (const [type, actor, at, period, amount, method, ref, note] of rows) {
    ledger = appendEvent(ledger, { type, actor, at, period, amount, method, ref, note });
  }
  return ledger;
}

export function formatMoney(amount, currency = "NGN") {
  const symbol = currency === "NGN" ? "NGN " : currency + " ";
  return symbol + Number(amount).toLocaleString("en-NG", { maximumFractionDigits: 0 });
}

export function revenueModel(units, feePerUnitMonth) {
  const monthly = units * feePerUnitMonth;
  return { monthly, yearly: monthly * 12, perUnitYear: feePerUnitMonth * 12 };
}

// Two-Party Rent Checkpoint, the signature mechanism. At a period
// boundary both sides accept the same checkpoint: confirmed money
// through that period, the balance still owed, the lease fingerprint
// and the chain head, bound into one code. The checkpoint seals only
// when tenant and landlord accept the identical code. Any later
// rewrite produces a different code, so earlier acceptances stop
// matching and the checkpoint visibly reopens.
export function rentCheckpoint(ledger, throughPeriod) {
  const state = deriveState(ledger);
  const through = throughPeriod || state.periodsPaid.at(-1) || ledger.lease.startDate.slice(0, 7);
  const confirmedThrough = state.payments
    .filter(row => row.status === "confirmed" && row.period <= through)
    .reduce((total, row) => total + row.amount, 0);
  const balance = arrears(ledger, through);
  // Balance at the checkpoint boundary counts only money confirmed
  // through that period, never later confirmations.
  const balanceOwed = balance.due - confirmedThrough;
  const anchor = anchorFor(ledger);
  const digest = sha256Hex(JSON.stringify([
    "RentReceipt two party checkpoint v1", leaseFingerprint(ledger.lease), through,
    confirmedThrough.toFixed(2), balanceOwed.toFixed(2), anchor.headHash, ledger.events.length
  ]));
  return {
    throughPeriod: through,
    confirmedThrough,
    balanceOwed,
    monthsDue: balance.monthsDue,
    headHash: anchor.headHash,
    events: ledger.events.length,
    anchorCode: anchor.code,
    code: "CHECKPOINT-" + digest.slice(0, 16).toUpperCase().match(/.{4}/g).join("-")
  };
}

export function checkpointStatus(checkpoint, acceptances) {
  const given = acceptances || {};
  const tenant = normaliseAnchor(given.tenant || "");
  const landlord = normaliseAnchor(given.landlord || "");
  const code = normaliseAnchor(checkpoint.code);
  const tenantOk = tenant === code;
  const landlordOk = landlord === code;
  if (tenantOk && landlordOk) {
    return { status: "sealed", tenantOk, landlordOk, reason: "Checkpoint sealed. Tenant and landlord accepted the identical code for " + checkpoint.throughPeriod + "." };
  }
  if ((tenant && !tenantOk) || (landlord && !landlordOk)) {
    return { status: "mismatch", tenantOk, landlordOk, reason: "Checkpoint reopened. An earlier acceptance no longer matches this history, so the two sides are not looking at the same ledger." };
  }
  return { status: "awaiting", tenantOk, landlordOk, reason: "Awaiting " + (!tenantOk && !landlordOk ? "tenant and landlord" : !tenantOk ? "tenant" : "landlord") + " acceptance of the checkpoint code." };
}
