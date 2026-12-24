import BaseAdapter from './base-adapter.js';

/**
 * YFetchAdapter - Movie cards and the detail popup on yfetch.netlify.app
 */
class YFetchAdapter extends BaseAdapter {
  canHandle(hostname) {
    return hostname === 'yfetch.netlify.app';
  }

  getTargetSelectors() {
    return ['.movie-card', '.modal-body'];
  }

  extractTitle(element) {
    return element.querySelector('.card-title, .modal-title')?.textContent;
  }

  extractYear(element) {
    const text = element.querySelector('.card-year span, .modal-meta span')?.textContent;
    return parseInt(text) || null;
  }

  getBadgeParent(element) {
    return element.querySelector('.poster-wrap, .modal-poster');
  }
}

export default new YFetchAdapter();
