// Builds exam-app/pwa/cutoffs.js (self.CUTOFFS) from the research files:
//   exam-app/research/cutoffs-eng-sci.json, cutoffs-med-oth.json, cutoffs-def.json, cutoffs-govt.json
// Rerun after editing any of them:   node exam-app/tools/make_cutoffs.mjs
// No packages needed. Then run make_pages.mjs so the static exam pages pick up the change.
//
// Output, keyed by exam id (ids match self.EXAMS in data.js):
//   {kind, what, unit, years:[{year, label?, values:{label:value}, note?, src, s:"o"|"r", c?}], more?:[{what, unit, years}]}
//   or {none: "one-line reason"} for exams whose cut-offs are not published / not found.
// - `quote` is dropped; notes are cut to one sentence (~160 chars).
// - Values are copied verbatim. Where sources disagree the research either wrote both figures into the
//   value ("557.00 or 577.00 (sources conflict)") or picked one and explained why in the note. Such rows get
//   c:1 and their note keeps the sentence about the disagreement, so the app always shows the caveat.
// - Exams with no figures and published:true/null (data gap or not researched) get no entry: the app shows nothing.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILES = ["cutoffs-eng-sci.json", "cutoffs-med-oth.json", "cutoffs-def.json", "cutoffs-govt.json"];

// Reasons shown for published:false exams. Only say "not published" where the research says so.
const NOT_FOUND = "We couldn't find checked past cut-offs for this exam yet. Check the official notice.";
const NONE = {
  viteee: "VIT does not publish a cut-off; admission goes by merit rank.",
  isi: "ISI publishes its selection rules, not past cut-off marks.",
  navybt: "No cut-off rank is published. Naval HQ fixes the JEE Main rank cut-off for each batch.",
  agvayu: "No cut-off list is published. You must pass each paper, and shortlisting is done state-wise.",
  navyssr: "No cut-off list is published. The Navy sets the pass marks, and shortlisting is done state-wise.",
};
// snake_case keys used by some research files
const KEY = {
  written_male: "Written (male)", written_female: "Written (female)", final_male: "Final (male)", final_female: "Final (female)",
  written: "Written", final: "Final", pcm: "PCM in 12th", crl_rank: "JEE Main CRL rank",
  boys: "Boys", girls: "Girls", boys_revised: "Boys (revised)", girls_revised: "Girls (revised)",
  ur_ews_obc: "UR/EWS/OBC", sc_st: "SC/ST",
};
const CONFLICT = /conflict|disagree|other pages? (quote|print|list)|another .{0,40}(gives|prints|says|quotes|lists|page)|\bgives \S+ as\b|not used|still quoted|one \w+ site (gives|says)|unresolved|misprint|looks odd|not confirmed|depending on|instead of|differs?\b|ambiguous/i;

