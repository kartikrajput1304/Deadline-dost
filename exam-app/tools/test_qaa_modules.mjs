// QA (tester A): module system and the exam-sheet sections, run against every exam. Node built-ins only.
// Run: node exam-app/tools/test_qaa_modules.mjs
// Loads data.js and every file in MODS (index.html) into one sandbox with a DD object built from the app's own
// helper source (esc, safeUrl, fmt, stTag, kindLabel, ddFact), then renders every section. Nothing is written.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const HTML = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (id, cond, info = "") => { if (cond) pass++; else { fail++; console.log(`  FAIL ${id}${info ? " :: " + String(info).slice(0, 300) : ""}`); } };
const grab = re => { const m = HTML.match(re); if (!m) throw new Error("not in index.html: " + re); return m[0]; };

const MODS = vm.runInNewContext("(" + grab(/const MODS = \{[\s\S]*?\};/).slice("const MODS = ".length).replace(/;$/, "") + ")");
const ALL = [...MODS.boot, ...MODS.guide, ...MODS.study];
const GATES = new Set(["money", "calm", "quiz", "photo", "mock", "predictor", "planb"]);

function sandbox(opts = {}) {
  const store = new Map(Object.entries(opts.store || {}));
  const ctx = {
    console: { log() {}, warn() {}, error: (...a) => ctx.__errors.push(a.map(String).join(" ")) }, __errors: [],
    navigator: {}, location: { origin: "https://deadlinedost.netlify.app", search: "" },
    setTimeout, clearTimeout, Promise, URL, Intl, Date, Math, JSON,
  };
  ctx.self = ctx; ctx.window = ctx;
  vm.createContext(ctx);
  const run = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
  run("data.js");
  const helpers = [
    grab(/const pad = [^\n]+/), grab(/const localDate = [^\n]+/), `const TODAY = ${JSON.stringify(opts.today || "2026-12-10")};`,
    grab(/const esc = [^\n]+/), grab(/const safeUrl = [^\n]+/),
    grab(/const parse = [^\n]+/), grab(/const days = [^\n]+/), grab(/const MON = [^\n]+/), grab(/const fmt = [^\n]+/), grab(/const short = [^\n]+/),
    grab(/const ST = [^\n]+/), grab(/const stTag = [^\n]+/), grab(/const KINDS = [^\n]+/), grab(/const kindLabel = [^\n]+/), grab(/const isDate = [^\n]+/),
    `const DDSTR = { hi: {} }; const ddLang = () => ${JSON.stringify(opts.lang || "en")};`,
    grab(/const ddT = \(key, fallback, vars\) => \{[\s\S]*?\n\};/),
    grab(/const ddFact = [\s\S]*?\n(?=self\.DD = )/),
    `({ esc, safeUrl, fmt, short, days, isDate, stTag, kindLabel, TODAY, ST, ddT, ddFact, DDSTR })`,
  ].join("\n");
  const H = vm.runInContext(helpers, ctx);
  const E = ctx.EXAMS, byId = Object.fromEntries(E.map(x => [x.id, x]));
  const reg = { sheet: [], guide: [], study: [], examsTop: [] }, on = {}, dupOn = [], badSec = [], loads = [];
  const follows = new Set(opts.follows || []), flags = new Set(opts.flags || []);
  const events = x => x.ev.map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] }));
  ctx.DD = Object.freeze({
    v: 1, esc: H.esc, safeUrl: H.safeUrl, fmt: H.fmt, short: H.short, days: H.days, isDate: H.isDate, stTag: H.stTag, kindLabel: H.kindLabel, TODAY: H.TODAY, ST: Object.freeze({ ...H.ST }),
    exams: E, byId, cats: {}, events, upcoming: () => [],
    follows: () => [...follows], isFollowed: id => follows.has(id),
    get: (k, d) => /^ea-[a-z0-9-]{1,30}$/.test(k) && store.has(k) ? store.get(k) : d,
    set: (k, v) => { if (/^ea-[a-z0-9-]{1,30}$/.test(k)) store.set(k, v); },
    toast() {}, render() {}, go() {}, openExam() {}, view: () => "exams",
    t: H.ddT, lang: () => opts.lang || "en",
    strings: (lang, obj) => { if (lang === "hi" && obj && typeof obj === "object") Object.assign(H.DDSTR.hi, obj); },
    flag: f => flags.has(f), fact: H.ddFact,
    load: src => { loads.push(src); try { run(src); return Promise.resolve(); } catch (e) { return Promise.reject(e); } },
    section: (where, d) => {
      if (!reg[where] || !d || !/^[a-z0-9-]{1,40}$/.test(d.id) || typeof d.html !== "function") { badSec.push(`${where}:${d && d.id}`); return; }
      reg[where].push({ ...d, file: ctx.__file });
    },
    on: (a, fn) => { if (on[a]) dupOn.push(a); else on[a] = { fn, file: ctx.__file }; },
  });
  const loadErr = {};
  for (const f of ALL) { ctx.__file = f; try { run(f); } catch (e) { loadErr[f] = e.message; } }
  return { ctx, H, E, byId, reg, on, dupOn, badSec, loadErr, loads, store };
}

