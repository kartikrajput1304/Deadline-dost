// Builds exam-app/pwa/mods/mock-data.js (self.DD_MOCK) for the timed mock tests (mods/mock.js).
// The answer keys below were typed from the OFFICIAL answer-key PDFs in exam-app/research/papers/<exam>/
// and each was read twice (text extraction and the rendered page / option-text cross-check).
// No question text is stored: only question numbers, type, marks, negative marks and the official key.
// The script checks everything and refuses to write if any check fails.
// Usage: node exam-app/tools/make_mock.mjs        (add --check to validate without writing)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(HERE, "..");
const OUT = path.join(APP, "pwa", "mods", "mock-data.js");
const MANIFEST = path.join(APP, "research", "papers", "MANIFEST.csv");
const CHECKED = "2026-12-09";

/* ---------- transcribed official keys ----------
   NUM keys: "x" exact, "lo-hi" inclusive range, "a|b" either answer accepted (as printed).
   MCQM keys: option letters; "BC|BCD" means the key prints "B,C or B,C,D".
   MCQ1 keys: one letter per question, in order. */
const UCEED_MARKING_SRC = "Paper Specific Instructions, item 4 to 7, printed in the question paper";
const SRC = [
  {
    exam: "uceed", year: 2026, label: "paper", paper: "UCEED 2026 Part A",
    body: "IIT Bombay (UCEED)", page: "https://www.uceed.iitb.ac.in/2027/question-paper.html",
    keyName: "UCEED 2026 Part A Model Answer Key - Final", keyHead: "UCEED 2026",
    minutes: 120, total: 200, msqPartial: true,
    scheme: "Part A only (2 hours, 57 questions, 200 marks). NAT: +4, no negative. MSQ: +4 if all correct options and no wrong option are chosen; +3, +2 or +1 if only some correct options (3, 2 or 1) and no wrong option are chosen; 0 if unanswered; -1 in all other cases. MCQ: +3, -0.71 for a wrong answer. Part B (drawing) can't be auto-scored and is left out.",
    schemeSrc: UCEED_MARKING_SRC,
    notes: ["Q18: the official key accepts B,C or B,C,D. We score your answer against both and keep the better mark; the key doesn't say how partial marks work here, so treat this question's mark as an estimate."],
    sections: [
      { name: "Section 1 (NAT)", type: "NUM", from: 1, to: 14, marks: 4, neg: 0,
        keys: "14,2,6,16,62,4,31,8,13,745,5,16.8,34,470-480" },
      { name: "Section 2 (MSQ)", type: "MCQM", from: 15, to: 29, marks: 4, neg: 1,
        keys: "ABC BC ABD BC|BCD AC AD ABCD ABC BCD BD AC ABC ABC AD BC" },
      { name: "Section 3 (MCQ)", type: "MCQ1", from: 30, to: 57, marks: 3, neg: 0.71,
        keys: "ABCBD ACBBD CCCDB CBCCC BBADB DBA" },
    ],
  },
  {
    exam: "uceed", year: 2024, label: "paper", paper: "UCEED 2024 Part A",
    body: "IIT Bombay (UCEED)", page: "https://www.uceed.iitb.ac.in/2027/question-paper.html",
    keyName: "UCEED 2024 Answer Key", keyHead: "UCEED 2024",
    minutes: 120, total: 200, msqPartial: true,
    scheme: "Part A only (2 hours, 57 questions, 200 marks). NAT: +4, no negative. MSQ: +4 if all correct options and no wrong option are chosen; +3, +2 or +1 if only some correct options (3, 2 or 1) and no wrong option are chosen; 0 if unanswered; -1 in all other cases. MCQ: +3, -0.71 for a wrong answer. Part B (drawing) can't be auto-scored and is left out.",
    schemeSrc: UCEED_MARKING_SRC,
    notes: ["Q14: the official key accepts 12 or 13."],
    sections: [
      { name: "Section 1 (NAT)", type: "NUM", from: 1, to: 14, marks: 4, neg: 0,
        keys: "7,24,8563,72,48,4,60,615-645,5.00-5.35,1500,75,32.5-34.5,141,12|13" },
      { name: "Section 2 (MSQ)", type: "MCQM", from: 15, to: 29, marks: 4, neg: 1,
        keys: "AC AB BD AB BD ABC AD A ABC AD ABC ABD BC AD AC" },
      { name: "Section 3 (MCQ)", type: "MCQ1", from: 30, to: 57, marks: 3, neg: 0.71,
        keys: "CDBBC CDCAB DAAAC BBDBC CBADB ABB" },
    ],
  },
  {
    exam: "acet", year: 2026, label: "jun", paper: "ACET June 2026",
    body: "Institute of Actuaries of India (IAI)", page: "https://www.actuariesindia.org/question-papers-solutions",
    keyName: "ACET June 2026 Solutions", keyHead: "ACET June 2026",
    minutes: 180, total: 100, msqPartial: false,
    scheme: "70 single-answer MCQs, 100 marks. Marks per question (1, 2 or 3) are printed beside each question in the paper. The paper prints no duration or negative-marking rule; the 3 hours and no negative marking come from IAI's ACET exam-structure page (checked 9 Dec 2026), which may describe the current exam rather than this sitting.",
    schemeSrc: "https://www.actuariesindia.org/acet-exam-structure",
    notes: ["Q50: the official solution names the answer in words (Science), not by letter; Science is option B in the paper."],
    // Sections and marks are cross-checked against pwa/papers/acet.js (subjects) below.
    sections: [
      { name: "Mathematics", type: "MCQ1", from: 1, to: 20, neg: 0,
        marks: "1,2,1,1,1,1,1,1,1,1,1,1,3,2,2,2,3,3,1,1", keys: "AACBA AACCB BBBAD ABAAC" },
      { name: "Statistics", type: "MCQ1", from: 21, to: 40, neg: 0,
        marks: "1,1,1,1,1,2,1,1,1,1,1,2,1,1,2,3,2,3,2,2", keys: "BCCBD ABAAA BBBBA BADAB" },
      { name: "Data Interpretation", type: "MCQ1", from: 41, to: 51, neg: 0,
        marks: "1,2,2,1,1,1,1,1,2,1,2", keys: "CADDC DCCCB B" },
      { name: "English", type: "MCQ1", from: 52, to: 62, neg: 0,
        marks: "1,2,1,1,1,2,1,1,2,2,1", keys: "BBCBA BBACA D" },
      { name: "Logical Reasoning", type: "MCQ1", from: 63, to: 70, neg: 0,
        marks: "2,1,2,1,1,1,1,1", keys: "ABBBC CAC" },
    ],
    // From the official IAI exam-structure page (checked CHECKED): 45 x 1 mark, 20 x 2 marks, 5 x 3 marks.
    markCounts: { 1: 45, 2: 20, 3: 5 },
  },
];