const warn = m => console.warn("WARN " + m);
const str = v => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
const https = u => typeof u === "string" && /^https:\/\/[^\s"<>]+$/.test(u) ? u : "";

// Sentence split that survives "e.g.", "No. 11", "Cat No. 1", decimals and URLs: only split on ". " + capital letter.
function sentences(t) {
  const out = []; let start = 0;
  const re = /[.;]\s+(?=[A-Z(])/g; let m;
  while ((m = re.exec(t))) {
    const before = t.slice(start, m.index + 1);
    if (/(\b(No|Nos|e\.g|i\.e|vs|approx|Rs|Dr|St|Cat|Advt|Sch|Rd)\.|https?:\/\/\S*)$/i.test(before)) continue;
    if (t[m.index] === ";") continue; // keep clauses joined by ; in one sentence
    if (before.split("(").length > before.split(")").length) continue; // inside brackets
    out.push(before.trim()); start = m.index + m[0].length;
  }
  out.push(t.slice(start).trim());
  return out.filter(Boolean);
}
function cap(s, n) {
  if (s.length <= n) return s;
  let t = s.slice(0, n - 1).replace(/\s+\S*$/, "");
  while (t.split("(").length > t.split(")").length) t = t.slice(0, t.lastIndexOf("(")); // don't leave a bracket open
  return t.replace(/[\s,;:]+$/, "") + "…";
}

function shortNote(note, flagged) {
  const t = str(note); if (!t) return "";
  const ss = sentences(t);
  if (flagged) { // keep the sentence(s) about the disagreement, not just the first
    const hit = ss.filter(s => CONFLICT.test(s));
    return cap((hit.length ? hit : ss.slice(0, 1)).join(" "), 260);
  }
  return cap(ss[0], 160);
}

function label(y) {
  if (y.sitting) return str(y.sitting);
  const parts = [];
  for (const p of [y.cycle, y.stage, y.scope].map(str).filter(Boolean)) {
    if (parts.some(q => q.includes(p))) continue; // already said by a longer part
    const i = parts.findIndex(q => p.includes(q)); // this part says more: replace the shorter one
    if (i >= 0) parts[i] = p; else parts.push(p);
  }
  return parts.join(" · ");
}

// "AP qualifying (GEN)" / "TS qualifying (GEN)": rows of one exam that differ only by a short prefix (eapcet).
// Only when the exam's unlabelled rows show 2+ different prefixes, so single-column rows ("NIT ...") stay as they are.
function prefixOf(y) {
  const ks = Object.keys(y.values || {}), p = (ks[0] || "").split(" ")[0];
  return /^[A-Z]{2,4}$/.test(p) && ks.every(k => k.startsWith(p + " ")) ? p : "";
}
function rows(id, years) {
  const out = [], bare = (years || []).filter(y => !label(y)), pre = bare.map(prefixOf);
  const split = bare.length > 1 && pre.every(Boolean) && new Set(pre).size > 1;
  if (split) console.log(`  (${id}: row prefix ${[...new Set(pre)].join("/")} moved into the row label)`);
  for (const y of years || []) {
    const yr = Number(y.year);
    if (!Number.isInteger(yr) || yr < 2000 || yr > 2100) { warn(`${id}: bad year ${JSON.stringify(y.year)}, row skipped`); continue; }
    let vals = Object.entries(y.values || {}).map(([k, v]) => [KEY[k] || str(k), str(v)]).filter(([k, v]) => k && v);
    if (!vals.length) { warn(`${id} ${yr}: no values, row skipped`); continue; }
    let lab = label(y);
    if (!lab && split) { const p = prefixOf(y); lab = p; vals = vals.map(([k, v]) => [k.slice(p.length + 1), v]); }
    const src = https(y.src); if (!src) warn(`${id} ${yr}: source is not an https link (${y.src}); link dropped`);
    const flagged = vals.some(([, v]) => /conflict/i.test(v)) || CONFLICT.test(str(y.note));
    const r = { year: yr };
    if (lab) r.label = lab;
    r.values = Object.fromEntries(vals);
    const n = shortNote(y.note, flagged); if (n) r.note = n;
    if (src) r.src = src;
    r.s = y.s === "o" ? "o" : "r";
    if (flagged) r.c = 1;
    out.push(r);
  }
  // newest first; rows of the same year keep the research order
  return out.map((r, i) => [r, i]).sort((a, b) => b[0].year - a[0].year || a[1] - b[1]).map(([r]) => r);
}

const all = [];
for (const f of FILES) {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, "research", f), "utf8"));
  const list = Array.isArray(d) ? d : Array.isArray(d.exams) ? d.exams : Object.values(d);
  for (const e of list) all.push([f, e]);
}

// exam ids the app knows (data.js may be gaining Commerce/Arts ids meanwhile: only warn)
let known = null;
try { const ctx = { self: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, "pwa", "data.js"), "utf8"), ctx); known = new Set((ctx.self.EXAMS || []).map(x => x.id)); }
catch (err) { warn("could not read data.js: " + err.message); }

const OUT = {}, report = [];
for (const [f, e] of all) {
  const id = str(e.id);
  if (!/^[a-z0-9]+$/.test(id)) { warn(`${f}: bad id ${JSON.stringify(e.id)}, skipped`); continue; }
  if (OUT[id]) { warn(`${id}: appears twice, second copy (${f}) skipped`); continue; }
  if (known && !known.has(id)) warn(`${id}: not in data.js (yet?)`);
  const ys = rows(id, e.years);
  const more = e.ranks && Array.isArray(e.ranks.years) ? [{ what: str(e.ranks.what), unit: str(e.ranks.unit), years: rows(id + ".ranks", e.ranks.years) }].filter(t => t.years.length) : [];
  if (ys.length || more.length) {
    OUT[id] = { kind: str(e.kind), what: str(e.what), unit: str(e.unit), years: ys };
    if (more.length) OUT[id].more = more;
    report.push(`${id}: ${ys.length} rows (${[...new Set(ys.map(r => r.year))].join(", ")})${more.length ? ` + ${more[0].years.length} rank rows` : ""}${ys.concat(...more.map(t => t.years)).some(r => r.c) ? "  [has conflict caveats]" : ""}`);
  } else if (e.published === false) {
    OUT[id] = { none: NONE[id] || NOT_FOUND };
    report.push(`${id}: none -> ${OUT[id].none}`);
  } else report.push(`${id}: dropped (published:${e.published}, no figures)`);
}

const header = `/* Previous cut-offs, built by tools/make_cutoffs.mjs from research/cutoffs-*.json. Do not edit by hand:
   change the research files and rerun  node exam-app/tools/make_cutoffs.mjs
   s: o = official notice, r = news / education site. c: 1 = sources disagree (see note).
   Values are untrusted text: escape before showing. */\n`;
const js = header + "self.CUTOFFS = " + JSON.stringify(OUT) + ";\n";
fs.writeFileSync(path.join(ROOT, "pwa", "cutoffs.js"), js);
console.log(report.join("\n"));
console.log(`\nWrote pwa/cutoffs.js: ${Object.keys(OUT).length} exams, ${Buffer.byteLength(js)} bytes.`);
