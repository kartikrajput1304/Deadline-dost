// Phase 3 (exam day) tests for exam-app/pwa/mods/examday.js: registration and gates, tick lists, the two alarm times
// in the .ics, the shift countdown, NTA's percentile formula against the bulletin's own worked example, the OMR print
// output, the trip planner's leave-by time and maps link, and the exam-sheet helpdesk / result sections.
// Runs the real module files in node:vm with a stub DD.   node exam-app/tools/test_examday.mjs
// Node built-ins only. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const MODS = path.join(ROOT, "mods");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 400) : "")); } };

/* ---------- sandbox ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = d => { const [y, m, dd] = String(d).split("-").map(Number); return `${dd} ${MON[m - 1]} ${y}`; };
const TODAY = "2026-12-11";
const FLAGS = new Set(), secs = [], on = {}, store = {}, loads = [];
let follows = [];
const ctx = vm.createContext({ console, URL, setTimeout, Date, Math, JSON, Promise, encodeURIComponent, document: undefined });
const self = {};
const DD = {
  esc, fmt, short: fmt, TODAY, isDate: v => /^\d{4}-\d{2}-\d{2}$/.test(v), ST: { o: "Official", r: "Reported", e: "Expected" },
  safeUrl: u => /^https:\/\//.test(String(u || "")) ? String(u) : "",
  t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? v[x] : m) : fb,
  fact: (f, show) => !f || f.v == null ? "Not on file yet." : f.st !== "o" ? "Not confirmed yet." : (show ? show(f.v) : esc(f.v)) + " [Official]",
  section: (where, d) => secs.push({ where, ...d }), on: (a, fn) => { on[a] = fn; },
  get: (k, d) => k in store ? store[k] : d, set: (k, v) => { if (v === null) delete store[k]; else store[k] = v; },
  render() {}, toast() {}, go() {}, openExam() {}, flag: f => FLAGS.has(f), kindLabel: k => k, days: () => 0, events: () => [], follows: () => follows,
  load: src => { loads.push(src); vm.runInContext(read(src), ctx, { filename: src }); return Promise.resolve(); }, byId: {}, exams: [], cats: {},
};
ctx.self = self; ctx.DD = DD; self.DD = DD;
vm.runInContext(read("data.js"), ctx, { filename: "data.js" });
DD.exams = self.EXAMS; for (const x of self.EXAMS) DD.byId[x.id] = x;
for (const f of ["kit.js", "examday.js"]) vm.runInContext(fs.readFileSync(path.join(MODS, f), "utf8"), ctx, { filename: f });
const K = self.DD_KIT, X = self.DD_EXAMDAY, L = X.logic, FACTS = X.facts;
const sec = id => secs.find(s => s.id === id);
const SRC = fs.readFileSync(path.join(MODS, "examday.js"), "utf8");

/* ---------- 1. registration, groups and gates ---------- */
const GUIDE = ["examday-kit", "examday-admit", "examday-shift", "examday-alarms", "examday-pct", "examday-omr", "examday-travel", "examday-trip"];
for (const id of GUIDE) ok(`${id} is a Guide section in group "Exam day"`, sec(id) && sec(id).where === "guide" && sec(id).group === "Exam day", sec(id) && [sec(id).where, sec(id).group]);
for (const id of ["examday-help", "examday-result"]) ok(`${id} is an exam-sheet section, not gated`, sec(id) && sec(id).where === "sheet" && !sec(id).gated);
const GATED = { "examday-travel": "f135", "examday-trip": "f102" };
for (const [id, g] of Object.entries(GATED)) { ok(`${id} gated ${g}`, sec(id).gated === g); ok(`${g} is a known kit gate`, K.gateOk(g)); }
ok("the other 8 sections are not gated", secs.filter(s => s.id.startsWith("examday-") && !GATED[s.id]).every(s => !s.gated));
const visible = flags => secs.filter(d => !d.gated || flags.has(d.gated)).map(d => d.id); // same rule as ddVisible in index.html
ok("no flags: travel and trip hidden", !visible(new Set()).includes("examday-travel") && !visible(new Set()).includes("examday-trip"));
ok("?flags=f102 shows the trip planner only", visible(new Set(["f102"])).includes("examday-trip") && !visible(new Set(["f102"])).includes("examday-travel"));
const log = fs.readFileSync(path.join(ROOT, "..", "..", "design", "REVIEW-LOG.md"), "utf8");
for (const g of ["f135", "f102"]) ok(`REVIEW-LOG: ${g} is "built, not reviewed"`, new RegExp("`" + g + "` \\|[^|]*\\| built, not reviewed \\|").test(log));
const HTML = read("index.html");
const MODSOBJ = vm.runInNewContext("(" + HTML.match(/const MODS = (\{[\s\S]*?\});/)[1] + ")");
ok("examday.js is a boot module (sheet sections need it at first paint)", MODSOBJ.boot.includes("mods/examday.js"));
ok("examday.js loads after kit.js", MODSOBJ.boot.indexOf("mods/kit.js") < MODSOBJ.boot.indexOf("mods/examday.js"));
const SHELL = vm.runInNewContext(read("sw.js").match(/const SHELL = (\[[\s\S]*?\]);/)[1]);
ok("examday.js is precached with the boot modules", SHELL.includes("mods/examday.js"));
ok("examday.js stays small for a boot module (< 40 KB)", Buffer.byteLength(SRC) < 40000, Buffer.byteLength(SRC));
const actions = Object.keys(on).filter(a => a.startsWith("examday"));
ok("action names prefixed examday-", actions.length >= 2 && actions.every(a => /^examday-[a-z0-9-]+$/.test(a)), actions);

