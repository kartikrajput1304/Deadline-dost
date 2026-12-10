// Builds the Boards tab data: exam-app/pwa/boards/<subject>.js from exam-app/research/boards/<subject>/{meta.json,questions.tsv}.
// Run:  node exam-app/tools/make_boards.mjs            (all subjects)
//       node exam-app/tools/make_boards.mjs physics    (one subject)
// It refuses to write a subject whose data fails the checks below. Node built-ins only.
// Adding a subject: see exam-app/research/boards/RUNBOOK.md.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RES = path.join(HERE, "..", "research", "boards");
const OUT = path.join(HERE, "..", "pwa", "boards");
const COLS = ["year", "exam", "paper_code", "source", "q_no", "section", "marks", "type", "chapter", "concept", "gist", "nature", "choice", "or_chapter", "or_concept", "flag"];
// Labels carry no mark values: a "short answer" is 3 marks in Physics but 3 or 4 in Accountancy. Marks show separately.
const TYPES = { MCQ: "MCQ", AR: "Assertion–reason", VSA: "Very short answer", SA: "Short answer", LA: "Long answer", CASE: "Case-based" };
const GIST_MAX = 160;

const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
// Research notes about unreadable text ("(value garbled)", "(first line lost)") are for us, not students.
const trimGist = s => { s = String(s || "").replace(/\s*\([^)]*\b(garbled|lost)\b[^)]*\)/gi, "").replace(/\s+/g, " ").trim(); if (s.length <= GIST_MAX) return s; const cut = s.slice(0, GIST_MAX); return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\-–(]+$/, "") + "…"; };
const r1 = n => Math.round(n * 10) / 10;

