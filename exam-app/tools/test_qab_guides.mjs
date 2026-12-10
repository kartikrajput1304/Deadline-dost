// QA tester B: Guide-tab modules rendered in Node with a stub DD: board guides, documents, paths/quiz, calm, eligibility.
// Checks section ids, gates, facts shape, rendered figures vs the module's own fact data, links and wording.
//   node exam-app/tools/test_qab_guides.mjs
// Node built-ins only. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const MODS = path.join(ROOT, "mods");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 300) : "")); } };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = d => { const [y, m, dd] = String(d).split("-").map(Number); return `${dd} ${MON[m - 1]} ${y}`; };
const secs = [], on = {}, store = {};
const DD = {
  esc, fmt, short: fmt, safeUrl: u => /^https:\/\//.test(String(u || "")) ? String(u) : "", t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? v[x] : m) : fb,
  fact: (f, show) => !f || f.v == null ? "Not on file yet." : f.st !== "o" ? "Not confirmed yet." : (show ? show(f.v) : esc(f.v)) + " [Official]",
  section: (where, d) => secs.push({ where, ...d }), on: (a, fn) => { on[a] = fn; }, get: (k, d) => k in store ? store[k] : d, set: (k, v) => { store[k] = v; },
  render() {}, toast() {}, go() {}, openExam() {}, load: () => Promise.resolve(), flag: () => false, TODAY: "2026-12-10", byId: {}, exams: [], cats: {}, isDate: v => /^\d{4}-\d{2}-\d{2}$/.test(v),
};
const self = { DD };
const ctx = vm.createContext({ self, console, document: undefined, setTimeout, clearInterval, setInterval });
// data.js gives DD.exams / byId for eligibility and paths.
vm.runInContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8").replace(/^const /gm, "var "), ctx);
const E = ctx.E || ctx.EXAMS || ctx.self.EXAMS || [];
for (const f of ["guide-boards.js", "docs.js", "paths-data.js", "paths.js", "calm.js", "eligibility.js"]) vm.runInContext(fs.readFileSync(path.join(MODS, f), "utf8"), ctx, { filename: f });
const byId = id => secs.find(s => s.id === id);

/* ---------- section registry ---------- */
const ids = secs.map(s => s.id);
ok("no duplicate section ids across Guide modules", new Set(ids).size === ids.length, ids);
ok("all ids match the contract rule", ids.every(id => /^[a-z0-9-]{1,40}$/.test(id)));
const want = { "gb-papers": null, "gb-practicals": null, "gb-internal": null, "gb-examday": null, "gb-results": null, "gb-recheck": "planb", "gb-supp": "planb", "gb-improve": "planb",
  "docs-checklist": null, "paths-course": null, "paths-map": null, "paths-outlook": null, "paths-quiz": "quiz", "paths-nios": "planb", "paths-drop": "planb", calm: "calm", elig: null };
for (const [id, g] of Object.entries(want)) ok(`section ${id} exists in Guide, gate = ${g || "none"}`, byId(id) && byId(id).where === "guide" && (byId(id).gated || null) === g, byId(id) && byId(id).gated);

