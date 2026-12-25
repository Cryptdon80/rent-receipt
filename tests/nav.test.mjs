import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../rent-nav.css', import.meta.url), 'utf8');
const js = fs.readFileSync(new URL('../rent-nav.js', import.meta.url), 'utf8');
const theme = fs.readFileSync(new URL('../theme.css', import.meta.url), 'utf8');

test('receipt ticket nav replaces dual and sidebar nav', () => {
  assert.match(html, /data-nav="receipt-ticket"/);
  assert.match(html, /rent-nav\.css/);
  assert.match(html, /rent-nav\.js/);
  assert.doesNotMatch(html, /nav1[5]|data-nav="dual"|n1[5]-util|Product<\/span><span>Proof/);
  assert.match(css, /header\.topbar\{position:fixed/);
  assert.match(css, /\.rent-sheet\.open/);
});

test('every nav link target exists with an icon', () => {
  const hrefs = [...html.matchAll(/class="rent-(?:links|grid)"[\s\S]*?<\/nav>/g)]
    .flatMap(block => [...block[0].matchAll(/href="#([^"]+)"/g)].map(m => m[1]));
  assert.equal(hrefs.length, 10);
  for (const id of hrefs) assert.match(html, new RegExp(`id="${id}"`));
  assert.equal((html.match(/<svg/g) || []).length >= 12, true);
});

test('sheet closes, single active, aria stays in sync', () => {
  assert.match(js, /aria-expanded/);
  assert.match(js, /aria-hidden/);
  assert.match(js, /Escape/);
  assert.match(js, /lockUntil/);
  assert.match(js, /setActive/);
});

test('theme switch sits before the menu button, dark palette ships', () => {
  assert.ok(html.indexOf('id="themeBtn"') > -1);
  assert.ok(html.indexOf('id="themeBtn"') < html.indexOf('id="rentMenuBtn"'));
  assert.match(html, /theme\.css/);
  assert.match(theme, /data-theme="dark"/);
  assert.match(js, /rentreceipt-theme/);
  assert.doesNotMatch(html, /audit[-]fix|nav1[5]/);
});
