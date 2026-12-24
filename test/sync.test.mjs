import test from 'node:test';
import assert from 'node:assert/strict';
import { isSyncEnabled, pushSources, pullSources } from '../sources/sync.js';

function fakeChrome(local, sync = {}) {
  const area = (data) => ({
    data,
    get: async (key) => (key in data ? { [key]: structuredClone(data[key]) } : {}),
    set: async (values) => { Object.assign(data, structuredClone(values)); }
  });
  globalThis.chrome = { storage: { local: area(local), sync: area(sync) } };
  return chrome.storage;
}

test('sync is on until turned off, and never uploads Local Files', async () => {
  const sources = { plex: { token: 'p' }, local: { recursive: true } };
  let storage = fakeChrome({});
  assert.equal(await isSyncEnabled(), true);
  await pushSources(sources);
  assert.deepEqual(storage.sync.data.sources, { plex: { token: 'p' } });

  storage = fakeChrome({ syncEnabled: false });
  await pushSources(sources);
  assert.deepEqual(storage.sync.data, {});
});

test('pull keeps sources saved only on this device', async () => {
  const storage = fakeChrome({ sources: { jellyfin: { apiKey: 'j' }, plex: { token: 'old' } } }, { sources: { plex: { token: 'new' } } });
  assert.equal(await pullSources(), true);
  assert.deepEqual(storage.local.data.sources, { jellyfin: { apiKey: 'j' }, plex: { token: 'new' } });
  assert.equal(await pullSources(), false);
});
