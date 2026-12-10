// QA tester B: planner date maths, study-day counting, Today picks and the storage validators (garbled ea-* values).
//   node exam-app/tools/test_qab_planner.mjs
// Node built-ins only. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const MODS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "mods");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 300) : "")); } };
const self = {};
vm.runInContext(fs.readFileSync(path.join(MODS, "planner.js"), "utf8"), vm.createContext({ self, console }));
const P = self.DD_PLAN;

/* ---------- date maths ---------- */
ok("addD across a leap day: 2028-02-28 +1 = 2028-02-29, +2 = 2028-03-01", P.addD("2028-02-28", 1) === "2028-02-29" && P.addD("2028-02-28", 2) === "2028-03-01");
ok("addD across a year: 2026-12-31 +1 = 2027-01-01; 2027-01-01 -1 = 2026-12-31", P.addD("2026-12-31", 1) === "2027-01-01" && P.addD("2027-01-01", -1) === "2026-12-31");
ok("diffD 2026-12-10 -> 2027-01-20 = 41 days", P.diffD("2026-12-10", "2027-01-20") === 41);
ok("dow: 10 Dec 2026 is a Thursday (Mon=0 -> 3)", P.dow("2026-12-10") === 3);
ok("monday of 10 Dec 2026 is 7 Dec 2026; of a Monday is itself; of a Sunday is 6 days back", P.monday("2026-12-10") === "2026-12-07" && P.monday("2026-12-07") === "2026-12-07" && P.monday("2026-12-13") === "2026-12-07");
ok("isDate rejects 2026-02-30, 2026-13-01, '2026-1-1', 20261210", !P.isDate("2026-02-30") && !P.isDate("2026-13-01") && !P.isDate("2026-1-1") && !P.isDate(20261210) && P.isDate("2028-02-29") && !P.isDate("2027-02-29"));

/* ---------- study days ---------- */
const st = P.dayStats(["2026-12-08", "2026-12-09", "2026-12-10", "2026-11-30", "2026-12-05"], "2026-12-10");
ok("this month: 4 study days in Dec up to today", st.month === 4, st);
ok("run: 3 days in a row ending today", st.run === 3, st);
ok("run counts from yesterday if today not yet ticked", P.dayStats(["2026-12-08", "2026-12-09"], "2026-12-10").run === 2);
ok("run breaks on a gap", P.dayStats(["2026-12-07", "2026-12-09", "2026-12-10"], "2026-12-10").run === 2);
ok("future days don't count toward this month", P.dayStats(["2026-12-20"], "2026-12-10").month === 0);

/* ---------- planner build: revision week, rest days, ticks ---------- */
const units = n => Array.from({ length: n }, (_, i) => ({ key: `p:jeemain:X${i}`, name: "Ch " + i, sub: "Physics", share: (i + 1) / 100 }));
const b = P.build({ today: "2026-12-10", days: 6, per: 2, srcs: [{ id: "jeemain", date: "2027-01-20", board: false, given: true, units: units(12) }], ticks: {} });
const items = b.weeks.flatMap(w => w.items);
ok("no chapter planned in the last 7 days before the exam (13-19 Jan revise)", items.every(i => i.d < "2027-01-13"), items.map(i => i.d).filter(d => d >= "2027-01-13"));
ok("no chapter on Sundays with 6 study days", items.every(i => P.dow(i.d) !== 6));
ok("first week starts today (10 Dec), not Monday", b.weeks[0].from === "2026-12-10" && b.weeks[0].mon === "2026-12-07");
ok("revision window 13-19 Jan shown in the plan", b.weeks.some(w => w.revise.some(r => r.id === "jeemain" && r.b === "2027-01-19")));
const bt = P.build({ today: "2026-12-10", days: 6, per: 2, srcs: [{ id: "jeemain", date: "2027-01-20", board: false, given: true, units: units(12) }], ticks: { "p:jeemain:X11": "2026-12-09" } });
ok("a ticked chapter is not planned again", !bt.weeks.flatMap(w => w.items).some(i => i.k === "p:jeemain:X11"));
ok("exam already passed: nothing planned", P.build({ today: "2026-12-10", srcs: [{ id: "x", date: "2026-12-01", units: units(3) }] }).weeks.flatMap(w => w.items).length === 0);
const tight = P.build({ today: "2027-01-10", days: 1, per: 1, srcs: [{ id: "jeemain", date: "2027-01-20", board: false, given: true, units: units(12) }], ticks: {} });
ok("not enough days: the rest go to 'If you have time', none lost", tight.weeks.flatMap(w => w.items).length + tight.over.flatMap(g => g.items).length === 12);

