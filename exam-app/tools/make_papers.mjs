// Builds the "Past papers" section data for entrance exams: exam-app/pwa/papers/<id>.js
// from exam-app/research/exam-papers/<id>/{meta.json, parts/*.tsv, parts/*-papers.tsv} and the shared chapters.json.
// Run:  node exam-app/tools/make_papers.mjs            (all exams with a meta.json)
//       node exam-app/tools/make_papers.mjs jeeadv     (one exam)
// It refuses to write an exam whose data fails the checks below. Node built-ins only.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RES = path.join(HERE, "..", "research", "exam-papers");
const OUT = path.join(HERE, "..", "pwa", "papers");
const COLS = ["year", "paper", "source", "q_no", "subject", "section", "marks", "neg", "type", "chapter", "concept", "gist", "nature", "flag"];
// optional 8th column marks_offered: for papers with a choice of questions (sum of every question printed, more than printed_max)
const PCOLS = ["year", "paper", "date", "printed_max", "n_questions", "file", "source_url", "marks_offered"];
const TYPES = { MCQ1: "Single-correct MCQ", MCQM: "One or more correct", NUM: "Numerical answer", MATCH: "Matching / list", PARA: "Paragraph-based", AR: "Statement / assertion", SHORT: "Short answer", DESC: "Written answer / proof", DRAW: "Drawing / sketching" };
const SUBJ = { Physics: "P", Chemistry: "C", Mathematics: "M", Biology: "B" }; // other subjects: any subject named in chapters.json
const BOARD = { P: "physics", C: "chemistry", M: "maths", B: "biology" }; // Class 12 chapters link to the Boards tab
const GIST_MAX = 160;
const CHAPTERS = JSON.parse(fs.readFileSync(path.join(RES, "chapters.json"), "utf8"));
const xPre = sub => SUBJ[sub] || sub.replace(/[^A-Za-z0-9]+/g, "");

// Optional shared topic map (all exams): subject, concept as written in parts, standard topic for the "repeated topics" list.
const TOPIC_FILE = path.join(RES, "topics.tsv");
const TOPICS = new Map();
if (fs.existsSync(TOPIC_FILE)) for (const l of fs.readFileSync(TOPIC_FILE, "utf8").replace(/^\uFEFF/, "").replace(/\r/g, "").split("\n").slice(1)) {
  const [sub, concept, topic] = l.split("\t").map(x => (x || "").trim());
  if (sub && concept && topic) TOPICS.set(sub + "|" + concept.toLowerCase().replace(/\s+/g, " "), topic);
}
const r1 = n => Math.round(n * 10) / 10;
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const trimGist = s => { s = String(s || "").replace(/\s+/g, " ").trim(); if (s.length <= GIST_MAX) return s; const cut = s.slice(0, GIST_MAX); return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\-–(]+$/, "") + "…"; };
const readTsv = (f, cols, errs) => {
  const lines = fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "").replace(/\r/g, "").split("\n").filter(l => l.trim());
  const head = lines[0].split("\t").map(s => s.trim());
  cols.forEach((c, i) => { if (head[i] !== c && !(c === "marks_offered" && head[i] === undefined)) errs.push(`${path.basename(f)}: column ${i + 1} should be "${c}", is "${head[i]}"`); });
  return lines.slice(1).map((l, n) => { const v = l.split("\t"); return { ...Object.fromEntries(cols.map((c, i) => [c, (v[i] || "").trim()])), _at: `${path.basename(f)} row ${n + 2}` }; });
};

