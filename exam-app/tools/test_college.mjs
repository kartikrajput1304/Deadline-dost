// Phase 9 (careers and life after 12th) tests: mods/college.js (192-194, 196-200), mods/careers-extras.js (189, 190) and
// the Phase 9 sections in mods/paths.js (188, 186, 187, 191). Gates, official-domain facts, tick lists, the year in review
// (reads only its allowlisted keys, writes nothing, never touches the network), PLFS figures and the month list.
// Runs the real module files in node:vm with a stub DD.   node exam-app/tools/test_college.mjs
// Node built-ins only. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 400) : "")); } };

/* ---------- sandbox ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = d => { const [y, m, dd] = String(d).split("-").map(Number); return `${dd} ${MON[m - 1]} ${y}`; };
const TODAY = "2026-12-11";
const LOCAL_TODAY = (d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)(new Date()); // as check_facts.mjs
const FLAGS = new Set(), secs = [], on = {}, store = {}, gets = [], sets = [], net = [];
let follows = [];
const DD = {
  esc, fmt, short: fmt, TODAY, isDate: v => /^\d{4}-\d{2}-\d{2}$/.test(v), ST: { o: "Official", r: "Reported", e: "Expected" },
  safeUrl: u => /^https:\/\//.test(String(u || "")) ? String(u) : "",
  t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? v[x] : m) : fb,
  fact: (f, show) => !f || f.v == null ? "Not on file yet." : f.st !== "o" ? "Not confirmed yet." : (show ? show(f.v) : esc(f.v)) + " [Official]",
  stTag: s => `[${s}]`,
  section: (where, d) => secs.push({ where, ...d }), on: (a, fn) => { if (!on[a]) on[a] = fn; },
  get: (k, d) => { gets.push(k); return k in store ? store[k] : d; }, set: (k, v) => { sets.push(k); store[k] = v; },
  render() {}, toast() {}, go() {}, openExam() {}, flag: f => FLAGS.has(f), kindLabel: k => k, days: () => 0,
  follows: () => follows.slice(), load: () => Promise.resolve(), byId: {}, exams: [], cats: {},
  events: x => x.ev.map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] })),
};
const trap = what => () => { net.push(what); throw new Error("network: " + what); };
const self = { DD, fetch: trap("fetch") };
const ctx = vm.createContext({ self, DD, console, URL, setTimeout, document: undefined, fetch: trap("fetch"),
  XMLHttpRequest: function () { net.push("xhr"); throw new Error("xhr"); }, navigator: { sendBeacon: trap("beacon") } });
const run = f => vm.runInContext(read(f), ctx, { filename: f });
run("data.js"); run("careers.js");
DD.exams = self.EXAMS; for (const x of self.EXAMS) DD.byId[x.id] = x; DD.cats = self.CATS;
for (const f of ["mods/kit.js", "mods/paths-data.js", "mods/paths.js", "mods/careers-extras.js", "mods/college.js"]) run(f);
const K = self.DD_KIT, C = self.DD_COLLEGE, X = self.DD_CAREERX, P = self.DD_PATHS;
const sec = id => secs.find(s => s.id === id);
const html = id => { const s = sec(id); return s ? s.html({ where: s.where }) : ""; };

/* ---------- 1. registration, gates, review log, loading ---------- */
const WANT = { "paths-creative": "", "paths-apprentice": "f186", "paths-intern": "f187", "paths-niosadd": "f191", "careers-courses": "", "careers-jobline": "f190",
  "college-apaar": "f192", "college-sem1": "", "college-email": "", "college-digital": "", "college-move": "f199", "college-18": "f194", "college-year": "f198", "college-months": "" };
