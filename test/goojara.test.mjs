import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import adapter from '../adapters/goojara-adapter.js';

test('goojara posters, rows and title pages', () => {
  const { document } = new JSDOM(`
    <div class="dflex"><a href="/m5QvqN" title="Wildwood (2026)"><img></a>
      <a href="https://www.goojara.to/e5QaWr" title="Bad Monkey (S2, Ep1)"><img></a>
      <a href="/eabd7M" title="Yellowjackets (4.3)"><img></a></div>
    <ul class="mfeed"><li><a href="/m76EOL"><div class="im"><strong>Dune</strong> (2021) <span>HDR</span></div></a></li>
      <li><a href="/eabd7M"><div class="it"><strong>Tulsa King</strong> (Season 4, Episode 1) <span>HDTV</span></div></a></li>
      <li><a href="/eabd7X"><div class="it"><strong>From</strong> (S1.E1) <span>HDTV</span></div></a></li>
      <li><a href="/tkODWd"><div class="it"><strong>Fargo</strong> (2014) </div></a></li>
      <li><a href="/watch-trends-az">A</a></li></ul>
    <div class="imrl"><a href=""><img alt="Yellowjackets S4, E3 - She's Made of Iron, Sir"></a></div>`,
  { url: 'https://ww1.goojara.to/eabd7M' }).window;
  const found = [...document.querySelectorAll(adapter.getTargetSelectors().join(','))];
  assert.deepEqual(found.map((el) => [adapter.extractTitle(el), adapter.extractYear(el), adapter.extractKind(el)]), [
    ['Wildwood', 2026, 'movie'], ['Bad Monkey', null, 'series'], ['Yellowjackets', null, 'series'],
    ['Dune', 2021, 'movie'], ['Tulsa King', null, 'series'], ['From', null, 'series'], ['Fargo', 2014, 'series'],
    [undefined, null, 'movie'], ['Yellowjackets', null, 'series']]);
});

test('goojara.fyi posters, rows and title pages', () => {
  const read = (html) => {
    const { document } = new JSDOM(html, { url: 'https://goojara.fyi/' }).window;
    return [...document.querySelectorAll(adapter.getTargetSelectors().join(','))]
      .map((el) => [adapter.extractTitle(el), adapter.extractYear(el), adapter.extractKind(el)]);
  };
  assert.deepEqual(read(`
    <div class="featured-item"><a href="/film/1170608/dune-part-three/" title="Dune: Part Three"><img></a></div>
    <div class="poster-item"><a href="/film/40767/no-man-of-her-own/" title="No Man of Her Own"><span class="poster-year">1950</span></a></div>
    <div class="poster-item"><a href="/show/124364/from/" title="FROM"><span class="poster-year">2026</span></a></div>
    <a href="/show/158300/knuckles/" class="trending-item"><span></span> <span><strong>Knuckles</strong><span>(2024)</span></span><span>HDTV</span></a>
    <a href="/film/771/home-alone/" class="trending-item"><strong>Home Alone</strong><span>(1990)</span><span>DVD</span></a>`),
  [['Dune: Part Three', null, 'movie'], ['No Man of Her Own', 1950, 'movie'], ['FROM', null, 'series'],
    ['Knuckles', 2024, 'series'], ['Home Alone', 1990, 'movie']]);
  const page = (heading, title, load) => read(`<div class="detail-poster"><img></div><h1 class="detail-title">${heading}</h1>
    <a id="play-now" data-title="${title}" href="/load/${load}"></a>`)[0];
  assert.deepEqual(page('Bad Santa (2003)', 'Bad Santa', 'movie/10147'), ['Bad Santa', 2003, 'movie']);
  assert.deepEqual(page('Dexter - Season 1', 'Dexter', 'show/1405'), ['Dexter', null, 'series']);
  assert.deepEqual(page('Dexter - S01E02: Crocodile', 'Dexter', 'episode/1405/1/2'), ['Dexter', null, 'series']);
});
