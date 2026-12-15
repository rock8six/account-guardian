"use strict";

var FIELDS = [
  { id: "github-expected", site: "github.com" },
  { id: "x-expected", site: "x.com" },
  { id: "cf-expected", site: "dash.cloudflare.com" }
];

chrome.storage.local.get({ rules: [] }, function (data) {
  var rules = data.rules || [];
  FIELDS.forEach(function (f) {
    var rule = rules.find(function (r) { return r.site === f.site; });
    if (rule) document.getElementById(f.id).value = rule.expected || "";
  });
});

document.getElementById("save").addEventListener("click", function () {
  var rules = [];
  FIELDS.forEach(function (f) {
    var v = document.getElementById(f.id).value.trim().replace(/^@/, "");
    if (v) rules.push({ site: f.site, expected: v });
  });
  chrome.storage.local.set({ rules: rules }, function () {
    var el = document.getElementById("saved");
    el.textContent = "保存しました";
    setTimeout(function () { el.textContent = ""; }, 2000);
  });
});
