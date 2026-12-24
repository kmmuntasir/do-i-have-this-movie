document.getElementById('openOptionsBtn').addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

chrome.storage.local.get('sources').then(({ sources = {} }) => {
  const enabled = Object.values(sources).some((source) => source.enabled);
  document.getElementById('intro').hidden = !enabled;
  document.getElementById('no-sources').hidden = enabled;
});