for (const [id, g] of Object.entries(WANT)) {
  const s = sec(id);
  ok(`${id} is a Guide section`, s && s.where === "guide", s && s.where);
  ok(`${id} gate is ${g || "none"}`, s && (s.gated || "") === g, s && s.gated);
  if (g) ok(`${id}: ${g} is a kit gate`, K.gateOk(g));
}
ok("paths-nios keeps its planb gate", sec("paths-nios") && sec("paths-nios").gated === "planb");
const visible = flags => secs.filter(d => !d.gated || flags.has(d.gated)).map(d => d.id);
const gatedIds = Object.entries(WANT).filter(([, g]) => g).map(([id]) => id);
ok("with no flags, none of the 8 reviewed sections show", gatedIds.every(id => !visible(new Set()).includes(id)));
ok("?flags=f198 shows only the year in review", gatedIds.filter(id => visible(new Set(["f198"])).includes(id)).join() === "college-year");
const log = fs.readFileSync(path.join(ROOT, "..", "..", "design", "REVIEW-LOG.md"), "utf8");
for (const g of ["f190", "f186", "f187", "f191", "f192", "f199", "f194", "f198"]) ok(`REVIEW-LOG: ${g} is "built, not reviewed"`, new RegExp("`" + g + "` \\|[^|]*\\| built, not reviewed \\|").test(log));
const HTML = read("index.html");
const MODS = vm.runInNewContext("(" + HTML.match(/const MODS = (\{[\s\S]*?\});/)[1] + ")");
for (const f of ["mods/college.js", "mods/careers-extras.js", "mods/paths.js"]) ok(`${f} is in the lazy Guide group, not boot`, MODS.guide.includes(f) && !MODS.boot.includes(f));
const SHELL = vm.runInNewContext(read("sw.js").match(/const SHELL = (\[[\s\S]*?\]);/)[1]);
ok("the new modules are not precached", !SHELL.some(f => /college|careers-extras/.test(f)));

/* ---------- 2. facts: shape and official domains ---------- */
const ALLOW = new Set(["apaar.education.gov.in", "cdn-apaar.dl6.in", "www.abc.gov.in", "ecisveep.nic.in", "uidai.gov.in", "www.sancharsaathi.gov.in", "www.mha.gov.in",
  "www.mospi.gov.in", "www.pib.gov.in", "nptel.ac.in", "nats.education.gov.in", "nios.ac.in", "www.nios.ac.in", "www.iksv.ac.in", "www.lnipe.edu.in", "nsu.ac.in"]);
const facts = [];
const walk = (o, w) => { if (!o || typeof o !== "object") return; if (!Array.isArray(o) && "st" in o && "v" in o) { facts.push([w, o]); return; } for (const [k, v] of Object.entries(o)) walk(v, w + "." + k); };
walk(C.facts, "college"); walk(X.facts, "carx"); walk(X.ur, "carx.ur");
for (const k of ["creative", "apprentice", "intern", "niosAdd"]) walk(P[k], "paths." + k);
ok("Phase 9 has facts", facts.length >= 35, facts.length);
for (const [w, f] of facts) {
  ok(`${w}: st is o/r/e/c`, ["o", "r", "e", "c"].includes(f.st), f.st);
  if (f.st === "o" && f.v != null) {
    let h = ""; try { h = new URL(f.src).hostname; } catch {}
    ok(`${w}: Official fact from an allowlisted official host`, f.src.startsWith("https://") && ALLOW.has(h), f.src);
    ok(`${w}: has a checked date, not in the future`, /^\d{4}-\d{2}-\d{2}$/.test(f.ck) && f.ck <= LOCAL_TODAY, f.ck);
  }
}
ok("NATS stipend amount is not shown as a figure", P.apprentice.facts.stipend.v === null);
ok("PMIS money is the PIB figure (9000)", P.intern.facts.pmisPay.v === 9000);
ok("APAAR consent form says voluntary", /voluntary/.test(C.facts.consentVoluntary.v));

