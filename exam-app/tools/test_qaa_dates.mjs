// QA (tester A): dates, date kinds, countdown wording and static exam pages. Node built-ins only.
// Run: node exam-app/tools/test_qaa_dates.mjs
// Reads exam-app/pwa/data.js and the real kindLabel / cdOf / rowLabel source from exam-app/pwa/index.html,
// so the checks follow the app's own code. Nothing is written.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const HTML = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (id, cond, info = "") => { if (cond) pass++; else { fail++; console.log(`  FAIL ${id}${info ? " :: " + String(info).slice(0, 300) : ""}`); } };
// Notes are printed for a human to check against the official source; they are not counted as pass or fail.
const notes = []; const note = (id, cond, info = "") => { if (!cond) notes.push(`  NOTE ${id}${info ? " :: " + String(info).slice(0, 300) : ""}`); };
const pad2 = n => String(n).padStart(2, "0"), RUN = (d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`)(new Date());

// ---------- data.js ----------
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8"), box);
const E = box.self.EXAMS || [], byId = Object.fromEntries(E.map(x => [x.id, x]));
ok("D01 88 exams", E.length === 88, E.length);

// ---------- app helpers, taken from index.html ----------
const grab = re => { const m = HTML.match(re); if (!m) throw new Error("not found in index.html: " + re); return m[0]; };
function appFns(TODAY) {
  const src = [
    `const TODAY = ${JSON.stringify(TODAY)};`,
    grab(/const pad = [^\n]+/), grab(/const localDate = [^\n]+/),
    grab(/const parse = [^\n]+/), grab(/const days = [^\n]+/), grab(/const MON = [^\n]+/), grab(/const fmt = [^\n]+/),
    grab(/const KINDS = [^\n]+/), grab(/const kindLabel = [^\n]+/), grab(/const winLabel = [^\n]+/),
    grab(/const isDate = [^\n]+/),
    grab(/const endOf = [^\n]+/), grab(/const sortDay = [^\n]+/), grab(/const rowLabel = [^\n]+/),
    grab(/function cdOf\(e\) \{[\s\S]*?\n\}/),
    "({ kindLabel, KINDS, cdOf, rowLabel, isDate, days, fmt, endOf, sortDay })",
  ].join("\n");
  return vm.runInNewContext(src, {});
}
let A;
try { A = appFns("2026-12-10"); } catch (e) { console.log("cannot load app helpers:", e.message); process.exit(1); }

// ---------- K: kind labels ----------
const WANT = { form1: "Form", exam2: "Exam", admit: "Admit card", admit1: "Admit card", result: "Result", corr: "Correction window", corr2: "Correction window",
  akey: "Answer key", recheck: "Re-check window", supp: "Supplementary exam", counsel1: "Counselling round", schol: "Scholarship", notice: "Notice", "": "Notice", zzz: "Notice" };
for (const [k, v] of Object.entries(WANT)) ok(`K01 kindLabel(${k || "empty"}) = ${v}`, A.kindLabel(k) === v, A.kindLabel(k));
ok("K02 no new kind starts with form/exam", A.KINDS.slice(2).every(([p]) => !p.startsWith("form") && !p.startsWith("exam")));
ok("K03 no kind prefix shadows another (first match wins)", A.KINDS.every(([p], i) => !A.KINDS.slice(0, i).some(([q]) => p.startsWith(q))));
// chat.mjs keeps its own label list: every app kind must be in it (Ask Dost gets the same words)
{ const chat = fs.readFileSync(path.join(ROOT, "..", "..", "netlify", "functions", "chat.mjs"), "utf8");
  const m = chat.match(/const KIND = (\[[^\n]+\]);/);
  const CK = m ? vm.runInNewContext(m[1]) : [];
  ok("K04 chat.mjs knows every date kind", A.KINDS.every(([p]) => CK.some(([q]) => q === p)), CK.map(x => x[0]).join(",")); }

// ---------- D: every event in data.js ----------
const OFFICIAL = /(\.gov\.in|\.nic\.in|\.ac\.in|\.edu\.in)$/;
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const base = h => h.split(".").slice(-2).join(".");
for (const x of E) {
  for (const e of x.ev) {
    const [k, a, b, t, s, src] = e, id = `${x.id}:${k}`;
    if (typeof k !== "string" || !k) { ok(`D02 ${id} key`, false); continue; }
    if (a !== "" && !A.isDate(a)) ok(`D03 ${id} start is a real date`, false, a);
    if (b !== "" && b != null && !A.isDate(b)) ok(`D04 ${id} end is a real date`, false, b);
    if (A.isDate(a) && A.isDate(b) && b < a) ok(`D05 ${id} end not before start`, false, `${a}..${b}`);
    if (!["o", "r", "e"].includes(s)) ok(`D06 ${id} status o/r/e`, false, s);
    if (A.kindLabel(k) === "Notice") ok(`D07 ${id} kind has a label`, false, k);
    if (typeof t !== "string" || !t.trim()) ok(`D08 ${id} has display text`, false);
    if (e.length > 5) {
      const h = host(src);
      ok(`D09 ${id} source is https`, typeof src === "string" && src.startsWith("https://"), src);
      ok(`D10 ${id} source on an official domain (gov/nic/ac or the exam body's own site)`, OFFICIAL.test(h) || (x.u && base(h) === base(host(x.u))) || /(^|\.)icai\.org$|(^|\.)nid\.edu$/.test(h), h);
      ok(`D11 ${id} dated row has a checked date on the exam, not after today`, A.isDate(x.ck) && x.ck <= RUN, x.ck);
    }
    if (s === "o" && x.ck === undefined && e.length > 5) ok(`D12 ${id} official with source but no ck`, false);
  }
  const keys = x.ev.map(e => e[0]);
  ok(`D13 ${x.id} no duplicate kinds`, new Set(keys).size === keys.length, keys.join(","));
}

