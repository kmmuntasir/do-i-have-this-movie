import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import adapter from '../adapters/made2seed-adapter.js';
import { matchShowFile } from '../sources/utils/file-matcher.js';

function read(html, path = '/') {
  globalThis.window = new JSDOM(html, { url: `https://made2seed.org${path}` }).window;
  return [...window.document.querySelectorAll(adapter.getTargetSelectors().join(','))]
    .map((el) => [adapter.extractTitle(el), adapter.extractYear(el), adapter.extractKind(el)]);
}
const poster = (alt) => `<div class="poster"><img alt="${alt}"></div>`;

test('cards tell movies from shows', () => {
  assert.deepEqual(read(`
    <div class="card" data-kind="movies">${poster('Blade Runner 2049 (2017)')}</div>
    <div class="card" data-kind="series">${poster('Emily in Paris (2020)')}</div>`),
  [['Blade Runner 2049', 2017, 'movie'], ['Emily in Paris', 2020, 'series']]);
});

test('title page poster takes its kind from the URL', () => {
  const html = `<div class="card">${poster('Fargo (2014)')}</div>`;
  assert.equal(read(html, '/series/fargo-2014')[0][2], 'series');
  assert.equal(read(html, '/movies/fargo-2014')[0][2], 'movie');
});

test('matchShowFile', () => {
  const yes = [["Grey's Anatomy", 2005, 'Greys.Anatomy.S01E02.720p.mkv'], ['Fargo', 2014, 'Fargo (2014) - s01e01.mkv'],
    ['Fargo', 2014, 'Fargo (2014).mkv'], ['1923', 2022, '1923.S01E01.mkv'], ['The Office', null, 'The Office (US) S01E01.mkv']];
  const no = [['You', 2018, 'Young.Sheldon.S01E01.mkv'], ['Fargo', 2014, 'Fargo (1996).mkv'],
    ['Fargo', 2014, 'Fargo.mkv'], ['Lost', 2004, 'Lost.in.Space.2018.S01E01.mkv']];
  for (const args of yes) assert.equal(matchShowFile(...args), true, args[2]);
  for (const args of no) assert.equal(matchShowFile(...args), false, args[2]);
});