/* ---------- 3. wording and links in every Phase 9 section (all flags on) ---------- */
for (const g of ["f186", "f187", "f191", "f190", "f192", "f199", "f194", "f198"]) FLAGS.add(g);
const BANNED = /you qualify|guarantee(d)? (a |of )?(job|seat|admission)|100% (job|placement)|you will get a job|best career/i;
for (const id of Object.keys(WANT)) {
  const h = html(id);
  ok(`${id}: renders`, h.length > 80, h.slice(0, 80));
  ok(`${id}: no banned wording`, !BANNED.test(h.replace(/no guarantee of employment/i, "")), (h.match(BANNED) || [])[0]);
  ok(`${id}: no undefined/NaN`, !/\bundefined\b|\bNaN\b|\[object Object\]/.test(h.replace(/<[^>]+>/g, " ")));
  for (const m of h.matchAll(/<a\s[^>]*>/g)) {
    const href = (m[0].match(/href="([^"]*)"/) || [])[1] || "";
    ok(`${id}: link ${href} is https with _blank/noopener, tel: or #guide/`, href.startsWith("#guide/") || href.startsWith("tel:") || (href.startsWith("https://") && /target="_blank"/.test(m[0]) && /noopener/.test(m[0])), m[0]);
  }
}
ok("NIOS card says to ask the college about acceptance", /whether they accept a subject passed through NIOS/.test(html("paths-niosadd")));
ok("apprenticeship card shows 'no guarantee of employment'", /no guarantee of employment/i.test(html("paths-apprentice")));
ok("creative card lists design exams in the app", /data-id="nid"/.test(html("paths-creative")) && /LNIPE/.test(html("paths-creative")));

/* ---------- 4. tick lists (F1) ---------- */
for (const [id, key] of [["college-sem1", "ea-col-sem1"], ["college-email", "ea-col-email"], ["college-move", "ea-col-move"], ["college-18", "ea-col-18"]]) {
  const h = html(id);
  ok(`${id}: tick list with checkboxes`, (h.match(/type="checkbox"/g) || []).length >= 6, (h.match(/type="checkbox"/g) || []).length);
  ok(`${id}: key ${key} is a kit key (cleared by Clear my data)`, K.keys().includes(key) && C.TICK_KEYS.includes(key));
  const item = (h.match(/data-kit-item="([^"]+)"/) || [])[1];
  on["kit-tick"]({ getAttribute: a => a === "data-kit-list" ? id : item, checked: true });
  ok(`${id}: ticking saves a dated tick under ${key}`, store[key] && store[key][item] === TODAY, store[key]);
  ok(`${id}: tick shows as done`, /1 of \d+ done/.test(html(id)));
}

/* ---------- 5. 198 year in review: local keys only, no writes, no network ---------- */
FLAGS.clear(); FLAGS.add("f198");
follows = [];
gets.length = 0; sets.length = 0;
let h = html("college-year");
ok("year in review: empty state", /Nothing saved yet/.test(h), h.slice(0, 200));
follows = ["jeemain", "neet", "nosuchexam"];
store["ea-myforms-apps"] = { on: true, v: { "a1-exam": "jeemain", "a1-no": "250310123456", "a2-exam": "cuet", "a2-no": "CUET99887766", "a3-exam": "<script>" } };
store["ea-adm-track-josaa"] = { on: true, v: { "reg-by": "2026-06-10", "reg-on": "2026-06-05", "pay-on": "2026-06-20", "x-on": "bad" } };
store["ea-adm-choices"] = { on: true, v: { c1: "NIT Trichy CSE", c2: "  ", c3: "IIIT Hyderabad ECE", n1: "first" } };
store["ea-attempts"] = { on: true, rows: [{ id: "r1", ex: "jeemain", y: 2026, k: "pct", v: "93.2" }, { id: "r2", ex: "zzz", y: 2025, k: "pct", v: "1" }] };
store["ea-mock"] = { secret: "should never be read" };
gets.length = 0; sets.length = 0;
h = html("college-year");
ok("year: followed exams listed by name", /JEE Main/i.test(h) && /NEET/.test(h) && !/nosuchexam/.test(h), h.slice(0, 600));
ok("year: applied exams listed by name", h.includes(esc(DD.byId.cuet.n)));
ok("year: application numbers never shown", !/250310123456|CUET99887766/.test(h));
ok("year: choice names and marks never shown", !/NIT Trichy|IIIT Hyderabad|93\.2/.test(h));
ok("year: counselling steps counted (2 dated)", /JoSAA: 2 steps marked done/.test(h), (h.match(/JoSAA[^<]*/) || [])[0]);
ok("year: choice count (2 non-empty)", /2 choices in my draft list/.test(h));
ok("year: attempts by exam and year, unknown exam dropped", /\(2026\)/.test(h) && !/zzz/.test(h));
ok("year: no script injection from stored data", !/<script/i.test(h));
ok("year: reads only allowlisted keys", gets.every(k => C.YEAR_KEYS.includes(k)), [...new Set(gets)]);
ok("year: never reads unrelated keys", !gets.includes("ea-mock"));
ok("year: writes nothing", sets.length === 0, sets);
ok("year: no network calls", net.length === 0, net);
ok("year: has a print button (kept on the phone)", /data-dd="kit-print"/.test(h));
ok("yearData copes with garbage", (() => { try { const y = C.yearData(() => "junk", null, {}); return !y.followed.length && !y.applied.length && !y.counsel.length; } catch { return false; } })());