// ---------- R: the dates named in the finishing report ----------
const ev = (id, k) => (byId[id]?.ev || []).find(e => e[0] === k) || [];
const want = [
  ["jeemain", "form1", "2026-10-24", "2026-11-22", "o"], ["jeemain", "admit1", "2027-01-13", "", "o"], ["jeemain", "exam1", "2027-01-20", "2027-01-28", "o"],
  ["jeemain", "form2", "2027-01-05", "2027-02-03", "r"], ["jeemain", "corr2", "2027-02-08", "2027-02-10", "r"], ["jeemain", "admit2", "2027-03-25", "", "r"], ["jeemain", "exam2", "2027-04-02", "2027-04-07", "r"],
  ["nid", "form", "2026-09-10", "2026-11-30", "o"], ["nid", "admit", "2026-12-10", "", "o"], ["nid", "exam", "2026-12-20", "", "o"], ["nid", "corr2", "2027-02-16", "2027-02-28", "o"],
  ["nid", "result", "2027-03-16", "", "o"], ["nid", "recheck", "2027-03-16", "2027-03-17", "o"],
  ["nift", "form", "2026-10-16", "2026-11-29", "o"], ["nift", "admit", "2027-01-04", "", "o"], ["nift", "exam", "2027-01-10", "", "o"],
  ["viteee", "form", "2026-10-20", "2027-03-31", "o"], ["viteee", "admit", "2027-04-25", "2027-04-30", "r"], ["viteee", "exam", "2027-04-27", "2027-05-02", "r"],
  ["cafnd", "exam1", "2027-01-03", "2027-01-09", "o"],
];
for (const [id, k, a, b, s] of want) { const e = ev(id, k); ok(`R01 ${id}:${k} = ${a}..${b || a} (${s})`, e[1] === a && (e[2] || "") === b && e[4] === s, JSON.stringify(e.slice(0, 5))); }
// The display text carries the same days as the stored dates (day number and month of start and end).
for (const [id, k, a, b] of want) {
  const e = ev(id, k), t = e[3] || "", d = s => +s.slice(8), m = s => A.fmt(s).split(" ")[1];
  const has = s => new RegExp(`\\b${d(s)}\\b`).test(t) && t.includes(m(s));
  ok(`R02 ${id}:${k} text matches its dates`, has(a) && (!b || has(b) || (k === "form" && id === "viteee")), t);
}
ok("R03 JEE Main Session 2 rows say tentative", ["form2", "corr2", "admit2", "exam2"].every(k => /tentative/i.test(ev("jeemain", k)[3] || "")));
ok("R04 VITEEE tentative rows say tentative", ["admit", "exam"].every(k => /tentative/i.test(ev("viteee", k)[3] || "")));
// JEE Main Paper 2 runs with JEE Main sessions. Printed as notes only: the true Paper 2 dates were not checked here.
{ const j1 = ev("jeemain", "exam1"), p1 = ev("jeep2", "exam1"), j2 = ev("jeemain", "exam2"), p2 = ev("jeep2", "exam2");
  note("R05 jeep2 Session 1 exam window inside JEE Main Session 1 (20–28 Jan)", p1[1] >= j1[1] && (p1[2] || p1[1]) <= j1[2], `${p1[1]}..${p1[2]} vs ${j1[1]}..${j1[2]}`);
  note("R06 jeep2 Session 2 exam window inside JEE Main Session 2 (2–7 Apr)", p2[1] >= j2[1] && (p2[2] || p2[1]) <= j2[2], `${p2[1]}..${p2[2]} vs ${j2[1]}..${j2[2]}`);
  note("R07 jeep2 has a Session 2 form row like JEE Main", byId.jeep2.ev.some(e => e[0] === "form2"), byId.jeep2.ev.map(e => e[0]).join(",")); }

