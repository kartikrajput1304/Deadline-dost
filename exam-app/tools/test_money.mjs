// Pure-function and render tests for mods/money.js + mods/money-data.js (no browser, no packages).
// Usage: node exam-app/tools/test_money.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const MODS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "mods");
let pass = 0, fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log("  ✓ " + name); } catch (e) { fail++; console.log("  ✗ " + name + "\n    " + e.message); } };

/* ---------- a stub self.DD close to index.html ---------- */
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => typeof u === "string" && u.startsWith("https://") ? u : "";
const sections = [], actions = {}, setCalls = [], renders = [];
const DD = {
  esc, safeUrl, fmt: d => String(d), TODAY: "2026-12-09", byId: { jeemain: { n: "JEE Main" } },
  t: (k, fb, vars) => { let v = fb ?? k; return vars ? v.replace(/\{(\w+)\}/g, (m, x) => x in vars ? String(vars[x]) : m) : v; },
  fact: (f, show) => !f || f.v == null || f.v === "" ? "<span>Not on file yet.</span>"
    : f.st !== "o" ? "<span>Not confirmed yet.</span>" : `${show ? show(f.v) : esc(f.v)} [official]`,
  section: (where, d) => sections.push({ where, ...d }),
  on: (a, fn) => { actions[a] = fn; },
  render: sel => renders.push(sel), load: () => Promise.resolve(),
  set: (...a) => setCalls.push(a), get: (k, d) => d, view: () => "guide",
};
const self = { DD };
const ctx = vm.createContext({ self, console });
for (const f of ["money-data.js", "money.js"]) vm.runInContext(fs.readFileSync(path.join(MODS, f), "utf8"), ctx, { filename: f });
const M = self.DD_MONEY;
const csss = M.schemes.find(s => s.id === "csss"), she = M.schemes.find(s => s.id === "inspire-she");
const ALL_OK = { now: "passed", pct: "top1", rank: "no", course: "sci", income: "yes" };

console.log("Finder logic");
test("CSSS: all ok answers -> may be eligible", () => assert.equal(M.match(csss, { ...ALL_OK, pct: "top20" }).result, "may"));
test("INSPIRE-SHE: top 1% + science course -> may be eligible", () => assert.equal(M.match(she, ALL_OK).result, "may"));
test("Gap year -> INSPIRE-SHE probably not, with the gap-year reason", () => {
  const r = M.match(she, { ...ALL_OK, now: "gap" });
  assert.equal(r.result, "no"); assert.match(r.failed[0].why.v, /same year/);
});
test("Gap year -> CSSS probably not (FAQ: drop after Class 12)", () => assert.equal(M.match(csss, { ...ALL_OK, now: "gap" }).result, "no"));
test("top20 + no rank route -> CSSS may, INSPIRE-SHE probably not", () => {
  const a = { ...ALL_OK, pct: "top20", rank: "no" };
  assert.equal(M.match(csss, a).result, "may"); assert.equal(M.match(she, a).result, "no");
});
test("top20 + rank route yes -> INSPIRE-SHE may (any-of rule)", () => assert.equal(M.match(she, { ...ALL_OK, pct: "top20", rank: "yes" }).result, "may"));
test("top20 + rank don't know -> INSPIRE-SHE not sure", () => assert.equal(M.match(she, { ...ALL_OK, pct: "top20", rank: "dk" }).result, "check"));
test("pct dk -> not sure for both", () => {
  const a = { ...ALL_OK, pct: "dk", rank: "dk" };
  assert.equal(M.match(csss, a).result, "check"); assert.equal(M.match(she, a).result, "check");
});
test("Income don't know -> CSSS not sure", () => assert.equal(M.match(csss, { ...ALL_OK, income: "dk" }).result, "check"));
test("Diploma / distance -> both probably not", () => {
  for (const c of ["diploma", "distance"]) { assert.equal(M.match(csss, { ...ALL_OK, course: c }).result, "no"); assert.equal(M.match(she, { ...ALL_OK, course: c }).result, "no"); }
});
test("B.Tech -> CSSS may, INSPIRE-SHE probably not", () => {
  assert.equal(M.match(csss, { ...ALL_OK, course: "eng" }).result, "may"); assert.equal(M.match(she, { ...ALL_OK, course: "eng" }).result, "no");
});
test("No answers -> not sure, never may", () => { for (const s of M.schemes) assert.equal(M.match(s, {}).result, "check"); });
test("At most 7 questions; every rule uses an asked question", () => {
  assert.ok(M.questions.length <= 7);
  const asked = new Set(M.questions.map(q => q.q));
  const walk = r => r.any ? r.any.forEach(walk) : assert.ok(asked.has(r.q), "rule uses unasked " + r.q);
  M.schemes.forEach(s => s.rules.forEach(walk));
});