function build(id) {
  const dir = path.join(RES, id), errs = [], warns = [];
  const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
  const lines = fs.readFileSync(path.join(dir, "questions.tsv"), "utf8").replace(/\r/g, "").split("\n").filter(Boolean);
  const head = lines[0].split("\t");
  COLS.forEach((c, i) => { if (head[i] !== c) errs.push(`column ${i + 1} should be "${c}", is "${head[i]}"`); });
  if (errs.length) return { errs };
  const fams = (meta.families || []).map(([chs, rx, name]) => [new Set(chs), new RegExp(rx), name]);
  const famNames = [];
  const famIdx = (label, ch) => {
    const k = norm(label); let name = null;
    for (const [chs, rx, n] of fams) if (chs.has(ch) && rx.test(k)) { name = n; break; }
    if (!name) name = String(label || "").trim() || "Other";
    let i = famNames.indexOf(name); if (i < 0) { famNames.push(name); i = famNames.length - 1; } return i;
  };
  const chOK = ch => Object.prototype.hasOwnProperty.call(meta.chapters, String(ch));
  const rows = lines.slice(1).map((l, n) => {
    const v = l.split("\t"), o = Object.fromEntries(COLS.map((c, i) => [c, (v[i] || "").trim()]));
    const where = `row ${n + 2} (${o.year} ${o.paper_code} Q${o.q_no})`;
    o.year = +o.year; o.marks = +o.marks; o.ch = +o.chapter || 0; o.orch = +o.or_chapter || 0;
    if (!meta.years[o.year]) errs.push(`${where}: year not in meta.years`);
    if (!["main", "compartment"].includes(o.exam)) errs.push(`${where}: exam must be main or compartment`);
    if (!(o.marks > 0)) errs.push(`${where}: marks missing`);
    if (!TYPES[o.type]) errs.push(`${where}: unknown type "${o.type}"`);
    if (o.ch && !chOK(o.ch)) errs.push(`${where}: chapter ${o.ch} not in meta.chapters`);
    if (!o.ch) warns.push(`${where}: no chapter (shown under "Not in a listed chapter")`);
    if (!o.gist) errs.push(`${where}: empty gist`);
    if (o.choice === "Y" && !o.or_concept) warns.push(`${where}: OR question without the alternative's topic`);
    o.f = famIdx(o.concept, o.ch); o.of = o.choice === "Y" && o.or_concept ? famIdx(o.or_concept, o.orch || o.ch) : -1;
    return o;
  });
  // papers and their totals
  const papers = new Map();
  for (const o of rows) { const k = `${o.year}|${o.exam}|${o.paper_code}`; const p = papers.get(k) || { y: o.year, exam: o.exam, code: o.paper_code, total: 0, n: 0 }; p.total += o.marks; p.n++; papers.set(k, p); }
  for (const p of papers.values()) {
    const max = (meta.years[p.y] || {}).max;
    if (p.exam === "main" && p.total !== max) errs.push(`${p.y} ${p.code}: marks add up to ${p.total}, expected ${max}`);
    // A compartment paper is the full paper (meta.max) or, in reduced-syllabus years, that year's main-paper total.
    if (p.exam === "compartment" && ![max, meta.max].includes(p.total)) errs.push(`${p.y} ${p.code} (compartment): marks add up to ${p.total}, expected ${max} or ${meta.max}`);
  }
  for (const y of Object.keys(meta.years)) {
    if (![...papers.values()].some(p => p.y === +y && p.exam === "main")) errs.push(`${y}: no main paper tabulated`);
    const f = (meta.files || {})[y] || {};
    for (const k of ["qp", "ms"]) if (!/^https:\/\/www\.cbse\.gov\.in\//.test(f[k] || "")) errs.push(`${y}: files.${k} must be an https cbse.gov.in link`);
  }
  if (errs.length) return { errs, warns };

  // averages per main paper
  const years = Object.keys(meta.years).map(Number).sort();
  const mainN = Object.fromEntries(years.map(y => [y, [...papers.values()].filter(p => p.y === y && p.exam === "main").length]));
  const chAvg = {}; // ch -> {year: avg}
  for (const ch of Object.keys(meta.chapters)) chAvg[ch] = Object.fromEntries(years.map(y => [y, 0]));
  chAvg["0"] = Object.fromEntries(years.map(y => [y, 0]));
  for (const o of rows) if (o.exam === "main") chAvg[String(o.ch)][o.year] += o.marks;
  for (const ch in chAvg) for (const y of years) chAvg[ch][y] = r1(chAvg[ch][y] / mainN[y]);
  const unitAvg = meta.units.map(u => ({ id: u.id, name: u.name, ch: u.ch, avg: Object.fromEntries(years.map(y => [y, r1(u.ch.reduce((s, c) => s + chAvg[String(c)][y], 0))])) }));
  // topic families
  const from = meta.rankFrom || years[0];
  const rankPapers = [...papers.values()].filter(p => p.exam === "main" && p.y >= from);
  const topics = famNames.map((name, i) => {
    const appear = rows.filter(o => o.f === i || o.of === i);
    const ch = (appear.find(o => o.f === i) || appear[0] || {}).ch || 0;
    const yrs = new Set(appear.map(o => o.year)), all = new Set(appear.map(o => `${o.year}|${o.exam}|${o.paper_code}`));
    const inRank = new Set(appear.filter(o => o.exam === "main" && o.year >= from).map(o => `${o.year}|main|${o.paper_code}`));
    const marks = rows.filter(o => o.f === i && o.exam === "main" && o.year >= from).reduce((s, o) => s + o.marks, 0);
    return { name, ch, years: yrs.size, papers: all.size, recent: inRank.size, avg: r1(marks / (rankPapers.length || 1)) };
  });
  const out = {
    id: meta.id, name: meta.name, board: meta.board, cls: meta.cls, code: meta.code, max: meta.max, checked: meta.checked,
    syllabus: meta.syllabus, pages: meta.pages, units: unitAvg, groups: meta.groups, chapters: meta.chapters,
    years: meta.years, files: meta.files, rankFrom: from, rankPapers: rankPapers.length, totalPapers: papers.size,
    mainN, chAvg, types: TYPES, fams: famNames, topics,
    // [year, 0 main / 1 compartment, paper code, q no, section, marks, type, chapter, topic, gist, nature, OR chapter, OR topic]
    q: rows.map(o => [o.year, o.exam === "main" ? 0 : 1, o.paper_code, o.q_no, o.section, o.marks, o.type, o.ch, o.f, trimGist(o.gist), o.nature, o.orch, o.of])
  };
  return { out, warns, errs: [] };
}

const only = process.argv[2];
const subjects = fs.readdirSync(RES, { withFileTypes: true }).filter(d => d.isDirectory() && (!only || d.name === only)).map(d => d.name);
if (!subjects.length) { console.error("No subject folders found" + (only ? ` for "${only}"` : "")); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
for (const id of subjects) {
  const { out, warns = [], errs } = build(id);
  warns.slice(0, 8).forEach(w => console.warn(`  warn ${id}: ${w}`)); if (warns.length > 8) console.warn(`  warn ${id}: …and ${warns.length - 8} more`);
  if (errs.length) { bad++; console.error(`✗ ${id}: ${errs.length} problem(s), not written`); errs.slice(0, 20).forEach(e => console.error("   " + e)); continue; }
  const js = `/* Board-paper data for ${out.name} (${out.board} Class ${out.cls}). Built by exam-app/tools/make_boards.mjs: don't edit by hand. */\nself.BOARDS = self.BOARDS || {};\nself.BOARDS[${JSON.stringify(id)}] = ${JSON.stringify(out)};\n`;
  fs.writeFileSync(path.join(OUT, `${id}.js`), js);
  console.log(`✓ ${id}: ${out.q.length} questions, ${out.totalPapers} papers, ${out.fams.length} topics, ${(js.length / 1024).toFixed(0)} KB`);
}
process.exit(bad ? 1 : 0);
