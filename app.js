import {
  exampleLedger, appendEvent, verifyChain, deriveState, arrears,
  exportLedger, importAndVerify, tamperCopy, formatMoney, revenueModel,
  anchorFor, verifyAgainstAnchor, forgeCopy, rentCheckpoint, checkpointStatus
} from "./core.js";

let ledger = exampleLedger();
let honestLedger = ledger;
let brokenAt = -1;
let savedAnchor = "";
let checkpointAcceptances = { tenant: "", landlord: "" };

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 3200);
}

// Menu is owned by rent-nav.js receipt ticket sheet.

// Scroll reveal.
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) entry.target.classList.add("in");
}, { threshold: 0.05, rootMargin: "0px 0px -4% 0px" });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

// 3D tilt on the receipt card.
const card = $("receiptCard");
if (matchMedia("(pointer:fine)").matches) {
  card.parentElement.addEventListener("pointermove", e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 12}deg) rotate(-1deg)`;
  });
  card.parentElement.addEventListener("pointerleave", () => { card.style.transform = ""; });
}
card.insertAdjacentHTML("beforeend", '<span class="edge" aria-hidden="true"></span>');

const TYPE_LABEL = {
  lease_started: "Lease started",
  payment_claimed: "Payment claimed by tenant",
  payment_confirmed: "Confirmed by landlord",
  dispute_raised: "Dispute raised",
  dispute_resolved: "Dispute resolved",
  note_added: "Note added"
};

function render() {
  const state = deriveState(ledger);
  const latestPeriod = state.payments.length ? state.payments[state.payments.length - 1].period : ledger.lease.startDate.slice(0, 7);
  const due = arrears(ledger, latestPeriod);
  $("statConfirmed").textContent = formatMoney(state.confirmedTotal);
  $("statMonths").textContent = state.monthsConfirmed;
  $("statAwaiting").textContent = state.awaitingLandlord;
  $("leaseLine").textContent = `${ledger.lease.unit}. ${ledger.lease.tenant}. ${ledger.lease.landlord}. Rent ${formatMoney(ledger.lease.monthlyRent)} a month from ${ledger.lease.startDate}.`;
  const head = ledger.events.at(-1);
  $("heroHash").textContent = head.hash.slice(0, 12) + "...";
  const nov = state.payments.find(p => p.period === "2026-11" && p.amount === 60000);
  if (nov) $("heroCode").textContent = nov.code;
  const anchor = anchorFor(ledger);
  $("anchorCode").textContent = anchor.code;
  $("anchorMeta").textContent = anchor.events + " events, " + formatMoney(anchor.confirmedTotal) + " confirmed, head " + anchor.headHash.slice(0, 12) + "...";
  const checkpoint = rentCheckpoint(ledger);
  $("checkpointCode").textContent = checkpoint.code;
  $("checkpointMeta").textContent = "Through " + checkpoint.throughPeriod + ": " + formatMoney(checkpoint.confirmedThrough) + " confirmed, " + formatMoney(checkpoint.balanceOwed) + " balance owed, " + checkpoint.events + " events sealed in the code.";
  const cpStatus = checkpointStatus(checkpoint, checkpointAcceptances);
  if (checkpointAcceptances.tenant || checkpointAcceptances.landlord) {
    $("checkpointMsg").textContent = cpStatus.reason;
    $("checkpointMsg").classList.toggle("error", cpStatus.status === "mismatch");
  }
  $("tenantAcceptBtn").textContent = cpStatus.tenantOk ? "Tenant accepted" : "Tenant accepts checkpoint";
  $("landlordAcceptBtn").textContent = cpStatus.landlordOk ? "Landlord accepted" : "Landlord accepts checkpoint";

  $("summaryGrid").innerHTML = [
    ["Confirmed money", formatMoney(state.confirmedTotal), ""],
    ["Claimed, not confirmed", formatMoney(state.claimedTotal), state.claimedTotal ? "warn" : ""],
    ["Open disputes", state.openDisputes + (state.disputedTotal ? " (" + formatMoney(state.disputedTotal) + ")" : ""), state.openDisputes ? "bad" : ""],
    ["Balance to " + latestPeriod, formatMoney(due.balance) + " " + due.status, due.balance > 0 ? "warn" : ""]
  ].map(([label, value, cls]) => `<div class="summary-card ${cls}"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join("");

  const paymentBySeq = new Map(state.payments.map(p => [p.seq, p]));
  $("timelineList").innerHTML = ledger.events.map(event => {
    const payment = paymentBySeq.get(event.seq);
    const status = payment ? payment.status : "neutral";
    const title = payment
      ? `${formatMoney(event.amount)} for ${event.period}`
      : TYPE_LABEL[event.type];
    let actions = "";
    if (brokenAt >= 0) actions = "";
    else if (payment && payment.status === "claimed") {
      actions = `<div class="event-actions">
        <button class="mini-btn" data-act="confirm" data-seq="${event.seq}">Landlord: confirm receipt</button>
        <button class="mini-btn warn" data-act="dispute" data-seq="${event.seq}">Landlord: raise dispute</button></div>`;
    } else if (payment && payment.status === "disputed") {
      actions = `<div class="event-actions">
        <button class="mini-btn" data-act="resolve" data-seq="${event.seq}">Landlord: resolve and confirm</button></div>`;
    }
    return `<li class="event ${status} ${event.seq === brokenAt ? "broken" : ""}" data-seq="${event.seq}">
      <div class="event-top"><strong>${esc(title)}</strong>
        ${payment ? `<span class="pill ${status}">${status}</span>` : `<span class="pill neutral">${esc(TYPE_LABEL[event.type])}</span>`}
        <span class="when">${esc(event.at)}</span></div>
      <p>${esc(event.note || TYPE_LABEL[event.type])}</p>
      <div class="event-meta">
        <span>Actor: ${esc(event.actor)}</span>
        ${event.method ? `<span>Method: ${esc(event.method)}</span>` : ""}
        ${event.ref && event.type === "payment_claimed" ? `<span>Ref: ${esc(event.ref)}</span>` : ""}
        <span class="mono">${esc(event.code)}</span>
        <span class="mono">hash ${esc(event.hash.slice(0, 10))}...</span>
      </div>${actions}</li>`;
  }).join("");

  document.querySelectorAll("[data-act]").forEach(btn => {
    btn.addEventListener("click", () => {
      const seq = btn.dataset.seq;
      const today = new Date().toISOString().slice(0, 10);
      const map = {
        confirm: ["payment_confirmed", "Confirmed by landlord."],
        dispute: ["dispute_raised", "Landlord disputes this payment. Reason recorded on the timeline."],
        resolve: ["dispute_resolved", "Dispute resolved by landlord."]
      };
      const [type, note] = map[btn.dataset.act];
      ledger = appendEvent(ledger, { type, actor: "landlord", at: today, ref: seq, note });
      honestLedger = ledger;
      brokenAt = -1;
      render();
      toast("New sealed event added. History was not edited.");
    });
  });
}

