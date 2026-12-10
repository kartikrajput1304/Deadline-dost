// Pure-logic tests for exam-app/pwa/mods/exam-tools.js (clash detection, fee sum, parent text) with a stub DD.
// Usage: node exam-app/tools/test_exam_tools.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const PWA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const SRC = fs.readFileSync(path.join(PWA, "mods", "exam-tools.js"), "utf8");
const TODAY = "2026-12-09";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = s => { const [y, m, d] = s.split("-").map(Number); return `${d} ${MON[m - 1]} ${y}`; };

// Real exam list from data.js.
const dctx = { self: {} }; vm.createContext(dctx);
vm.runInContext(fs.readFileSync(path.join(PWA, "data.js"), "utf8"), dctx);
const EXAMS = dctx.self.EXAMS;

function load({ follows = [], facts, store = {}, exams = EXAMS } = {}) {
  const byId = Object.fromEntries(exams.map(x => [x.id, x]));
  const secs = { sheet: [], examsTop: [], study: [], guide: [] }, ons = {};
  const DD = {
    TODAY, ST: { o: "Official", r: "Reported", e: "Expected" },
    esc: v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    safeUrl: u => typeof u === "string" && u.startsWith("https://") ? u : "",
    fmt, short: s => fmt(s).replace(/ \d{4}$/, ""),
    t: (k, f, v) => { const s = f ?? k; return v ? s.replace(/\{(\w+)\}/g, (m, n) => n in v ? String(v[n]) : m) : s; },
    kindLabel: k => k.startsWith("exam") ? "Exam" : k.startsWith("form") ? "Form" : "Notice",
    exams, byId, events: x => x.ev.map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] })),
    follows: () => [...follows], isFollowed: id => follows.includes(id),
    get: (k, d) => (k in store ? store[k] : d), set: (k, v) => { store[k] = v; },
    fact: (f, show) => !f || f.v == null ? "NOTONFILE" : f.st !== "o" ? "UNCONFIRMED" : (show ? show(f.v) : String(f.v)) + " OFFICIAL",
    section: (w, d) => secs[w].push(d), on: (a, fn) => { ons[a] = fn; },
    load: () => Promise.reject(new Error("no load in tests")), render: () => {}, toast: () => {}, openExam: () => {},
  };
  const self = { DD }; if (facts) self.DD_FACTS = facts;
  vm.runInContext(SRC, vm.createContext({ self, console }), { filename: "exam-tools.js" });
  const find = (w, id) => secs[w].find(d => d.id === id);
  return { secs, ons, store, find, logic: find("examsTop", "tools-mine").logic };
}

const ev = (k, a, b, s = "o") => ({ k, a, b, s });
const O = v => ({ v, st: "o", src: "https://example.gov.in/notice.pdf", ck: "2026-12-01" });
const eqJ = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b)); // objects from the vm realm
let n = 0; const t = (name, fn) => { fn(); n++; console.log("  ✓ " + name); };

const { logic: L } = load();

