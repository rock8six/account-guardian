// アカウント番人 - content script（github.com / x.com / dash.cloudflare.com）
// ログイン中の識別子をページから読み取るだけ。
// パスワード等の入力欄には一切触れない。外部通信はしない。
(function () {
  "use strict";

  var SITE_LABEL = {
    "github.com": "GitHub",
    "x.com": "X",
    "dash.cloudflare.com": "Cloudflare"
  };

  function currentAccount(site) {
    if (site === "github.com") {
      var meta = document.querySelector('meta[name="user-login"]');
      return (meta && meta.getAttribute("content")) || null;
    }
    if (site === "x.com") {
      var link = document.querySelector('a[data-testid="AppTabBar_Profile_Link"]');
      return window.AccountGuardianLogic.extractXHandle(
        link ? link.getAttribute("href") : null);
    }
    if (site === "dash.cloudflare.com") {
      return window.AccountGuardianLogic.extractCloudflareAccountId(location.pathname);
    }
    return null;
  }

  function showBanner(site, currentUser, expected) {
    if (document.getElementById("account-guardian-banner")) return;
    var bar = document.createElement("div");
    bar.id = "account-guardian-banner";
    bar.setAttribute("style",
      "position:sticky;top:0;z-index:99999;background:#b91c1c;color:#fff;" +
      "padding:10px 14px;font-size:14px;font-weight:600;display:flex;" +
      "gap:12px;align-items:center;justify-content:space-between;");
    var msg = document.createElement("span");
    msg.textContent =
      "⚠ アカウント番人：" + (SITE_LABEL[site] || site) +
      " の想定アカウントは " + expected +
      " ですが、現在は " + currentUser + " でログインしています。" +
      "自律操作の前に確認してください。";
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
    var site = location.hostname;
    var user = currentAccount(site);
    chrome.storage.local.get({ rules: [] }, function (data) {
      var result = window.AccountGuardianLogic.evaluateAccount(
        user, data.rules || [], site);
      chrome.runtime.sendMessage({
        type: "account-state",
        site: site,
        status: result.status,
        currentUser: user,
        expected: result.expected
      });
      if (result.status === "warn") {
        showBanner(site, user, result.expected);
      }
    });
  }

  run();
  // SPA遷移があるため、URL変化を監視して再判定する
  var lastUrl = location.href;
  setInterval(function () {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      run();
    }
  }, 1500);
})();