/* ---------- helpers ---------- */
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const num = s => /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;

function parseCsv(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const out = []; let cur = "", q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true; else if (c === ",") { out.push(cur); cur = ""; } else cur += c;
    }
    out.push(cur); rows.push(out);
  }
  const head = rows.shift();
  return rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

function loadPapers(id) {
  const f = path.join(APP, "pwa", "papers", `${id}.js`);
  const self = {};
  vm.runInNewContext(fs.readFileSync(f, "utf8"), { self }, { filename: f, timeout: 2000 });
  return self.PAPERS && self.PAPERS[id];
}

function parseKey(type, raw, where) {
  if (type === "MCQ1") {
    if (!/^[A-D]$/.test(raw)) fail(where, `MCQ1 key must be one letter A-D, got ${JSON.stringify(raw)}`);
    return raw;
  }
  if (type === "MCQM") {
    const alts = raw.split("|");
    for (const a of alts) {
      if (!/^A?B?C?D?$/.test(a) || !a) fail(where, `MCQM key must be sorted letters A-D, got ${JSON.stringify(a)}`);
    }
    if (new Set(alts).size !== alts.length) fail(where, "duplicate MCQM alternative");
    return alts;
  }
  if (type === "NUM") {
    return raw.split("|").map(a => {
      const m = a.match(/^(-?\d+(?:\.\d+)?)(?:-(-?\d+(?:\.\d+)?))?$/);
      if (!m) { fail(where, `NUM key must be a number or lo-hi range, got ${JSON.stringify(a)}`); return [NaN, NaN]; }
      const lo = num(m[1]), hi = m[2] != null ? num(m[2]) : lo;
      if (!(lo <= hi)) fail(where, `NUM range low > high: ${a}`);
      return [lo, hi];
    });
  }
  fail(where, `unknown type ${type}`);
  return null;
}

/* ---------- build ---------- */
const manifest = parseCsv(fs.readFileSync(MANIFEST, "utf8"));
const out = {};
const built = {};

