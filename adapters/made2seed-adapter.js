import BaseAdapter from './base-adapter.js';

/**
 * Made2SeedAdapter - Movies and shows on made2seed.org. Every poster, on cards
 * and on title pages, carries "Title (year)" as its image alt text.
 */
class Made2SeedAdapter extends BaseAdapter {
  canHandle(hostname) {
    return hostname === 'made2seed.org' || hostname.endsWith('.made2seed.org');
  }

  getTargetSelectors() {
    return ['.card .poster'];
  }

  /** @returns {RegExpMatchArray|undefined} [, title, year] */
  parse(element) {
    return element.querySelector('img')?.alt.match(/^(.+) \((\d{4})\)$/) ?? undefined;
  }

  extractTitle(element) {
    return this.parse(element)?.[1];
  }

  extractYear(element) {
    const year = this.parse(element)?.[2];
    return year ? parseInt(year) : null;
  }

  extractKind(element) {
    // The poster on a title page has no data-kind; its URL tells.
    const kind = element.closest('.card').dataset.kind || window.location.pathname.split('/')[1];
    return kind === 'series' ? 'series' : 'movie';
  }
}

export default new Made2SeedAdapter();