// ---------- C: countdown wording (index.html cdOf / rowLabel) ----------
const mk = (k, a, b, s = "o") => ({ k, a, b, t: "", s });
{ const B = appFns("2027-02-20"); // NID category-edit window (corr2) 16–28 Feb is running
  const c = B.cdOf(mk("corr2", "2027-02-16", "2027-02-28"));
  ok("C01 running correction window: verb does not repeat 'window'", !/window window/i.test(c.verb), c.verb);
  const r = B.cdOf(mk("recheck", "2027-03-16", "2027-03-17")), R2 = appFns("2027-03-17").cdOf(mk("recheck", "2027-03-16", "2027-03-17"));
  ok("C02 running re-check window: verb does not repeat 'window'", !/window window/i.test(R2.verb), R2.verb);
  ok("C03 future correction window counts to its start", r.n === 24 && /Re-check window/.test(r.verb), JSON.stringify(r));
  const x = B.cdOf(mk("exam", "2027-02-18", "2027-02-25"));
  ok("C04 running exam window: 'Exam window ends in 5 days'", x.verb === "Exam window ends" && x.when === "in 5 days" && x.cls === "s", JSON.stringify(x));
  const f = B.cdOf(mk("form", "2027-02-01", "2027-02-21"));
  ok("C05 open form: 'Form closes tomorrow', urgent", f.verb === "Form closes" && f.when === "tomorrow" && f.cls === "u", JSON.stringify(f));
  const ad = appFns("2026-12-10").cdOf(mk("admit", "2026-12-10", ""));
  ok("C06 admit card today: not marked urgent (only form/exam are deadlines)", ad.verb === "Admit card" && ad.when === "today" && ad.cls !== "u", JSON.stringify(ad));
  const ex = appFns("2026-12-10").cdOf(mk("exam", "2026-12-12", "", "e"));
  ok("C07 expected exam in 2 days: '~' and urgent", ex.when === "in ~2 days" && ex.cls === "u", JSON.stringify(ex));
  ok("C08 rowLabel for a running correction window", B.rowLabel(mk("corr2", "2027-02-16", "2027-02-28")) === "correction window ends", B.rowLabel(mk("corr2", "2027-02-16", "2027-02-28")));
}

// ---------- T: the top countdown counts only form and exam dates ----------
{ const m = HTML.match(/function renderTicket\(\) \{\n\s*const mine = [^\n]+/);
  ok("T01 renderTicket filters to form/exam kinds", !!m && /filter\(\(\{e\}\) => e\.k\.startsWith\("form"\) \|\| e\.k\.startsWith\("exam"\)\)/.test(m[0]), m && m[0]);
  // Same rule, applied to the data: today (10 Dec 2026) the soonest dated event overall is NID's admit card, which must not lead.
  const T = "2026-12-10", up = [];
  for (const x of E) for (const e of x.ev) { const o = { k: e[0], a: e[1], b: e[2] }; if (o.a && (o.b || o.a) >= T) up.push({ x, e: o }); }
  const day = e => e.a >= T ? e.a : (e.b || e.a);
  up.sort((p, q) => day(p.e).localeCompare(day(q.e)));
  const ff = up.filter(({ e }) => e.k.startsWith("form") || e.k.startsWith("exam"));
  ok("T02 first form/exam event is not an admit card", ff.length && !/^admit/.test(ff[0].e.k), ff[0] && ff[0].e.k);
  const nid = up.filter(u => u.x.id === "nid"), nidF = nid.filter(({ e }) => e.k.startsWith("form") || e.k.startsWith("exam"));
  ok("T03 NID only: countdown is the 20 Dec exam, not today's admit card", nid[0]?.e.k === "admit" && nidF[0]?.e.k === "exam" && nidF[0].e.a === "2026-12-20", JSON.stringify(nidF[0]?.e));
}

// ---------- P: static exam pages follow data.js ----------
const escH = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
for (const x of E.filter(x => x.ck)) {
  const f = path.join(ROOT, "exam", x.id, "index.html");
  if (!fs.existsSync(f)) { ok(`P01 ${x.id} page exists`, false); continue; }
  const h = fs.readFileSync(f, "utf8");
  for (const e of x.ev) ok(`P02 ${x.id}:${e[0]} row on the page with its status`, h.includes(`<td>${escH(e[3])}</td><td><span class="st ${e[4]}">`), e[3]);
  ok(`P03 ${x.id} page says 'Dates checked on ${A.fmt(x.ck)}'`, h.includes(`Dates checked on ${A.fmt(x.ck)}`));
  ok(`P04 ${x.id} page labels new kinds`, x.ev.every(e => h.includes(`<td>${A.kindLabel(e[0])}</td>`)));
  // Source of each dated row: the 6th element in data.js. Shown anywhere on the page?
  const srcs = [...new Set(x.ev.filter(e => e[5]).map(e => e[5]))];
  ok(`P05 ${x.id} page links the official source of its dates`, srcs.every(s => h.includes(escH(s))), srcs.filter(s => !h.includes(escH(s))).join(" "));
}
// The app's own date table: does it read the source element at all?
ok("P06 app keeps each date's source (events() reads e[5])", /events\(x\)[\s\S]{0,200}e\[5\]/.test(HTML), "events() maps only e[0..4]");

if (notes.length) console.log(notes.join("\n") + "\n  (notes: check by hand against the official notice; not counted)");
console.log(`test_qaa_dates: ${pass} passed, ${fail} failed, ${notes.length} notes`);
process.exit(fail ? 1 : 0);
