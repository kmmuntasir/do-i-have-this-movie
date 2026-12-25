import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHost, isCovered, domainOf } from '../sites.js';

test('parseHost accepts URLs and bare domains', () => {
  assert.equal(parseHost(' https://www.YTS.foo/movie/x?y=1 '), 'yts.foo');
  assert.equal(parseHost('yts.foo'), 'yts.foo');
  assert.equal(parseHost('yts.foo:8080/browse'), 'yts.foo');
  assert.equal(parseHost('en.yts.foo'), 'en.yts.foo');
});

test('parseHost rejects anything that would not make a valid match pattern', () => {
  for (const bad of ['', 'com', '*', '*.com', 'yts foo', '1.2.3.4', '[::1]', 'file:///etc', 'chrome://settings']) {
    assert.equal(parseHost(bad), null, bad);
  }
});

test('isCovered matches the domain and its subdomains only', () => {
  const patterns = ['*://*.yts.vg/*'];
  assert.equal(isCovered('yts.vg', patterns), true);
  assert.equal(isCovered('en.yts.vg', patterns), true);
  assert.equal(isCovered('notyts.vg', patterns), false);
});

test('every manifest pattern reads back as a plain domain', () => {
  const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url)));
  for (const pattern of manifest.content_scripts[0].matches) {
    assert.equal(`*://*.${parseHost(domainOf(pattern))}/*`, pattern);
  }
});
