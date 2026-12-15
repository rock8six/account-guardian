// アカウント番人 - 判定ロジック（純粋関数。ブラウザAPIに触れない）
// ルール: { site: "github.com" | "x.com" | "dash.cloudflare.com", expected: "..." } の配列。
// 想定アカウントはサイトごとに1つ。
(function (global) {
  "use strict";

  // currentUser: ログイン中の識別子。未ログインなら null。
  // rules: [{ site, expected }]
  // 戻り値: { status: "ok" | "warn" | "unset" | "out", expected: string|null }
  function evaluateAccount(currentUser, rules, site) {
    var rule = null;
    for (var i = 0; i < (rules || []).length; i++) {
      if (rules[i].site === site) { rule = rules[i]; break; }
    }
    if (!currentUser) {
      return { status: "out", expected: rule ? rule.expected : null };
    }
    if (!rule || !rule.expected) {
      return { status: "unset", expected: null };
    }
    if (currentUser.toLowerCase() === String(rule.expected).toLowerCase()) {
      return { status: "ok", expected: rule.expected };
    }
    return { status: "warn", expected: rule.expected };
  }

  // Xのプロフィールリンクの href（"/handle" 形式）からハンドルを取り出す
  var X_RESERVED = ["home", "explore", "notifications", "messages", "search",
    "settings", "compose", "i", "login", "signup", "about", "tos", "privacy"];
  function extractXHandle(href) {
    if (!href) return null;
    var m = String(href).match(/^\/([A-Za-z0-9_]{1,15})\/?$/);
    if (!m) return null;
    if (X_RESERVED.indexOf(m[1].toLowerCase()) !== -1) return null;
    return m[1];
  }

  // CloudflareダッシュボードのURLパスからアカウントID（32桁hex）を取り出す
  function extractCloudflareAccountId(pathname) {
    if (!pathname) return null;
    var seg = String(pathname).split("/").filter(function (s) { return s; })[0];
    if (seg && /^[0-9a-f]{32}$/i.test(seg)) return seg.toLowerCase();
    return null;
  }

  var api = {
    evaluateAccount: evaluateAccount,
    extractXHandle: extractXHandle,
    extractCloudflareAccountId: extractCloudflareAccountId
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.AccountGuardianLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
