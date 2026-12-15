"use strict";

var input = document.getElementById("github-expected");

chrome.storage.local.get({ rules: [] }, function (data) {
  var rule = (data.rules || []).find(function (r) { return r.site === "github.com"; });
  if (rule) input.value = rule.expected || "";
});

document.getElementById("save").addEventListener("click", function () {
  var expected = input.value.trim().replace(/^@/, "");
  var rules = expected ? [{ site: "github.com", expected: expected }] : [];
  chrome.storage.local.set({ rules: rules }, function () {
    var el = document.getElementById("saved");
    el.textContent = "保存しました";
    setTimeout(function () { el.textContent = ""; }, 2000);
  });
});
