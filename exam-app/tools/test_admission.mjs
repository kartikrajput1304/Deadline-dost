// Phase 2 (results and admission) tests, except scoring (test_score.mjs): gates and registration, the counselling tracker
// (opt-in storage, next step, reminders and their alarms, clear path), the choice list (opt-in, reorder, copy-as-text,
// predictor add without saving), the freeze/float/slide flow, the reporting-day pack, refund and round reminders,
// Plan B forms open today (153), the result-day card (129), supplementary eligibility (150) and the second-chance
// calendar (154). Runs the real module files in node:vm with a stub DD and a fake localStorage.
//   node exam-app/tools/test_admission.mjs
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
const TODAY = "2026-12-11";
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = d => { const [y, m, dd] = String(d).split("-").map(Number); return `${dd} ${MON[m - 1]} ${y}`; };
const utc = s => Date.UTC(...s.split("-").map((n, i) => i === 1 ? n - 1 : Number(n)));
const days = s => Math.round((utc(s) - utc(TODAY)) / 864e5);
function sandbox({ flags = [], follows = [], ls = new Map(), extraEv = {} } = {}) {
  const FLAGS = new Set(flags), secs = [], on = {}, toasts = [], downloads = [];
  const localStorage = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) };
  const DD = {
    esc, fmt, short: fmt, TODAY, days, isDate: v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v),
    safeUrl: u => /^https:\/\//.test(String(u || "")) ? String(u) : "",
    stTag: s => `<span class="st ${s}">[${s}]</span>`,
    t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? v[x] : m) : fb,
    fact: (f, show) => !f || f.v == null ? "Not on file yet." : f.st !== "o" ? "Not confirmed yet." : (show ? show(f.v) : esc(f.v)) + " [Official]",
    section: (where, d) => secs.push({ where, ...d }), on: (a, fn) => { if (!on[a]) on[a] = fn; },
    get: (k, d) => { if (!/^ea-[a-z0-9-]{1,30}$/.test(k)) return d; const v = localStorage.getItem(k); try { return v ? JSON.parse(v) : d; } catch { return d; } },
    set: (k, v) => { if (/^ea-[a-z0-9-]{1,30}$/.test(k)) localStorage.setItem(k, JSON.stringify(v)); },
    render() {}, toast: m => toasts.push(m), go() {}, openExam() {}, flag: f => FLAGS.has(f), kindLabel: k => k,
    follows: () => follows.slice(), isFollowed: id => follows.includes(id),
    load: () => Promise.resolve(), byId: {}, exams: [], cats: {},
  };
  const ctx = vm.createContext({ self: { DD }, DD, localStorage, console, URL, setTimeout, confirm: () => true, document: undefined });
  vm.runInContext(read("data.js"), ctx, { filename: "data.js" });
  DD.exams = ctx.self.EXAMS; for (const x of DD.exams) DD.byId[x.id] = x;
  DD.events = x => (x.ev || []).map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] })).concat(extraEv[x.id] || []);
  for (const f of ["kit.js", "facts-data.js", "paths-guide.js", "today.js", "eligibility.js", "calm.js", "guide-boards.js", "admission.js"])
    vm.runInContext(fs.readFileSync(path.join(MODS, f), "utf8"), ctx, { filename: f });
  const K = ctx.self.DD_KIT;
  K.ics.download = (list, name) => { downloads.push({ list, name }); return true; }; // no Blob in node
  return { DD, self: ctx.self, K, A: ctx.self.DD_ADMISSION, secs, sec: id => secs.find(s => s.id === id), on, toasts, downloads, ls };
}
const strip = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

