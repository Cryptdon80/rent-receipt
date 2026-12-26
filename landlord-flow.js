/* RentReceipt compact role dashboard (26 Dec 2026). Replaces the giant sticky button lineup. */
(function () {
  if (document.getElementById('role-dashboard')) return;
  var css = [
    '#role-dashboard,#role-dashboard *{box-sizing:border-box}',
    '#role-dashboard{width:min(1120px,calc(100% - 32px));margin:18px auto 8px;padding:18px;border:1px solid rgba(11,79,58,.16);border-radius:20px;background:#fffdf7;color:#12251d;box-shadow:0 14px 36px rgba(9,45,34,.10);font:inherit}',
    '[data-theme="dark"] #role-dashboard{background:#10231b;color:#f2f7f3;border-color:rgba(255,255,255,.16)}',
    '.rd-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}',
    '.rd-eyebrow{margin:0 0 4px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#0b7a55}',
    '.rd-title{margin:0;font-size:clamp(20px,3vw,27px);line-height:1.15;letter-spacing:-.02em}',
    '.rd-sub{margin:6px 0 0;font-size:13.5px;line-height:1.45;opacity:.78;max-width:560px}',
    '.rd-live{display:inline-flex;align-items:center;gap:7px;padding:7px 11px;border-radius:999px;background:#e7f4ec;color:#0b4f3a;font-size:12px;font-weight:750;white-space:nowrap}',
    '.rd-live i{width:8px;height:8px;border-radius:50%;background:#12a56b;flex:none}',
    '.rd-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;max-width:430px;margin:16px 0 12px;padding:4px;border-radius:999px;background:#e9efe9}',
    '[data-theme="dark"] .rd-seg{background:rgba(255,255,255,.10)}',
    '.rd-seg button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:9px 14px;border:0;border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:14.5px;font-weight:800;cursor:pointer}',
    '.rd-seg button svg{width:18px;height:18px;flex:none}',
    '.rd-seg button[aria-pressed="true"]{background:#0b4f3a;color:#fff;box-shadow:0 5px 14px rgba(11,79,58,.28)}',
    '.rd-status{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}',
    '.rd-chip{display:inline-flex;align-items:center;gap:7px;padding:6px 10px;border:1px solid rgba(11,79,58,.16);border-radius:999px;font-size:12px;font-weight:700}',
    '.rd-chip i{width:7px;height:7px;border-radius:50%;background:#e3a008;flex:none}',
    '.rd-chip.ok i{background:#12a56b}',
    '.rd-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}',
    '.rd-card{display:flex;flex-direction:column;align-items:flex-start;gap:7px;min-height:104px;padding:15px;border:1px solid rgba(11,79,58,.16);border-radius:16px;background:#fff;color:inherit;text-align:left;font:inherit;cursor:pointer;transition:transform .15s ease,border-color .15s ease,box-shadow .15s ease}',
    '[data-theme="dark"] .rd-card{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.16)}',
    '.rd-card:hover{transform:translateY(-2px);border-color:#0b7a55;box-shadow:0 10px 24px rgba(9,45,34,.12)}',
    '.rd-ic{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;background:#e7f4ec;color:#0b4f3a}',
    '.rd-ic svg{width:20px;height:20px}',
    '.rd-card strong{font-size:15px;line-height:1.25}',
    '.rd-card span{font-size:12.5px;line-height:1.4;opacity:.75}',
    '.rd-shared{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid rgba(11,79,58,.14)}',
    '.rd-shared button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 12px;border:1px solid rgba(11,79,58,.25);border-radius:12px;background:transparent;color:inherit;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer}',
    '.rd-shared button svg{width:17px;height:17px;flex:none}',
    '.rd-shared button:hover{background:#e7f4ec;color:#0b4f3a}',
    '#role-dashboard button:focus-visible{outline:3px solid #f5c542;outline-offset:2px}',
    '.rd-note{margin:10px 2px 0;font-size:12.5px;opacity:.75}',
    '@media (max-width:640px){#role-dashboard{width:calc(100% - 24px);margin:12px auto 6px;padding:15px;border-radius:17px}.rd-seg{max-width:none}.rd-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.rd-grid[data-count="3"] .rd-card:last-child{grid-column:span 2}.rd-card{min-height:98px;padding:13px}.rd-live{white-space:normal}}',
    '@media (prefers-reduced-motion:reduce){.rd-card{transition:none}}'
  ].join('');
  var style = document.createElement('style');
  style.id = 'role-dashboard-style';
  style.textContent = css;
  document.head.appendChild(style);
  function icon(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var ICONS = {
    landlord: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6',
    tenant: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    confirm: 'M20 6 9 17l-5-5',
    dispute: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    sign: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
    add: 'M12 5v14M5 12h14',
    shield: 'M12 3l8 3v6c0 4.5-3.4 7.7-8 9-4.6-1.3-8-4.5-8-9V6zM9 12l2 2 4-4',
    download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3'
  };
  var ACTIONS = {
    landlord: [
      { id: 'confirm', icon: 'confirm', title: 'Confirm receipt', desc: 'Approve the latest tenant claim on the timeline.' },
      { id: 'dispute', icon: 'dispute', title: 'Raise dispute', desc: 'Flag a short or incorrect payment, on record.' },
      { id: 'countersign', icon: 'sign', title: 'Countersign checkpoint', desc: 'Accept the shared checkpoint code as landlord.' }
    ],
    tenant: [
      { id: 'add', icon: 'add', title: 'Add payment claim', desc: 'Record rent you paid and seal it in the chain.' },
      { id: 'accept', icon: 'sign', title: 'Accept checkpoint', desc: 'Accept the shared checkpoint code as tenant.' }
    ]
  };
  var STATUS = {
    landlord: [['Awaiting your confirmation', ''], ['Checkpoint open', ''], ['Chain sealed', 'ok']],
    tenant: [['Latest claim sealed', 'ok'], ['Awaiting landlord', ''], ['Checkpoint open', '']]
  };
  var SHARED = [
    { id: 'verify', icon: 'shield', label: 'Verify chain' },
    { id: 'export', icon: 'download', label: 'Export JSON' }
  ];
  var section = document.createElement('section');
  section.id = 'role-dashboard';
  section.setAttribute('aria-label', 'Landlord and tenant role dashboard');
  section.innerHTML =
    '<div class="rd-head"><div><p class="rd-eyebrow">Role dashboard</p>' +
    '<h2 class="rd-title">What do you need to do?</h2>' +
    '<p class="rd-sub">Pick your side. Only your actions show — shared tools sit once, below.</p></div>' +
    '<span class="rd-live"><i></i>Example ledger · guest friendly</span></div>' +
    '<div class="rd-seg" role="group" aria-label="Choose your role">' +
    '<button type="button" data-role="landlord" aria-pressed="true">' + icon(ICONS.landlord) + 'Landlord</button>' +
    '<button type="button" data-role="tenant" aria-pressed="false">' + icon(ICONS.tenant) + 'Tenant</button></div>' +
    '<div class="rd-status" aria-label="Ledger status"></div>' +
    '<div class="rd-grid"></div>' +
    '<div class="rd-shared" aria-label="Shared tools">' +
    SHARED.map(function (a) { return '<button type="button" data-action="' + a.id + '">' + icon(ICONS[a.icon]) + a.label + '</button>'; }).join('') +
    '</div><p class="rd-note" role="status" aria-live="polite"></p>';
  var main = document.querySelector('main');
  if (main) main.insertBefore(section, main.firstChild); else document.body.insertBefore(section, document.body.firstChild);
  var note = section.querySelector('.rd-note');
  function render(role) {
    section.querySelectorAll('[data-role]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.role === role)); });
    section.querySelector('.rd-status').innerHTML = STATUS[role].map(function (s) {
      return '<span class="rd-chip ' + s[1] + '"><i></i>' + s[0] + '</span>';
    }).join('');
    var grid = section.querySelector('.rd-grid');
    grid.dataset.count = ACTIONS[role].length;
    grid.innerHTML = ACTIONS[role].map(function (a) {
      return '<button type="button" class="rd-card" data-action="' + a.id + '"><span class="rd-ic">' + icon(ICONS[a.icon]) + '</span><strong>' + a.title + '</strong><span>' + a.desc + '</span></button>';
    }).join('');
    try { localStorage.setItem('rentreceipt-role', role); } catch (e) {}
  }
  function clickOutside(text) {
    var els = Array.prototype.slice.call(document.querySelectorAll('button, a'));
    var el = els.filter(function (x) { return !section.contains(x) && x.textContent.trim().toLowerCase().indexOf(text.toLowerCase()) !== -1; })[0];
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.click(); return true; }
    return false;
  }
  function go(hash) { location.hash = hash; var t = document.querySelector(hash); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
  var TARGETS = {
    confirm: function () { return clickOutside('Landlord: confirm receipt'); },
    dispute: function () { return clickOutside('Landlord: raise dispute'); },
    countersign: function () { return clickOutside('Landlord accepts checkpoint'); },
    accept: function () { return clickOutside('Tenant accepts checkpoint'); },
    verify: function () { go('#verify'); return clickOutside('Verify the chain'); },
    export: function () { go('#verify'); return clickOutside('Export JSON'); },
    add: function () { go('#add'); var f = document.querySelector('#add input, #add select'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 450); return true; }
  };
  section.addEventListener('click', function (ev) {
    var roleBtn = ev.target.closest('[data-role]');
    if (roleBtn) { render(roleBtn.dataset.role); note.textContent = roleBtn.dataset.role === 'landlord' ? 'Showing landlord actions.' : 'Showing tenant actions.'; return; }
    var btn = ev.target.closest('[data-action]');
    if (!btn) return;
    var ok = TARGETS[btn.dataset.action] && TARGETS[btn.dataset.action]();
    note.textContent = ok ? 'Done — see the updated ledger below.' : 'That control is further down the page.';
  });
  var saved = 'landlord';
  try { if (localStorage.getItem('rentreceipt-role') === 'tenant') saved = 'tenant'; } catch (e) {}
  render(saved);
})();
