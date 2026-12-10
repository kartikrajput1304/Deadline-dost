// Tests for exam-app/pwa/mods/practice.js against the real shipped data (papers/*.js, boards/*.js).
// Usage: node exam-app/tools/test_practice.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
let fails = 0, passes = 0;
const ok = (c, msg) => { if (c) passes++; else { fails++; console.error("✗ " + msg); } };

// ---- load real data ----
const data = { self: {} }; vm.createContext(data);
const pIds = fs.readdirSync(path.join(PWA, "papers")).filter(f => f.endsWith(".js")).map(f => f.slice(0, -3));
const bIds = fs.readdirSync(path.join(PWA, "boards")).filter(f => f.endsWith(".js")).map(f => f.slice(0, -3));
for (const id of pIds) vm.runInContext(fs.readFileSync(path.join(PWA, "papers", id + ".js"), "utf8"), data);
for (const id of bIds) vm.runInContext(fs.readFileSync(path.join(PWA, "boards", id + ".js"), "utf8"), data);
const PAPERS = data.self.PAPERS, BOARDS = data.self.BOARDS;

// ---- load the module twice: bare (pure functions) and with a stub DD (sections) ----
const src = fs.readFileSync(path.join(PWA, "mods", "practice.js"), "utf8");
ok(src.length < 40 * 1024, `module is ${src.length} bytes (limit ~40 KB)`);
const bare = { self: {} }; vm.createContext(bare); vm.runInContext(src, bare);
const X = bare.self.DD_PRACTICE;
ok(X && typeof X.build === "function", "DD_PRACTICE exposed");

// ---- manifest matches the real files ----
ok(JSON.stringify(Object.keys(X.EXAMS).sort()) === JSON.stringify(pIds.slice().sort()), "EXAMS lists exactly the papers/*.js files");
for (const id of pIds) ok(JSON.stringify(X.EXAMS[id]) === JSON.stringify(PAPERS[id].subjects.map(s => s.name)), `EXAMS.${id} subject names match the data`);
const allEnt = new Set(pIds.flatMap(id => PAPERS[id].subjects.map(s => s.name)));
const covered = new Set(X.SUBJECTS.flatMap(s => s.e));
for (const n of allEnt) ok(covered.has(n), `entrance subject "${n}" belongs to a practice subject`);
for (const s of X.SUBJECTS) if (s.b) ok(bIds.includes(s.b), `board file boards/${s.b}.js exists`);
for (const id of bIds) ok(X.SUBJECTS.some(s => s.b === id), `board subject ${id} is offered`);

// ---- key rule agrees with every P.boards link ----
for (const id of pIds) for (const [k, v] of Object.entries(PAPERS[id].boards || {})) ok(X.bKey(v[0], v[1]) === k, `${id}: bKey(${v}) = ${k}`);

// ---- the join overlap rests on: P12-n etc. names the same chapter on both sides ----
for (const id of pIds) for (const [k, [b, n]] of Object.entries(PAPERS[id].boards || {})) {
  const norm = x => String(x).toLowerCase().replace(/&/g, "and").replace(/\s+/g, " ").trim();
  ok(norm(PAPERS[id].chapters[k]) === norm(BOARDS[b].chapters[n]), `${id}: ${k} "${PAPERS[id].chapters[k]}" = ${b} ch ${n} "${BOARDS[b].chapters[n]}"`);
}

