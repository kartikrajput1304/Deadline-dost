// Phase 4 study tools (FEATURE-PLAN-2 ideas 109, 110, 111, 142, 113, 112, 151): gating, spaced-revision intervals,
// flashcard storage and clear, mistakes saved from practice and mocks, and the drop-year attempts maths against the
// stored official facts. Loads the real kit.js, planner.js, practice.js, mock.js, cards.js and attempts.js into one
// sandbox with a fake DD and a fake localStorage. Node built-ins only; nothing is written to disk.
// Run: node exam-app/tools/test_study.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const DESIGN = path.resolve(PWA, "..", "..", "design");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 400) : "")); } };
const TODAY = "2026-12-11";

/* ---------- sandbox ---------- */
function sandbox(opt = {}) {
  const ls = new Map(), flags = new Set(opt.flags || []), secs = {}, on = {}, toasts = [];
  const localStorage = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DATA = vm.createContext({ self: {} }); vm.runInContext(fs.readFileSync(path.join(PWA, "data.js"), "utf8"), DATA);
  const EX = DATA.self.EXAMS, byId = Object.fromEntries(EX.map(x => [x.id, x]));
  const DD = {
    esc, safeUrl: u => /^https:\/\//.test(u || "") ? u : "", TODAY, fmt: d => "F(" + d + ")", short: d => "S(" + d + ")",
    t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? String(v[x]) : m) : fb,
    get: (k, d) => { const v = ls.get(k); if (v == null) return d; try { return JSON.parse(v); } catch { return d; } },
    set: (k, v) => { if (!/^ea-[a-z0-9-]{1,30}$/.test(k)) throw new Error("bad key " + k); ls.set(k, JSON.stringify(v)); },
    section: (w, d) => { secs[d.id] = { ...d, where: w }; }, on: (a, f) => { if (on[a]) throw new Error("dup action " + a); on[a] = f; },
    render() {}, toast: m => toasts.push(m), go() {}, view: () => "boards", load: () => Promise.resolve(),
    flag: f => flags.has(f), follows: () => opt.follows || [], byId, exams: EX, kindLabel: k => k,
    events: x => (x.ev || []).map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] })),
    fact: (f, show) => !f || f.v == null ? "NOT-ON-FILE" : f.st !== "o" ? "NOT-CONFIRMED" : (show ? show(f.v) : esc(f.v)) + " OFFICIAL",
  };
  const ctx = { console, localStorage, confirm: () => true, setInterval: () => 0, clearInterval() {}, setTimeout: () => 0, DD };
  ctx.self = ctx; vm.createContext(ctx);
  const run = f => vm.runInContext(fs.readFileSync(path.join(PWA, f), "utf8"), ctx, { filename: f });
  if (opt.papers) for (const f of ["papers/jeemain.js", "papers/jeeadv.js", "papers/wbjee.js", "papers/nest.js", "boards/physics.js"]) run(f);
  if (opt.pre) for (const [k, v] of Object.entries(opt.pre)) ls.set(k, JSON.stringify(v));
  for (const f of ["mods/kit.js", "mods/planner.js", "mods/practice.js", "mods/mock-data.js", "mods/mock.js", "mods/cards.js", "mods/attempts.js"]) run(f);
  return { ctx, ls, secs, on, toasts, DD, K: ctx.DD_KIT, get: k => DD.get(k, undefined) };
}
// A fake section root: querySelector/All return stub inputs whose listeners we can fire.
function fakeRoot(vals) {
  const els = {};
  const mk = (id, value) => { const l = {}; return els[id] = { id, value, checked: false, dataset: {}, getAttribute: () => null, addEventListener: (e, f) => { l[e] = f; }, fire: (e, v) => { if (v !== undefined) els[id].value = v; (l[e] || (() => {}))(); } }; };
  for (const [id, v] of Object.entries(vals || {})) mk(id, v);
  return { els, root: { querySelector: s => els[s.replace(/^#/, "")] || null, querySelectorAll: () => [], closest: () => null, addEventListener() {} } };
}
const textOf = h => String(h).replace(/<[^>]+>/g, " ");
const clean = h => typeof h === "string" && !/\bundefined\b|\bNaN\b|\[object Object\]/.test(textOf(h));

/* ---------- gating ---------- */
{
  const S = sandbox();
  const G = { "plan-gentle": "f142", "plan-low": "f113", "plan-drop": "f151", attempts: "f112" };
  for (const [id, f] of Object.entries(G)) ok(`${id} is gated ${f}`, S.secs[id] && S.secs[id].gated === f, S.secs[id] && S.secs[id].gated);
  for (const id of ["mistakes", "cards", "plan-spaced"]) ok(`${id} is open (not a review item)`, S.secs[id] && !S.secs[id].gated);
  for (const f of Object.values(G)) ok(`${f} is a kit gate`, S.K.gateOk(f));
  const log = fs.readFileSync(path.join(DESIGN, "REVIEW-LOG.md"), "utf8");
  for (const f of Object.values(G)) ok(`REVIEW-LOG: ${f} is "built, not reviewed"`, new RegExp("`" + f + "` \\|[^|]*\\| built, not reviewed \\|").test(log));
  ok("attempts section sits next to the predictor (order 62, predictor 60/61)", S.secs.attempts.order === 62);
  ok("all Phase 4 sections are in the Study tab", ["mistakes", "cards", "plan-spaced", "plan-gentle", "plan-low", "plan-drop", "attempts"].every(id => S.secs[id].where === "study"));
  const html = fs.readFileSync(path.join(PWA, "index.html"), "utf8"), study = (html.match(/study: \[([^\]]*)\]/) || [])[1] || "";
  ok("cards.js and attempts.js are in the MODS study group", /"mods\/cards\.js"/.test(study) && /"mods\/attempts\.js"/.test(study), study);
  const sw = fs.readFileSync(path.join(PWA, "sw.js"), "utf8");
  ok("new study modules are not precached in sw.js (cached on first use)", !/mods\/cards\.js|mods\/attempts\.js/.test(sw));
}

/* ---------- 110 spaced revision ---------- */
{
  const P = sandbox().ctx.DD_PLAN;
  ok("look-back gaps are 3 days, 1 week, 3 weeks", JSON.stringify(P.GAPS) === "[3,7,21]");
  const ticks = { "b:physics:1": "2026-12-01", "n:C12-3": "2026-12-08", "r:list": "2026-11-01", "p:jeemain:X": "2026-12-20" };
  const named = Object.fromEntries(Object.keys(ticks).map(k => [k, { n: "", d: [] }]));
  ok("ticks with no saved entry (made before this feature) are not scheduled", P.revDue(ticks, {}, "2026-12-30").due.length === 0);
  let r = P.revDue(ticks, named, "2026-12-04");
  ok("first look-back is due 3 days after the tick", r.due.length === 1 && r.due[0].k === "b:physics:1" && r.due[0].d === "2026-12-04" && r.due[0].step === 1, r);
  ok("checklist ticks (r:) and future ticks are never scheduled", ![...r.due, ...r.soon].some(x => x.k.startsWith("r:") || x.k === "p:jeemain:X"));
  r = P.revDue(ticks, named, "2026-12-08");
  ok("a chapter ticked today is 'coming up' 3 days later", r.soon.some(x => x.k === "n:C12-3" && x.d === "2026-12-11"), r.soon);
  r = P.revDue(ticks, { "b:physics:1": { n: "Electric Charges", d: ["2026-12-05"] } }, "2026-12-05");
  ok("second look-back is 7 days after the first one was done", r.soon.some(x => x.k === "b:physics:1" && x.d === "2026-12-12" && x.step === 2 && x.n === "Electric Charges"), r);
  r = P.revDue(ticks, { "b:physics:1": { n: "", d: ["2026-12-05", "2026-12-12"] } }, "2027-01-02");
  ok("third look-back is 21 days after the second, and shows as overdue later", r.due.some(x => x.k === "b:physics:1" && x.d === "2027-01-02" && x.step === 3), r);
  r = P.revDue(ticks, { "b:physics:1": { n: "", d: ["2026-12-05", "2026-12-12", "2027-01-02"] } }, "2027-01-10");
  ok("after 3 look-backs the chapter is finished", !r.due.some(x => x.k === "b:physics:1") && r.finished === 1, r);
  r = P.revDue({ "b:physics:1": "2026-12-10" }, { "b:physics:1": { n: "", d: ["2026-12-01"] } }, "2026-12-13");
  ok("look-backs done before a re-tick don't count", r.due[0] && r.due[0].step === 1 && r.due[0].d === "2026-12-13", r);
  ok("V.revs drops bad keys, r: keys and bad dates; keeps 3 newest", JSON.stringify(P.V.revs({ "r:list": { n: "x", d: [] }, "__proto__": 1, "b:x:1": { n: 5, d: ["2026-12-01", "bad", "2026-12-02", "2026-12-03", "2026-12-04"] } })) === '{"b:x:1":{"n":"","d":["2026-12-02","2026-12-03","2026-12-04"]}}');
  for (const j of [null, 1, "x", [], { a: null }]) { let t = null; try { P.V.revs(j); P.V.tlog(j); P.V.drop(j); } catch (e) { t = e.message; } ok("validators survive " + JSON.stringify(j), !t, t); }

  // In the app: ticking saves the chapter name; Done moves it to the next step; untick forgets it; clear removes keys.
  const S = sandbox({ pre: { "ea-ticks": { "b:physics:1": "2026-12-08" }, "ea-revs": { "b:physics:1": { n: "Electric Charges", d: [] } } } });
  let h = S.secs["plan-spaced"].html({});
  ok("Revise again lists a due chapter by name with a Done button", h.includes("Electric Charges") && h.includes('data-dd="plan-revd"'), textOf(h).slice(0, 300));
  S.on["plan-revd"]({ dataset: { k: "b:physics:1" } });
  ok("Done records today's look-back", JSON.stringify(S.get("ea-revs")["b:physics:1"].d) === JSON.stringify([TODAY]));
  ok("ea-revs is listed in ea-kit-keys", S.get("ea-kit-keys").includes("ea-revs"));
  S.on["plan-tick"]({ dataset: { k: "n:M12-2", n: "Matrices" }, id: "" });
  ok("ticking a chapter stores its name for look-backs", S.get("ea-revs")["n:M12-2"].n === "Matrices" && S.get("ea-ticks")["n:M12-2"] === TODAY);
  S.on["plan-tick"]({ dataset: { k: "n:M12-2", n: "Matrices" }, id: "" });
  ok("unticking forgets it", !S.get("ea-revs")["n:M12-2"] && !S.get("ea-ticks")["n:M12-2"]);
  S.on["plan-tick"]({ dataset: { k: "r:list", n: "List" }, id: "" });
  ok("checklist ticks are not added to look-backs", !S.get("ea-revs")["r:list"]);
  S.DD.set("ea-drop", { ex: "neet" }); S.DD.set("ea-tlog", [{ d: TODAY, h: 23 }]);
  S.on["plan-clear"]();
  ok("Clear my study data removes ea-revs, ea-tlog and ea-drop from the phone", !S.ls.has("ea-revs") && !S.ls.has("ea-tlog") && !S.ls.has("ea-drop"), [...S.ls.keys()]);
}

/* ---------- 142 gentle check and 113 low-energy list ---------- */
{
  const P = sandbox().ctx.DD_PLAN;
  ok("7 study days a week -> no-rest note", P.gentle({ days: 7, log: [], today: TODAY }).notes.join() === "norest");
  ok("6 study days a week -> nothing", P.gentle({ days: 6, log: [], today: TODAY }).notes.length === 0);
  const late = d => ({ d, h: 23 }), early = d => ({ d, h: 2 }), day = d => ({ d, h: 18 });
  ok("late sessions on 3 of the last 7 days -> late note", P.gentle({ days: 6, log: [late("2026-12-11"), early("2026-12-09"), late("2026-12-05")], today: TODAY }).notes.join() === "late");
  ok("2 late nights, or late nights over a week ago, or daytime sessions -> nothing", P.gentle({ days: 6, log: [late("2026-12-11"), late("2026-12-10"), late("2026-12-04"), late("2026-12-01"), day("2026-12-09"), day("2026-12-08")], today: TODAY }).notes.length === 0);
  ok("several sessions on one night count once", P.gentle({ days: 6, log: [late(TODAY), late(TODAY), early(TODAY)], today: TODAY }).nights === 1);

  const off = sandbox();
  off.on["plan-tgo"]({ dataset: { kind: "focus" } });
  ok("with f142 off, starting a focus session logs nothing", !off.ls.has("ea-tlog") && off.ls.has("ea-timer"));
  const on = sandbox({ flags: ["f142"] });
  on.on["plan-tgo"]({ dataset: { kind: "focus" } });
  const lg = on.get("ea-tlog");
  ok("with f142 on, a focus session logs only its day and hour", Array.isArray(lg) && lg.length === 1 && Object.keys(lg[0]).sort().join() === "d,h" && on.get("ea-kit-keys").includes("ea-tlog"), lg);
  const g = sandbox({ flags: ["f142"], pre: { "ea-plan": null } });
  const gh = g.secs["plan-gentle"].html({});
  ok("gentle check renders, says it is a suggestion, makes no medical claim", clean(gh) && /gentle suggestion/.test(gh) && !/(doctor|diagnos|disorder|depress|anxiety|insomnia|health)/i.test(gh), textOf(gh));

  const a = P.lowPick(TODAY, 0), b = P.lowPick(TODAY, 1);
  ok("low-energy list shows 3 different tasks, same ones all day", a.length === 3 && new Set(a).size === 3 && JSON.stringify(a) === JSON.stringify(P.lowPick(TODAY, 0)) && a.every(x => P.LOW.includes(x)));
  ok("'Show other ideas' gives a different set", JSON.stringify(a) !== JSON.stringify(b));
  const L = sandbox({ flags: ["f113"] }), before = JSON.stringify([...L.ls]);
  const lh = L.secs["plan-low"].html({}); L.on["plan-lowmore"]();
  ok("low-energy list saves nothing (no tracking)", JSON.stringify([...L.ls]) === before);
  ok("low-energy list: plain, no health claims, internal links only to Study sections", clean(lh) && !/(cure|heal|treat|diagnos|depress|anxiety|health)/i.test(lh) && [...lh.matchAll(/href="([^"]+)"/g)].every(m => /^#boards\/(cards|mistakes|prac-chapter)$/.test(m[1])), textOf(lh));
}

/* ---------- 151 drop-year plan: maths against the stored official facts ---------- */
{
  const S = sandbox({ flags: ["f151"] }), P = S.ctx.DD_PLAN, D = P.DROP;
  const factOk = f => f && ["o", "r", "e", "c"].includes(f.st) && /^https:\/\//.test(f.src) && /^\d{4}-\d{2}-\d{2}$/.test(f.ck) && f.ck <= TODAY;
  for (const [id, R] of Object.entries(D)) for (const k of ["y12", "max", "sessions", "age"]) if (R[k]) ok(`${id}.${k} is a fact {v, st, src, ck} from an official page`, factOk(R[k]) && /(\.gov\.in|\.ac\.in|\.nic\.in)\//.test(R[k].src), R[k]);
  const JM = D.jeemain, JA = D.jeeadv, NE = D.neet;
  // JEE Main: the bulletin lists the Class 12 years that may sit this cycle; a student gets that many exam years.
  for (const y12 of JM.y12.v) {
    const a = P.attemptsLeft(JM, { y12 });
    const want = y12 + JM.y12.v.length - JM.cycle;
    ok(`JEE Main, Class 12 in ${y12}: ${want} year(s) left from ${JM.cycle}`, a.kind === "years" && a.left === want && a.years[0].y === JM.cycle && a.years[0].sure && a.years.slice(1).every(x => !x.sure), a);
  }
  ok("JEE Main, Class 12 before the bulletin's years: out for this cycle", P.attemptsLeft(JM, { y12: Math.min(...JM.y12.v) - 1 }).kind === "out");
  ok("JEE Main, still in Class 11 (Class 12 next year): all years are 'if the rule stays the same'", (a => a.years.length === JM.y12.v.length && a.years.every(x => !x.sure))(P.attemptsLeft(JM, { y12: JM.cycle + 1 })));
  // JEE Advanced: at most max attempts, in consecutive years from the first Class 12 year.
  for (const y12 of JA.y12.v) for (let used = 0; used <= JA.max.v; used++) {
    const a = P.attemptsLeft(JA, { y12, used }), yrs = y12 + JA.y12.v.length - JA.cycle;
    const want = Math.min(Math.max(0, JA.max.v - used), yrs);
    ok(`JEE Advanced, Class 12 in ${y12}, ${used} used: ${want} attempt(s) left`, a.kind === "attempts" && a.left === want, a);
  }
  ok("JEE Advanced, Class 12 too early: out", P.attemptsLeft(JA, { y12: Math.min(...JA.y12.v) - 1 }).kind === "out");
  ok("NEET: Reported (last year's bulletin), no attempt cap stated, so no count", NE.max.st === "r" && NE.max.v === null && P.attemptsLeft(NE, { y12: 2025 }).kind === "nolimit" && P.attemptsLeft(NE, { y12: 2025 }).left === null);
  // Month plan.
  const m = P.dropMonths("2026-12", [["form", "2027-01-05", "2027-02-02", "Form", "o"], ["exam", "2027-04-02", "2027-04-09", "Exam", "r"], ["form", "2027-03-01", "", "Expected", "e"]].map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] })));
  ok("12 months, across the year end", m.length === 12 && m[0].m === "2026-12" && m[1].m === "2027-01" && m[11].m === "2027-11");
  ok("phases: set up, learn, practise, test, revise, exam month last", m[0].ph === "plan" && m[11].ph === "exam" && m.map(x => x.ph).indexOf("revise") > m.map(x => x.ph).indexOf("test"));
  ok("a form window spanning two months shows in both; Expected dates are left out", m[1].marks.some(e => e.k === "form") && m[2].marks.some(e => e.k === "form") && !m[3].marks.length && m[4].marks.some(e => e.k === "exam" && e.s === "r"), m.slice(1, 5).map(x => x.marks));
  ok("bad start month -> no plan", P.dropMonths("2026-13", []).length === 0);
  ok("other dates keep their kind (admit card, result)", P.dropMonths("2027-01", [{ k: "admit", a: "2027-01-10", s: "o" }, { k: "result", a: "2027-02-10", s: "o" }]).slice(0, 2).map(x => x.marks[0].k).join() === "admit,result");

  // Rendered: NEET never shows a count; JEE shows the rule with its source; inputs saved and cleared.
  S.DD.set("ea-drop", { ex: "neet", y12: 2025, start: "2027-01" });
  let h = S.secs["plan-drop"].html({});
  ok("NEET view: no 'Attempts left' number, reports the bulletin's silence on attempts, links the source", clean(h) && !/Attempts left|years? left/.test(h) && /2026 bulletin/.test(h) && /does not mention a limit on the number of attempts/.test(h) && !/states no limit/.test(h) && h.includes(NE.max.src), textOf(h).slice(0, 400));
  const S2 = sandbox({ flags: ["f151"], pre: { "ea-drop": { ex: "jeeadv", y12: 2026, used: 1, start: "2027-01" } } });
  h = S2.secs["plan-drop"].html({});
  ok("JEE Advanced view: 1 attempt left in 2027, the rule and its official link, 12 months", clean(h) && /Attempts left: 1 in 2027/.test(h) && !/more later/.test(h) && h.includes(JA.max.src) && (h.match(/<details/g) || []).length === 12, textOf(h).slice(0, 400));
  const S3 = sandbox({ flags: ["f151"], pre: { "ea-drop": { ex: "jeeadv", y12: 2027, used: 0, start: "2027-01" } } });
  h = S3.secs["plan-drop"].html({});
  ok("headline counts only the checked cycle; a later year is 'only if the rule stays the same'", /Attempts left: 1 in 2027/.test(h) && /Up to 1 more later, only if the rule stays the same/.test(h) && !/Attempts left: 2/.test(h), textOf(h).slice(0, 400));
  const S4 = sandbox({ flags: ["f151"], pre: { "ea-drop": { ex: "jeemain", y12: 2026, start: "2027-01" } } });
  h = S4.secs["plan-drop"].html({});
  ok("JEE Main, Class 12 in 2026: can sit 2027, up to 1 more later", /You can sit JEE Main 2027/.test(h) && /Up to 1 more later/.test(h) && !/years left/.test(h), textOf(h).slice(0, 400));
  const S5 = sandbox({ flags: ["f151"], pre: { "ea-drop": { ex: "jeeadv", y12: 2024, start: "2027-01" } } });
  ok("too-early Class 12 year: 'may be too early', no count", /may be too early/.test(S5.secs["plan-drop"].html({})));
  const { els, root } = fakeRoot({ "plan-dr-ex": "jeeadv", "plan-dr-y": "2026", "plan-dr-used": "1", "plan-dr-start": "2027-01" });
  S2.secs["plan-drop"].after(root, {}); els["plan-dr-ex"].fire("change", "jeemain");
  ok("changing the exam saves the inputs on the phone and lists the key for clearAll", S2.get("ea-drop").ex === "jeemain" && S2.get("ea-kit-keys").includes("ea-drop"));
  S2.K.clearAll();
  ok("K.clearAll removes ea-drop", !S2.ls.has("ea-drop"));
}

/* ---------- 111 flashcards ---------- */
{
  const S = sandbox(), C = S.ctx.DD_CARDS.cards;
  let st = C.add(null, { f: "F = ma", b: "Newton's second law", t: "Physics" }, "a1", TODAY);
  ok("add a card", st.ok && st.state.cards.length === 1 && st.state.cards[0].at === TODAY);
  ok("a card needs a front and a back", !C.add(st.state, { f: "  ", b: "x" }, "a2", TODAY).ok && C.add(st.state, { f: "x", b: "" }, "a2", TODAY).why === "empty");
  ok("duplicate or bad ids refused", C.add(st.state, { f: "x", b: "y" }, "a1", TODAY).why === "id" && C.add(st.state, { f: "x", b: "y" }, "A B", TODAY).why === "id");
  ok("long text is cut to the limits", (c => c.f.length === C.LIM.f && c.b.length === C.LIM.b && c.t.length === C.LIM.t)(C.add(null, { f: "x".repeat(999), b: "y".repeat(999), t: "z".repeat(99) }, "a3", TODAY).state.cards[0]));
  const big = { v: 1, cards: Array.from({ length: C.MAX }, (_, i) => ({ id: "c" + i, f: "f", b: "b" })) };
  ok(`at most ${C.MAX} cards`, C.add(big, { f: "x", b: "y" }, "zz", TODAY).why === "full" && C.valid({ cards: [...big.cards, { id: "q", f: "f", b: "b" }] }).cards.length === C.MAX);
  ok("garbled storage gives an empty deck", [null, 1, "x", [], { cards: "no" }, { cards: [null, 5, { id: "<b>", f: "f", b: "b" }] }].every(v => C.valid(v).cards.length === 0));
  ok("topics and deck filter", JSON.stringify(C.topics({ cards: [{ id: "a", f: "1", b: "1", t: "Maths" }, { id: "b", f: "1", b: "1", t: "Bio" }, { id: "c", f: "1", b: "1" }] })) === '["Bio","Maths"]' && C.deck({ cards: [{ id: "a", f: "1", b: "1", t: "Maths" }, { id: "b", f: "1", b: "1" }] }, "Maths").length === 1);
  ok("shuffle is a permutation and repeatable for a seed", (o => o.slice().sort((a, b) => a - b).join() === "0,1,2,3,4,5,6,7,8,9" && o.join() === C.order(10, 42).join() && o.join() !== "0,1,2,3,4,5,6,7,8,9")(C.order(10, 42)));

  // In the app: type, add, flip, delete all; K.clearAll reaches the key in a later session.
  let h = S.secs.cards.html({});
  ok("no cards yet: shows the form", h.includes('id="cards-f"') && h.includes('data-dd="cards-add"') && /No cards yet/.test(h));
  const { els, root } = fakeRoot({ "cards-f": "", "cards-b": "", "cards-t": "" });
  S.secs.cards.after(root, {});
  els["cards-f"].fire("input", "<b>Speed of light</b>"); els["cards-b"].fire("input", "3 x 10^8 m/s"); els["cards-t"].fire("input", "Physics");
  S.on["cards-add"]();
  const saved = S.get("ea-cards");
  ok("Add card saves to ea-cards on this phone", saved && saved.cards.length === 1 && saved.cards[0].f === "<b>Speed of light</b>", saved);
  ok("ea-cards is listed in ea-kit-keys", S.get("ea-kit-keys").includes("ea-cards"));
  h = S.secs.cards.html({});
  ok("card shows front, escaped, with the answer hidden", h.includes("&lt;b&gt;Speed of light") && !h.includes("<b>Speed of light") && !h.includes("<hr>") && /Card 1 of 1/.test(h));
  S.on["cards-flip"]();
  ok("Show answer reveals the back", S.secs.cards.html({}).includes("3 x 10^8 m/s"));
  // next session: a fresh sandbox with the same phone storage, cards.js not used yet: clearAll still removes it
  const S2 = sandbox({ pre: Object.fromEntries([...S.ls].map(([k, v]) => [k, JSON.parse(v)])) });
  S2.K.clearAll();
  ok("K.clearAll removes ea-cards (key listed in an earlier session)", !S2.ls.has("ea-cards"));
  S.on["cards-clear"]();
  ok("Delete all my cards removes the key itself", !S.ls.has("ea-cards"));
}

/* ---------- 109 mistake notebook: saved from practice and from mocks ---------- */
{
  const S = sandbox({ papers: true, pre: { "ea-prac-sub": "physics" } }), M = S.ctx.DD_CARDS.mist;
  // Practice: pick chapter P12-1, save the first question shown.
  const sel = { dataset: { prac: "ch" }, value: "P12-1", addEventListener: (e, f) => { sel.fire = f; } };
  S.secs["prac-chapter"].after({ closest: () => null, querySelectorAll: () => [sel] }); sel.fire();
  let h = S.secs["prac-chapter"].html({});
  ok("Practice by chapter offers 📒 Save on each question", (h.match(/data-dd="prac-msave"/g) || []).length >= 2);
  S.on["prac-msave"]({ dataset: { i: "0" } });
  let nb = S.get("ea-mistakes");
  ok("saving from practice stores one record with chapter, subject, exam, year and official link", nb && nb.items.length === 1 && nb.items[0].src === "prac" && /Electric Charges/.test(nb.items[0].ch) && nb.items[0].sub === "Physics" && /^https:\/\//.test(nb.items[0].u) && nb.items[0].y >= 2000, nb);
  ok("ea-mistakes is listed in ea-kit-keys", S.get("ea-kit-keys").includes("ea-mistakes"));
  S.on["prac-msave"]({ dataset: { i: "0" } });
  ok("saving the same question twice keeps one", S.get("ea-mistakes").items.length === 1 && /Already/.test(S.toasts.at(-1)));
  h = S.secs["prac-chapter"].html({});
  ok("a saved question shows 'In your notebook'", h.includes("In your notebook"));

  // Mock: the last scored paper, every single-answer question answered wrongly.
  const D = S.ctx.DD_MOCK, e = Object.keys(D).find(k => D[k].some(p => p.questions.some(q => q.type === "MCQ1"))), i = D[e].findIndex(p => p.questions.some(q => q.type === "MCQ1")), p = D[e][i];
  const ans = {}; for (const q of p.questions) if (q.type === "MCQ1") ans[q.q] = ["A", "B", "C", "D"].find(o => o !== q.key);
  S.DD.set("ea-mock", { cur: null, last: { e, i, ans, t0: 0, t1: 60000, auto: false }, hist: [] });
  h = S.secs.mock.html({});
  const r = S.secs.mock.score(p, ans), nWrong = r.wrong + r.partial;
  ok("mock result offers to save the wrong answers", h.includes('data-dd="mock-msave"') && h.includes(`Save my ${nWrong} wrong`), textOf(h).slice(-300));
  S.on["mock-msave"]();
  nb = S.get("ea-mistakes");
  const mk = nb.items.filter(x => x.src === "mock");
  ok(`saving from a mock stores the ${nWrong} wrong answers with the section as chapter and the official paper link`, mk.length === nWrong && mk.every(x => x.ch && x.u === p.pdf && /Official key/.test(x.g)), mk.slice(0, 2));
  S.on["mock-msave"]();
  ok("saving the mock twice adds nothing", S.get("ea-mistakes").items.length === nb.items.length);
  // Notebook view, notes, delete.
  const note = { getAttribute: () => mk[0].id, value: "<script>sign error</script>", addEventListener: (ev, f) => { note.fire = f; } };
  S.secs.mistakes.after({ querySelectorAll: () => [note] }); note.fire();
  h = S.secs.mistakes.html({});
  ok("notebook groups by chapter, keeps the note, escapes it", clean(h) && h.includes("Electric Charges") && h.includes("&lt;script&gt;sign error") && !h.includes("<script>"), textOf(h).slice(0, 300));
  S.on["mist-del"]({ getAttribute: () => mk[0].id });
  ok("Delete removes one question", S.get("ea-mistakes").items.length === nb.items.length - 1);
  ok("notebook keeps at most 300", M.add({ items: Array.from({ length: 300 }, (_, k) => ({ id: "prac|x|" + k, src: "prac", y: 2024 })) }, [{ id: "prac|new", src: "prac" }], TODAY).full === 1);
  ok("garbled notebook storage is ignored", [null, "x", { items: [{ id: "evil", src: "prac" }, { id: "prac|a", src: "web" }, { id: "prac|b", src: "prac", u: "javascript:alert(1)" }] }].every(v => M.valid(v).items.every(x => x.id === "prac|b" && x.u === "")));
  S.K.clearAll();
  ok("K.clearAll removes ea-mistakes", !S.ls.has("ea-mistakes"));
}

/* ---------- 112 attempt history ---------- */
{
  const S = sandbox({ flags: ["f112"] }), A = S.ctx.DD_ATTEMPTS;
  let h = S.secs.attempts.html({});
  ok("off by default: only a 'Save on this phone' button, no form", h.includes('data-dd="att-on"') && !h.includes('id="att-v"') && !S.ls.has("ea-attempts"));
  ok("nothing can be added while off", A.add(null, { id: "a", ex: "jeemain", y: 2026, k: "pct", v: "90" }).why === "off");
  S.on["att-on"]();
  h = S.secs.attempts.html({});
  ok("after opting in: the form shows and the key is listed for clearAll", h.includes('id="att-v"') && S.get("ea-kit-keys").includes("ea-attempts"));
  ok("percentile keeps 7 decimals; over 100 refused", A.num("pct", "99.1234567") === "99.1234567" && A.num("pct", "100.5") === "" && A.num("pct", "99.12345678") === "");
  ok("rank is a whole number of 1 or more", A.num("rank", "12,345") === "12345" && A.num("rank", "0") === "" && A.num("rank", "1.5") === "");
  const { els, root } = fakeRoot({ "att-ex": "", "att-y": "", "att-s": "", "att-k": "pct", "att-v": "" });
  S.secs.attempts.after(root, {});
  const add = (ex, y, k, v, s) => { els["att-ex"].fire("change", ex); els["att-y"].fire("change", String(y)); els["att-k"].fire("change", k); els["att-s"].fire("input", s || ""); els["att-v"].fire("input", v); S.on["att-add"](); };
  add("jeemain", 2025, "pct", "88.5", "Jan"); add("jeemain", 2026, "pct", "93.25", "Jan"); add("jeemain", 2026, "rank", "41000"); add("jeemain", 2025, "rank", "120000");
  add("jeemain", 2026, "pct", "101");
  const st = S.get("ea-attempts");
  ok("four attempts saved; a bad percentile is refused", st.on === true && st.rows.length === 4, st);
  const tr = A.trend(st), pct = tr.find(g => g.k === "pct"), rank = tr.find(g => g.k === "rank");
  ok("trend: percentile up 4.75 is better", pct.rows[1].d === 4.75 && pct.rows[1].better === true);
  ok("trend: a smaller rank is better", rank.rows[0].y === 2025 && rank.rows[1].d === -79000 && rank.rows[1].better === true);
  ok("same year, sessions in the order added: Jan then Apr compares Apr against Jan", (t => t.rows.map(x => x.s).join() === "Jan,Apr" && t.rows[1].d === 2)(A.trend({ on: true, rows: [{ id: "a", ex: "jeemain", y: 2027, s: "Jan", k: "pct", v: "90" }, { id: "b", ex: "jeemain", y: 2027, s: "Apr", k: "pct", v: "92" }] })[0]));
  ok("marks out of different totals are not compared", A.trend({ on: true, rows: [{ id: "a", ex: "neet", y: 2025, k: "score", v: "500", of: "720" }, { id: "b", ex: "neet", y: 2026, k: "score", v: "300", of: "360" }] })[0].rows[1].d === null);
  h = S.secs.attempts.html({});
  ok("history renders with 'better' wording and no undefined/NaN", clean(h) && /places better/.test(h) && /up 4\.75/.test(h), textOf(h).slice(0, 300));
  S.K.clearAll();
  ok("K.clearAll removes ea-attempts", !S.ls.has("ea-attempts"));
  S.on["att-on"](); S.on["att-clear"]();
  ok("Delete and stop saving removes the key", !S.ls.has("ea-attempts"));
}

/* ---------- every Phase 4 section renders cleanly, flags on, with hostile stored values ---------- */
{
  const junk = { "ea-cards": { cards: [{ id: "x1", f: "<img src=x onerror=1>", b: "b", t: "<i>" }] }, "ea-mistakes": "bad", "ea-attempts": { on: true, rows: [{ id: "r", ex: "jeemain", y: 2026, k: "pct", v: "NaN" }] },
    "ea-revs": { "b:x:1": { n: "<b>x</b>", d: ["bad"] } }, "ea-ticks": { "b:x:1": "2026-12-01" }, "ea-drop": { ex: "<x>", y12: "abc", start: "2026-99" }, "ea-tlog": "x" };
  const S = sandbox({ flags: ["f142", "f113", "f112", "f151"], follows: ["jeemain"], pre: junk }), bad = [];
  for (const id of ["mistakes", "cards", "plan-spaced", "plan-gentle", "plan-low", "plan-drop", "attempts"]) {
    let h; try { h = S.secs[id].html({ where: "study" }); } catch (e) { bad.push(id + ": throws " + e.message); continue; }
    if (!clean(h) || /<img|<i>|<b>x/.test(h)) bad.push(id + ": " + textOf(h).slice(0, 120));
    for (const m of h.matchAll(/<a\s[^>]*>/g)) { const href = (m[0].match(/href="([^"]*)"/) || [])[1] || ""; if (!(href.startsWith("#boards/") || (href.startsWith("https://") && /target="_blank"/.test(m[0]) && /noopener/.test(m[0])))) bad.push(id + ": link " + href); }
  }
  ok("all 7 sections render with hostile storage: escaped, no undefined/NaN, safe links", !bad.length, bad);
}

console.log(`test_study: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