console.log("Cost calculator");
test("1,00,000 tuition + 50,000 hostel x 4 years - 20,000 scholarship a year = 5,20,000", () => {
  const r = M.cost({ perYear: { tuition: "1,00,000", hostel: "50000" }, years: "4", scholarshipPerYear: "20000" });
  assert.equal(r.ok, true); assert.equal(r.afterScholarship, 520000); assert.equal(M.inr(r.afterScholarship), "₹5,20,000");
});
test("Empty fields count as 0", () => { const r = M.cost({ perYear: { tuition: "", hostel: "" }, years: "", oneTime: "" }); assert.equal(r.ok, true); assert.equal(r.total, 0); });
test("Negative and non-numeric input rejected", () => {
  assert.equal(M.num("-5"), null); assert.equal(M.num("abc"), null); assert.equal(M.num("1e5"), null);
  const r = M.cost({ perYear: { tuition: "-100", hostel: "x" }, years: "4" });
  assert.equal(r.ok, false); assert.equal(JSON.stringify([...r.bad].sort()), JSON.stringify(["hostel", "tuition"]));
});
test("Bad years rejected (fraction, > 10)", () => { assert.equal(M.cost({ years: "2.5" }).ok, false); assert.equal(M.cost({ years: "11" }).ok, false); });
test("Loan is not a saving: total unchanged, shown as fromFamily only", () => {
  const r = M.cost({ perYear: { tuition: "100000" }, years: "4", loan: "300000" });
  assert.equal(r.total, 400000); assert.equal(r.afterScholarship, 400000); assert.equal(r.fromFamily, 100000);
});
test("inr grouping", () => { assert.equal(M.inr(0), "₹0"); assert.equal(M.inr(999), "₹999"); assert.equal(M.inr(1234567), "₹12,34,567"); });

