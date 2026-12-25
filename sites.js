// User-added sites (Settings > Extra sites). The list lives in
// chrome.storage.sync so it follows the user's Google account. Host access does
// not sync: Chrome asks for it once per device.

const KEY = 'customSites';
const SCRIPT_ID = 'custom-sites';

/** Hostname from a pasted URL or bare domain, without "www."; null if not a domain. */
export function parseHost(input) {
  const text = input.trim();
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    if (!/^https?:$/.test(url.protocol)) return null;
    const host = url.hostname.replace(/^www\./, '').replace(/\.$/, '');
    return /^([a-z0-9_-]+\.)+[a-z][a-z0-9-]*$/.test(host) ? host : null;
  } catch {
    return null;
  }
}

export const originFor = (host) => `*://*.${host}/*`;

/** Domain of a manifest pattern (`*://*.domain/*`). */
export const domainOf = (pattern) => pattern.slice('*://*.'.length, -'/*'.length);

/** True if the manifest patterns already cover the host. */
export function isCovered(host, patterns) {
  return patterns.some((pattern) => {
    const domain = domainOf(pattern);
    return host === domain || host.endsWith(`.${domain}`);
  });
}

const builtInScript = () => chrome.runtime.getManifest().content_scripts[0];

export const builtInSites = () => builtInScript().matches.map(domainOf);

export const isBuiltIn = (host) => isCovered(host, builtInScript().matches);

export const hasAccess = (host) => chrome.permissions.contains({ origins: [originFor(host)] });

export async function getCustomSites() {
  return (await chrome.storage.sync.get(KEY))[KEY] || [];
}

export async function addCustomSite(host) {
  const sites = await getCustomSites();
  if (!sites.includes(host)) await chrome.storage.sync.set({ [KEY]: [...sites, host].sort() });
}

export async function removeCustomSite(host) {
  await chrome.storage.sync.set({ [KEY]: (await getCustomSites()).filter((s) => s !== host) });
}

/** Run the content script on every listed site this device has access to. */
async function registerCustomSites() {
  const matches = [];
  for (const host of await getCustomSites()) {
    // A later release may ship a site the user added; do not inject twice.
    if (!isBuiltIn(host) && await hasAccess(host)) matches.push(originFor(host));
  }
  const ids = [SCRIPT_ID];
  const registered = (await chrome.scripting.getRegisteredContentScripts({ ids })).length > 0;
  if (!matches.length) {
    if (registered) await chrome.scripting.unregisterContentScripts({ ids });
    return;
  }
  const { js, css } = builtInScript();
  const script = { id: SCRIPT_ID, matches, js, css };
  await (registered ? chrome.scripting.updateContentScripts([script])
    : chrome.scripting.registerContentScripts([script]));
}

/** Background only: keep registration in step with the list and granted access. */
export function watchCustomSites() {
  // One at a time: adding a site fires a permission event and a storage event together.
  let queue = Promise.resolve();
  const refresh = () => {
    queue = queue.then(registerCustomSites).catch((e) => console.error('Extra sites failed:', e));
  };
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync' || !changes[KEY]) return;
    const { oldValue = [], newValue = [] } = changes[KEY];
    for (const host of oldValue.filter((h) => !newValue.includes(h))) {
      chrome.permissions.remove({ origins: [originFor(host)] }).catch(() => {});
    }
    refresh();
  });
  chrome.permissions.onAdded.addListener(refresh);
  chrome.permissions.onRemoved.addListener(refresh);
  // Chrome drops registered scripts on extension update; this wakes the worker to restore them.
  chrome.runtime.onInstalled.addListener(refresh);
  chrome.runtime.onStartup.addListener(refresh);
}