/* ---------- board guides: figures shown equal the module's facts ---------- */
const GB = self.DD_GB;
const internal = byId("gb-internal").html();
ok("practicals window shows 1 Jan 2027 – 13 Feb 2027 marked Official", /1 Jan 2027 – 13 Feb 2027 \[Official\]/.test(internal), internal.match(/practicals[\s\S]{0,200}/i)?.[0]);
for (const [code, name, th, pr, pj, ia] of GB.facts.marksSplit.v) {
  ok(`${name} (${code}) split adds to 100`, th + pr + pj + ia === 100, [th, pr, pj, ia]);
  const dash = v => v ? String(v) : "–";
  const re = new RegExp(`${name.replace(/[()]/g, "\\$&")} <span class="meta">\\(${code}\\)</span></th><td class="n">${dash(th)}</td><td class="n">${dash(pr)}</td><td class="n">${dash(pj)}</td><td class="n">${dash(ia)}</td>`);
  ok(`${name} row rendered with the same figures`, re.test(internal));
}
ok("11 subjects in the marks split", GB.facts.marksSplit.v.length === 11);
const day = byId("gb-examday").html();
ok("ISC: seated 30 minutes, reading time 15 minutes (Official)", /seated[^<]*:<\/?[^>]*>?\s*30 \[Official\]/.test(day) || (/30 \[Official\]/.test(day) && /15 \[Official\]/.test(day)));
ok("ISC result month April/May 2027 (Official)", /April\/May 2027 \[Official\]/.test(byId("gb-results").html()));
ok("2027 re-check fee and window are not shown as figures", !/\[Official\]/.test(byId("gb-recheck").html().replace(/[\s\S]*Fees for the 2027 exam:/, "").split("Last year")[0]));
for (const s of secs.filter(s => /^gb-/.test(s.id))) {
  const h = s.html();
  const links = [...h.matchAll(/<a href="([^"]+)"([^>]*)>/g)];
  ok(`${s.id}: every link https, new tab, noopener`, links.length > 0 && links.every(m => /^https:\/\//.test(m[1]) && /target="_blank"/.test(m[2]) && /rel="noopener"/.test(m[2])), links.map(m => m[1]).filter(u => !/^https/.test(u)));
  ok(`${s.id}: ends with 'Checked on 9 Dec 2026' and an official source line`, /Checked on 9 Dec 2026/.test(h) && /Official source/.test(h));
  ok(`${s.id}: board-guide links point to official domains only`, links.every(m => /^https:\/\/([a-z0-9-]+\.)*(cbse\.gov\.in|nic\.in|gov\.in|cisce\.org|nios\.ac\.in)\//.test(m[1])), links.map(m => m[1]).filter(u => !/(cbse\.gov\.in|nic\.in|gov\.in|cisce\.org|nios\.ac\.in)/.test(u)));
}
// Exam-day ticks: garbled storage.
for (const v of ["x", 5, { a: 1 }, ["admit", "evil<script>", "__proto__"], null]) { store["ea-gb-day"] = v; let h = ""; try { h = byId("gb-examday").html(); } catch (e) { h = "THREW " + e.message; } ok(`exam-day checklist with ea-gb-day=${JSON.stringify(v)} renders`, !/THREW/.test(h) && !/evil/.test(h)); }
store["ea-gb-day"] = ["admit", "pens"];
ok("ticked items come back checked", /id="gb-day-admit" data-gb-day="admit" checked/.test(byId("gb-examday").html()) && /id="gb-day-pens" data-gb-day="pens" checked/.test(byId("gb-examday").html()));

/* ---------- documents checklist ---------- */
for (const v of ["x", 5, [1, 2], { c10: "yes", c12: true, __proto__x: true }, null]) { store["ea-docs"] = v; let h = ""; try { h = byId("docs-checklist").html(); } catch (e) { h = "THREW"; } ok(`documents checklist with ea-docs=${JSON.stringify(v)} renders`, h && !/THREW/.test(h)); }
store["ea-docs"] = { c10: true, c12: true, "rep-slip": true };
const dh = byId("docs-checklist").html();
ok("2 of 14 ready (reporting ticks not counted)", /2 of 14 ready/.test(dh), dh.match(/\d+ of \d+ ready/)?.[0]);
ok("JoSAA 2026 OBC-NCL/EWS cut-off date shown as 1 Apr 2026 (Official); next cycle not confirmed", /1 Apr 2026 \[Official\]/.test(byId("doc-validity").html()) && /Next cycle(&#39;|')s date:<\/b> Not on file yet\./.test(byId("doc-validity").html()));
const guideLinks = secs.filter(s => /^(doc|adm)-/.test(s.id)).flatMap(s => [...s.html().matchAll(/href="(https:[^"]+)"/g)].map(m => m[1]));
ok("document/admission guide links are government or JoSAA/CSAB/MCC domains", guideLinks.length > 10 && guideLinks.every(u => /^https:\/\/([a-z0-9-]+\.)*(gov\.in|nic\.in|org\.in|aicte-india\.org)\//.test(u)), guideLinks.filter(u => !/(gov\.in|nic\.in|org\.in|aicte-india\.org)/.test(u)));

/* ---------- calm: no storage, safe phrases, helpline numbers ---------- */
const calmSrc = fs.readFileSync(path.join(MODS, "calm.js"), "utf8");
ok("calm.js never reads or writes storage", !/DD\.(get|set)\(|localStorage|indexedDB/.test(calmSrc));
const ch = byId("calm").html();
ok("calm shows Tele-MANAS 14416 and 112 as tel: links", /href="tel:14416"/.test(ch) && /href="tel:112"/.test(ch) && /href="tel:1800-891-4416"/.test(ch));
ok("calm wording: no diagnosis or medical advice phrasing", !/\b(diagnos|you have (anxiety|depression)|take (medicine|pills)|you are (sick|ill))\b/i.test(ch));
const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
ok("calm phrases match the chat safety reply in index.html", Object.values(self.DD_CALM.SAFE).every(p => idx.includes(p)));

/* ---------- paths: quiz scoring by hand ---------- */
ok("paths data loaded", !!self.DD_PATHS && self.DD_PATHS.quiz.qs.length === 10);
// All "Yes": science 6 (q2,q3,q10); tech/health/money/arts/people 4; ties broken by group order -> tech, then health.
const Q = self.DD_PATHS.quiz;
const sum = {}; for (const q of Q.qs) for (const t of Object.keys(q.tags)) sum[t] = (sum[t] || 0) + 2 * q.tags[t];
ok("hand sums for all-Yes: science 6, tech 4, health 4, law 2", sum.science === 6 && sum.tech === 4 && sum.health === 4 && sum.law === 2, sum);
ok("every quiz course id exists in the course list", Q.groups.every(g => g.courses.every(c => self.DD_PATHS.courses.some(x => x.id === c))));
const quizSrc = fs.readFileSync(path.join(MODS, "paths.js"), "utf8");
ok("quiz says it is not advice and answers aren't saved", /not advice/.test(quizSrc) && /not saved or sent anywhere/.test(quizSrc));
ok("NIOS: fee left unconfirmed (conflicting sources), min age not on file", self.DD_PATHS.nios.facts.tocFee.v === null && self.DD_PATHS.nios.facts.minAge.v === null);
ok("drop year: only JEE Advanced attempt rule shown as fact; others null", self.DD_PATHS.drop.attempts.filter(a => a.rule.v != null).map(a => a.id).join() === "jeeadv");

console.log(`test_qab_guides: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