// ---- build(): every row is real data; counts add up ----
for (const s of X.SUBJECTS) {
  const M = X.build(s, PAPERS, BOARDS);
  const chKeys = new Set(M.chapters.map(c => c.k));
  ok(M.rows.every(r => chKeys.has(r.k)), `${s.id}: every row has a listed chapter`);
  ok(M.chapters.reduce((a, c) => a + c.qn, 0) === M.rows.length, `${s.id}: chapter counts sum to rows`);
  // entrance rows = data rows of that subject with a chapter
  let ent = 0; for (const id of X.examsFor(s)) { const P = PAPERS[id]; ent += P.q.filter(r => s.e.includes(P.subjects[r[3]].name) && r[6]).length; }
  ok(M.rows.filter(r => r.ex !== "cbse").length === ent, `${s.id}: entrance rows ${ent}`);
  if (s.b) { const B = BOARDS[s.b]; const n = B.q.filter(r => r[7] > 0).length + B.q.filter(r => r[11] > 0 && r[12] >= 0).length;
    ok(M.rows.filter(r => r.ex === "cbse").length === n, `${s.id}: board rows ${n}`); }
  // gists come only from the data
  ok(M.rows.every(r => typeof r.g === "string" && r.g.length > 0), `${s.id}: every row has a gist from the data`);
  ok(M.rows.filter(r => r.ex !== "cbse").every(r => !r.u || r.u.startsWith("https://")), `${s.id}: paper links are https`);
}
// a board OR row shows the OR family name, never the other chapter's gist
{ const s = X.SUBJECTS.find(x => x.id === "maths"), B = BOARDS.maths, M = X.build(s, PAPERS, BOARDS);
  const r = B.q.find(r => r[11] > 0 && r[12] >= 0 && r[11] !== r[7]);
  const orRow = M.rows.find(x => x.or && x.k === X.bKey("maths", r[11]) && x.pk === `cbse:${r[0]}:${r[1]}:${r[2]}` && x.q === String(r[3]));
  ok(orRow && orRow.g === B.fams[r[12]] && orRow.g !== r[9], "OR row uses fams[r[12]]"); }
// physics: P12-1 unifies board ch 1 and entrance questions
{ const s = X.SUBJECTS.find(x => x.id === "physics"), M = X.build(s, PAPERS, BOARDS);
  const c = M.chapters.find(c => c.k === "P12-1");
  ok(c && c.g === "b" && c.bch === 1, "P12-1 is board chapter 1");
  const rows = X.chapterRows(M, "P12-1", {});
  ok(rows.some(r => r.ex === "cbse") && rows.some(r => r.ex === "jeemain"), "P12-1 has board and JEE Main questions");
  ok(rows.every((r, i) => !i || rows[i - 1].y >= r.y), "chapter rows newest first");
  const f = X.chapterRows(M, "P12-1", { ex: "jeemain", y1: 2026, y2: 2026 });
  ok(f.length > 0 && f.every(r => r.ex === "jeemain" && r.y === 2026), "exam + year filters");
  const t = rows[0].t, ft = X.chapterRows(M, "P12-1", { ty: t });
  ok(ft.length > 0 && ft.every(r => r.t === t), "type filter");
  ok(M.chapters.findIndex(c => c.g === "11") > M.chapters.findIndex(c => c.g === "b"), "board chapters listed first"); }
// missing files: board missing still works from entrance data; nothing loaded -> empty
{ const s = X.SUBJECTS.find(x => x.id === "physics");
  const M = X.build(s, { jeemain: PAPERS.jeemain }, {});
  ok(M.rows.length > 0 && M.rows.every(r => r.ex === "jeemain") && M.chapters.find(c => c.k === "P12-1").g === "b", "board file missing: entrance only, P12 still grouped as board chapter");
  ok(X.build(s, {}, {}).rows.length === 0, "nothing loaded: empty model");
  const O = X.overlap(s, { jeemain: PAPERS.jeemain }, {});
  ok(O && !O.board && O.rows.length > 0, "overlap without board file uses entrance board links"); }

