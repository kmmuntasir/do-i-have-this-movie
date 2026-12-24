import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import adapter from '../adapters/yts-adapter.js';

/** Every card the adapter finds in the markup, as [title, year]. */
function read(html) {
  globalThis.document = new JSDOM(html).window.document;
  return [...document.querySelectorAll(adapter.getTargetSelectors().join(','))]
    .map((el) => [adapter.extractTitle(el)?.trim(), adapter.extractYear(el)]);
}

test('yts.pw layout', () => {
  assert.deepEqual(read(`
    <div id="movie-poster"></div><div id="movie-info"><h1>Omega</h1><h2>2026</h2></div>
    <div id="movie-related"><a title="Remember (2015)"></a></div>
    <div class="browse-movie-wrap"><a class="browse-movie-title">Swapped</a><div class="browse-movie-year">2024</div></div>`),
  [['Omega', 2026], ['Remember', 2015], ['Swapped', 2024]]);
});

test('yts.vg layout', () => {
  assert.deepEqual(read(`
    <div class="box-img"></div><div class="title-year"><h1>Sea Devils</h1><p class="movie-year-header-row"> <a>1953</a></p></div>
    <div class="full"><a class="browse-movie-link"><span class="product_name">Seance</span><span class="product_year">2024</span></a></div>`),
  [['Sea Devils', 1953], ['Seance', 2024]]);
});

test('yts.rs layout', () => {
  assert.deepEqual(read(`
    <div class="movie-info"><h1>Omega</h1><h2>2026</h2><h2>Drama</h2></div>
    <div class="movie-poster"><div class="card"><div class="image-container"></div></div></div>
    <div class="card"><a class="image-container-link" title="Nowhere (1997)"></a></div>`),
  [['Omega', 2026], ['Nowhere', 1997]]);
});
