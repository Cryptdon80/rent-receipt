import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../landlord-flow.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const count = (s, needle) => s.split(needle).length - 1;
test('compact segmented role dashboard, no giant sticky lineup', () => {
  assert.match(src, /role-dashboard/);
  assert.match(src, /rd-seg/);
  assert.match(src, /data-role="landlord"/);
  assert.match(src, /data-role="tenant"/);
  assert.match(src, /aria-pressed/);
  assert.doesNotMatch(src, /position:sticky/);
  assert.doesNotMatch(src, /min-height:52px/);
  assert.doesNotMatch(src, /I am the landlord/);
});
test('action grid cards with icons and status, shared tools once', () => {
  assert.match(src, /rd-grid/);
  assert.match(src, /rd-card/);
  assert.match(src, /rd-status/);
  assert.match(src, /<svg/);
  for (const id of ['confirm','dispute','countersign','add','accept','verify','export']) assert.match(src, new RegExp("id: '" + id + "'"));
  assert.equal(count(src, 'Verify chain'), 1);
  assert.equal(count(src, 'Export JSON'), 2, 'one shared label plus its downstream click target');
});
test('mobile 390 layout uses two columns and cannot overflow', () => {
  assert.match(src, /@media \(max-width:640px\)/);
  assert.match(src, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(src, /width:calc\(100% - 24px\)/);
  assert.match(src, /box-sizing:border-box/);
});
test('Firebase guest entry is preserved', () => {
  assert.match(index, /guest-explore/);
  assert.match(index, /rent-auth\.js/);
  assert.match(index, /landlord-flow\.js\?v=roledash20261226/);
});
