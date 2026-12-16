// Tuition centres (design/TUITION-CENTRES-PLAN.md, stage 1): checks the real data file has no problems, and that the
// pure checks in mods/centres.js drop bad links, results claims, personal data in results and broken questions.
// Also draws the section with a fake DD: gated, empty list, list, filters, detail and quiz grading.
// Node built-ins only; nothing is written to disk. Run: node exam-app/tools/test_centres.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 400) : "")); } };
const read = f => fs.readFileSync(path.join(PWA, f), "utf8");

const DATA = vm.createContext({ self: {} }); vm.runInContext(read("data.js"), DATA);
const EX = DATA.self.EXAMS, byId = Object.fromEntries(EX.map(x => [x.id, x]));
const IDS = Object.keys(byId);

/* ---------- pure part, no DD ---------- */
const P = vm.createContext({ self: {}, URL }); vm.runInContext(read("mods/centres.js"), P);
const C = P.self.DD_CENTRES;
ok("pure part loads without DD", C && typeof C.clean === "function");

// The real data file must be clean.
const RD = vm.createContext({ self: {} }); vm.runInContext(read("mods/centres-data.js"), RD);
const real = C.clean(RD.self.DD_CENTRES_DATA, IDS);
ok("centres-data.js has no problems", real.problems.length === 0, real.problems);
ok("centres-data.js has an updated date", /^\d{4}-\d{2}-\d{2}$/.test(RD.self.DD_CENTRES_DATA.updated || ""));

// Links
ok("yt: watch link", C.yt("https://www.youtube.com/watch?v=abcdEFG123_") !== "");
ok("yt: short link", C.yt("https://youtu.be/abcdEFG123_") !== "");
ok("yt: playlist", C.yt("https://www.youtube.com/playlist?list=PLabcdefghij123") !== "");
ok("yt: http refused", C.yt("http://www.youtube.com/watch?v=abcdEFG123_") === "");
ok("yt: other host refused", C.yt("https://www.youtube.com.evil.example/watch?v=abcdEFG123_") === "");
ok("yt: javascript refused", C.yt("javascript:alert(1)") === "");
ok("yt: channel page refused", C.yt("https://www.youtube.com/@somecentre") === "");
ok("https: user:pass refused", C.https("https://a:b@example.com/x.pdf") === "");
ok("https: data refused", C.https("data:text/html,hi") === "");
ok("phone: ok", C.phone("+91 98765 43210") === "+91 98765 43210");
ok("phone: too short refused", C.phone("12345") === "");

const good = {
  id: "abc-classes-jaipur", name: "ABC Classes", city: "Jaipur", state: "Rajasthan", area: "Malviya Nagar",
  exams: ["jeemain", "neet"], subjects: ["Physics", "Chemistry"], phone: "+91 98765 43210", site: "https://example.com", checked: "2026-12-10",
  videos: [{ t: "Kinematics", url: "https://youtu.be/abcdEFG123_", subject: "Physics" }, { t: "Bad", url: "https://vimeo.com/123" }],
  notes: [{ t: "Electrostatics notes", url: "https://example.com/n.pdf", subject: "Physics" }, { t: "Bad", url: "javascript:alert(1)" }],
  quizzes: [{ t: "Units", subject: "Physics", qs: [
    { q: "SI unit of force?", o: ["Newton", "Joule", "Watt"], a: 0, why: "F = ma, kg·m/s²." },
    { q: "SI unit of power?", o: ["Newton", "Joule", "Watt"], a: 2 },
    { q: "broken", o: ["only one"], a: 0 },
    { q: "bad index", o: ["a", "b"], a: 5 }] }],
  results: [
    { test: "Test 4 (Mechanics)", date: "2026-12-01", takers: 32, avg: 61, top: 92, names: ["Riya"], roll: "123" },
    { test: "Top below avg", date: "2026-12-01", takers: 10, avg: 70, top: 50 },
    { test: "100% selection test", date: "2026-12-01", takers: 10, avg: 50, top: 80 }],
};
const r = C.clean({ centres: [good, { ...good, id: "zz-ok", name: "Zed Tutorials", city: "Agra", exams: ["neet", "nosuchexam"] }, { ...good }, { id: "Bad ID" },
  { ...good, id: "claim-co", name: "100% Selection Academy" }, { id: "no-city", name: "X", state: "Y" }] }, IDS);
ok("good centres kept, sorted by city then name", r.centres.map(c => c.id).join() === "zz-ok,abc-classes-jaipur", r.centres.map(c => c.id));
const g = r.centres.find(c => c.id === "abc-classes-jaipur");
ok("non-YouTube video dropped", g.videos.length === 1);
ok("non-https note dropped", g.notes.length === 1);
ok("broken questions dropped, good ones kept", g.quizzes[0].qs.length === 2);
ok("results: only summary fields kept (no names or roll numbers)", g.results.length === 1 && Object.keys(g.results[0]).sort().join() === "avg,date,takers,test,top", g.results);
ok("results: top below average dropped", !g.results.some(x => x.test === "Top below avg"));
ok("results: claim in test name dropped", !g.results.some(x => /100%/.test(x.test)));
ok("unknown exam id dropped", r.centres.find(c => c.id === "zz-ok").exams.join() === "neet");
ok("problem: duplicate id", r.problems.some(p => /duplicate id/.test(p)));
ok("problem: bad id", r.problems.some(p => /id must be/.test(p)));
ok("problem: results claim in name", r.problems.some(p => /claim-co: name makes a results claim/.test(p)));
ok("problem: missing city", r.problems.some(p => /name, city and state/.test(p)));
ok("problem: unknown exam", r.problems.some(p => /nosuchexam/.test(p)));
ok("bad data shape", C.clean(null, IDS).problems.length === 1 && C.clean({ centres: "x" }, IDS).centres.length === 0);

