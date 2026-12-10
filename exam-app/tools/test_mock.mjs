// Tests for the mock-test scorer in pwa/mods/mock.js and the built data in pwa/mods/mock-data.js.
// Usage: node exam-app/tools/test_mock.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const MODS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "mods");
let def = null;
const store = {};
const DD = {
  t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? String(v[x]) : m) : fb,
  section: (w, d) => { assert.equal(w, "study"); def = d; },
  on: () => {}, esc: s => String(s), safeUrl: u => u, fmt: d => d, toast: () => {}, render: () => {},
  get: (k, d) => k in store ? store[k] : d, set: (k, v) => { store[k] = v; }, load: () => Promise.resolve(),
};
const self = { DD };
const ctx = vm.createContext({ self, console });
vm.runInContext(fs.readFileSync(path.join(MODS, "mock-data.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(MODS, "mock.js"), "utf8"), ctx);
assert.ok(def, "section registered");
assert.equal(def.id, "mock"); assert.equal(def.gated, "mock");
const { score, scoreQ } = def;
let n = 0;
const t = (name, fn) => { fn(); n++; console.log("  ok " + name); };

const uceed = { msqPartial: true };
const mcq = { q: 30, type: "MCQ1", marks: 3, neg: 0.71, key: "C" };
const msq = k => ({ q: 15, type: "MCQM", marks: 4, neg: 1, key: k });
const nat = k => ({ q: 1, type: "NUM", marks: 4, neg: 0, key: k });

t("MCQ single: right, wrong, blank", () => {
  assert.equal(scoreQ(mcq, "C").got, 300);
  assert.equal(scoreQ(mcq, "A").got, -71);
  assert.equal(scoreQ(mcq, "").res, "blank");
  assert.equal(scoreQ(mcq, undefined).got, 0);
});
t("MSQ full and printed partial tiers (+3/+2/+1)", () => {
  assert.equal(scoreQ(msq(["ABCD"]), "ABCD", uceed).got, 400);
  assert.equal(scoreQ(msq(["ABCD"]), "ABC", uceed).got, 300);
  assert.equal(scoreQ(msq(["ABC"]), "AB", uceed).got, 200);
  assert.equal(scoreQ(msq(["ABCD"]), "BD", uceed).got, 200);
  assert.equal(scoreQ(msq(["AC"]), "C", uceed).got, 100);
  assert.equal(scoreQ(msq(["AC"]), "C", uceed).res, "partial");
});
t("MSQ any wrong option chosen gives -1; none chosen gives 0", () => {
  assert.equal(scoreQ(msq(["AC"]), "AB", uceed).got, -100);
  assert.equal(scoreQ(msq(["AC"]), "ACD", uceed).got, -100);
  assert.equal(scoreQ(msq(["AC"]), "", uceed).got, 0);
});
t("MSQ with one correct option (UCEED 2024 Q22) gives full marks", () => {
  assert.equal(scoreQ(msq(["A"]), "A", uceed).got, 400);
  assert.equal(scoreQ(msq(["A"]), "AB", uceed).got, -100);
});
t("MSQ with alternative keys (B,C or B,C,D) keeps the better mark", () => {
  assert.equal(scoreQ(msq(["BC", "BCD"]), "BC", uceed).got, 400);
  assert.equal(scoreQ(msq(["BC", "BCD"]), "BCD", uceed).got, 400);
  assert.equal(scoreQ(msq(["BC", "BCD"]), "B", uceed).got, 100);
  assert.equal(scoreQ(msq(["BC", "BCD"]), "AB", uceed).got, -100);
});
t("MSQ without a printed partial rule: partial answer is wrong", () => {
  assert.equal(scoreQ(msq(["ABC"]), "AB", { msqPartial: false }).got, -100);
});
t("NUM exact, range (inclusive), either-or, formatting", () => {
  assert.equal(scoreQ(nat([[16.8, 16.8]]), "16.80").got, 400);
  assert.equal(scoreQ(nat([[16.8, 16.8]]), "16.9").got, 0);
  assert.equal(scoreQ(nat([[16.8, 16.8]]), "16.9").res, "wrong");
  assert.equal(scoreQ(nat([[470, 480]]), "470").got, 400);
  assert.equal(scoreQ(nat([[470, 480]]), "480").got, 400);
  assert.equal(scoreQ(nat([[470, 480]]), "480.01").res, "wrong");
  assert.equal(scoreQ(nat([[5, 5.35]]), "5.00").got, 400);
  assert.equal(scoreQ(nat([[12, 12], [13, 13]]), "13").got, 400);
  assert.equal(scoreQ(nat([[12, 12], [13, 13]]), "12.5").res, "wrong");
  assert.equal(scoreQ(nat([[14, 14]]), "").res, "blank");
  assert.equal(scoreQ(nat([[14, 14]]), "-").res, "blank");
});
t("NUM with negative marks applies them", () => {
  assert.equal(scoreQ({ type: "NUM", marks: 4, neg: 1, key: [[2, 2]] }, "3").got, -100);
});

const D = ctx.self.DD_MOCK;
const u26 = D.uceed.find(p => p.year === 2026), u24 = D.uceed.find(p => p.year === 2024), ac = D.acet[0];
const keyAns = p => Object.fromEntries(p.questions.map(q => [q.q, q.type === "MCQ1" ? q.key : q.type === "MCQM" ? q.key[0] : String(q.key[0][0])]));

t("whole paper: all-key answers score full marks", () => {
  for (const p of [u26, u24, ac]) {
    const r = score(p, keyAns(p));
    assert.equal(r.got, p.total); assert.equal(r.max, p.total); assert.equal(r.right, p.questions.length);
  }
});
t("whole paper: blank sheet scores 0 with all unanswered", () => {
  const r = score(u26, {});
  assert.equal(r.got, 0); assert.equal(r.blank, 57);
  assert.equal(r.sections.map(s => s.max).join(","), "56,60,84");
});
t("whole paper: all 28 MCQs wrong = -19.88 exactly (no float drift)", () => {
  const a = {};
  for (const q of u26.questions) if (q.type === "MCQ1") a[q.q] = q.key === "A" ? "B" : "A";
  const r = score(u26, a);
  assert.equal(r.got, -19.88); assert.equal(r.wrong, 28);
  assert.equal(r.sections[2].got, -19.88);
});
t("ACET: no negative marks, sections add to 100", () => {
  const a = {}; for (const q of ac.questions) a[q.q] = q.key === "A" ? "B" : "A";
  assert.equal(score(ac, a).got, 0);
  assert.equal(score(ac, {}).sections.reduce((s, x) => s + x.max, 0), 100);
});
t("data: official https links, minutes, no question text", () => {
  for (const p of [u26, u24, ac]) {
    for (const u of [p.pdf, p.key, p.page]) assert.match(u, /^https:\/\//);
    assert.ok(p.minutes > 0);
    for (const q of p.questions) assert.equal(Object.keys(q).sort().join(","), "key,marks,neg,q,type");
  }
});

t("view: picker, live sheet, expired sheet auto-scores, saved result", () => {
  delete store["ea-mock"];
  let h = def.html();
  assert.match(h, /data-dd="mock-start"/); assert.match(h, /Official paper and official answer key from/);
  store["ea-mock"] = { cur: { e: "uceed", i: 0, t0: Date.now(), ans: { 1: "14", 15: "ABC", 30: "A" } }, last: null, hist: [] };
  h = def.html();
  assert.match(h, /id="mock-clock"/); assert.match(h, /3 of 57 answered/); assert.match(h, /id="mock-n-1"[^>]*value="14"/);
  store["ea-mock"].cur.t0 = Date.now() - 3 * 3600 * 1000;
  h = def.html();
  assert.ok(h.includes("Your score: 11 / 200")); assert.match(h, /Time ran out/);
  assert.equal(store["ea-mock"].cur, null); assert.equal(store["ea-mock"].hist.length, 1);
  assert.equal(store["ea-mock"].hist[0].used, 120 * 60000);
  h = def.html();
  assert.match(h, /Scored against the official key: UCEED 2026 Part A Model Answer Key - Final/);
  assert.match(h, /data-dd="mock-again"/);
});

console.log(`test_mock: ${n} tests passed`);