/* ---------- 2. facts ---------- */
for (const [k, f] of Object.entries(FACTS)) {
  ok(`fact ${k} has a valid shape`, ["o", "r"].includes(f.st) && /^https:\/\//.test(f.src) && f.ck === "2026-12-11" && f.v != null, f);
  ok(`fact ${k} is on an official domain`, /(\.gov\.in|\.nic\.in|\.ac\.in)$/.test(new URL(f.src).hostname), f.src);
}
ok("NEET facts are Reported (2026 bulletin), JEE Main facts Official (2027 bulletin)", Object.entries(FACTS).every(([k, f]) => (k.startsWith("neet") ? f.st === "r" : f.st === "o")));

/* ---------- 3. 108 percentile: NTA's formula against NTA's worked example ---------- */
const ex = FACTS.pctExample.v;
ok("worked example: Day-2 Shift-1, 41326 candidates", ex.shift === "Day-2 Shift-1" && ex.total === 41326);
for (const [c, raw, n, p] of ex.rows) ok(`worked example candidate ${c} (raw ${raw}): 100 × ${n} ÷ 41326 = ${p}`, L.percentile(n, ex.total) === p, L.percentile(n, ex.total));
ok("bulletin's 'lowest score' example: 1 of 28012 → 0.0035699", L.percentile(1, 28012) === "0.0035699");
ok("bulletin's 'lowest score' example: 1 of 32541 → 0.0030730", L.percentile(1, 32541) === "0.0030730");
ok("topper of any shift → 100.0000000", L.percentile(32541, 32541) === "100.0000000");
ok("7 decimal places, as the bulletin says", FACTS.pctDecimals.v === 7 && /^\d+\.\d{7}$/.test(L.percentile(2, 3)));
ok("bad input → null (more than total, zero, fractions, text)", [[5, 4], [0, 10], [1.5, 10], ["x", 10], [1, 0]].every(([a, t]) => L.percentile(a, t) === null));
const pctHtml = sec("examday-pct").html();
ok("percentile section shows every example row and the formula", ex.rows.every(r => pctHtml.includes(r[3])) && pctHtml.includes("equal to or less than yours"));
ok("percentile section makes no rank or result guess", /not a rank or result guess/.test(pctHtml) && !/your rank (is|will be)|you will get/i.test(pctHtml));

/* ---------- 4. 101 kit and 104 admit-card ticks ---------- */
self.DD_EXAMINFO = undefined;
const kitJM = sec("examday-kit").html();
ok("kit (JEE Main): the 4 documents from the bulletin, as ticks", FACTS.jmDocs.v.every(d => kitJM.includes(esc(d))) && /0 of 4 done/.test(kitJM), kitJM.slice(0, 300));
ok("kit asks for the exam facts on first use (F3 lazy load)", loads.includes("mods/exam-info-data.js"));
const kitJM2 = sec("examday-kit").html();
ok("kit (JEE Main) shows reporting time, dress and banned items once facts load", /Reach the centre 2 hours before/.test(kitJM2) && /transparent water bottle/.test(kitJM2) && /objects of faith/.test(kitJM2));
on["kit-tick"]({ getAttribute: a => ({ "data-kit-list": "exday-kit-jeemain", "data-kit-item": "d2" })[a], checked: true });
ok("tick saved on the phone under ea-exday-kit-jeemain", store["ea-exday-kit-jeemain"] && store["ea-exday-kit-jeemain"].d2 === TODAY, store["ea-exday-kit-jeemain"]);
ok("ticked count shows 1 of 4", /1 of 4 done/.test(sec("examday-kit").html()));
ok("tick key is in the kit's clear-all list", K.keys().includes("ea-exday-kit-jeemain"));
const pickSel = id => sec("examday-kit").after({ querySelector: () => ({ value: id, addEventListener: (t, fn) => fn() }) });
pickSel("neet");
const kitNE = sec("examday-kit").html();
ok("kit (NEET, 2026 bulletin only): generic list of 5, and the facts say 'Not confirmed yet'", /0 of 5 done/.test(kitNE) && /Not confirmed yet/.test(kitNE) && !kitNE.includes("Post Card Size"), kitNE.slice(0, 200));
pickSel("nda");
const kitNDA = sec("examday-kit").html();
ok("kit (exam with no facts on file): says not on file, never guesses", /Not on file for this exam/.test(kitNDA) && /0 of 5 done/.test(kitNDA));
pickSel("jeemain");
const adm = sec("examday-admit").html();
ok("admit-card checker: 8 things to compare", /0 of 8 done/.test(adm) && /Centre name and full address/.test(adm));
ok("admit-card checker: official helpdesk and what to do if wrong", /011-40759000/.test(adm) && /call the helpline at once/.test(adm));

/* ---------- 5. 105 countdown ---------- */
const now = new Date(2027, 0, 18, 9, 0).getTime(); // 18 Jan 2027, 9:00 local
const c1 = L.countdown("2027-01-20", "09:00", now), c2 = L.countdown("2027-01-20", "15:30", now), c3 = L.countdown("2027-01-18", "08:59", now), c4 = L.countdown("2027-01-18", "9:45", now);
ok("countdown: 2 days exactly", c1 && !c1.past && c1.days === 2 && c1.hours === 0 && c1.mins === 0, c1);
ok("countdown: 2 days 6 hours 30 minutes", c2 && c2.days === 2 && c2.hours === 6 && c2.mins === 30, c2);
ok("countdown: past shift", c3 && c3.past);
ok("countdown: 45 minutes, and '9:45' is read as 09:45", c4 && c4.days === 0 && c4.hours === 0 && c4.mins === 45, c4);
ok("countdown: bad date or time → null", L.countdown("2027-02-30", "09:00", now) === null && L.countdown("2027-01-20", "25:00", now) === null);
const shHtml = sec("examday-shift").html();
ok("shift store is off by default (nothing saved until asked)", /Save on this phone/.test(shHtml) && !Object.keys(store).some(k => k.startsWith("ea-exday-sh-")));

/* ---------- 6. 107 alarms in the .ics ---------- */
const evs = L.alarmEvents(K, "JEE Main", "jeemain", "2027-01-20", "20:00", "06:30");
const ics = K.ics.file(evs, { stamp: "20261211T000000Z" });
ok("two reminders", evs.length === 2);
ok("evening-before alarm rings 19 Jan 2027 at 20:00", /DTSTART:20270119T200000/.test(ics), ics);
ok("morning alarm rings 20 Jan 2027 at 06:30", /DTSTART:20270120T063000/.test(ics));
ok("each reminder rings at its start (TRIGGER:PT0M twice)", (ics.match(/TRIGGER:PT0M/g) || []).length === 2);
ok("summaries say what to do", /SUMMARY:JEE Main: pack your exam-day kit/.test(ics) && /SUMMARY:JEE Main: leave for the centre now/.test(ics));
const evs2 = L.alarmEvents(K, "X", "neet", "2027-03-01", "21:15", "");
ok("evening before 1 Mar is 28 Feb; only one alarm when no leave time", evs2.length === 1 && /DTSTART:20270228T211500/.test(K.ics.file(evs2)));
ok("no date → no events", L.alarmEvents(K, "X", "neet", "", "20:00", "06:00").length === 0);

/* ---------- 7. 103 OMR print output ---------- */
for (const n of L.OMR_SIZES) { const h = L.omrHtml(n); ok(`OMR sheet with ${n} questions has ${n * 4} bubbles`, (h.match(/class="examday-omr-q"/g) || []).length === n && (h.match(/aria-label="Q\d+ option \d"/g) || []).length === n * 4); }
ok("OMR sheet: unknown size falls back to 50", (L.omrHtml(7).match(/examday-omr-q/g) || []).length === 50);
const omrSec = sec("examday-omr").html();
ok("OMR section has a print button aimed at the sheet", /data-dd="kit-print" data-kit-target="examday-omr-sheet"/.test(omrSec) && /id="examday-omr-sheet"/.test(omrSec));
on["examday-omr-n"]({ getAttribute: () => "180" });
ok("choosing 180 questions redraws with 180", (sec("examday-omr").html().match(/examday-omr-q/g) || []).length === 180);
// K.print with a tiny fake DOM: the printed copy carries the title, the whole sheet and the "check official" footer.
{
  const mk = tag => ({ tag, children: [], attrs: {}, textContent: "", className: "", id: "", appendChild(c) { this.children.push(c); return c; }, remove() { this.gone = true; },
    setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; }, querySelectorAll: () => [] });
  const sheet = mk("div"); sheet.html = L.omrHtml(50); sheet.cloneNode = () => ({ ...mk("div"), html: sheet.html });
  const body = mk("body"), head = mk("head"), cls = new Set();
  let printed = 0;
  ctx.document = { getElementById: id => (id === "examday-omr-sheet" ? sheet : null), createElement: mk, head, body, documentElement: { classList: { add: c => cls.add(c), remove: c => cls.delete(c) } } };
  ctx.window = { print: () => { printed++; }, addEventListener() {} };
  const r = K.print("examday-omr-sheet", "OMR practice sheet (50 questions)");
  const box = body.children.find(c => c.id === "kit-print");
  ok("print: opens the print dialog once", r === true && printed === 1);
  ok("print: copy has the title, the 50-question sheet and the footer", box && box.children[0].textContent === "OMR practice sheet (50 questions)" && (box.children[1].html.match(/examday-omr-q/g) || []).length === 50 && /check the official website/.test(box.children[2].textContent));
  ok("print: A4 print stylesheet added", head.children.some(c => /size:A4/.test(c.textContent)) && cls.has("kit-printing"));
  ctx.document = undefined; ctx.window = undefined;
}

