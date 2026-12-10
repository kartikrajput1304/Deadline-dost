// Tests for the pure planner functions in exam-app/pwa/mods/planner.js (self.DD_PLAN).
// Loads the real data.js, syllabus.js, boards/*.js and papers/*.js into node:vm with a stub DD, fixed today 2026-12-09.
// Usage: node exam-app/tools/test_planner.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const TODAY = "2026-12-09";
const self = {};
const DD = { section() {}, on() {}, t: (k, fb) => fb ?? k, get: (k, d) => d, set() {}, esc: String, TODAY, exams: [], byId: {}, follows: () => [] };
self.DD = DD;
const ctx = vm.createContext({ self, console });
const run = f => vm.runInContext(fs.readFileSync(path.join(PWA, f), "utf8"), ctx, { filename: f });
run("data.js"); run("syllabus.js");
for (const d of ["boards", "papers"]) for (const f of fs.readdirSync(path.join(PWA, d)).filter(f => f.endsWith(".js"))) run(`${d}/${f}`);
run("mods/planner.js");
const P = self.DD_PLAN;
const byId = Object.fromEntries(self.EXAMS.map(x => [x.id, x]));
const evs = id => byId[id].ev.map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] }));
const PAPER_IDS = ["jeeadv", "jeemain", "wbjee", "nest", "nda", "cmi", "acet", "cafnd", "uceed", "jeep2"];

let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("  ✗ " + msg); } };
function plan({ exams = [], subs = [], pd = {}, days = 6, per = 2, ticks = {}, picks = {} }) {
  return P.assemble({
    today: TODAY, exams: exams.map(id => ({ id, name: byId[id].n, evs: evs(id), pick: picks[id] })),
    cbse: subs.length ? { evs: evs("cbse12") } : null, subs, pd, days, per, ticks,
    papers: self.PAPERS, boards: self.BOARDS, syl: self.SYLLABUS, paperIds: PAPER_IDS,
  });
}
const items = p => p.weeks.flatMap(w => w.items);
// Shared checks for every plan: each unit once; no week over capacity (a unit's later chapter-days may spill into the next week).
function common(p, name, days, per, tickedKeys = []) {
  const all = [...items(p), ...p.over.flatMap(g => g.items)].map(i => i.k);
  ok(all.length === new Set(all).size, `${name}: every unit appears exactly once (${all.length} vs ${new Set(all).size})`);
  for (const k of tickedKeys) ok(!all.includes(k), `${name}: ticked ${k} is not planned`);
  for (const w of p.weeks) {
    const studyDays = Array.from({ length: P.diffD(w.from, w.to) + 1 }, (_, i) => P.addD(w.from, i)).filter(d => P.dow(d) < days).length;
    const used = w.items.reduce((s, i) => s + i.sl, 0);
    ok(used <= studyDays * per + 2, `${name}: week ${w.from} uses ${used} > ${studyDays * per}+2`);
  }
  for (const i of items(p)) ok(P.isDate(i.d), `${name}: item ${i.k} has a day`);
}
const inRange = (d, a, b) => d >= a && d <= b;

