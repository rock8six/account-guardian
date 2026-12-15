// アカウント番人 - 判定ロジック（純粋関数。ブラウザAPIに触れない）
// ルール: { site: "github.com", expected: "username" } の配列。
// 想定アカウントはサイトごとに1つ（v0.1）。
(function (global) {
  "use strict";

  // currentUser: ログイン中のユーザー名。未ログインなら null。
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

  var api = { evaluateAccount: evaluateAccount };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.AccountGuardianLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