/* ---------- 8. 102 trip planner: leave-by and maps link ---------- */
ok("leave by: 07:00 report − 90 min travel − 30 min extra = 05:00", JSON.stringify(L.leaveBy("07:00", 90, 30)) === '{"at":"05:00","before":0}');
ok("leave by: 07:30 report − 600 min → 21:30 the day before", JSON.stringify(L.leaveBy("7:30", 600, "")) === '{"at":"21:30","before":1}');
ok("leave by: bad input → null", L.leaveBy("", 60, 0) === null && L.leaveBy("07:00", -5, 0) === null && L.leaveBy("07:00", "abc", 0) === null);
const addr = "Centre 12, Sector 5 & Main Rd, Noida #2";
const link = L.mapsLink(addr);
ok("maps link is built only from the typed address", link === "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addr), link);
ok("maps link decodes back to exactly the typed address, nothing else added", decodeURIComponent(new URL(link).searchParams.get("query")) === addr && [...new URL(link).searchParams.keys()].join() === "api,query");
ok("maps link: empty or blank → no link", L.mapsLink("") === "" && L.mapsLink("   ") === "");
ok("maps link: control characters stripped, 200 chars max", L.mapsLink("a\nb") === "https://www.google.com/maps/search/?api=1&query=a%20b" && decodeURIComponent(L.mapsLink("x".repeat(500)).split("query=")[1]).length === 200);
const before = JSON.stringify(store);
const tripSec = sec("examday-trip");
const inputs = ["addr", "report", "travel", "extra"].map(k => ({ k, l: [], getAttribute: () => k, addEventListener(t, fn) { this.l.push(fn); } }));
let outHtml = "";
tripSec.after({ querySelector: () => ({ set innerHTML(v) { outHtml = v; } }), querySelectorAll: () => inputs });
const type = (k, v) => { const i = inputs.find(x => x.k === k); i.value = v; i.l.forEach(f => f()); };
type("addr", addr); type("report", "07:00"); type("travel", "90"); type("extra", "30");
ok("trip: typing shows leave-by and the maps link", /Leave by 05:00 on the exam day/.test(outHtml) && outHtml.includes(esc(link)), outHtml);
ok("trip: nothing typed is saved", JSON.stringify(store) === before);
ok("trip: link opens in a new tab with rel=noopener", /target="_blank" rel="noopener"/.test(outHtml));
ok("examday.js never sends: no fetch, XHR, beacon, WebSocket or direct storage", !/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB/.test(SRC));
ok("examday.js never reads ea-* keys outside its own prefix", (SRC.match(/ea-[a-z0-9-]+/g) || []).every(k => /^ea-exday-/.test(k)), SRC.match(/ea-[a-z0-9-]+/g));

/* ---------- 9. 135 travel ---------- */
const trv = sec("examday-travel").html();
ok("travel: 6 ticks and Rail Madad 139 as a tel: link", /0 of 6 done/.test(trv) && /href="tel:139"/.test(trv));
ok("travel: no unverified emergency numbers (112, 181, 100) shown", !/(^|\D)(112|181|100)(\D|$)/.test(trv));

/* ---------- 10. exam sheet: 119 helpdesk, 143 result links ---------- */
const sheet = id => { const s = sec("examday-help"), r = sec("examday-result"), x = DD.byId[id]; return [s.html({ x, id }), r.html({ x, id })]; };
const [hJM, rJM] = sheet("jeemain");
ok("helpdesk (JEE Main): phone, email and when to call", /011-40759000/.test(hJM) && /jeemain@nta\.ac\.in/.test(hJM) && /can&#39;t download the admit card/.test(hJM) && /\[Official\]/.test(hJM));
ok("result (JEE Main): official result link and keep-copies rule", /href="https:\/\/jeemain\.nta\.nic\.in\/"/.test(rJM) && /31 July 2027/.test(rJM));
const [hNE, rNE] = sheet("neet");
ok("helpdesk/result (NEET, Reported): shown as 'Not confirmed yet' with source", /Not confirmed yet/.test(hNE) && /Not confirmed yet/.test(rNE));
const [hNDA, rNDA] = sheet("nda");
ok("helpdesk (no facts on file): says not on file and links the official site", /Not on file for this exam/.test(hNDA) && /href="https:\/\//.test(hNDA));
ok("result (no facts): not on file", /Not on file for this exam/.test(rNDA));
const brd = DD.exams.find(x => x.c === "brd");
ok("result-day links hidden for board exams", sec("examday-result").html({ x: brd, id: brd.id }) === "");
self.DD_EXAMINFO = undefined;
ok("sheet before facts load: shows Loading, after() fills it", /Loading/.test(sec("examday-help").html({ x: DD.byId.jeemain })));
{
  let filled = "";
  sec("examday-help").after({ isConnected: true, set innerHTML(v) { filled = v; } }, { x: DD.byId.jeemain });
  await new Promise(r => setTimeout(r, 0));
  ok("after(): fills the helpdesk once facts arrive", /011-40759000/.test(filled), filled.slice(0, 200));
}
{
  // Offline with the facts file never cached: the service worker answers with index.html, so the load resolves with no data.
  const realLoad = DD.load, saved = self.DD_EXAMINFO;
  self.DD_EXAMINFO = undefined; DD.load = () => Promise.resolve();
  let filled = "";
  sec("examday-help").after({ isConnected: true, set innerHTML(v) { filled = v; } }, { x: DD.byId.jeemain });
  await new Promise(r => setTimeout(r, 0));
  ok("offline, facts missing: says it couldn't load (not a false 'not on file')", /Couldn&#39;t load these details/.test(filled) && !/Not on file/.test(filled), filled.slice(0, 200));
  DD.load = realLoad; self.DD_EXAMINFO = saved;
}

console.log(`test_examday: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