/* ---------- 6. 190 PLFS figures ---------- */
FLAGS.add("f190");
h = html("careers-jobline");
const stored = new Set(Object.values(X.ur).map(f => Number(f.v).toFixed(1) + "%"));
const shown = [...h.replace(/<[^>]+>/g, " ").matchAll(/(\d+(?:\.\d+)?)%/g)].map(m => Number(m[1]).toFixed(1) + "%");
ok("190: shows figures", shown.length >= 5, shown);
ok("190: every % shown is a stored PLFS value", shown.every(v => stored.has(v)), shown.filter(v => !stored.has(v)));
ok("190: PLFS values as read (Table 24 / Statement 18)", X.ur.hsec.v === 4.7 && X.ur.dip.v === 6.9 && X.ur.grad.v === 11.2 && X.ur.pg.v === 10.0 && X.ur.youth.v === 9.9);
ok("190: says not a forecast and not for one career", /not a forecast/.test(h) && /not figures for one career/.test(h));
ok("190: cites the year and table", /PLFS 2025/.test(h) && /Table 24/.test(h));
ok("190: every career path is shown", self.CAREERS.paths.every(p => h.includes(esc(p.root))));
ok("190: unmapped paths show no number", (h.match(/No single education level fits this path/g) || []).length === self.CAREERS.paths.length - X.pathLevel.reduce((n, [ids]) => n + self.CAREERS.paths.filter(p => p.ids.some(i => ids.includes(i))).length, 0));
for (const [ids] of X.pathLevel) ok(`190: path ids ${ids[0]} exist in careers.js`, self.CAREERS.paths.some(p => p.ids.some(i => ids.includes(i))));

/* ---------- 7. 189 courses per career ---------- */
h = html("careers-courses");
ok("189: every career path gets platforms", self.CAREERS.paths.every(p => h.includes(esc(p.root))));
ok("189: SWAYAM and NPTEL free facts shown", /free for learners/.test(h) && /Learning on NPTEL is free/.test(h));

/* ---------- 8. 200 month by month ---------- */
follows = [];
const rows = C.months(TODAY, DD.exams, DD.events);
ok("200: 12 months from this month", rows.length === 12 && rows[0].ym === "2026-12" && rows[11].ym === "2027-11", rows.map(r => r.ym));
ok("200: every item is inside its month and not before today", rows.every(r => r.items.every(i => i.a.slice(0, 7) === r.ym && i.a >= TODAY)));
ok("200: form closing dates are listed too", rows.some(r => r.items.some(i => i.kind === "close")));
ok("200: some dated items exist", rows.some(r => r.items.length));
follows = ["jeemain"];
const one = C.months(TODAY, [DD.byId.jeemain], DD.events);
ok("200: followed exams only", one.every(r => r.items.every(i => i.id === "jeemain")));
h = html("college-months");
ok("200: shows the status tag on each date", /\[(o|r|e)\]/.test(h) || /No dates on file/.test(h));
const links = [...h.matchAll(/href="#guide\/([a-z0-9-]+)"/g)].map(m => m[1]);
const KNOWN_OPEN = new Set(["elig", "paths-course", "ap-mistakes", "ap-proof", "examday-kit", "examday-admit", "score-sheet", "adm-choice"]);
ok("200: links only to the ungated guide cards it knows", links.every(l => KNOWN_OPEN.has(l)), links);

console.log(`test_college: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
