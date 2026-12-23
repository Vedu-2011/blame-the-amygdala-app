declare const chrome: any;
// Runs only on the page you click it on. No history, no storage, no network.
chrome.action.onClicked.addListener(async (tab: { id?: number }) => {
  if (tab.id === undefined) return;
  try { await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["page.js"] }); }
  catch { chrome.action.setBadgeText({ tabId: tab.id, text: "n/a" }); chrome.action.setTitle({ tabId: tab.id, title: "Chrome doesn’t let extensions read this page" }); }
});
