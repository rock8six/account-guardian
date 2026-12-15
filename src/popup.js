"use strict";

var LABEL = {
  ok: "一致しています",
  warn: "想定と違うアカウントです",
  unset: "想定アカウントが未設定です",
  out: "ログインしていません"
};

var SITE_LABEL = {
  "github.com": "GitHub",
  "x.com": "X",
  "dash.cloudflare.com": "Cloudflare"
};

function fmt(site, v) {
  if (!v) return null;
  return site === "dash.cloudflare.com" ? v : "@" + v;
}

chrome.storage.local.get({ lastState: null }, function (data) {
  var s = data.lastState;
  if (!s) {
    document.getElementById("status").textContent =
      "対応サイト（GitHub / X / Cloudflare）のページを開くと判定します";
    return;
  }
  document.getElementById("site").textContent =
    (SITE_LABEL[s.site] || s.site || "") + (s.site ? "（" + s.site + "）" : "");
  document.getElementById("current").textContent =
    fmt(s.site, s.currentUser) || "（なし）";
  document.getElementById("expected").textContent =
    fmt(s.site, s.expected) || "未設定";
  var el = document.getElementById("status");
  el.textContent = LABEL[s.status] || s.status;
  el.classList.add(s.status);
});

document.getElementById("open-options").addEventListener("click", function () {
  chrome.runtime.openOptionsPage();
});