/* ---------- 1. registration, gates, wiring ---------- */
{
  const B = sandbox();
  const GATED = { "planb-open": ["sheet", "f153"], "result-day": ["examsTop", "f129"], "calm-result": ["guide", "f129"], "adm-track": ["guide", "f144"],
    "adm-choices": ["guide", "f145"], "adm-refund": ["guide", "f124"], "adm-leave": ["guide", "f148"], "elig-supp": ["guide", "f150"], "gb-second": ["guide", "f154"] };
  for (const [id, [where, g]] of Object.entries(GATED)) {
    const s = B.sec(id);
    ok(`${id}: ${where} section behind ${g}`, s && s.where === where && s.gated === g, s && [s.where, s.gated]);
    ok(`${id}: ${g} is a known kit gate`, B.K.gateOk(g));
  }
  for (const id of ["adm-ffs", "adm-pack", "adm-rounds"]) ok(`${id} is an ungated guide section`, B.sec(id) && B.sec(id).where === "guide" && !B.sec(id).gated);
  const log = fs.readFileSync(path.join(ROOT, "..", "..", "design", "REVIEW-LOG.md"), "utf8");
  for (const g of ["f153", "f129", "f144", "f145", "f177", "f124", "f148", "f150", "f154"]) ok(`REVIEW-LOG: ${g} is "built, not reviewed"`, new RegExp("`" + g + "` \\|[^|]*\\| built, not reviewed \\|").test(log));
  const HTML = read("index.html");
  const M = vm.runInNewContext("(" + HTML.match(/const MODS = (\{[\s\S]*?\});/)[1] + ")");
  for (const f of ["mods/admission.js", "mods/score.js"]) ok(`${f} is in the lazy Guide group only`, M.guide.includes(f) && !M.boot.includes(f) && !M.study.includes(f));
  const SHELL = vm.runInNewContext(read("sw.js").match(/const SHELL = (\[[\s\S]*?\]);/)[1]);
  ok("admission.js and score.js are not precached", !SHELL.some(f => /admission|score/.test(f)));
  // Ungated sections render with no flags and no saved data
  for (const id of ["adm-ffs", "adm-pack", "adm-rounds"]) { const h = B.sec(id).html({ where: "guide" }); ok(`${id} renders`, h.length > 200 && !/undefined|\[object Object\]/.test(h), h.slice(0, 200)); }
  const visible = new Set(B.secs.filter(s => s.where === "guide" && !s.gated).map(s => s.id));
  const links = ["adm-ffs", "adm-pack", "adm-rounds"].flatMap(id => [...B.sec(id).html({}).matchAll(/href="#guide\/([a-z0-9-]+)"/g)].map(m => m[1]));
  ok("ungated admission sections link only to visible guide sections", links.every(l => visible.has(l)), links);
  // Every link is https or tel
  const all = Object.keys(GATED).filter(id => B.sec(id).where === "guide").map(id => B.sec(id).html({})).concat(["adm-ffs", "adm-pack", "adm-rounds"].map(id => B.sec(id).html({}))).join("");
  const hrefs = [...all.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  ok("every link is https://, tel: or #guide/", hrefs.length > 10 && hrefs.every(h => /^(https:\/\/|tel:|#guide\/)/.test(h)), hrefs.filter(h => !/^(https:\/\/|tel:|#guide\/)/.test(h)));
  ok("external links open in a new tab with rel=noopener", [...all.matchAll(/<a [^>]*href="https:[^>]*>/g)].every(m => /target="_blank"/.test(m[0]) && /rel="noopener"/.test(m[0])));
}

/* ---------- 2. facts: Reported, with year, from the official documents ---------- */
{
  const B = sandbox(), F = B.A.facts;
  const leaves = []; const walk = o => { if (o && typeof o === "object") { if ("st" in o && "v" in o) leaves.push(o); else Object.values(o).forEach(walk); } }; walk(F);
  ok("admission facts are all Reported (last cycle's documents) with an https source and today's check date", leaves.length >= 40 && leaves.every(f => f.st === "r" && /^https:\/\//.test(f.src) && f.ck === "2026-12-11" && f.v != null), leaves.length);
  ok("JoSAA facts come from the JoSAA Business Rules 2026 PDF", Object.values(F.josaa).every(f => f.src === B.A.src.josaaBr));
  ok("MCC facts come from the MCC 2026 bulletin PDF", Object.values(F.mcc).every(f => f.src === B.A.src.mccBul));
  ok("UGC facts come from UGC's own site", Object.values(F.ugc).every(f => /^https:\/\/www\.ugc\.gov\.in\//.test(f.src)));
  ok("JoSAA withdrawal deduction is ₹7,000 (clauses 58, 64)", /₹7,000/.test(F.josaa.withdraw.v));
  ok("UGC 2024-25: full refund to 30 Sep, ≤₹1,000 to 31 Oct", /30 September 2024/.test(F.ugc.full.v) && /₹1,000/.test(F.ugc.full.v) && /31 October 2024/.test(F.ugc.full.v));
  ok("UGC 2018 table has 5 slabs from 100% to 0%", F.ugc.later.v.length === 5 && F.ugc.later.v[0][0] === "100%" && F.ugc.later.v[4][0] === "0%");
  ok("MCC asks for 8 passport photos", F.mcc.photos.v === 8);
  ok("no fact claims a photocopy count for JoSAA", !JSON.stringify(F.josaa).match(/\b\d+\s+(photo)?cop(y|ies)/i));
  ok("no 2027 round dates are stored", !/2027-\d\d-\d\d/.test(JSON.stringify(F)));
  // A Reported fact is shown with its value and the Reported tag (DD.fact alone would hide it)
  const h = B.sec("adm-ffs"); B.on["adm-ffs"]({ getAttribute: a => ({ "data-q": "body", "data-v": "josaa" })[a] });
  B.on["adm-ffs"]({ getAttribute: a => ({ "data-q": "last", "data-v": "yes" })[a] });
  const out = h.html({});
  ok("Reported facts are shown with their value, the [r] tag and a source link", out.includes(esc(F.josaa.last.v)) && out.includes("[r]") && out.includes(B.A.src.josaaBr));
}

/* ---------- 3. 146 freeze / float / slide flow ---------- */
{
  const { ffsStep } = sandbox().A;
  ok("flow starts by asking the body", ffsStep({}).ask === "body");
  ok("JoSAA last round → Float/Slide not offered", ffsStep({ body: "josaa", last: "yes" }).end.includes("josaa.last"));
  ok("JoSAA first choice → only Freeze", ffsStep({ body: "josaa", last: "no", first: "yes" }).end.join() === "josaa.first,josaa.freeze");
  ok("JoSAA asks what you'd want next", ffsStep({ body: "josaa", last: "no", first: "no" }).ask === "want");
  ok("JoSAA any institute → Float means…", ffsStep({ body: "josaa", last: "no", first: "no", want: "any" }).end[0] === "josaa.float");
  ok("JoSAA same institute → Slide means…", ffsStep({ body: "josaa", last: "no", first: "no", want: "same" }).end[0] === "josaa.slide");
  ok("JoSAA stay → Freeze means…", ffsStep({ body: "josaa", last: "no", first: "no", want: "stay" }).end[0] === "josaa.freeze");
  ok("MCC has no Slide in any outcome", ["1", "2", "3", "stray"].flatMap(r => ["yes", "no"].map(up => ffsStep({ body: "mcc", round: r, up }).end || [])).flat().every(k => !/slide/.test(k)));
  ok("MCC round 1 upgrade → Float and free exit", ffsStep({ body: "mcc", round: "1", up: "yes" }).end.join() === "mcc.float,mcc.upload,mcc.r1,mcc.upgrade");
  ok("MCC round 2 no upgrade → Freeze and forfeiture rule", ffsStep({ body: "mcc", round: "2", up: "no" }).end.join() === "mcc.freeze,mcc.upload,mcc.r2,mcc.upgrade");
  ok("MCC round 3 → can't resign", ffsStep({ body: "mcc", round: "3" }).end[0] === "mcc.r3");
  const B = sandbox(), ends = [];
  for (const a of [{ body: "josaa", last: "yes" }, { body: "josaa", last: "no", first: "no", want: "any" }, { body: "mcc", round: "1", up: "yes" }]) ends.push(...B.A.ffsStep(a).end);
  ok("every outcome key is a real fact", ends.every(k => B.A.factAt(k) && B.A.factAt(k).v));
  ok("the flow never recommends", !/\b(you should|we recommend|best option|choose this)\b/i.test(JSON.stringify(B.A.facts) + B.sec("adm-ffs").html({})));
}

/* ---------- 4. 144 counselling tracker: opt-in, next step, reminders, clear ---------- */
{
  ok("bodies follow followed exams (JEE → JoSAA, NEET → MCC), plus other", sandbox().A.bodiesFor(["jeemain"]).join() === "josaa,other" && sandbox().A.bodiesFor(["neet", "jeeadv"]).join() === "josaa,mcc,other");
  ok("nothing followed → all bodies", sandbox().A.bodiesFor([]).join() === "josaa,mcc,other");
  const B = sandbox({ flags: ["f144"], follows: ["jeemain"] }), s = B.sec("adm-track");
  let h = s.html({});
  ok("tracker is off by default: an opt-in button and no date inputs", h.includes('data-dd="kit-mine-on"') && h.includes('data-kit-store="adm-track-josaa"') && !h.includes('type="date"'));
  ok("nothing stored before opting in", ![...B.ls.keys()].some(k => k.startsWith("ea-adm")));
  ok("tracker never asks for passwords or OTPs (every field passes the kit's secret check)", ["josaa", "mcc", "other"].every(b => B.A.trackFields(b).every(B.K.fieldOk)));
  B.on["kit-mine-on"]({ getAttribute: () => "adm-track-josaa" });
  const S = B.K.mine({ id: "adm-track-josaa", key: "ea-adm-track-josaa", fields: B.A.trackFields("josaa") });
  ok("opting in saves an empty store under ea-adm-track-josaa", JSON.parse(B.ls.get("ea-adm-track-josaa")).on === true);
  S.set("reg-on", "2026-12-01"); S.set("lock-by", "2026-12-20"); S.set("allot-by", "2026-12-05"); S.set("fee-by", "bad");
  h = s.html({});
  ok("next step is the first not done, with days left", /Next step:.*Choices locked.*by 20 Dec 2026 \(9 days left\)/.test(strip(h)), strip(h).slice(0, 300));
  ok("a bad date is not saved", !("fee-by" in JSON.parse(B.ls.get("ea-adm-track-josaa")).v));
  ok("date inputs carry the kit store and field, so typing saves through the kit", h.includes('data-kit-store="adm-track-josaa" data-kit-field="lock-by"'));
  const nx = B.A.nextStep("josaa", { "reg-on": "2026-12-01", "lock-by": "2026-12-05" }, TODAY);
  ok("a deadline in the past is flagged late", nx.id === "lock" && nx.late === true);
  // reminders
  B.on["adm-track-ics"]({ getAttribute: () => "josaa" });
  const d = B.downloads.at(-1);
  ok("reminders: one file with only future, not-done deadlines", d && d.name === "counselling-josaa.ics" && d.list.length === 1 && d.list[0].day === "2026-12-20", d && d.list.map(e => e.day));
  ok("reminder alarms: 9 pm the evening before (-PT3H) and 9 am on the day (PT9H)", d && d.list[0].alarms.join() === "-PT3H,PT9H", d && d.list[0].alarms);
  const ics = B.K.ics.file(d.list, { stamp: "20261211T000000Z" });
  ok("the .ics is an all-day event with both alarms, and never the old -PT15H", ics.includes("DTSTART;VALUE=DATE:20261220") && ics.includes("TRIGGER:-PT3H") && ics.includes("TRIGGER:PT9H") && !ics.includes("-PT15H"));
  ok("the reminder has no personal data beyond the step name", !/2026-12-01/.test(ics));
  // clear
  ok("the store is a kit key (reached by Clear my data)", B.K.keys().includes("ea-adm-track-josaa"));
  B.on["kit-mine-clear"]({ getAttribute: () => "adm-track-josaa" });
  ok("Delete and stop saving removes the key", !B.ls.has("ea-adm-track-josaa"));
  S.start(); S.set("lock-by", "2026-12-20"); B.K.clearAll();
  ok("K.clearAll removes the tracker data", !B.ls.has("ea-adm-track-josaa"));
}

/* ---------- 5. 145 choice list: memory until opt-in, reorder, copy as text, clear ---------- */
{
  const B = sandbox({ flags: ["f145"] }), A = B.A, s = B.sec("adm-choices");
  ok("copy-as-text numbers each line and keeps notes in brackets",
    A.choicesText([{ c: "NIT Trichy, Computer Science", n: "home state" }, { c: "  " }, { c: "IIIT Hyderabad, ECE", n: "" }]) === "1. NIT Trichy, Computer Science (home state)\n2. IIIT Hyderabad, ECE");
  ok("copy-as-text of nothing is empty", A.choicesText([]) === "" && A.choicesText(null) === "");
  ok("move swaps neighbours and ignores moves past the ends", A.move([1, 2, 3], 0, 1).join() === "2,1,3" && A.move([1, 2, 3], 0, -1).join() === "1,2,3" && A.move([1, 2, 3], 2, 1).join() === "1,2,3");
  ok("listOf skips gaps and keeps order", A.listOf({ c1: "A", c3: "C", n3: "x" }).map(x => x.c + x.n).join() === "A,Cx");
  ok("adding before opting in keeps it in memory only", A.addChoice("NIT Trichy, Computer Science") === "memory" && ![...B.ls.keys()].some(k => k.startsWith("ea-adm")));
  ok("duplicates and empty lines are refused", A.addChoice("NIT Trichy, Computer Science") === "dup" && A.addChoice("   ") === "empty");
  A.addChoice("IIIT Hyderabad, ECE\nnewline");
  ok("line breaks are flattened", s.html({}).includes('value="IIIT Hyderabad, ECE newline"'));
  B.on["adm-ch-up"]({ getAttribute: () => "1" });
  ok("move up reorders", /value="IIIT Hyderabad, ECE newline"[\s\S]*value="NIT Trichy/.test(s.html({})));
  B.on["adm-ch-save"]();
  const saved = JSON.parse(B.ls.get("ea-adm-choices"));
  ok("Save on this phone stores the list in order under ea-adm-choices", saved.on === true && saved.v.c1 === "IIIT Hyderabad, ECE newline" && saved.v.c2 === "NIT Trichy, Computer Science");
  ok("after opting in, adds are saved", A.addChoice("NIT Warangal, Civil") === "saved" && JSON.parse(B.ls.get("ea-adm-choices")).v.c3 === "NIT Warangal, Civil");
  B.on["adm-ch-del"]({ getAttribute: () => "0" });
  const v = JSON.parse(B.ls.get("ea-adm-choices")).v;
  ok("removing shifts the rest up and clears the last slot", v.c1 === "NIT Trichy, Computer Science" && v.c2 === "NIT Warangal, Civil" && !("c3" in v));
  B.on["adm-ch-show"]();
  const h = s.html({});
  ok("Show as text puts the plain list in a read-only box", h.includes("<textarea id=\"adm-ch-text\" rows=\"8\" readonly") && h.includes("1. NIT Trichy, Computer Science\n2. NIT Warangal, Civil"));
  ok("choices are escaped in the page", (A.addChoice('<img src=x onerror=1>'), !s.html({}).includes("<img src=x")));
  for (let i = 0; i < 120; i++) A.addChoice("College " + i);
  ok(`the list stops at ${A.MAX}`, A.listOf(JSON.parse(B.ls.get("ea-adm-choices")).v).length === A.MAX && A.addChoice("one more") === "full");
  B.on["adm-ch-stop"]();
  ok("Delete and stop saving removes ea-adm-choices", !B.ls.has("ea-adm-choices"));
  ok("the choice list never builds a URL or request", !/fetch\(|sendBeacon|XMLHttpRequest|location\.href\s*=/.test(fs.readFileSync(path.join(MODS, "admission.js"), "utf8")));
  // predictor button is behind f145
  const pred = fs.readFileSync(path.join(MODS, "predictor.js"), "utf8");
  ok("predictor's add button is behind gate f145 and loads admission.js on demand", /K\.gate\("f145"\)/.test(pred) && /DD\.load\("mods\/admission\.js"\)/.test(pred) && /addChoice\(/.test(pred));
}

/* ---------- 6. 147 reporting-day pack ---------- */
{
  const B = sandbox(), s = B.sec("adm-pack");
  let h = s.html({});
  ok("NIT+ pack lists JoSAA's 10 documents, with print and ticks", (h.match(/data-dd="kit-tick"/g) || []).length === 10 && h.includes('data-dd="kit-print"'));
  ok("JoSAA pack says the rules give no photocopy count", /the JoSAA rules don&#39;t give one/.test(h));
  B.on["adm-pack"]({ getAttribute: () => "mcc" }); h = s.html({});
  ok("MCC pack: 10 documents + 8 photos, originals with attested photocopies", (h.match(/data-dd="kit-tick"/g) || []).length === 11 && h.includes("8 passport-size photos") && /attested photocopies/.test(h));
  B.on["kit-tick"]({ getAttribute: a => ({ "data-kit-list": "adm-pack-mcc", "data-kit-item": "d1" })[a], checked: true });
  ok("a tick is saved under ea-adm-pack-mcc and is a kit key", B.ls.has("ea-adm-pack-mcc") && B.K.keys().includes("ea-adm-pack-mcc"));
  B.K.clearAll(); ok("clearAll removes pack ticks", !B.ls.has("ea-adm-pack-mcc"));
}

/* ---------- 7. 152 rounds and 124 refund reminders (built from a typed date, nothing stored) ---------- */
{
  const B = sandbox({ flags: ["f124", "f148"] });
  ok("round reminder alarms: evening before and 9 am", B.A.ROUND_ALARMS.join() === "-PT3H,PT9H" && B.A.ROUND_ALARMS.every(B.K.ics.alarmOk));
  ok("refund reminder alarms: 9 am 7 days before (-P6DT15H), 9 am 2 days before (-P1DT15H), 9 am on the day (PT9H)", B.A.REFUND_ALARMS.join() === "-P6DT15H,-P1DT15H,PT9H" && B.A.REFUND_ALARMS.every(B.K.ics.alarmOk));
  ok("refund card renders the UGC table, deposit and 15-day rules", (() => { const h = B.sec("adm-refund").html({}); return h.includes("<table") && /refunded in full/.test(h) && /within 15 days/.test(h) && h.includes("#guide/adm-leave"); })());
  ok("refund card says AICTE dates and a 2026-27 UGC notice are not on file", /AICTE/.test(B.sec("adm-refund").html({})) && /no UGC refund notice for 2026-27/.test(B.sec("adm-refund").html({})));
  ok("seat-leaving card covers JoSAA withdrawal, MCC rounds and originals", (() => { const h = strip(B.sec("adm-leave").html({})); return /₹7,000/.test(h) && /free exit/.test(h) && /original certificates/.test(h); })());
  ok("rounds card: no spot round for IITs, CSAB for NIT+, MCC stray rules", (() => { const h = strip(B.sec("adm-rounds").html({})); return /no spot or special round for IITs/.test(h) && /CSAB/.test(h) && /Stray vacancy round/.test(h); })());
  ok("refund card wording matches its alarms", /Alarms at 9 am 7 days before, 2 days before, and on the day/.test(B.sec("adm-refund").html({})));
  ok("rounds card wording matches its alarms (9 pm the evening before, 9 am on the day)", /9 pm the evening before and 9 am on the day/.test(B.sec("adm-rounds").html({})));
}
// Reminder handler with a document: run in a context that has one.
{
  const ls = new Map(), downloads = [];
  const B = sandbox({ ls });
  const docs = { "adm-ref-day": { value: "2027-07-31" }, "adm-ref-what": { value: "Refund deadline" }, "adm-rd-day": { value: "2026-12-01" }, "adm-rd-what": { value: "x" } };
  // admission.js reads the global `document` at call time; define it on the sandbox global.
  const ctx = vm.createContext({ self: B.self, DD: B.DD, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console, URL, setTimeout, confirm: () => true, document: { getElementById: id => docs[id] || null, addEventListener() {} } });
  B.self.DD_KIT = undefined;
  vm.runInContext(fs.readFileSync(path.join(MODS, "kit.js"), "utf8"), ctx, { filename: "kit.js" });
  ctx.self.DD_KIT.ics.download = (list, name) => { downloads.push({ list, name }); return true; };
  const on = {}; B.DD.on = (a, fn) => { on[a] = fn; }; B.DD.section = () => {};
  vm.runInContext(fs.readFileSync(path.join(MODS, "admission.js"), "utf8"), ctx, { filename: "admission.js" });
  on["adm-rem"]({ getAttribute: () => "adm-ref" });
  const d = downloads.at(-1);
  ok("refund reminder: one all-day event on the typed date with 3 alarms", d && d.name === "refund-deadline.ics" && d.list[0].day === "2027-07-31" && d.list[0].alarms.join() === "-P6DT15H,-P1DT15H,PT9H", d);
  { const ics = ctx.self.DD_KIT.ics.file(d.list, { stamp: "20261211T000000Z" }); ok("refund .ics: all-day on 31 Jul 2027 with TRIGGER lines -P6DT15H, -P1DT15H, PT9H", ics.includes("DTSTART;VALUE=DATE:20270731") && ["TRIGGER:-P6DT15H", "TRIGGER:-P1DT15H", "TRIGGER:PT9H"].every(t => ics.includes(t)) && !/TRIGGER:-P7D\r?\n|TRIGGER:-PT15H/.test(ics), ics); }
  on["adm-rem"]({ getAttribute: () => "adm-rd" });
  ok("a date before today makes no file", downloads.length === 1);
  on["adm-rem"]({ getAttribute: () => "evil" });
  ok("an unknown form id makes no file", downloads.length === 1);
}

/* ---------- 8. 153 Plan B forms open today ---------- */
{
  const B = sandbox({ flags: ["f153"] }), P = B.self.DD_PLANB;
  ok("openForm: Official window spanning today is open", !!P.openForm([{ k: "form1", a: "2026-12-01", b: "2026-12-20", s: "o" }], TODAY));
  ok("openForm: Expected windows never count", !P.openForm([{ k: "form1", a: "2026-12-01", b: "2026-12-20", s: "e" }], TODAY));
  ok("openForm: closed or future windows don't count", !P.openForm([{ k: "form", a: "2026-11-01", b: "2026-12-10", s: "o" }, { k: "form", a: "2026-12-12", b: "2026-12-30", s: "r" }], TODAY));
  ok("openForm: a one-day window today counts", !!P.openForm([{ k: "form", a: TODAY, b: "", s: "r" }], TODAY));
  ok("openForm: non-form events don't count", !P.openForm([{ k: "exam", a: "2026-12-01", b: "2026-12-20", s: "o" }], TODAY));
  // Make one related exam open today and check it is listed
  const rel = P.related("jeemain"); const target = rel[0];
  const B2 = sandbox({ flags: ["f153"], extraEv: { [target]: [{ k: "formz", a: "2026-12-05", b: "2026-12-15", s: "o" }] } });
  const h = B2.sec("planb-open").html({ x: B2.DD.byId.jeemain });
  ok(`a related exam (${target}) with an open Official form is listed with days left`, h.includes(`data-id="${target}"`) && /closes 15 Dec 2026 \(4 days left\)/.test(h), strip(h).slice(0, 300));
  ok("the sheet section is empty for board exams", B.sec("planb-open").html({ x: B.DD.byId.cbse12 }) === "");
  ok("related() never includes the exam itself", !rel.includes("jeemain") && rel.length >= 1);
  ok("results are capped at 8", P.openToday("jeemain", TODAY).length <= 8);
}

/* ---------- 9. 129 result-day card ---------- */
{
  const ev = { nid: [{ k: "result", a: "2026-12-13", b: "", s: "o" }] };
  const B = sandbox({ flags: ["f129"], follows: ["nid", "jeemain"], extraEv: ev });
  const R = B.self.DD_TODAY;
  ok("result in 2 days is in the window", R.resultsSoon(["nid"], id => ev[id], TODAY).length === 1);
  ok("result in 4 days is not", R.resultsSoon(["nid"], () => [{ k: "result", a: "2026-12-15", s: "o" }], TODAY).length === 0);
  ok("result 2 days ago still shows, 3 days ago doesn't", R.resultsSoon(["x"], () => [{ k: "result", a: "2026-12-09", s: "o" }], TODAY).length === 1 && R.resultsSoon(["x"], () => [{ k: "result", a: "2026-12-08", s: "o" }], TODAY).length === 0);
  ok("non-result events are ignored", R.resultsSoon(["x"], () => [{ k: "exam", a: TODAY, s: "o" }], TODAY).length === 0);
  const h = B.sec("result-day").html({});
  ok("card shows the exam, official site, Plan B button, calm guide link and helplines", h.includes(B.DD.byId.nid.n) && h.includes('data-dd="today-planb"') && h.includes('href="#guide/calm-result"') && h.includes('href="tel:14416"') && h.includes('href="tel:112"'));
  ok("card is empty with nothing due", sandbox({ flags: ["f129"], follows: ["jeemain"] }).sec("result-day").html({}) === "");
  const c = B.sec("calm-result").html({});
  ok("calm result-day guide reuses the help card with every SAFE phrase and all three numbers", ["tel:14416", "tel:1800-891-4416", "tel:112"].every(t => c.includes('href="' + t + '"')) && Object.values(B.self.DD_CALM.SAFE).every(v => c.includes(esc(v))));
  ok("the Calm space still shows the same help card", B.sec("calm").html({}).includes(c.slice(c.indexOf("<div style=\"border:1.5px"))));
  ok("calm.js still stores and sends nothing", !/DD\.(get|set)\(|localStorage|fetch\(|sendBeacon/.test(fs.readFileSync(path.join(MODS, "calm.js"), "utf8")));
  ok("today.js result card stores nothing", !/ea-result|DD\.set\("ea-r/.test(fs.readFileSync(path.join(MODS, "today.js"), "utf8")));
}

/* ---------- 10. 150 supplementary eligibility and 154 second-chance calendar ---------- */
{
  const B = sandbox({ flags: ["f150", "f154"] });
  const S = B.self.DD_ELIGSUPP.facts;
  ok("150: JEE Main 2027 facts are Official, the rest Reported", S.jmYear.st === "o" && S.jmImprove.st === "o" && ["neet", "cuet", "josaaRule", "josaaImprove", "josaaRevised", "josaaLoss"].every(k => S[k].st === "r"));
  const h = B.sec("elig-supp").html({});
  ok("150: shows Official values and Reported values with their tag", h.includes("[Official]") && h.includes("[r]") && /first round of counselling/.test(h) && /75%/.test(h));
  const G = B.self.DD_GB;
  ok("154: NIOS ODE is not held in Apr, May, Oct, Nov", [4, 5, 10, 11].every(G.odeOff) && ![1, 2, 3, 6, 7, 8, 9, 12].some(G.odeOff));
  ok("154: NIOS facts are Official from nios.ac.in", Object.values(G.facts.ode).every(f => f.st === "o" && f.src.startsWith("https://www.nios.ac.in/")));
  const g = strip(B.sec("gb-second").html({}));
  ok("154: says this month (Dec) is not an excluded month, shows fee and CBSE 2027 not on file", /This month \(Dec\) is not one of the months NIOS excludes/.test(g) && /₹600 per subject/.test(g) && /Not on file yet/.test(g), g.slice(0, 400));
}

console.log(`test_admission: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