/* ---------- Today picks ---------- */
const plan = { weeks: [{ from: "2026-12-10", to: "2026-12-13", items: [{ k: "p:a:1" }, { k: "p:a:2" }, { k: "p:a:3" }, { k: "p:a:4" }] }] };
ok("Today: first 3 unticked items", JSON.stringify(P.todayPicks(plan, { "p:a:1": "2026-12-09" }, null, "2026-12-10").keys) === JSON.stringify(["p:a:2", "p:a:3", "p:a:4"]));
ok("Today: saved picks for today kept even after ticking", JSON.stringify(P.todayPicks(plan, { "p:a:1": "2026-12-10" }, { day: "2026-12-10", keys: ["p:a:1", "p:a:2"] }, "2026-12-10").keys) === JSON.stringify(["p:a:1", "p:a:2"]));
ok("Today: yesterday's picks ignored", P.todayPicks(plan, {}, { day: "2026-12-09", keys: ["p:a:4"] }, "2026-12-10").keys[0] === "p:a:1");
ok("Today: no week for today -> nothing", P.todayPicks(plan, {}, null, "2027-02-01").wk === null);

/* ---------- validators: garbled storage never throws ---------- */
const junk = [null, undefined, 0, 1, -1, "", "x", "{bad", true, [], [1, 2], {}, { __proto__: null }, JSON.parse('{"__proto__":{"x":1},"constructor":"2026-12-10"}'), { v: 1, made: "2026-12-10", weeks: "no" }, { v: 1, made: "2026-12-10", weeks: [null, 5, { from: "x" }] }];
for (const k of ["ticks", "days", "sdates", "today", "timer", "plan", "inp"]) {
  let threw = null; for (const j of junk) { try { P.V[k](j); } catch (e) { threw = [JSON.stringify(j), e.message]; break; } }
  ok(`V.${k} survives garbled values`, !threw, threw);
}
ok("V.ticks drops bad keys and bad dates, including prototype names", JSON.stringify(P.V.ticks(JSON.parse('{"__proto__":"2026-12-10","constructor":"2026-12-10","b:physics:1":"2026-12-10","b:physics:2":"nope","r:list":"2026-02-30"}'))) === '{"b:physics:1":"2026-12-10"}');
ok("V.sdates keeps max 30, trims text to 80, drops empty text", (() => { const v = P.V.sdates([...Array(40)].map((_, i) => ({ d: "2027-01-0" + (1 + i % 9), t: "x".repeat(200) })).concat([{ d: "2027-01-01", t: "   " }])); return v.length === 30 && v.every(r => r.t.length === 80); })());
ok("V.sdates keeps Hindi text", P.V.sdates([{ d: "2027-01-05", t: "भौतिकी प्रैक्टिकल" }])[0].t === "भौतिकी प्रैक्टिकल");
ok("V.timer rejects odd lengths and kinds", P.V.timer({ kind: "focus", len: 7, start: 1 }) === null && P.V.timer({ kind: "nap", len: 25 }) === null && P.V.timer({ kind: "focus", len: 25, start: 5 }).len === 25);
ok("V.timer drops a 'left' longer than the session", P.V.timer({ kind: "focus", len: 25, left: 25 * 6e4 + 1 }).left === null);
ok("V.days dedupes, sorts, drops bad dates", JSON.stringify(P.V.days(["2026-12-10", "2026-12-09", "2026-12-10", "x", "2026-02-30"])) === '["2026-12-09","2026-12-10"]');
ok("V.plan rejects wrong version", P.V.plan({ v: 2, made: "2026-12-10", weeks: [] }) === null);

/* ---------- revision checklist countdown, rendered with a stub DD (DD.TODAY is fixed in the browser, so this is checked here) ---------- */
const revOn = day => {
  const secs = {}, store = {};
  const DD = { TODAY: day, section: (area, d) => { secs[d.id] = d; }, on() {}, esc: v => String(v), get: (k, d) => (k in store ? store[k] : d), set: (k, v) => { store[k] = v; },
    follows: () => ["jeemain"], byId: { jeemain: { id: "jeemain", n: "JEE Main" } }, events: () => [{ k: "exam", a: "2027-01-20" }, { k: "exam", a: "2027-01-24" }],
    t: (k, f, v) => String(f).replace(/\{(\w+)\}/g, (_, x) => (v && x in v ? v[x] : "{" + x + "}")), fmt: d => d, load: () => Promise.resolve(), render() {}, toast() {}, exams: [] };
  const s2 = { DD };
  vm.runInContext(fs.readFileSync(path.join(MODS, "planner.js"), "utf8"), vm.createContext({ self: s2, console, setInterval, clearInterval, setTimeout, Date }));
  return secs["plan-revise"] ? String(secs["plan-revise"].html()) : "(no section)";
};
const rev19 = revOn("2027-01-19"), rev20 = revOn("2027-01-20");
ok("revision countdown the day before: 'JEE Main: tomorrow'", /JEE Main: tomorrow/.test(rev19), rev19.slice(0, 300));
ok("revision countdown on the exam day does not say '0 days'", !/JEE Main: 0 days/.test(rev20), (rev20.match(/JEE Main: [^<·]*/) || [rev20.slice(0, 200)])[0]);

console.log(`test_qab_planner: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