console.log("Sections and wording");
test("Six guide sections gated money, plus four Phase 5 sections on their own flags; group Money, unique ids", () => {
  const ids = sections.map(s => s.id);
  assert.deepEqual([...ids].sort(), ["money-bank", "money-coach", "money-cost", "money-diary", "money-feemonth", "money-finder", "money-loan", "money-mgmt", "money-seatfee", "money-waiver"]);
  const P5 = { "money-feemonth": "f118", "money-coach": "f125", "money-bank": "f127", "money-diary": "f128" };
  for (const s of sections) { assert.equal(s.where, "guide"); assert.equal(s.gated, P5[s.id] || "money"); assert.equal(s.group, "Money"); }
});
const html = id => sections.find(s => s.id === id).html({ where: "guide" });
const finder = () => html("money-finder");
const click = (a, data = {}) => actions[a]({ dataset: data, closest: () => null });
const allHtml = () => sections.map(s => s.html({ where: "guide" })).join("\n");
test("Finder walk: one question per screen, Back works, results at the end", () => {
  click("money-restart");
  assert.match(finder(), /Question 1 of 5/);
  click("money-ans", { q: "now", v: "passed" }); assert.match(finder(), /Question 2 of 5/);
  click("money-back"); assert.match(finder(), /Question 1 of 5/);
  click("money-ans", { q: "now", v: "passed" });
  click("money-ans", { q: "pct", v: "top20" });
  click("money-ans", { q: "rank", v: "no" });
  click("money-ans", { q: "course", v: "sci" });
  click("money-ans", { q: "income", v: "dk" });
  const h = finder();
  assert.match(h, /Your results/); assert.match(h, /Not sure: check/); assert.match(h, /Probably not eligible/);
});
test("Finder ignores an answer for the wrong question or an unknown value", () => {
  click("money-restart"); click("money-ans", { q: "income", v: "yes" }); click("money-ans", { q: "now", v: "<x>" });
  assert.match(finder(), /Question 1 of 5/);
});
test("No forbidden wording anywhere (incl. finder results)", () => {
  click("money-restart"); for (const [q, v] of Object.entries(ALL_OK)) click("money-ans", { q, v });
  const h = allHtml();
  for (const bad of [/you qualify/i, /you will get/i, /guaranteed/i, /\bEMI\b/, /best loan/i, /illegal/i]) {
    const m = h.replace(/guaranteed seat/gi, "").match(bad); assert.equal(m, null, "found " + bad);
  }
  assert.match(h, /May be eligible/); assert.match(h, /not financial or legal advice/);
});
test("Non-official facts never show a number", () => {
  const h = html("money-seatfee");
  assert.match(h, /Not on file yet/); // CSAB, MCC
  const mccCard = h.slice(h.indexOf("MCC"));
  assert.doesNotMatch(mccCard.slice(0, mccCard.indexOf("</div>")), /₹/);
});
test("Conflict facts show both links and no number", () => {
  const f = { v: 123456, st: "c", src: "https://a.gov.in/x", alt: "https://b.gov.in/y", ck: "2026-12-09" };
  const saved = csss.facts.income; csss.facts.income = f;
  click("money-restart"); for (const [q, v] of Object.entries(ALL_OK)) click("money-ans", { q, v });
  const h = finder(); csss.facts.income = saved;
  assert.match(h, /different figures/); assert.match(h, /a\.gov\.in/); assert.match(h, /b\.gov\.in/); assert.doesNotMatch(h, /1,23,456/);
});
test("All links are https and open in a new tab", () => {
  const h = allHtml();
  for (const m of h.matchAll(/<a [^>]*>/g)) { assert.match(m[0], /href="https:\/\//); assert.match(m[0], /target="_blank" rel="noopener"/); }
});
test("Nothing is stored (DD.set never called)", () => assert.equal(setCalls.length, 0));
test("Cost: exam fee prefill uses only Official DD_FACTS numbers", () => {
  self.DD_FACTS = { jeemain: { fee: { v: 1000, st: "o", src: "https://jeemain.nta.nic.in", ck: "2026-12-01" } }, x: { fee: { v: 999, st: "r", src: "https://x.in", ck: "2026-12-01" } } };
  const h = html("money-cost");
  assert.match(h, /JEE Main: ₹1,000/); assert.doesNotMatch(h, /₹999/);
  // facts-data.js shape: fee = {gen: fact, st: fact (Scheduled Tribe), note: fact}
  self.DD_FACTS = { jeemain: { fee: { gen: { v: 1000, st: "o", src: "https://x.nic.in/a.pdf", ck: "2026-12-01" }, st: { v: 500, st: "o", src: "https://x.nic.in/a.pdf", ck: "2026-12-01" },
    obc: { v: null, st: "e", src: null, ck: "2026-12-01" }, note: { v: "per paper", st: "o", src: "https://x.nic.in/a.pdf", ck: "2026-12-01" } } } };
  const h2 = html("money-cost");
  assert.match(h2, /JEE Main \(General\): ₹1,000/); assert.match(h2, /JEE Main \(ST\): ₹500/); assert.doesNotMatch(h2, /OBC/);
  delete self.DD_FACTS;
});

console.log("Data");
test("Every Official fact has https src and ck", () => {
  const seen = new Set();
  const walk = (o, w) => { if (!o || typeof o !== "object" || seen.has(o)) return; seen.add(o);
    if ("st" in o && o.st === "o" && o.v != null) { assert.match(o.src, /^https:\/\//, w); assert.match(o.ck, /^\d{4}-\d{2}-\d{2}$/, w); }
    for (const [k, v] of Object.entries(o)) walk(v, w + "." + k); };
  walk(M, "DD_MONEY");
});
test("MCC and CSAB seat-fee facts are null (not confirmed)", () => {
  for (const id of ["mcc", "csab"]) assert.equal(M.seatFees.find(b => b.id === id).facts.fee.v, null);
});

console.log(`\ntest_money: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