for (const s of SRC) {
  const W = `${s.exam} ${s.paper}`;
  const rows = manifest.filter(r => r.id === s.exam && Number(r.year) === s.year && r.label === s.label);
  const qp = rows.filter(r => r.is_answer_key === "0"), ky = rows.filter(r => r.is_answer_key === "1");
  if (qp.length !== 1) fail(W, `expected 1 question-paper row in MANIFEST, found ${qp.length}`);
  if (ky.length !== 1) fail(W, `expected 1 answer-key row in MANIFEST, found ${ky.length}`);
  const pdf = qp[0] && qp[0].source_url, keyUrl = ky[0] && ky[0].source_url;
  for (const u of [pdf, keyUrl]) if (!u || !/^https:\/\/[^\s"<>]+$/.test(u)) fail(W, `bad official URL ${u}`);
  // The key must belong to the same paper: same exam, year and sitting label in MANIFEST, and the key's printed heading names it.
  if (!s.keyName.includes(s.keyHead) || !s.paper.startsWith(s.keyHead.split(" ")[0])) fail(W, "key heading does not match the paper");
  if (pdf && !pdf.includes(String(s.year))) fail(W, "paper URL does not name the year");
  if (keyUrl && !keyUrl.includes(String(s.year))) fail(W, "key URL does not name the year");

  const questions = [];
  const sections = [];
  let expect = 1;
  for (const sec of s.sections) {
    const keys = sec.type === "MCQ1" ? sec.keys.replace(/\s+/g, "").split("") : sec.keys.split(/[\s,]+/).filter(Boolean);
    const n = sec.to - sec.from + 1;
    if (sec.from !== expect) fail(W, `${sec.name} starts at Q${sec.from}, expected Q${expect}`);
    expect = sec.to + 1;
    if (keys.length !== n) fail(W, `${sec.name}: ${keys.length} keys for ${n} questions`);
    const marks = typeof sec.marks === "number" ? Array(n).fill(sec.marks) : String(sec.marks).split(",").map(Number);
    if (marks.length !== n) fail(W, `${sec.name}: ${marks.length} marks for ${n} questions`);
    for (let i = 0; i < n; i++) {
      const q = sec.from + i;
      if (!(marks[i] > 0)) fail(W, `Q${q}: marks must be > 0`);
      if (!(sec.neg >= 0)) fail(W, `Q${q}: neg must be >= 0`);
      questions.push({ q, type: sec.type, marks: marks[i], neg: sec.neg, key: parseKey(sec.type, keys[i], `${W} Q${q}`) });
    }
    sections.push({ name: sec.name, from: sec.from, to: sec.to });
  }
  const total = Math.round(questions.reduce((a, q) => a + q.marks * 100, 0)) / 100;
  if (total !== s.total) fail(W, `marks add up to ${total}, printed total is ${s.total}`);
  if (s.markCounts) for (const [m, c] of Object.entries(s.markCounts)) {
    const got = questions.filter(q => q.marks === Number(m)).length;
    if (got !== c) fail(W, `${got} questions of ${m} mark(s), official structure says ${c}`);
  }
  if (!(s.minutes > 0)) fail(W, "minutes missing");

  // Cross-check against the built past-paper data (count, type, marks per question).
  const P = loadPapers(s.exam);
  const pi = P ? P.papers.findIndex(p => p.y === s.year && p.url === pdf) : -1;
  if (pi < 0) fail(W, `paper ${pdf} not found in pwa/papers/${s.exam}.js`);
  else {
    const rowsQ = P.q.filter(r => r[0] === s.year && r[1] === pi && r[5] !== "DRAW");
    if (rowsQ.length !== questions.length) fail(W, `${questions.length} questions here, ${rowsQ.length} scorable in pwa/papers/${s.exam}.js`);
    for (const r of rowsQ) {
      const q = questions.find(x => String(x.q) === String(r[2]));
      if (!q) { fail(W, `Q${r[2]} missing`); continue; }
      if (q.marks !== r[4]) fail(W, `Q${q.q}: marks ${q.marks} here, ${r[4]} in built papers`);
      const t = r[5] === "PARA" || r[5] === "AR" ? "MCQ1" : r[5];
      if (q.type !== t) fail(W, `Q${q.q}: type ${q.type} here, ${r[5]} in built papers`);
      if (s.exam === "acet") {
        const sec = sections.find(x => q.q >= x.from && q.q <= x.to);
        if (P.subjects[r[3]].name !== sec.name) fail(W, `Q${q.q}: section ${sec.name}, built papers say ${P.subjects[r[3]].name}`);
      }
    }
  }

  (out[s.exam] = out[s.exam] || []).push({
    year: s.year, paper: s.paper, pdf, key: keyUrl, keyName: s.keyName, body: s.body, page: s.page,
    minutes: s.minutes, total: s.total, msqPartial: s.msqPartial, scheme: s.scheme, schemeSrc: s.schemeSrc,
    notes: s.notes, ck: CHECKED, sections, questions,
  });
  built[W] = questions.length;
}

for (const e of Object.keys(out)) out[e].sort((a, b) => b.year - a.year);

if (errors.length) {
  console.error(`make_mock: ${errors.length} problem(s); nothing written.`);
  for (const e of errors) console.error("  x " + e);
  process.exit(1);
}

const body = `/* Timed-mock data: official answer keys only (no question text). Built by exam-app/tools/make_mock.mjs: don't edit by hand. */
self.DD_MOCK = ${JSON.stringify(out)};
`;
if (body.length > 120000) { console.error("make_mock: output over 120 KB; nothing written."); process.exit(1); }
for (const [k, n] of Object.entries(built)) console.log(`  ok ${k}: ${n} questions`);
if (process.argv.includes("--check")) { console.log("make_mock: all checks passed (--check, not written)."); process.exit(0); }
fs.writeFileSync(OUT, body);
console.log(`make_mock: wrote ${path.relative(APP, OUT)} (${body.length} bytes).`);
