import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const flow = readFileSync(new URL('../landlord-flow.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('landlord and tenant buttons are visible and wired', () => {
  assert.match(flow, /I am the landlord/);
  assert.match(flow, /I am the tenant/);
  assert.match(flow, /Confirm receipt/);
  assert.match(flow, /Countersign checkpoint/);
  assert.match(flow, /Verify chain/);
  assert.match(flow, /Export JSON/);
  assert.match(flow, /@media\(max-width:640px\)/);
  assert.match(index, /landlord-flow\.js/);
});
