// Chrome closes extension pages and clears storage.session on reload. Keep
// only a window ID and one companion tab ID, never the URLs or titles.
const marker = await chrome.tabs.getCurrent();
let revision = 0;
async function rememberWindow() {
  const current = ++revision;
  const tabs = await chrome.tabs.query({ windowId: marker.windowId });
  if (current !== revision || !tabs.some(t => t.id === marker.id)) return;
  const collected = tabs.filter(t => !t.incognito && /^https?:/.test(t.url));
  const tab = collected[0];
  if (tab) await chrome.storage.local.set({ storageAnchor: { windowId: marker.windowId, tabId: tab.id } });
  else await chrome.storage.local.remove('storageAnchor');
  if (current === revision) document.title = `大肥鱼收纳窗口 · ${collected.length} 个标签`;
}
chrome.tabs.onAttached.addListener((id, info) => {
  if (info.newWindowId === marker.windowId) void rememberWindow();
});
chrome.tabs.onDetached.addListener((id, info) => {
  if (info.oldWindowId === marker.windowId) void rememberWindow();
});
chrome.tabs.onRemoved.addListener((id, info) => {
  if (info.windowId === marker.windowId && !info.isWindowClosing && id !== marker.id) void rememberWindow();
});
await rememberWindow();