// Case 1 (PF01): JEE Main session 1 + CBSE Physics/Chemistry/Maths, no paper dates, 6 days x 2 chapters.
{
  const p = plan({ exams: ["jeemain"], subs: ["physics", "chemistry", "maths"] });
  common(p, "PF01", 6, 2);
  ok(p.weeks[0].mon === "2026-12-07" && p.weeks[0].from === TODAY, "PF01: first week is Mon 7 Dec, starting today");
  const its = items(p).sort((a, b) => a.d.localeCompare(b.d));
  const shared = i => i.ex.includes("jeemain") && i.ex.some(x => x.startsWith("cbse12:"));
  ok(its.slice(0, 6).every(shared), "PF01: the first chapters planned are shared board + JEE chapters");
  ok(its.some(i => i.k === "b:physics:1" || p.over.some(g => g.items.some(x => x.k === "b:physics:1"))), "PF01: Physics Ch 1 is one unit keyed b:physics:1");
  ok(!its.some(i => i.ex.includes("jeemain") && inRange(i.d, "2027-01-13", "2027-01-19")), "PF01: nothing new for JEE Main in 13–19 Jan");
  const rv = p.weeks.flatMap(w => w.revise).filter(r => r.id === "jeemain");
  ok(rv.length && rv[0].a === "2027-01-13" && rv[rv.length - 1].b === "2027-01-19", "PF01: 13–19 Jan is Revise + past papers: JEE Main");
  ok(!its.some(i => !i.ex.some(x => x.startsWith("cbse12:")) && i.d > "2027-01-12"), "PF01: no JEE-only chapter after 12 Jan");
  ok(p.over.length > 0 && p.over[0].items.every((x, i, a) => !i || (a[i - 1].w ?? 0) >= (x.w ?? 0)), "PF01: overflow exists and is sorted by weight");
  ok(p.bw && p.bw.a === "2027-02-16" && p.bw.b === "2027-04-09", "PF01: board-only time is the board window");
}
// Case 2 (PF01b): WBJEE + CBSE P/C/M: no WBJEE-only chapter during board time; resumes after 9 Apr; revise 13–19 Apr.
{
  const p = plan({ exams: ["wbjee"], subs: ["physics", "chemistry", "maths"] });
  common(p, "PF01b", 6, 2);
  const its = items(p), wbOnly = its.filter(i => i.ex.every(x => x === "wbjee"));
  ok(wbOnly.length > 0, "PF01b: some WBJEE-only chapters are planned");
  ok(!wbOnly.some(i => inRange(i.d, "2027-02-16", "2027-04-09")), "PF01b: no WBJEE-only chapter between 16 Feb and 9 Apr");
  ok(wbOnly.some(i => inRange(i.d, "2027-04-10", "2027-04-12")), "PF01b: WBJEE-only chapters resume after 9 Apr");
  ok(!its.some(i => inRange(i.d, "2027-04-13", "2027-04-19")), "PF01b: 13–19 Apr has no new chapters");
  ok(p.weeks.some(w => w.revise.some(r => r.id === "wbjee" && r.a <= "2027-04-13")), "PF01b: Revise + past papers: WBJEE line");
  ok(!its.some(i => i.ex.some(x => x.startsWith("cbse12:")) && i.d > "2027-02-14"), "PF01b: board chapters finish before the day before the window");
}
// Case 3 (PF01c + PF05 + PF06): JEE Main, JEE Advanced, WBJEE; 1 day a week x 1 chapter; 3 chapters ticked.
{
  const ticks = { "n:P11-1": "2026-12-01", "b:physics:1": "2026-12-02", "n:M11-1": "2026-12-03" };
  const p = plan({ exams: ["jeemain", "jeeadv", "wbjee"], days: 1, per: 1, ticks });
  common(p, "PF05", 1, 1, Object.keys(ticks));
  const all = [...items(p), ...p.over.flatMap(g => g.items)];
  const mip = all.filter(i => i.n === "Motion in a Plane");
  ok(mip.length === 1 && mip[0].k === "n:P11-3" && mip[0].ex.length === 3, "PF01c: Motion in a Plane is one unit serving all three exams");
  ok(p.over.length > 0, "PF05: an If you have time list exists");
  ok(items(p).every(i => P.dow(i.d) === 0), "PF05: with 1 study day a week, only Mondays are used");
  const pAgain = plan({ exams: ["jeemain"], picks: { jeemain: "exam2" } });
  ok(pAgain.dl[0].d === "2027-04-02" && pAgain.exp.includes("jeemain"), "PF01d: session 2 deadline is 2 Apr 2027 (tentative bulletin date, status r) and marked not-official");
}
// Extra: NEET uses syllabus topics; an exam with no chapters is noted, not planned; Today picks are stable.
{
  const p = plan({ exams: ["neet"] });
  ok(items(p).length > 0 && items(p).every(i => i.w === null && i.k.startsWith("s:neet:")) && p.notes.some(n => n.id === "neet" && n.why === "nowt"), "PF03: NEET topics, no weightage on file");
  // An exam with a future exam date but no chapters or topics on file (found from the data, e.g. AFMC).
  const empty = self.EXAMS.find(x => !PAPER_IDS.includes(x.id) && !(self.SYLLABUS[x.id] && (self.SYLLABUS[x.id].subjects || []).length) && P.sessions(evs(x.id), TODAY).length);
  if (empty) { const e = plan({ exams: [empty.id] }); ok(!items(e).length && !e.over.length && e.notes.some(n => n.id === empty.id && n.why === "nodata"), `PF04: ${empty.id} is noted "no syllabus chapters on file", not planned`); }
  else ok(true, "PF04: no such exam in the data");
  const c = plan({ exams: ["chsl"] });
  ok(c.notes.some(n => n.id === "chsl"), "PF04b: SSC CHSL is planned from syllabus topics with a note");
  const q = plan({ exams: ["jeemain"], subs: ["physics"] });
  const a = P.todayPicks(q, {}, null, TODAY);
  ok(a.keys.length === 3, "PF08: three picks for today");
  const tk = { [a.keys[0]]: TODAY };
  const b = P.todayPicks(q, tk, { day: TODAY, keys: a.keys }, TODAY);
  ok(b.keys.join() === a.keys.join(), "PF08: ticking one keeps today's picks unchanged");
  const s = P.dayStats(["2026-12-01", "2026-12-07", "2026-12-08", "2026-12-09"], TODAY);
  ok(s.month === 4 && s.run === 3, "PD06: month count and days in a row");
  ok(P.V.days("not json").length === 0 && P.V.plan({ v: 2 }) === null && Object.keys(P.V.ticks({ "x": 1, "b:physics:1": "2026-02-30" })).length === 0, "PD07: bad stored data is ignored");
}

console.log(`test_planner: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
