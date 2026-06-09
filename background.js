// ============================================================
// background.js — Phase 0 scaffold
// No logic yet. Anchors the background lifecycle and will be
// extended in later phases (messaging, AI calls, etc.).
// ============================================================

console.log('[ClickbaitKiller] Background: starting.');

browser.runtime.onInstalled.addListener((details) => {
  console.log('[ClickbaitKiller] Background: installed/updated. Reason:', details.reason);
});

browser.runtime.onStartup.addListener(() => {
  console.log('[ClickbaitKiller] Background: browser session started.');
});
