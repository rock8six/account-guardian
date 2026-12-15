// アカウント番人 - service worker
// content script から受けた状態でバッジを出すだけ。外部通信はしない。
"use strict";

var BADGE = {
  ok: { text: "✓", color: "#15803d" },
  warn: { text: "!", color: "#b91c1c" },
  unset: { text: "?", color: "#6b7280" },
  out: { text: "", color: "#6b7280" }
};

chrome.runtime.onMessage.addListener(function (msg, sender) {
  if (!msg || msg.type !== "account-state" || !sender.tab) return;
  var b = BADGE[msg.status] || BADGE.unset;
  chrome.action.setBadgeText({ tabId: sender.tab.id, text: b.text });
  chrome.action.setBadgeBackgroundColor({ tabId: sender.tab.id, color: b.color });
  chrome.storage.local.set({
    lastState: {
      site: msg.site,
      status: msg.status,
      currentUser: msg.currentUser,
      expected: msg.expected,
      tabId: sender.tab.id,
      at: Date.now()
    }
  });
});
