// アカウント番人 - content script（github.com のみ）
// ログイン中ユーザー名は GitHub のページ内 meta タグから読み取るだけ。
// パスワード等の入力欄には一切触れない。外部通信はしない。
(function () {
  "use strict";

  function currentGitHubUser() {
    var meta = document.querySelector('meta[name="user-login"]');
    if (meta && meta.getAttribute("content")) {
      return meta.getAttribute("content");
    }
    return null;
  }

  function showBanner(currentUser, expected) {
    if (document.getElementById("account-guardian-banner")) return;
    var bar = document.createElement("div");
    bar.id = "account-guardian-banner";
    bar.setAttribute("style",
      "position:sticky;top:0;z-index:9999;background:#b91c1c;color:#fff;" +
      "padding:10px 14px;font-size:14px;font-weight:600;display:flex;" +
      "gap:12px;align-items:center;justify-content:space-between;");
    var msg = document.createElement("span");
    msg.textContent =
      "⚠ アカウント番人：このサイトの想定アカウントは @" + expected +
      " ですが、現在は @" + currentUser + " でログインしています。";
    var btn = document.createElement("button");
    btn.textContent = "閉じる";
    btn.setAttribute("style",
      "background:#fff;color:#b91c1c;border:0;border-radius:6px;" +
      "padding:4px 10px;font-weight:700;cursor:pointer;");
    btn.addEventListener("click", function () { bar.remove(); });
    bar.appendChild(msg);
    bar.appendChild(btn);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function run() {
    var user = currentGitHubUser();
    chrome.storage.local.get({ rules: [] }, function (data) {
      var result = window.AccountGuardianLogic.evaluateAccount(
        user, data.rules || [], "github.com");
      chrome.runtime.sendMessage({
        type: "account-state",
        status: result.status,
        currentUser: user,
        expected: result.expected
      });
      if (result.status === "warn") {
        showBanner(user, result.expected);
      }
    });
  }

  run();
  // GitHubはSPA遷移があるため、URL変化を監視して再判定する
  var lastUrl = location.href;
  setInterval(function () {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      run();
    }
  }, 1500);
})();