ok("filter by city", C.filter(r.centres, { city: "Agra" }).length === 1);
ok("filter by exam", C.filter(r.centres, { exam: "jeemain" }).map(c => c.id).join() === "abc-classes-jaipur");
ok("filter by subject none", C.filter(r.centres, { subject: "Biology" }).length === 0);
ok("options", JSON.stringify(C.options(r.centres).cities) === '["Agra","Jaipur"]');
const gr = C.grade(g.quizzes[0], [0, 1]);
ok("grade", gr.right === 1 && gr.total === 2 && gr.rows[1].ok === false);
ok("grade with junk picks", C.grade(g.quizzes[0], "x").right === 0);

/* ---------- UI with a fake DD ---------- */
function ui(flags, data) {
  const secs = {}, on = {}, toasts = []; let loads = 0;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const S = { self: {}, URL };
  S.self.DD = { esc, byId, fmt: d => "F(" + d + ")", flag: f => flags.includes(f),
    t: (k, fb, v) => String(fb).replace(/\{(\w+)\}/g, (_, n) => v && v[n] != null ? v[n] : ""), toast: m => toasts.push(m),
    render: () => {}, load: () => { loads++; if (data) S.self.DD_CENTRES_DATA = data; return Promise.resolve(); },
    section: (w, d) => { secs[d.id] = { w, ...d }; }, on: (k, fn) => { on[k] = fn; } };
  const ctx = vm.createContext(S); vm.runInContext(read("mods/centres.js"), ctx);
  return { S, sec: secs.centres, on, toasts, loads: () => loads };
}
const U = ui([], { centres: [good] });
ok("section is on the centres page, gated 'centres'", U.sec && U.sec.w === "centres" && U.sec.gated === "centres");
const kit = read("mods/kit.js");
ok("'centres' is a known review flag in kit.js", /G\("centres",/.test(kit));
const IX = read("index.html");
ok("centres.js is its own MODS group", /centres:\s*\["mods\/centres\.js"\]/.test(IX) && !/study:\s*\[[^\]]*centres/.test(IX));
ok("#centres page: route gated by the flag", /v0 === "centres" && ddFlags\.has\("centres"\)/.test(IX) && /S\.view === "centres" \? viewCentres\(\)/.test(IX));
ok("Home card and Study link only with the flag", (IX.match(/ddFlags\.has\("centres"\) \?/g) || []).length === 2);
ok("DDR has a centres area", /const DDR = \{[^}]*centres: \[\]/.test(IX));
let h = U.sec.html();
ok("loads the data file on first draw", /Loading/.test(h) && U.loads() === 1);
await Promise.resolve();
h = U.sec.html();
ok("list shows the centre", h.includes("ABC Classes") && h.includes("1 of 1 centres"));
ok("list has neutrality notice", /does not rank or recommend/.test(h));
ok("list has apply line", /Ask to be listed/.test(h));
U.on["ctr-open"]({ dataset: { id: "nope" } });
ok("open: unknown id ignored", U.sec.html().includes("1 of 1 centres"));
U.on["ctr-open"]({ dataset: { id: "abc-classes-jaipur" } });
h = U.sec.html();
ok("detail: video link opens safely", h.includes('href="https://youtu.be/abcdEFG123_" target="_blank" rel="noopener noreferrer"'));
ok("detail: results table without names", h.includes("Test 4 (Mechanics)") && !h.includes("Riya"));
ok("detail: results disclaimer", /has not checked these results/.test(h));
ok("detail: tel link", h.includes('href="tel:+919876543210"'));
U.on["ctr-quiz"]({ dataset: { i: "0" } });
U.on["ctr-check"]();
ok("quiz: must answer all", U.toasts.length === 1);
// Picks are set by the radio listeners in after(); simulate them.
const radios = [{ name: "ctr-q0", value: "0" }, { name: "ctr-q1", value: "1" }].map(x => ({ ...x, l: null, addEventListener(_, f) { this.l = f; } }));
U.sec.after({ querySelector: () => null, querySelectorAll: () => radios });
radios.forEach(x => x.l());
U.on["ctr-check"]();
h = U.sec.html();
ok("quiz: graded 1 of 2", h.includes("1 of 2 right") && h.includes("The answer is: Watt"));
ok("quiz: private note", /Nothing is saved or sent/.test(h));
U.on["ctr-back"]();
ok("back to list", U.sec.html().includes("1 of 1 centres"));
const X = ui([], { centres: [{ ...good, name: '<img src=x onerror=alert(1)>' }] });
X.sec.html(); await Promise.resolve();
ok("names are escaped", !X.sec.html().includes("<img") && X.sec.html().includes("&lt;img"));
const Z = ui([], { centres: [] }); Z.sec.html(); await Promise.resolve();
ok("empty list message", /No centres are listed yet/.test(Z.sec.html()));

console.log(`test_centres: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