t("same-day clash: two single-day exams on one date", () => {
  const c = L.clashes([{ id: "a", ev: [ev("exam", "2027-04-11", "2027-04-11")] }, { id: "b", ev: [ev("exam1", "2027-04-11", "")] }], TODAY);
  assert.equal(c.same.length, 1); assert.equal(c.same[0].day, "2027-04-11");
  eqJ([...c.same[0].ids].sort(), ["a", "b"]); assert.equal(c.same[0].maybe, false); assert.equal(c.overlap.length, 0);
});
t("same-day: three exams grouped once, Expected adds maybe", () => {
  const c = L.clashes([{ id: "a", ev: [ev("exam", "2027-05-02", "2027-05-02", "e")] }, { id: "b", ev: [ev("exam", "2027-05-02", "")] }, { id: "c", ev: [ev("exam", "2027-05-02", "")] }], TODAY);
  assert.equal(c.same.length, 1); assert.equal(c.same[0].ids.length, 3); assert.equal(c.same[0].maybe, true);
});
t("overlapping windows are a soft overlap, not same-day", () => {
  const c = L.clashes([{ id: "brd", ev: [ev("exam", "2027-02-16", "2027-04-09", "r")] }, { id: "jee", ev: [ev("exam2", "2027-04-01", "2027-04-15", "e")] }], TODAY);
  assert.equal(c.same.length, 0); assert.equal(c.overlap.length, 1); assert.equal(c.overlap[0].maybe, true);
  const d = L.clashes([{ id: "x", ev: [ev("exam", "2027-02-16", "2027-02-20")] }, { id: "y", ev: [ev("exam", "2027-02-18", "")] }], TODAY);
  assert.equal(d.overlap.length, 1, "a single day inside a window counts as overlap");
});
t("no clash: disjoint dates, form events ignored, past events ignored", () => {
  const c = L.clashes([
    { id: "a", ev: [ev("exam", "2027-03-01", ""), ev("form", "2027-01-10", "2027-01-20"), ev("exam0", "2026-11-01", "")] },
    { id: "b", ev: [ev("exam", "2027-03-02", ""), ev("form", "2027-01-10", "2027-01-20"), ev("exam0", "2026-11-01", "")] }], TODAY);
  assert.equal(c.same.length + c.overlap.length, 0);
});
t("an exam's own sessions are never compared", () => {
  const c = L.clashes([{ id: "a", ev: [ev("exam1", "2027-04-01", "2027-04-10"), ev("exam2", "2027-04-05", "2027-04-05")] }], TODAY);
  assert.equal(c.same.length + c.overlap.length, 0);
});
t("no follows / one follow: nothing", () => {
  eqJ(L.clashes([], TODAY), { same: [], overlap: [] });
  assert.equal(load({ follows: [] }).find("examsTop", "tools-mine").html(), "");
  assert.equal(load({ follows: ["nda"] }).find("examsTop", "tools-mine").html(), "");
});
t("real data: NDA and IIM-K BMS same day 11 Apr 2027", () => {
  const ids = ["nda", "iimkbms"].filter(id => EXAMS.some(x => x.id === id));
  if (ids.length < 2) { console.log("    (skipped: ids not in data.js)"); return; }
  const { find } = load({ follows: ids });
  const h = find("examsTop", "tools-mine").html();
  assert.match(h, /Same day, 11 Apr 2027/);
});
t("fee sum: only Official numeric facts; missing counted", () => {
  const F = { a: { fee: { gen: O(1000), sc: O(500) } }, b: { fee: { gen: { v: 900, st: "r", src: "https://x.nic.in", ck: "2026-12-01" } } },
    c: { fee: { gen: O(null) } }, d: {}, e: { fee: { gen: O("1,000") } }, f: { fee: { gen: O("750") } } };
  const r = L.feeTotal(["a", "b", "c", "d", "e", "f", "g"], F, "gen");
  assert.equal(r.sum, 1750); eqJ(r.known, ["a", "f"]); eqJ(r.missing, ["b", "c", "d", "e", "g"]);
  assert.equal(L.feeTotal(["a"], F, "sc").sum, 500);
});
t("fee sum: no category set → nothing summed; DD_FACTS missing → all missing", () => {
  const r = L.feeTotal(["a"], { a: { fee: { gen: O(1000) } } }, "");
  assert.equal(r.sum, 0); eqJ(r.missing, ["a"]); assert.equal(r.cat, "");
  eqJ(L.feeTotal(["a", "b"], undefined, "gen").missing, ["a", "b"]);
});
t("fee sum: other currency listed apart; skipped ids left out", () => {
  const r = L.feeTotal(["acca", "x", "cbse12"], { acca: { fee: { cur: "GBP", gen: O(129) } }, x: { fee: { gen: O(1000) } }, cbse12: { fee: { gen: O(1) } } }, "gen", id => id === "cbse12");
  assert.equal(r.sum, 1000); assert.equal(r.other.length, 1); assert.equal(r.other[0].cur, "GBP"); assert.ok(!r.missing.includes("cbse12"));
});
t("card: pick-category prompt by default, totals after picking", () => {
  const ids = EXAMS.filter(x => x.c !== "brd").slice(0, 3).map(x => x.id);
  const facts = { [ids[0]]: { fee: { obc: O(1200) } } };
  const env = load({ follows: ids, facts });
  const sec = env.find("examsTop", "tools-mine");
  assert.match(sec.html(), /Pick your category/);
  env.ons["tools-cat"]({ dataset: { cat: "obc" } });
  assert.equal(env.store["ea-cat"], "obc");
  const h = sec.html();
  assert.match(h, /₹1,200 for 1 of 3 exams/); assert.match(h, /2 not on file yet/);
  env.ons["tools-cat"]({ dataset: { cat: "bogus" } }); assert.equal(env.store["ea-cat"], "");
});
t("marking & fees sheet: hidden without facts, shown with them, escaped", () => {
  const x = EXAMS.find(e => e.c !== "brd");
  assert.equal(load().find("sheet", "tools-marking").html({ x, id: x.id }), "");
  const facts = { [x.id]: { marking: { correct: O(4), wrong: O(-1), unanswered: O(0), text: O("<b>MCQ</b>") }, fee: { gen: O(1000), sc: { v: null, st: "e" } } } };
  const h = load({ facts }).find("sheet", "tools-marking").html({ x, id: x.id });
  assert.match(h, /\+4 OFFICIAL/); assert.match(h, /−1 OFFICIAL/); assert.match(h, /₹1,000 OFFICIAL/); assert.match(h, /NOTONFILE/);
  assert.ok(!h.includes("<b>MCQ</b>")); assert.ok(!/Negative marking is not stated/.test(h));
  const h2 = load({ facts: { [x.id]: { marking: { correct: O(4) } } } }).find("sheet", "tools-marking").html({ x, id: x.id });
  assert.match(h2, /Negative marking is not stated here/);
});
t("weightage: shown for a papers exam and cbse12, hidden otherwise", () => {
  const env = load(), w = env.find("sheet", "tools-weight");
  const other = EXAMS.find(e => !["jeeadv", "jeemain", "wbjee", "nest", "nda", "cmi", "acet", "cafnd", "uceed", "jeep2", "cbse12"].includes(e.id));
  assert.equal(w.html({ x: other }), "");
  assert.match(w.html({ x: { id: "jeemain" } }), /Loading/);
  assert.match(w.html({ x: { id: "cbse12" } }), /data-sub="physics"/);
});
t("weightage: real jeemain papers file renders chapter bars with year range", () => {
  const sbox = { DD: null };
  const ctx = vm.createContext({ self: sbox }); vm.runInContext(fs.readFileSync(path.join(PWA, "papers", "jeemain.js"), "utf8"), ctx);
  const env = load(); // fresh module, then inject PAPERS via a second load sharing a self with PAPERS
  const byId = {}; const secs = { sheet: [] };
  const DD = { t: (k, f, v) => v ? f.replace(/\{(\w+)\}/g, (m, n) => n in v ? String(v[n]) : m) : f, esc: s => String(s ?? ""), safeUrl: u => u, section: (w, d) => (secs[w] || (secs[w] = [])).push(d), on: () => {}, ST: {}, byId };
  vm.runInContext(SRC, vm.createContext({ self: { DD, PAPERS: sbox.PAPERS } }));
  const h = secs.sheet.find(d => d.id === "tools-weight").html({ x: { id: "jeemain" } });
  assert.match(h, /2025–2026/); assert.match(h, /class="bars bunits"/); assert.match(h, /<h4>Physics<\/h4>/);
  void env;
});
t("parent text: exams, next dates with status words, no category name", () => {
  const ids = ["nda", "iimkbms"].filter(id => EXAMS.some(x => x.id === id));
  const env = load({ follows: ids, store: { "ea-cat": "sc" }, facts: { nda: { fee: { sc: O(0) } } } });
  const txt = env.logic.parentText(ids, TODAY, id => env.find ? EXAMS.find(x => x.id === id).ev.map(e => ({ k: e[0], a: e[1], b: e[2], s: e[4] })) : [], { nda: { fee: { sc: O(0) } } }, "sc", "");
  assert.match(txt, /UPSC NDA/); assert.match(txt, /\((Official|Reported|Expected)\)/); assert.ok(!/\bSC\b/.test(txt));
  assert.match(txt, /Dates can change/);
  assert.equal(env.logic.parentText([], TODAY, () => [], {}, "", ""), "");
  const h = env.find("study", "tools-parent").html();
  assert.match(h, /id="tools-parent-text"/); assert.match(h, /data-dd="tools-copy"/);
});
t("loads under a check_facts-style Proxy DD without throwing", () => {
  const noop = () => {};
  const DD = new Proxy({}, { get: (tg, k) => k === "t" ? (key, fb) => fb ?? key : k === "exams" ? [] : k === "byId" ? {} : k === "TODAY" ? TODAY : noop });
  vm.runInContext(SRC, vm.createContext({ self: { DD }, DD, console, setTimeout: noop, document: undefined }));
});

