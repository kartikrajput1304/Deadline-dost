// Pure checks for mods/paths.js + mods/paths-data.js (no browser).
// Usage: node exam-app/tools/test_paths.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };

const self = {};
const ctx = vm.createContext({ self, URL, setTimeout: () => {}, console });
for (const f of ["data.js", "careers.js", "mods/paths-data.js"]) vm.runInContext(fs.readFileSync(path.join(PWA, f), "utf8"), ctx);
const E = self.EXAMS, byId = Object.fromEntries(E.map(x => [x.id, x])), P = self.DD_PATHS;

// Every exam id in the data exists in data.js.
for (const c of P.courses) for (const id of c.exams) ok(byId[id], `course ${c.id}: unknown exam ${id}`);
for (const a of P.drop.attempts) ok(byId[a.id], `drop: unknown exam ${a.id}`);
for (const g of P.quiz.groups) for (const id of g.courses) ok(P.courses.some(c => c.id === id), `quiz group ${g.tag}: unknown course ${id}`);
for (const q of P.quiz.qs) for (const t of Object.keys(q.tags)) ok(P.quiz.groups.some(g => g.tag === t), `quiz ${q.id}: tag ${t} has no group`);
ok(P.quiz.qs.length >= 8 && P.quiz.qs.length <= 10, "quiz needs 8-10 questions");
const covered = new Set(P.courses.flatMap(c => c.exams));
const missing = E.filter(x => x.c !== "brd" && !covered.has(x.id)).map(x => x.id);
ok(!missing.length, "exams not in any course: " + missing.join(", "));

// Render every section with a fake DD and all flags on.
const secs = {}, on = {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DD = {
  esc, safeUrl: u => (typeof u === "string" && u.startsWith("https://") ? u : ""),
  t: (k, fb, v) => v ? fb.replace(/\{(\w+)\}/g, (m, n) => n in v ? String(v[n]) : m) : fb,
  exams: E, byId, cats: self.CATS, fact: f => f && f.v != null && f.st === "o" ? esc(f.v) + " [o]" : "[not confirmed]",
  load: () => Promise.resolve(), render: () => {}, go: () => {}, openExam: () => {},
  section: (w, d) => { secs[d.id] = d; }, on: (a, fn) => { on[a] = fn; },
};
self.DD = DD;
vm.runInContext(fs.readFileSync(path.join(PWA, "mods/paths.js"), "utf8"), ctx);
for (const id of ["paths-course", "paths-map", "paths-outlook", "paths-quiz", "paths-nios", "paths-drop"]) {
  ok(secs[id], "missing section " + id);
  const h = secs[id] ? secs[id].html({ where: "guide" }) : "";
  ok(h.length > 100, `${id}: empty html`);
  const plain = h.replace(/href="[^"]*"/g, "");
  ok(!/you qualify|guaranteed|psychometric|you are suited|your aptitude/i.test(plain) && !(id === "paths-quiz" && /%/.test(plain)), `${id}: banned wording`);
  ok(!/href="http:/.test(h), `${id}: non-https link`);
}
ok(secs["paths-quiz"].gated === "quiz", "quiz gate");
ok(secs["paths-nios"].gated === "planb" && secs["paths-drop"].gated === "planb", "planb gates");

// Quiz: answers -> result always has the "starting point" line; all-No has a gentle message.
const el = (d) => ({ dataset: d });
on["paths-qres"]();
let h = secs["paths-quiz"].html({});
ok(/starting point to explore, not advice/.test(h) && /No clear pattern/.test(h), "quiz all-No");
on["paths-ans"](el({ q: "q3", a: "2" })); on["paths-ans"](el({ q: "q4", a: "2" }));
h = secs["paths-quiz"].html({});
ok(/Health and medicine/.test(h), "quiz health result");
ok((h.match(/starting point to explore, not advice/g) || []).length === 2, "warning above quiz and result");
on["paths-ans"](el({ q: "q3", a: "7" })); // rejected
// Stream filter: PCB hides PCM-only courses.
on["paths-stream"](el({ s: "PCB" }));
h = secs["paths-course"].html({});
ok(!/B\.Tech \/ B\.E\./.test(h) && /MBBS/.test(h), "PCB filter");

console.log(`test_paths: ${fail.length} problems`);
for (const m of fail) console.log("  ✗ " + m);
process.exit(fail.length ? 1 : 0);