function build(id) {
  const dir = path.join(RES, id), errs = [], warns = [];
  const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
  const pdir = path.join(dir, "parts");
  const files = fs.existsSync(pdir) ? fs.readdirSync(pdir) : [];
  const qf = files.filter(f => f.endsWith(".tsv") && !f.endsWith("-papers.tsv")), pf = files.filter(f => f.endsWith("-papers.tsv"));
  if (!qf.length || !pf.length) return { errs: ["no parts/*.tsv yet"] };
  const rows = qf.flatMap(f => readTsv(path.join(pdir, f), COLS, errs));
  const plist = pf.flatMap(f => readTsv(path.join(pdir, f), PCOLS, errs));
  if (errs.length) return { errs };
  // meta.skipYears: years tabulated but kept out of the app (e.g. marking scheme not confirmed yet)
  // meta.skipPapers: ["year|paper"] kept out (e.g. the official PDF is missing most question images)
  const skip = new Set((meta.skipYears || []).map(Number)), skipP = new Set(meta.skipPapers || []);
  const keep = o => !skip.has(+o.year) && !skipP.has(`${+o.year}|${o.paper}`);
  if (skip.size || skipP.size) { for (const a of [rows, plist]) a.splice(0, a.length, ...a.filter(keep)); }

  // papers
  const papers = [], pkey = new Map();
  for (const p of plist) {
    const k = `${+p.year}|${p.paper}`;
    if (pkey.has(k)) { errs.push(`${p._at}: paper ${k} listed twice`); continue; }
    if (!/^https:\/\//.test(p.source_url) || !(meta.domains || []).some(d => new URL(p.source_url).hostname.endsWith(d))) errs.push(`${p._at}: source_url must be https on ${meta.domains}`);
    pkey.set(k, papers.length);
    papers.push({ y: +p.year, p: p.paper, date: p.date, max: +p.printed_max, offer: +p.marks_offered || 0, n: +p.n_questions, url: p.source_url, sum: 0, cnt: 0, subs: new Set() });
  }
  // chapters actually used ("X:" topics become extra chapters of their subject)
  const chap = {}, chSub = {};
  const subs = [];
  for (const o of rows) {
    o.year = +o.year; o.marks = +o.marks; o.neg = +o.neg || 0;
    const k = `${o.year}|${o.paper}`, pi = pkey.get(k);
    if (pi === undefined) { errs.push(`${o._at}: paper ${k} not in the papers list`); continue; }
    o.pi = pi; papers[pi].sum += o.marks; papers[pi].cnt++; papers[pi].subs.add(o.subject);
    if (!SUBJ[o.subject] && !CHAPTERS[o.subject]) errs.push(`${o._at}: unknown subject "${o.subject}" (not in chapters.json)`);
    if (!(o.marks > 0)) errs.push(`${o._at}: marks missing`);
    if (!TYPES[o.type]) errs.push(`${o._at}: unknown type "${o.type}"`);
    if (!o.gist) errs.push(`${o._at}: empty gist`);
    const ch = o.chapter;
    if (/^X:/.test(ch)) { const key = `${xPre(o.subject)}X-${norm(ch.slice(2)).replace(/ /g, "-")}`; chap[key] = ch.slice(2).trim(); chSub[key] = o.subject; o.ch = key; }
    else if (ch === "0" || !ch) { o.ch = ""; warns.push(`${o._at}: no chapter`); }
    else if (CHAPTERS[o.subject] && CHAPTERS[o.subject][ch]) { chap[ch] = CHAPTERS[o.subject][ch]; chSub[ch] = o.subject; o.ch = ch; }
    else { errs.push(`${o._at}: chapter "${ch}" not in chapters.json for ${o.subject}`); }
    if (!subs.includes(o.subject)) subs.push(o.subject);
  }
  for (const p of papers) {
    if (p.offer) { if (p.sum !== p.offer || p.offer < p.max) errs.push(`${p.y} ${p.p}: marks add up to ${p.sum}, marks_offered ${p.offer}, printed max ${p.max}`); }
    else if (p.sum !== p.max) errs.push(`${p.y} ${p.p}: marks add up to ${p.sum}, printed max ${p.max}`);
    if (p.cnt !== p.n) errs.push(`${p.y} ${p.p}: ${p.cnt} rows, paper has ${p.n} questions`);
  }
  if (errs.length) return { errs, warns };

  const years = [...new Set(papers.map(p => p.y))].sort();
  const nY = Object.fromEntries(years.map(y => [y, papers.filter(p => p.y === y).length]));
  const DEF = ["Physics", "Chemistry", "Mathematics", "Biology"];
  const subOrder = [...(meta.subjects || []).filter(s => subs.includes(s)), ...DEF.filter(s => subs.includes(s) && !(meta.subjects || []).includes(s)), ...subs.filter(s => !DEF.includes(s) && !(meta.subjects || []).includes(s))];
  // Averages are per paper that carries the subject (NDA: Maths paper vs GAT paper; CA: one subject per paper; WBJEE: Maths vs Phy-Chem)
  const withSub = (y, s) => papers.filter(p => p.y === y && p.subs.has(s));
  const perPaper = (s, pred) => Object.fromEntries(years.map(y => { const n = withSub(y, s).length; return [y, n ? r1(rows.filter(o => o.year === y && pred(o)).reduce((a, o) => a + o.marks, 0) / n) : 0]; }));
  const subjects = subOrder.map(s => ({ name: s, avg: perPaper(s, o => o.subject === s),
    of: Object.fromEntries(years.map(y => { const ps = withSub(y, s); return [y, ps.length ? Math.round(ps.reduce((a, p) => a + (p.offer || p.max), 0) / ps.length) : 0]; })) }));
  const chKeys = Object.keys(chap).sort((a, b) => subOrder.indexOf(chSub[a]) - subOrder.indexOf(chSub[b]) || (a.includes("X") - b.includes("X")) || a.localeCompare(b, "en", { numeric: true }));
  const chAvg = Object.fromEntries(chKeys.map(k => [k, perPaper(chSub[k], o => o.ch === k)]));
  // topics: same concept label (normalised) across papers
  const tmap = new Map(); let unmapped = 0;
  for (const o of rows) {
    if (!o.ch) continue; // unreadable or no chapter: kept in subject totals, not in topics
    const std = TOPICS.get(o.subject + "|" + String(o.concept).toLowerCase().replace(/\s+/g, " "));
    if (TOPICS.size && !std) unmapped++;
    const label = std || o.concept, k = o.subject + "|" + (norm(label) || "other"); let t = tmap.get(k);
    if (!t) { t = { labels: {}, chs: {}, papers: new Set(), marks: 0, sub: o.subject }; tmap.set(k, t); }
    t.labels[label] = (t.labels[label] || 0) + 1; t.chs[o.ch] = (t.chs[o.ch] || 0) + 1; t.papers.add(o.pi); t.marks += o.marks; o.tk = k;
  }
  if (unmapped) warns.push(`${unmapped} question(s) have no entry in topics.tsv`);
  const top = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1])[0][0];
  const tkeys = [...tmap.keys()];
  const topics = tkeys.map(k => { const t = tmap.get(k); const of = papers.filter(p => p.subs.has(t.sub)).length; return { name: top(t.labels), ch: top(t.chs), papers: t.papers.size, of, avg: r1(t.marks / (of || 1)) }; });
  const types = Object.fromEntries(Object.keys(TYPES).map(t => [t, rows.filter(o => o.type === t).length]).filter(([, n]) => n));
  const neg = [...new Set(rows.map(o => o.neg))].some(n => n > 0);
  const out = {
    id, name: meta.name, checked: meta.checked, note: meta.note || "", page: meta.page, offer: papers.some(p => p.offer), split: papers.some(p => p.subs.size < subOrder.length), years, nY,
    papers: papers.map(p => ({ y: p.y, p: p.p, date: p.date, max: p.max, offer: p.offer || undefined, n: p.n, url: p.url })),
    subjects, chapters: Object.fromEntries(chKeys.map(k => [k, chap[k]])), chSub: Object.fromEntries(chKeys.map(k => [k, chSub[k]])),
    boards: Object.fromEntries(chKeys.filter(k => /^[PCMB]12-\d+$/.test(k)).map(k => [k, [BOARD[k[0]], +k.split("-")[1]]])),
    chAvg, topics, types: TYPES, typeN: types, neg, negSome: neg && papers.some((p, i) => !rows.some(o => o.pi === i && o.neg > 0)),
    // [year, paper index, q no, subject, marks, type, chapter key, topic index, gist]
    q: rows.map(o => [o.year, o.pi, o.q_no, subOrder.indexOf(o.subject), o.marks, o.type, o.ch, tkeys.indexOf(o.tk), trimGist(o.gist)])
  };
  return { out, warns, errs: [] };
}