t("weightage: every papers/ and boards/ file renders (no NaN/undefined/failure)", () => {
  const run = (glob, file) => { const sb = {}; vm.runInContext(fs.readFileSync(path.join(PWA, glob, file), "utf8"), vm.createContext({ self: sb })); return sb; };
  const mk = extra => { const secs = []; const DD = { t: (k, f, v) => v ? f.replace(/\{(\w+)\}/g, (m, n) => n in v ? String(v[n]) : m) : f, esc: s => String(s ?? ""), safeUrl: u => u,
    section: (w, d) => secs.push(d), on: () => {}, ST: {}, byId: {}, get: (k, d) => d };
    vm.runInContext(SRC, vm.createContext({ self: { DD, ...extra } })); return secs.find(d => d.id === "tools-weight"); };
  const bad = h => !h || /NaN|undefined|Couldn't load|Loading/.test(h);
  for (const f of fs.readdirSync(path.join(PWA, "papers")).filter(f => f.endsWith(".js"))) {
    const id = f.replace(/\.js$/, ""), sb = run("papers", f);
    const h = mk({ PAPERS: sb.PAPERS }).html({ x: { id } });
    assert.ok(!bad(h), "papers " + id); assert.match(h, /class="bars bunits"/, "papers " + id);
  }
  for (const f of fs.readdirSync(path.join(PWA, "boards")).filter(f => f.endsWith(".js"))) {
    const id = f.replace(/\.js$/, ""), sb = run("boards", f);
    // the subject comes from ea-bsub (read only), so load the module with it set
    const secs = []; const DD = { t: (k, fb, v) => v ? fb.replace(/\{(\w+)\}/g, (m, n) => n in v ? String(v[n]) : m) : fb, esc: s => String(s ?? ""), safeUrl: u => u,
      section: (wh, d) => secs.push(d), on: () => {}, ST: {}, byId: {}, get: (k, d) => k === "ea-bsub" ? id : d };
    vm.runInContext(SRC, vm.createContext({ self: { DD, BOARDS: sb.BOARDS } }));
    const h = secs.find(d => d.id === "tools-weight").html({ x: { id: "cbse12" } });
    assert.ok(!bad(h), "boards " + id); assert.match(h, /class="bars bunits"/, "boards " + id);
  }
});
t("real facts-data.js (if present): marking & fees render, fee total sums Official only", () => {
  const fp = path.join(PWA, "mods", "facts-data.js");
  if (!fs.existsSync(fp)) { console.log("    (skipped: facts-data.js not present)"); return; }
  const sb = {}; vm.runInContext(fs.readFileSync(fp, "utf8"), vm.createContext({ self: sb }));
  const F = sb.DD_FACTS || {};
  for (const id of Object.keys(F).filter(id => EXAMS.some(x => x.id === id))) {
    const x = EXAMS.find(e => e.id === id), h = load({ facts: F }).find("sheet", "tools-marking").html({ x, id });
    assert.ok(h && !/NaN|undefined/.test(h), "marking " + id);
  }
  const ids = Object.keys(F).filter(id => EXAMS.some(x => x.id === id));
  const r = L.feeTotal(ids, F, "gen");
  const expect = ids.reduce((s, id) => { const f = F[id].fee && F[id].fee.gen; return s + (f && f.st === "o" && typeof f.v === "number" ? f.v : 0); }, 0);
  assert.equal(r.sum, expect);
  assert.equal(r.known.length + r.missing.length, ids.length);
});
t("parent text: a future window prints as a date range", () => {
  const txt = L.parentText(["jeeadv"], TODAY, () => [{ k: "exam", a: "2027-05-15", b: "2027-05-31", s: "e" }], {}, "", "");
  assert.match(txt, /15 May – 31 May 2027 \(Expected\)/); assert.match(txt, /pick your category/);
});

console.log(`test_exam_tools: ${n} passed`);
