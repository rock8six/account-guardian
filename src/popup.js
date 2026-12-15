"use strict";

var LABEL = {
  ok: "一致しています",
  warn: "想定と違うアカウントです",
  unset: "想定アカウントが未設定です",
  out: "ログインしていません"
};

chrome.storage.local.get({ lastState: null }, function (data) {
  var s = data.lastState;
  if (!s) {
    document.getElementById("status").textContent = "GitHubのページを開くと判定します";
    return;
  }
  document.getElementById("current").textContent =
    s.currentUser ? "@" + s.currentUser : "（なし）";
  document.getElementById("expected").textContent =
    s.expected ? "@" + s.expected : "未設定";
  var el = document.getElementById("status");
  el.textContent = LABEL[s.status] || s.status;
  el.classList.add(s.status);
});

document.getElementById("open-options").addEventListener("click", function () {
  chrome.runtime.openOptionsPage();
});