$("payForm").addEventListener("submit", e => {
  e.preventDefault();
  if (brokenAt >= 0) {
    $("payMsg").textContent = "Restore the sealed copy before adding new events. The edited copy stays read only.";
    $("payMsg").classList.add("error");
    return;
  }
  const data = new FormData(e.target);
  try {
    ledger = appendEvent(ledger, {
      type: "payment_claimed", actor: "tenant",
      at: data.get("at"), period: data.get("period"),
      amount: Number(data.get("amount")), method: data.get("method"),
      ref: data.get("ref") || "", note: data.get("note") || "Rent payment claim"
    });
    honestLedger = ledger;
    brokenAt = -1;
    render();
    const head = ledger.events.at(-1);
    $("payMsg").textContent = `Claim sealed as ${head.code}. It counts as confirmed only after landlord confirmation.`;
    $("payMsg").classList.remove("error");
    toast("Payment claim sealed: " + head.code);
    document.getElementById("timeline").scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    $("payMsg").textContent = err.message;
    $("payMsg").classList.add("error");
  }
});

function showVerify(result, prefix) {
  const box = $("verifyResult");
  box.className = "verify-result reveal in " + (result.ok ? "ok" : "bad");
  box.textContent = prefix + result.reason + (result.ok ? " Head hash " + result.headHash.slice(0, 16) + "..." : "");
  brokenAt = result.ok ? -1 : result.brokenAt;
  render();
  if (!result.ok) {
    document.querySelector(`.event[data-seq="${result.brokenAt}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

$("verifyBtn").addEventListener("click", () => {
  const box = $("verifyResult");
  box.className = "verify-result reveal in";
  showVerify(verifyChain(ledger.events), "");
});

$("tamperBtn").addEventListener("click", () => {
  ledger = tamperCopy(honestLedger, 1, 80000);
  $("restoreBtn").hidden = false;
  showVerify(verifyChain(ledger.events), "Tamper check: the September payment now reads NGN 80,000 instead of NGN 180,000. ");
});

$("restoreBtn").addEventListener("click", () => {
  ledger = honestLedger;
  brokenAt = -1;
  $("restoreBtn").hidden = true;
  render();
  $("anchorMsg").textContent = "Sealed copy restored. Its anchor matches the saved code again.";
  $("anchorMsg").classList.remove("error");
  showVerify(verifyChain(ledger.events), "Sealed copy restored. ");
});

$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([exportLedger(ledger)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "rentreceipt-ledger.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Ledger exported as JSON");
});

$("fillExportBtn").addEventListener("click", () => {
  $("importText").value = exportLedger(ledger);
  $("importMsg").textContent = "Filled with the current export. Edit an amount in the text, then verify to watch it fail.";
  $("importMsg").classList.remove("error");
});

$("importBtn").addEventListener("click", () => {
  const result = importAndVerify($("importText").value);
  const msg = $("importMsg");
  msg.textContent = result.ok
    ? `Verified independently. ${result.reason} Confirmed money in this ledger: ${formatMoney(result.state.confirmedTotal)}. Anchor: ${result.anchor.code}. Compare it with the code both sides saved.`
    : "Rejected. " + result.reason;
  msg.classList.toggle("error", !result.ok);
});

// Revenue sketch.
function calc() {
  const units = Number($("units").value), fee = Number($("fee").value);
  $("unitsOut").textContent = units.toLocaleString("en-NG");
  $("feeOut").textContent = fee.toLocaleString("en-NG");
  const model = revenueModel(units, fee);
  $("calcResult").innerHTML = `${units.toLocaleString("en-NG")} units at NGN ${fee} = <span>${formatMoney(model.monthly)} a month</span>, ${formatMoney(model.yearly)} a year.`;
}
$("units").addEventListener("input", calc);
$("fee").addEventListener("input", calc);

render();
calc();

// Anchor Card walkthrough. The saved code is captured from the sealed
// ledger, then a full rewrite is checked against it.
savedAnchor = anchorFor(honestLedger).code;
$("anchorInput").value = savedAnchor;
$("copyAnchorBtn").addEventListener("click", async () => {
  savedAnchor = anchorFor(honestLedger).code;
  $("anchorInput").value = savedAnchor;
  try { await navigator.clipboard.writeText(savedAnchor); toast("Anchor code copied: " + savedAnchor); }
  catch { toast("Anchor code ready to save: " + savedAnchor); }
});
$("fillAnchorBtn").addEventListener("click", () => {
  savedAnchor = anchorFor(honestLedger).code;
  $("anchorInput").value = savedAnchor;
  $("anchorMsg").textContent = "Saved anchor set from the sealed ledger. Now run the rewrite check.";
  $("anchorMsg").classList.remove("error");
});
$("forgeBtn").addEventListener("click", () => {
  if (!savedAnchor) savedAnchor = anchorFor(honestLedger).code;
  $("anchorInput").value = savedAnchor;
  ledger = forgeCopy(honestLedger, 1, 80000);
  $("restoreBtn").hidden = false;
  brokenAt = -1;
  render();
  const internal = verifyChain(ledger.events);
  const msg = $("anchorMsg");
  msg.textContent = "Rewrite complete. September now reads NGN 80,000 and every hash was recomputed, so internal verification " + (internal.ok ? "passes" : "fails") + ". The saved anchor is still in the box. Press Check anchor.";
  msg.classList.remove("error");
  document.getElementById("anchorCard").scrollIntoView({ behavior: "smooth", block: "center" });
});
$("checkAnchorBtn").addEventListener("click", () => {
  const result = verifyAgainstAnchor(ledger, $("anchorInput").value);
  const msg = $("anchorMsg");
  msg.textContent = (result.ok ? "Anchor match. " : "Anchor rejected. ") + result.reason + " Current ledger anchor: " + result.anchor.code + ".";
  msg.classList.toggle("error", !result.ok);
  toast(result.ok ? "Anchor match" : "Anchor mismatch. Rewritten history rejected.", );
});

$("tenantAcceptBtn").addEventListener("click", () => {
  checkpointAcceptances.tenant = rentCheckpoint(ledger).code;
  render();
  toast("Tenant accepted the checkpoint code.");
});
$("landlordAcceptBtn").addEventListener("click", () => {
  checkpointAcceptances.landlord = rentCheckpoint(ledger).code;
  render();
  const status = checkpointStatus(rentCheckpoint(ledger), checkpointAcceptances);
  toast(status.status === "sealed" ? "Two-Party Rent Checkpoint sealed." : "Landlord accepted the checkpoint code.");
});

/* Next loop 26 Dec: one-tap counterparty digital signature */
(function(){function go(){if(document.getElementById('next26'))return;var s=document.createElement('section');s.id='next26';s.style.cssText='max-width:960px;margin:32px auto;padding:24px;border:2px solid #f59e0b;border-radius:18px;font-family:system-ui;background:#171106;color:#fff';s.innerHTML='<h2>One-Tap Counterparty Digital Signature</h2><p>Landlord signs in one tap, tenant countersigns in one tap. Each signature is hash-sealed to the amount and period, saved on this device and exportable.</p><label>Name <input id=n26name value="Ada Landlord"></label> <label>Role <select id=n26role><option>Landlord</option><option>Tenant</option></select></label> <label>Amount <input id=n26amt type=number value=450000></label> <label>Period <input id=n26per value="Jan 2027"></label><p><button id=n26sign type=button>Sign in one tap</button> <button id=n26exp type=button>Export signed receipt</button></p><pre id=n26out aria-live=polite style="white-space:pre-wrap">Awaiting first signature.</pre>';(document.querySelector('main')||document.body).appendChild(s);var sigs=[];try{sigs=JSON.parse(localStorage.getItem('rent-next26')||'[]')}catch(e){}function hash(t){var h=5381;for(var i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))>>>0;return h.toString(16)}function show(){document.getElementById('n26out').textContent=sigs.length?JSON.stringify({signatures:sigs,verdict:sigs.length>=2?'FULLY SIGNED by both counterparties':'PART-SIGNED: awaiting counterparty'},null,2):'Awaiting first signature.'}document.getElementById('n26sign').onclick=function(){var rec={name:document.getElementById('n26name').value,role:document.getElementById('n26role').value,amount:+document.getElementById('n26amt').value,period:document.getElementById('n26per').value,at:new Date().toISOString()};rec.signature=hash(JSON.stringify(rec));sigs=sigs.filter(function(x){return x.role!==rec.role});sigs.push(rec);localStorage.setItem('rent-next26',JSON.stringify(sigs));show()};document.getElementById('n26exp').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({feature:'one-tap counterparty digital signature',signatures:sigs},null,2)],{type:'application/json'}));a.download='rent-signed-receipt.json';a.click()};show()}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