// ---- topTopics: distinct-paper counts equal the data's own per-exam counts ----
for (const id of pIds) {
  const P = PAPERS[id];
  for (const sname of new Set(P.subjects.map(x => x.name))) {
    const s = X.SUBJECTS.find(x => x.e.includes(sname));
    const R = X.topTopics(s, { [id]: P }, {}, 100000).entrance;
    const subIdx = new Set(P.subjects.map((x, i) => s.e.includes(x.name) ? i : -1).filter(i => i >= 0)); // practice subject may merge names
    const want = new Map();
    // Same name twice in one exam (e.g. jeep2 "Government schemes" under two chapters) is one topic: count the union of papers.
    const dup = {}; P.topics.forEach(t => { const k = t.name.trim().toLowerCase(); dup[k] = (dup[k] || 0) + 1; });
    P.topics.forEach((t, i) => { if (!P.q.some(r => r[7] === i && subIdx.has(r[3]))) return; const k = t.name.trim().toLowerCase();
      want.set(k, dup[k] === 1 ? t.papers : new Set(P.q.filter(r => subIdx.has(r[3]) && r[7] >= 0 && P.topics[r[7]].name.trim().toLowerCase() === k).map(r => r[1])).size); });
    let good = true;
    for (const t of R.top) if (want.get(t.name.trim().toLowerCase()) !== t.papers) { good = false; console.error(`  ${id}/${sname}: ${t.name} ${t.papers} vs ${want.get(t.name.trim().toLowerCase())}`); }
    ok(good && R.top.length === want.size, `${id}/${sname}: topic paper counts match P.topics`);
    ok(R.n === new Set(P.q.filter(r => subIdx.has(r[3])).map(r => r[1])).size, `${id}/${sname}: N papers`);
  }
}
for (const b of bIds) {
  const s = X.SUBJECTS.find(x => x.b === b), B = BOARDS[b];
  const R = X.topTopics(s, {}, BOARDS, 100000).board;
  ok(R.n === B.rankPapers, `${b}: N board papers = rankPapers (${R.n})`);
  let good = true; for (const t of R.top) { const bt = B.topics.find(x => x.name === t.name); if (!bt || bt.recent !== t.papers) { good = false; console.error(`  ${b}: ${t.name} ${t.papers} vs ${bt && bt.recent}`); } }
  ok(good && R.total === B.topics.filter(x => x.recent > 0).length, `${b}: board topic counts match B.topics[].recent (the Boards tab ranking)`);
}
{ const s = X.SUBJECTS.find(x => x.id === "maths"), R = X.topTopics(s, PAPERS, BOARDS, 15);
  ok(R.entrance.top.length === 15 && R.board.top.length === 15, "top 15 each");
  ok(R.entrance.top.every((t, i, a) => !i || a[i - 1].papers >= t.papers), "sorted by papers");
  ok(R.entrance.exams.length === X.examsFor(s).length, "maths: all 8 exams counted");
  console.log(`  maths top entrance topic: ${R.entrance.top[0].name} (${R.entrance.top[0].papers}/${R.entrance.n}, ${R.entrance.y1}–${R.entrance.y2})`); }

// ---- overlap ----
{ const s = X.SUBJECTS.find(x => x.id === "physics"), O = X.overlap(s, PAPERS, BOARDS);
  ok(O.rows.length === Object.keys(BOARDS.physics.chapters).filter(n => +n > 0).length, "physics overlap has every board chapter");
  ok(!O.exams.includes("cmi") && O.exams.includes("jeemain"), "overlap lists only exams with the subject");
  const r1 = O.rows.find(r => r.n === 1), want = PAPERS.jeemain.q.filter(r => r[6] === "P12-1").length;
  ok((r1.ex.find(x => x[0] === "jeemain") || [])[1] === want, `P12-1 JEE Main count ${want}`);
  ok(r1.board === BOARDS.physics.q.filter(r => r[7] === 1).length, "P12-1 board count");
  ok(O.c11.length > 0, "Class 11 counts present");
  ok(X.overlap(X.SUBJECTS.find(x => x.id === "history"), PAPERS, BOARDS) === null, "no overlap for unmapped subjects"); }

// ---- sections render in every state, with a stub DD ----
const secs = {}, acts = {}, store = {};
let loads = [], renders = 0;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sb = { self: {}, console };
sb.self.DD = { esc, safeUrl: u => /^https:\/\//.test(u || "") ? u : "", t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? String(v[x]) : m) : fb,
  get: (k, d) => k in store ? store[k] : d, set: (k, v) => { ok(/^ea-[a-z0-9-]{1,30}$/.test(k), "storage key " + k); store[k] = v; },
  section: (w, d) => { ok(w === "study", "section in study"); secs[d.id] = d; }, on: (a, f) => { acts[a] = f; }, render: () => { renders++; }, view: () => "boards",
  load: s => { loads.push(s); return Promise.resolve(); } };