const S = sandbox();
ok("M00 every module file loads without throwing", !Object.keys(S.loadErr).length, JSON.stringify(S.loadErr));
ok("M01 no bad DD.section calls", !S.badSec.length, S.badSec.join(","));
{ const ids = Object.values(S.reg).flat().map(d => d.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  ok("M02 section ids unique across all areas", !dup.length, dup.join(",")); }
ok("M03 action names unique", !S.dupOn.length, S.dupOn.join(","));
ok("M04 every action name is prefixed by a module-ish word", Object.keys(S.on).every(a => /^[a-z0-9]+-[a-z0-9-]+$/.test(a)), Object.keys(S.on).filter(a => !/-/.test(a)).join(","));
// Per-feature review flags (FEATURE-PLAN-2 F6) are registered in mods/kit.js (self.DD_KIT.GATES).
for (const f of Object.keys((S.ctx.DD_KIT || {}).GATES || {})) GATES.add(f);
{ const g = Object.values(S.reg).flat().filter(d => d.gated);
  ok("M05 gate names are only the contract's or kit's registered flags", g.every(d => GATES.has(d.gated)), g.filter(d => !GATES.has(d.gated)).map(d => d.id + ":" + d.gated).join(","));
  const mustGate = { "mods/calm.js": "calm", "mods/photo.js": "photo", "mods/mock.js": "mock", "mods/predictor.js": "predictor", "mods/money.js": "money" };
  for (const [f, flag] of Object.entries(mustGate)) {
    const secs = Object.values(S.reg).flat().filter(d => d.file === f);
    ok(`M06 ${f}: every section gated "${flag}"`, secs.length > 0 && secs.every(d => d.gated === flag || (f === "mods/money.js" && /^f1(18|25|27|28)$/.test(d.gated)) || (f === "mods/calm.js" && d.id === "calm-result" && d.gated === "f129")), secs.map(d => d.id + ":" + d.gated).join(","));
  }
  const byIdSec = Object.fromEntries(Object.values(S.reg).flat().map(d => [d.id, d]));
  for (const [id, flag] of [["paths-quiz", "quiz"], ["gb-recheck", "planb"], ["gb-supp", "planb"], ["gb-improve", "planb"], ["paths-nios", "planb"], ["paths-drop", "planb"]])
    ok(`M07 ${id} gated "${flag}"`, byIdSec[id]?.gated === flag, byIdSec[id]?.gated);
  for (const id of ["gb-papers", "gb-practicals", "gb-internal", "gb-examday", "gb-results"]) ok(`M08 ${id} open (not gated)`, byIdSec[id] && !byIdSec[id].gated);
}
ok("M09 money data not loaded with the money flag off", !S.loads.some(s => /money-data/.test(s)), S.loads.join(","));

// ---------- HTML safety helper ----------
const text = h => h.replace(/<[^>]+>/g, " ");
function htmlProblems(h) {
  const p = [];
  if (/\bundefined\b|\bNaN\b|\[object Object\]|Infinity/.test(text(h))) p.push("undefined/NaN in text: " + (text(h).match(/.{0,40}(undefined|NaN|\[object Object\]|Infinity).{0,20}/) || [""])[0]);
  if (/<script/i.test(h)) p.push("script tag");
  if (/\son[a-z]+\s*=/i.test(h)) p.push("inline handler");
  for (const m of h.matchAll(/<a\s[^>]*>/g)) {
    const a = m[0], href = (a.match(/href="([^"]*)"/) || [])[1] || "";
    if (href.startsWith("#")) { if (!/^#(guide|boards|exam)\/[a-z0-9-]+$/.test(href)) p.push("odd internal link " + href); continue; }
    if (!href.startsWith("https://") && !href.startsWith("tel:")) p.push("non-https link " + href);
    else if (href.startsWith("https://") && (!/target="_blank"/.test(a) || !/rel="[^"]*noopener/.test(a))) p.push("external link without _blank/noopener " + href);
  }
  return p;
}

// ---------- sheet sections for all 88 exams ----------
const sheetBad = [], applyBad = [], rawKey = [], planbBad = [];
for (const x of S.E) {
  for (const d of S.reg.sheet) {
    let h;
    try { h = d.html({ x, id: x.id, where: "sheet" }); } catch (e) { sheetBad.push(`${x.id}/${d.id}: throws ${e.message}`); continue; }
    if (typeof h !== "string") { sheetBad.push(`${x.id}/${d.id}: not a string`); continue; }
    const p = htmlProblems(h); if (p.length) sheetBad.push(`${x.id}/${d.id}: ${p[0]}`);
    if (d.id === "apply-before" && (x.c === "brd" ? h !== "" : !h.trim())) applyBad.push(x.id);
    // A fact label printed as its raw data key (kbMin, sigKbMax, minPct...) instead of words.
    // Our own labels start with a capital ("General", "Note"); a label starting lower-case is a raw key.
    for (const m of h.matchAll(/<b>([a-z][A-Za-z ]*):<\/b>/g)) rawKey.push(`${x.id}/${d.id}: ${m[1]}`);
    if (d.id === "planb" && h) for (const m of h.matchAll(/data-id="([^"]+)"/g)) if (!S.byId[m[1]] || m[1] === x.id) planbBad.push(`${x.id}->${m[1]}`);
  }
}
ok("M10 every sheet section renders for all 88 exams with no undefined/NaN and safe links", !sheetBad.length, sheetBad.slice(0, 5).join(" | "));
ok("M11 'Before you apply' on every non-board exam and never on the board exam", !applyBad.length, applyBad.join(","));
ok("M12 no raw data keys shown as fact labels", !rawKey.length, `${rawKey.length} found, e.g. ${[...new Set(rawKey.map(r => r.split(": ")[1]))].slice(0, 12).join(", ")} (${[...new Set(rawKey.map(r => r.split("/")[0]))].length} exams)`);
ok("M13 'If not this…' lists only real, other exams", !planbBad.length, planbBad.join(","));
{ const ids = new Set(S.reg.sheet.map(d => d.id));
  ok("M14 sheet sections present: apply-before, tools-marking, tools-weight, planb", ["apply-before", "tools-marking", "tools-weight", "planb"].every(i => ids.has(i)), [...ids].join(",")); }

// ---------- number shown as fact only when official ----------
{ const F = S.ctx.DD_FACTS || {}, leaks = [];
  const isFact = o => o && typeof o === "object" && "st" in o;
  for (const x of S.E) {
    const fx = F[x.id]; if (!fx) continue;
    const off = new Set(), non = [];
    for (const g of Object.values(fx)) for (const f of (isFact(g) ? [g] : Object.values(g || {}))) {
      if (!isFact(f) || typeof f.v !== "number") continue;
      if (f.st === "o") off.add(f.v); else non.push(f.v);
    }
    const shown = S.reg.sheet.filter(d => ["apply-before", "tools-marking"].includes(d.id)).map(d => d.html({ x, id: x.id, where: "sheet" })).join(" ");
    for (const v of non) {
      if (off.has(v) || v < 100) continue; // small numbers collide with other text; covered by the DD.fact unit checks below
      const s = v.toLocaleString("en-IN");
      if (new RegExp(`(₹|\\b)${s.replace(/,/g, ",")}\\b`).test(text(shown))) leaks.push(`${x.id}: ${s}`);
    }
  }
  ok("M15 non-official fact values never shown as numbers in sheet sections", !leaks.length, leaks.join(", "));
}
// DD.fact unit checks (the app's own ddFact)
{ const f = S.H.ddFact, src = "https://nta.ac.in/x.pdf";
  const o = f({ v: 1234, st: "o", src, ck: "2026-12-09" }, v => "₹" + v);
  ok("M16 o fact: value, ✓ Official, Source link, checked date", /₹1234/.test(o) && /✓ Official/.test(o) && o.includes(`href="${src}"`) && /target="_blank" rel="noopener"/.test(o) && /checked 9 Dec 2026/.test(o), o);
  for (const st of ["r", "e", "c", "x"]) { const h = f({ v: 1234, st, src, ck: "2026-12-09" }, v => "₹" + v);
    ok(`M17 ${st} fact: number hidden, says not confirmed`, !/1234/.test(h) && /Not confirmed yet/.test(h), h); }
  ok("M18 null value: 'Not on file yet'", /Not on file yet/.test(f({ v: null, st: "o", src, ck: "2026-12-09" })));
  ok("M19 empty-string value: 'Not on file yet'", /Not on file yet/.test(f({ v: "", st: "o", src, ck: "2026-12-09" })));
  const http = f({ v: 5, st: "o", src: "http://nta.ac.in/x", ck: "2026-12-09" });
  ok("M20 http source: no link", !/<a /.test(http) && /5/.test(http), http);
  const js = f({ v: 5, st: "o", src: "javascript:alert(1)", ck: "2026-12-09" });
  ok("M21 javascript: source: no link", !/javascript:/.test(js), js);
  const xss = f({ v: '<img src=x onerror=alert(1)>', st: "o", src, ck: "2026-12-09" });
  ok("M22 value is escaped when no formatter", !/<img/.test(xss), xss);
  ok("M23 missing fact: 'Not on file yet'", /Not on file yet/.test(f(undefined)));
  const bad = f({ v: 7, st: "o", src, ck: "2026-13-45" });
  ok("M24 invalid ck date not printed", !/checked/.test(bad), bad);
}

// ---------- guide and study sections (no flags) ----------
{ const bad = [];
  for (const where of ["guide", "study", "examsTop"]) for (const d of S.reg[where].filter(d => !d.gated)) {
    let h; try { h = d.html({ where }); } catch (e) { bad.push(`${d.id}: throws ${e.message}`); continue; }
    if (typeof h !== "string") { bad.push(`${d.id}: not a string`); continue; }
    if (where === "guide" && !h.trim()) bad.push(`${d.id}: empty`);
    const p = htmlProblems(h); if (p.length) bad.push(`${d.id}: ${p[0]}`);
    if (where !== "examsTop" && !String(d.title || "").trim()) bad.push(`${d.id}: no title`);
  }
  ok("M25 every ungated guide/study/examsTop section renders, safe links, has a title", !bad.length, bad.join(" | "));
  // Guide links (#guide/<id>) inside sections must point at a section that exists and is visible without flags
  const vis = new Set(S.reg.guide.filter(d => !d.gated).map(d => d.id)), all = new Set(S.reg.guide.map(d => d.id)), dangling = [];
  for (const d of [...S.reg.sheet.flatMap(s => S.E.slice(0, 88).map(x => s.html({ x, id: x.id, where: "sheet" }))), ...S.reg.guide.filter(d => !d.gated).map(d => d.html({ where: "guide" }))])
    for (const m of String(d).matchAll(/href="#guide\/([a-z0-9-]+)"/g)) if (!vis.has(m[1])) dangling.push(m[1] + (all.has(m[1]) ? " (gated)" : " (missing)"));
  ok("M26 every #guide/ link inside the app's sections goes to a visible section", !dangling.length, [...new Set(dangling)].join(","));
}
// ---------- all flags on ----------
{ const F = sandbox({ flags: [...GATES], follows: ["jeemain", "jeep2"] }), bad = [];
  ok("M27 with the money flag on, money data is loaded", F.loads.some(s => /money-data/.test(s)), F.loads.join(","));
  for (const where of ["guide", "study", "examsTop"]) for (const d of F.reg[where]) {
    let h; try { h = d.html({ where }); } catch (e) { bad.push(`${d.id}: throws ${e.message}`); continue; }
    const p = htmlProblems(String(h)); if (p.length) bad.push(`${d.id}: ${p[0]}`);
  }
  ok("M28 every section renders with all flags on", !bad.length, bad.join(" | "));
  const top = F.reg.examsTop.find(d => d.id === "tools-mine").html({ where: "examsTop" });
  ok("M29 clash card with JEE Main + Paper 2 followed shows an overlap", /overlap/i.test(top) && /JEE Main/.test(top), text(top).slice(0, 200));
  ok("M30 clash card asks for a category before adding fees", /Pick your category/.test(top));
  F.store.set("ea-cat", "gen");
  const top2 = F.reg.examsTop.find(d => d.id === "tools-mine").html({ where: "examsTop" }), jm = F.ctx.DD_FACTS.jeemain.fee.gen;
  ok("M31 General: fee total uses the official JEE Main fee", jm.st === "o" && top2.includes("₹" + jm.v.toLocaleString("en-IN")), text(top2).slice(-300));
  F.store.set("ea-cat", "<script>");
  const top3 = F.reg.examsTop.find(d => d.id === "tools-mine").html({ where: "examsTop" });
  ok("M32 a bad saved category is ignored", /Pick your category/.test(top3) && !/<script>/.test(top3));
}
// ---------- Application fee inside "Before you apply" ----------
{ const F = S.ctx.DD_FACTS || {}, ap = S.reg.sheet.find(d => d.id === "apply-before"), miss = [];
  for (const x of S.E) {
    const fee = F[x.id] && F[x.id].fee; if (!fee || x.c === "brd") continue;
    const hasO = Object.entries(fee).some(([k, f]) => k !== "cur" && f && typeof f === "object" && f.st === "o" && f.v != null && f.v !== "");
    if (hasO && !/Application fee/.test(ap.html({ x, id: x.id, where: "sheet" }))) miss.push(x.id);
  }
  ok("M34 'Before you apply' shows the Application fee for every exam with an official fee on file", !miss.length, `${miss.length} exams without it: ${miss.join(",")}`); }

// ---------- Hindi ----------
{ const Hn = sandbox({ lang: "hi" }), bad = [];
  for (const d of Hn.reg.guide.filter(d => !d.gated)) { const h = d.html({ where: "guide" }); if (!h.trim() || htmlProblems(h).length) bad.push(d.id); }
  ok("M33 Hindi language setting: every ungated guide still renders (English fallback)", !bad.length, bad.join(","));
}

console.log(`test_qaa_modules: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
