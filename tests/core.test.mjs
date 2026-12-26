import test from "node:test";
import assert from "node:assert/strict";
import {
  sha256Hex, createLedger, appendEvent, verifyChain, deriveState,
  arrears, exportLedger, importAndVerify, tamperCopy, exampleLedger, revenueModel
} from "../core.js";

test("sha256 matches the published abc vector", () => {
  assert.equal(sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(sha256Hex(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
});

test("example ledger verifies end to end", () => {
  const ledger = exampleLedger();
  const check = verifyChain(ledger.events);
  assert.equal(check.ok, true);
  assert.equal(ledger.events.length, 11);
  assert.match(ledger.events[1].code, /^RR-[0-9A-F]{4}-[0-9A-F]{4}$/);
});

test("editing an old amount breaks verification at that event", () => {
  const ledger = exampleLedger();
  const tampered = tamperCopy(ledger, 1, 90000);
  const check = verifyChain(tampered.events);
  assert.equal(check.ok, false);
  assert.equal(check.brokenAt, 1);
});

test("removing an event breaks the chain", () => {
  const ledger = exampleLedger();
  const cut = { lease: ledger.lease, events: ledger.events.filter(e => e.seq !== 4) };
  assert.equal(verifyChain(cut.events).ok, false);
});

test("derived state tracks confirmed, claimed and disputed money", () => {
  const state = deriveState(exampleLedger());
  assert.equal(state.confirmedTotal, 540000);
  assert.equal(state.claimedTotal, 180000);
  assert.equal(state.disputedTotal, 0);
  assert.equal(state.monthsConfirmed, 3);
  assert.equal(state.awaitingLandlord, 1);
  assert.deepEqual(state.periodsPaid, ["2026-09", "2026-10", "2026-11"]);
});

test("a fresh dispute moves money out of confirmed view until resolved", () => {
  let ledger = exampleLedger();
  ledger = appendEvent(ledger, { type: "dispute_raised", actor: "landlord", at: "2026-12-03", ref: "10", note: "December not seen yet" });
  const state = deriveState(ledger);
  assert.equal(state.openDisputes, 1);
  assert.equal(state.disputedTotal, 180000);
  assert.equal(verifyChain(ledger.events).ok, true);
});

test("arrears compares rent due with confirmed payments only", () => {
  const result = arrears(exampleLedger(), "2026-12");
  assert.equal(result.monthsDue, 4);
  assert.equal(result.due, 720000);
  assert.equal(result.balance, 180000);
  assert.equal(result.status, "in arrears");
});

test("export then import verifies, edited export is rejected", () => {
  const text = exportLedger(exampleLedger());
  const good = importAndVerify(text);
  assert.equal(good.ok, true);
  assert.equal(good.state.confirmedTotal, 540000);
  const edited = text.replace('"amount": 180000', '"amount": 80000');
  const bad = importAndVerify(edited);
  assert.equal(bad.ok, false);
  assert.equal(importAndVerify("not json").ok, false);
  assert.equal(importAndVerify("{}").ok, false);
});

test("invalid payments are refused before they enter the chain", () => {
  const ledger = createLedger({ unit: "U", tenant: "T", landlord: "L", monthlyRent: 100, currency: "NGN", startDate: "2027-01-01" });
  assert.throws(() => appendEvent(ledger, { type: "payment_claimed", actor: "tenant", at: "2027-01-02", period: "2027-01", amount: 0 }));
  assert.throws(() => appendEvent(ledger, { type: "payment_claimed", actor: "tenant", at: "2027-01-02", period: "Jan", amount: 100 }));
  assert.throws(() => appendEvent(ledger, { type: "made_up", actor: "tenant", at: "2027-01-02" }));
});

test("revenue model maths is plain and checkable", () => {
  assert.deepEqual(revenueModel(1000, 500), { monthly: 500000, yearly: 6000000, perUnitYear: 6000 });
});

test("periods, dates and action targets are validated before sealing", () => {
  const ledger = exampleLedger();
  assert.throws(() => appendEvent(ledger, { type: "payment_claimed", actor: "tenant", at: "2027-01-02", period: "2027-13", amount: 100 }));
  assert.throws(() => appendEvent(ledger, { type: "payment_claimed", actor: "tenant", at: "2 Jan 2027", period: "2027-01", amount: 100 }));
  assert.throws(() => appendEvent(ledger, { type: "payment_confirmed", actor: "landlord", at: "2027-01-02", ref: "0" }));
  assert.throws(() => appendEvent(ledger, { type: "dispute_raised", actor: "landlord", at: "2027-01-02", ref: "99" }));
});

test("import rejects empty, unstamped and malformed exports", () => {
  const parsed = JSON.parse(exportLedger(exampleLedger()));
  assert.equal(importAndVerify(JSON.stringify({ ...parsed, events: [] })).ok, false);
  const unstamped = { ...parsed }; delete unstamped.exportedHead;
  assert.equal(importAndVerify(JSON.stringify(unstamped)).ok, false);
  const trimmed = { ...parsed, events: parsed.events.slice(0, -1) };
  assert.equal(importAndVerify(JSON.stringify(trimmed)).ok, false);
  const malformed = { ...parsed, events: parsed.events.map((e, i) => i === 1 ? { ...e, amount: "lots" } : e) };
  assert.equal(importAndVerify(JSON.stringify(malformed)).ok, false);
});

import { anchorFor, verifyAgainstAnchor, forgeCopy, leaseFingerprint } from "../core.js";

test("anchor matches the sealed ledger and survives formatting", () => {
  const ledger = exampleLedger();
  const anchor = anchorFor(ledger);
  assert.match(anchor.code, /^ANCHOR-[0-9A-F]{4}(-[0-9A-F]{4}){3}$/);
  assert.equal(verifyAgainstAnchor(ledger, anchor.code.toLowerCase()).ok, true);
  assert.equal(anchor.events, 11);
  assert.equal(anchor.confirmedTotal, 540000);
});

test("a fully rewritten chain passes internally and fails the saved anchor", () => {
  const ledger = exampleLedger();
  const saved = anchorFor(ledger).code;
  const forged = forgeCopy(ledger, 1, 80000);
  assert.equal(verifyChain(forged.events).ok, true);
  const check = verifyAgainstAnchor(forged, saved);
  assert.equal(check.ok, false);
  assert.match(check.reason, /Anchor mismatch/);
});

test("editing lease terms in an export is caught by the fingerprint", () => {
  const parsed = JSON.parse(exportLedger(exampleLedger()));
  assert.equal(parsed.version, 3);
  assert.ok(parsed.anchor);
  parsed.lease.monthlyRent = 90000;
  const check = importAndVerify(JSON.stringify(parsed));
  assert.equal(check.ok, false);
  assert.match(check.reason, /fingerprint/);
});

test("a forged export with recomputed hashes fails its stamped anchor", () => {
  const ledger = exampleLedger();
  const forged = forgeCopy(ledger, 1, 80000);
  const parsed = JSON.parse(exportLedger(ledger));
  parsed.events = forged.events;
  parsed.exportedHead = forged.events.at(-1).hash;
  const check = importAndVerify(JSON.stringify(parsed));
  assert.equal(check.ok, false);
  assert.match(check.reason, /Anchor stamped/);
});

test("lease fingerprint changes with any lease term", () => {
  const base = exampleLedger().lease;
  assert.notEqual(leaseFingerprint(base), leaseFingerprint({ ...base, landlord: "Landlord: Other" }));
  assert.equal(leaseFingerprint(base), leaseFingerprint({ ...base }));
});

test("anchor check asks for a code instead of guessing", () => {
  assert.equal(verifyAgainstAnchor(exampleLedger(), "").ok, false);
});

import { rentCheckpoint, checkpointStatus } from "../core.js";

test("two party checkpoint binds period, confirmed money and balance", () => {
  const cp = rentCheckpoint(exampleLedger());
  assert.equal(cp.throughPeriod, "2026-11");
  assert.equal(cp.confirmedThrough, 540000);
  assert.equal(cp.balanceOwed, 0);
  assert.match(cp.code, /^CHECKPOINT-[0-9A-F]{4}(-[0-9A-F]{4}){3}$/);
});

test("checkpoint seals only when both parties accept the identical code", () => {
  const cp = rentCheckpoint(exampleLedger());
  assert.equal(checkpointStatus(cp, {}).status, "awaiting");
  assert.equal(checkpointStatus(cp, { tenant: cp.code }).status, "awaiting");
  assert.equal(checkpointStatus(cp, { tenant: cp.code, landlord: cp.code }).status, "sealed");
});

test("a rewritten history reopens a sealed checkpoint", () => {
  const ledger = exampleLedger();
  const sealed = rentCheckpoint(ledger);
  const forged = rentCheckpoint(forgeCopy(ledger, 1, 80000));
  assert.notEqual(forged.code, sealed.code);
  assert.equal(checkpointStatus(forged, { tenant: sealed.code, landlord: sealed.code }).status, "mismatch");
});

test("checkpoint through an earlier period counts only that period", () => {
  const cp = rentCheckpoint(exampleLedger(), "2026-10");
  assert.equal(cp.confirmedThrough, 360000);
  assert.equal(cp.balanceOwed, 0);
});