vm.createContext(sb); vm.runInContext(src, sb);
ok(["prac-chapter", "prac-top", "prac-overlap"].every(id => secs[id]), "three sections registered");
for (const id in secs) { const h = secs[id].html({ where: "study" }); ok(h && h.includes("Pick a subject"), `${id}: no subject -> picker`); }
ok(loads.length === 0, "html() starts no load");
// fake DOM for after(): a select change picks physics, which starts loading
const mkSel = (key, val) => { const l = {}; return { dataset: { prac: key }, value: val, addEventListener: (e, f) => { l[e] = f; }, fire: () => l.change() }; };
let sel = mkSel("sub", "physics");
const root = { closest: () => ({ open: false, addEventListener() {} }), querySelectorAll: () => [sel] };
secs["prac-chapter"].after(root); sel.fire();
ok(loads.includes("boards/physics.js") && loads.includes("papers/jeemain.js") && !loads.includes("papers/cmi.js"), "picking Physics loads only its files");
ok(secs["prac-chapter"].html({}).includes("Loading"), "loading state");
await new Promise(r => setTimeout(r, 0)); await new Promise(r => setTimeout(r, 0));
// the stub load put nothing in self.PAPERS, so every file failed: failed state must render, not throw
let h = secs["prac-chapter"].html({}); ok(h.includes("Couldn&#39;t load") && h.includes('data-dd="prac-retry"'), "failed state shown"); if (!h.includes("Couldn&#39;t load") && h.includes('data-dd="prac-retry"')) console.error(h.slice(-300));
ok(renders > 0, "re-render after load settles");
// now give the sandbox real data (with a hostile gist) and pick a chapter
sb.self.PAPERS = JSON.parse(JSON.stringify(PAPERS)); sb.self.BOARDS = JSON.parse(JSON.stringify(BOARDS));
const evil = sb.self.PAPERS.jeemain.q.find(r => r[6] === "P12-1" && r[0] === 2026); evil[8] = "<img src=x onerror=alert(1)>";
store["ea-prac-sub"] = "physics";
// fresh module instance so load state starts clean and reads the saved subject
const sb2 = { self: { PAPERS: sb.self.PAPERS, BOARDS: sb.self.BOARDS, DD: sb.self.DD }, console }; vm.createContext(sb2);
for (const k in secs) delete secs[k];
vm.runInContext(src, sb2);
h = secs["prac-chapter"].html({}); ok(h.includes("Electric Charges"), "loaded: chapter list");
sel = mkSel("ch", "P12-1"); secs["prac-chapter"].after({ closest: () => null, querySelectorAll: () => [sel] }); sel.fire();
h = secs["prac-chapter"].html({});
ok(h.includes("JEE Main") && h.includes("CBSE board") && h.includes('target="_blank" rel="noopener"'), "list shows exams and official links");
ok(/Show \d+ more/.test(h), "long list is capped");
ok(h.includes("Official paper (PDF)") && h.includes("Official papers (ZIP)"), "link labels follow the file type");
ok(!/(^|[^0-9.])1 marks/.test(h), "singular mark");
sel = mkSel("ex", "jeemain"); secs["prac-chapter"].after({ closest: () => null, querySelectorAll: () => [sel] }); sel.fire();
h = secs["prac-chapter"].html({});
ok(!h.includes("<img") && h.includes("&lt;img"), "gist is escaped");
h = secs["prac-top"].html({}); ok(h.includes("official papers") && h.includes("not a prediction") && h.includes("Entrance exams") && h.includes("CBSE board papers"), "topics labelled");
h = secs["prac-overlap"].html({}); ok(h.includes("Asked in") && h.includes("Class 11"), "overlap renders");

console.log(fails ? `✗ ${fails} failed, ${passes} passed` : `✓ all ${passes} checks passed`);
process.exit(fails ? 1 : 0);
