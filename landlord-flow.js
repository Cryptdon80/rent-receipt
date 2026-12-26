// RentReceipt landlord / tenant role flow (26 Dec 2026)
// Visible on mobile and desktop: sticky role bar + role panel.
// Actions proxy to the existing sealed-ledger buttons, so the hash
// chain, checkpoint countersign, verify and export logic is reused.
(function () {
  'use strict';
  var css = [
    '#role-flow{position:sticky;top:8px;z-index:9999;max-width:1100px;margin:14px auto;padding:16px;border:3px solid #f5b301;border-radius:18px;background:#07140f;color:#fff;box-shadow:0 12px 40px rgba(0,0,0,.45);font-family:inherit}',
    '#role-flow h2{margin:0 0 6px;font-size:clamp(22px,4vw,34px);line-height:1.1;color:#fff}',
    '#role-flow p{margin:0 0 14px;color:#e8fff5;font-size:16px}',
    '.role-row,.role-actions{display:flex;flex-wrap:wrap;gap:10px}',
    '.role-row button,.role-actions button{min-height:52px;padding:13px 20px;border-radius:999px;border:2px solid #fff;font-size:17px;font-weight:800;cursor:pointer;flex:1 1 200px}',
    '#iam-landlord{background:#f5b301;color:#111}',
    '#iam-tenant{background:#12b981;color:#04120c}',
    '.role-actions{margin-top:12px}',
    '.role-actions button{background:#fff;color:#07140f;flex-basis:160px}',
    '.role-actions button:focus-visible,.role-row button:focus-visible{outline:4px solid #7dd3fc;outline-offset:2px}',
    '#role-status{margin-top:12px;font-weight:700;color:#fde68a;min-height:24px}',
    '@media(max-width:640px){#role-flow{margin:8px;padding:14px}.role-row button,.role-actions button{flex-basis:100%;width:100%;font-size:18px}}'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function findButton(text) {
    var buttons = Array.prototype.slice.call(document.querySelectorAll('button'));
    return buttons.find(function (b) {
      return !b.closest('#role-flow') && b.textContent.trim().toLowerCase().indexOf(text.toLowerCase()) !== -1;
    });
  }
  function run(label, targetText, status) {
    var target = findButton(targetText);
    if (!target) { status.textContent = label + ': that action is not available right now. Scroll to the timeline or verify section.'; return; }
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () { target.click(); status.textContent = label + ' done. Check the timeline / result below, then Verify and Export.'; }, 450);
  }
  function build() {
    if (document.getElementById('role-flow')) return;
    var main = document.querySelector('main') || document.body;
    var box = document.createElement('section');
    box.id = 'role-flow';
    box.setAttribute('aria-label', 'I am the landlord or tenant');
    box.innerHTML =
      '<h2>Who are you?</h2>' +
      '<p>Landlords: confirm or dispute the tenant claim, countersign the checkpoint, verify the chain, export proof. Tenants: claim a payment, accept the checkpoint, verify and export.</p>' +
      '<div class="role-row">' +
      '<button type="button" id="iam-landlord">I am the landlord</button>' +
      '<button type="button" id="iam-tenant">I am the tenant</button></div>' +
      '<div class="role-actions" id="landlord-actions" hidden>' +
      '<button type="button" data-run="Landlord confirm receipt" data-target="Landlord: confirm receipt">Confirm receipt</button>' +
      '<button type="button" data-run="Landlord raise dispute" data-target="Landlord: raise dispute">Raise dispute</button>' +
      '<button type="button" data-run="Landlord countersign checkpoint" data-target="Landlord accepts checkpoint">Countersign checkpoint</button>' +
      '<button type="button" data-run="Verify chain" data-target="Verify the chain">Verify chain</button>' +
      '<button type="button" data-run="Export JSON" data-target="Export JSON">Export JSON</button></div>' +
      '<div class="role-actions" id="tenant-actions" hidden>' +
      '<button type="button" data-run="Tenant add payment claim" data-target="Add claim to the chain">Add payment claim</button>' +
      '<button type="button" data-run="Tenant accept checkpoint" data-target="Tenant accepts checkpoint">Accept checkpoint</button>' +
      '<button type="button" data-run="Verify chain" data-target="Verify the chain">Verify chain</button>' +
      '<button type="button" data-run="Export JSON" data-target="Export JSON">Export JSON</button></div>' +
      '<div id="role-status" role="status" aria-live="polite">Choose landlord or tenant to see your buttons.</div>';
    main.insertBefore(box, main.firstChild);
    var status = box.querySelector('#role-status');
    box.querySelector('#iam-landlord').addEventListener('click', function () {
      box.querySelector('#landlord-actions').hidden = false;
      box.querySelector('#tenant-actions').hidden = true;
      status.textContent = 'Landlord mode: confirm or dispute the awaiting claim, then countersign, verify and export.';
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    box.querySelector('#iam-tenant').addEventListener('click', function () {
      box.querySelector('#tenant-actions').hidden = false;
      box.querySelector('#landlord-actions').hidden = true;
      status.textContent = 'Tenant mode: add your payment claim, accept the checkpoint, verify and export.';
    });
    box.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-run]');
      if (btn) run(btn.getAttribute('data-run'), btn.getAttribute('data-target'), status);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
