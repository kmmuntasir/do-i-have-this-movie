import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import adapter from '../adapters/yfetch-adapter.js';

test('yfetch cards and detail popup', () => {
  const { document } = new JSDOM(`
    <div class="movie-card"><div class="poster-wrap"></div><div class="card-title">Queen at Sea</div>
      <div class="card-year"> <span>2026</span> <span>7.5</span></div></div>
    <div class="modal-body"><div class="modal-poster"></div><h2 class="modal-title">The Weird Kidz</h2>
      <div class="modal-meta"> <span>2022</span><span>90 min</span></div></div>`).window;
  const found = [...document.querySelectorAll(adapter.getTargetSelectors().join(','))];
  assert.deepEqual(found.map((el) => [adapter.extractTitle(el), adapter.extractYear(el), adapter.getBadgeParent(el).className]),
    [['Queen at Sea', 2026, 'poster-wrap'], ['The Weird Kidz', 2022, 'modal-poster']]);
});
