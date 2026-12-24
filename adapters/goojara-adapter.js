import BaseAdapter from './base-adapter.js';

/**
 * GoojaraAdapter - Movies and shows on goojara.to and goojara.fyi: posters, text
 * rows (lists and search results) and title pages. Shows are mostly labelled by
 * episode, without a year: "Fargo (S1, Ep2)", "(1.2)", "(S1.E2)",
 * "(Season 1, Episode 2)" or "Fargo S1, E2 - Episode name".
 *
 * goojara.fyi has its own markup: .poster-item and .featured-item posters,
 * .trending-item rows, and title pages with a .detail-poster and a play button
 * that names the movie or show.
 */
class GoojaraAdapter extends BaseAdapter {
  canHandle(hostname) {
    return /(^|\.)goojara\.(to|fyi)$/.test(hostname);
  }

  getTargetSelectors() {
    return ['.dflex a[title]', '.mfeed a', '.imrl',
      '.poster-item a[title]', '.featured-item a[title]', '.trending-item', '.detail-poster'];
  }

  /** @returns {{title: string, year: number|null}|null} */
  parse(element) {
    if (element.matches('.detail-poster')) {
      const title = element.ownerDocument.querySelector('#play-now')?.dataset.title;
      const heading = element.ownerDocument.querySelector('.detail-title')?.textContent || '';
      return title ? { title, year: parseInt(heading.match(/\(((?:19|20)\d{2})\)\s*$/)?.[1]) || null } : null;
    }
    if (element.matches('.poster-item a, .featured-item a')) {
      // On a show's poster this is the year of its latest episode, not its first
      const year = this.extractKind(element) === 'movie' && element.querySelector('.poster-year')?.textContent;
      return { title: element.title, year: parseInt(year) || null };
    }

    const label = (element.title || element.querySelector('img')?.alt || element.textContent).trim();
    const dated = label.match(/^(.+?)\s*\(((?:19|20)\d{2})\)/);
    if (dated) return { title: dated[1], year: parseInt(dated[2]) };
    const episode = label.match(/^(.+?)\s*(?:\((?:S|Season )?\d+[.,]|S\d+, E\d+)/);
    return episode ? { title: episode[1], year: null } : null;
  }

  extractTitle(element) {
    return this.parse(element)?.title;
  }

  extractYear(element) {
    return this.parse(element)?.year ?? null;
  }

  extractKind(element) {
    // goojara.to paths start with m (movie), t (show) or e (episode): /m5QvqN.
    // goojara.fyi has /film/1/name/ and /show/1/name/, and /load/show/1 on the play button.
    const link = element.closest('a') || element.querySelector('a') || element.ownerDocument.querySelector('#play-now');
    return /^\/([te]|show\/|load\/(show|episode)\/)/.test(new URL(link.href).pathname) ? 'series' : 'movie';
  }

  getBadgeParent(element) {
    return element.querySelector('.im, .it') || element;
  }
}

export default new GoojaraAdapter();