const only = process.argv[2];
const ids = fs.readdirSync(RES, { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(path.join(RES, d.name, "meta.json")) && (!only || d.name === only)).map(d => d.name);
if (!ids.length) { console.error("No exam folders with meta.json" + (only ? ` for "${only}"` : "")); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
for (const id of ids) {
  const { out, warns = [], errs } = build(id);
  warns.slice(0, 6).forEach(w => console.warn(`  warn ${id}: ${w}`)); if (warns.length > 6) console.warn(`  warn ${id}: …and ${warns.length - 6} more`);
  if (errs.length) { bad++; console.error(`✗ ${id}: ${errs.length} problem(s), not written`); errs.slice(0, 20).forEach(e => console.error("   " + e)); continue; }
  const js = `/* Past-paper data for ${out.name}. Built by exam-app/tools/make_papers.mjs: don't edit by hand. */\nself.PAPERS = self.PAPERS || {};\nself.PAPERS[${JSON.stringify(id)}] = ${JSON.stringify(out)};\n`;
  fs.writeFileSync(path.join(OUT, `${id}.js`), js);
  console.log(`✓ ${id}: ${out.q.length} questions, ${out.papers.length} papers, ${out.topics.length} topics, ${(js.length / 1024).toFixed(0)} KB`);
}
process.exit(bad ? 1 : 0);
