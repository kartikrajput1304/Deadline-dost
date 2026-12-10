// Tests for Phase 8 (parents, schools and sharing): mods/parents.js, mods/school.js, the planner's printable week
// (mods/planner.js weekSheet) and the static pages make_pages.mjs writes (widget/index.html, sd/index.html).
// Loads the real data.js, kit.js and paths-data.js into node:vm with a stub DD. Fixed today: 2026-12-11.
// Usage: node exam-app/tools/test_parents_school.mjs   (run tools/make_pages.mjs first so the pages are current)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const TODAY = "2026-12-11";
let pass = 0, fail = 0;
const ok = (cond, msg, info = "") => { if (cond) pass++; else { fail++; console.log("  FAIL " + msg + (info ? " :: " + String(info).slice(0, 300) : "")); } };
const read = f => fs.readFileSync(path.join(PWA, f), "utf8");

/* ---------- a stub DD built from the real data, like index.html's ---------- */
function makeApp({ follows = [], flags = [], store = {}, lang = "en" } = {}) {
  const reg = { guide: [], study: [], sheet: [], examsTop: [] }, on = {};
  const self = {};
  const ctx = vm.createContext({ self, console, setTimeout, Promise, URL, URLSearchParams });
  vm.runInContext(read("data.js"), ctx, { filename: "data.js" });
  const E = self.EXAMS, byId = Object.fromEntries(E.map(x => [x.id, x]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fmt = s => `${+s.slice(8)} ${MON[+s.slice(5, 7) - 1]} ${s.slice(0, 4)}`;
  const events = x => x.ev.map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] }));
  const endOf = e => e.b || e.a, sortDay = e => e.a >= TODAY ? e.a : endOf(e);
  const upcoming = ids => { const out = []; for (const x of E) { if (ids && !ids.has(x.id)) continue; for (const e of events(x)) if (e.a && endOf(e) >= TODAY) out.push({ x, e }); } return out.sort((p, q) => sortDay(p.e).localeCompare(sortDay(q.e))); };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const st = { ...store }, loads = [];
  self.DD = {
    v: 1, esc, safeUrl: u => typeof u === "string" && u.startsWith("https://") ? u : "", fmt, short: s => fmt(s).replace(/ \d{4}$/, ""), TODAY, isDate: v => /^\d{4}-\d{2}-\d{2}$/.test(v),
    days: s => 0, stTag: s => `<span class="st ${s}">${{ o: "Official", r: "Reported", e: "Expected" }[s]}</span>`, kindLabel: k => k.startsWith("exam") ? "Exam" : k.startsWith("result") ? "Result" : "Notice",
    exams: E, byId, cats: self.CATS, events, upcoming, follows: () => follows.slice(), isFollowed: id => follows.includes(id),
    get: (k, d) => k in st ? JSON.parse(st[k]) : d, set: (k, v) => { st[k] = JSON.stringify(v); }, toast() {}, render() {}, go() {}, openExam() {}, view: () => "guide",
    t: (k, fb, vars) => vars ? String(fb).replace(/\{(\w+)\}/g, (m, n) => n in vars ? String(vars[n]) : m) : fb, lang: () => lang, strings() {},
    flag: f => flags.includes(f), load: src => { loads.push(src); return Promise.resolve(); },
    fact: (f, show) => !f || f.v == null ? "Not on file yet." : f.st !== "o" ? "Not confirmed yet." : `${show ? show(f.v) : esc(f.v)} <a href="${f.src}" target="_blank" rel="noopener">Source ↗</a>`,
    section: (where, d) => reg[where].push(d), on: (a, fn) => { on[a] = fn; },
  };
  for (const f of ["mods/kit.js", "mods/paths-data.js", "mods/planner.js", "mods/parents.js", "mods/school.js"]) vm.runInContext(read(f), ctx, { filename: f });
  const sec = id => [...reg.guide, ...reg.study, ...reg.sheet].find(d => d.id === id);
  return { self, reg, on, st, sec, E, byId, events, loads, ctx };
}
const visible = (d, flags) => !d.gated || flags.includes(d.gated);
// The app's own HTML safety rules (as tools/test_qaa_modules.mjs).
function htmlProblems(h) {
  const p = [], text = h.replace(/<[^>]+>/g, " ");
  if (/\bundefined\b|\bNaN\b|\[object Object\]|Infinity/.test(text)) p.push("undefined/NaN");
  if (/<script/i.test(h)) p.push("script tag");
  if (/\son[a-z]+\s*=/i.test(h)) p.push("inline handler");
  for (const m of h.matchAll(/<a\s[^>]*>/g)) { const a = m[0], href = (a.match(/href="([^"]*)"/) || [])[1] || "";
    if (href.startsWith("#")) { if (!/^#(guide|boards|exam)\/[a-z0-9-]+$/.test(href)) p.push("odd link " + href); continue; }
    if (!href.startsWith("https://")) p.push("non-https link " + href); else if (!/target="_blank"/.test(a) || !/rel="[^"]*noopener/.test(a)) p.push("no _blank/noopener " + href); }
  return p;
}

const A = makeApp(), S = A.self.DD_SCHOOL, K = A.self.DD_KIT, PAR = A.self.DD_PARENTS, PLAN = A.self.DD_PLAN;
const MINE = ["parents-month", "parents-counsel", "parents-attend", "share-short", "share-wall", "school-poster", "school-onepager", "school-share", "school-slides", "school-widget"];

/* ---------- 1. gating ---------- */
ok(A.sec("parents-counsel")?.gated === "f175", "G01 parents-counsel is gated f175", A.sec("parents-counsel")?.gated);
ok(A.sec("parents-attend")?.gated === "f178", "G02 parents-attend is gated f178", A.sec("parents-attend")?.gated);
ok(K.gateOk("f175") && K.gateOk("f178"), "G03 f175 and f178 are known kit gates");
for (const id of MINE.filter(i => !["parents-counsel", "parents-attend"].includes(i))) ok(A.sec(id) && !A.sec(id).gated, `G04 ${id} is registered and open`);
ok(A.sec("school-sub") && A.reg.sheet.includes(A.sec("school-sub")) && !A.sec("school-sub").gated, "G05 school-sub is an open exam-sheet section");
{ const log = fs.readFileSync(path.join(PWA, "..", "..", "design", "REVIEW-LOG.md"), "utf8");
  ok(/\| 175 \|[^\n]*`f175`[^\n]*\| built, not reviewed \|/.test(log) && /\| 178 \|[^\n]*`f178`[^\n]*\| built, not reviewed \|/.test(log), "G06 REVIEW-LOG rows 175 and 178 say built, not reviewed"); }
{ const html = read("index.html"), M = vm.runInNewContext("(" + html.match(/const MODS = (\{[\s\S]*?\});/)[1] + ")");
  ok(M.guide.includes("mods/parents.js") && M.guide.includes("mods/school.js") && !M.boot.includes("mods/school.js"), "G07 parents.js and school.js load with the Guide group"); }

/* ---------- 2. every section renders safely, with no follows and with follows ---------- */
for (const [label, app, flags] of [["no follows", A, []], ["3 follows + flags", makeApp({ follows: ["jeemain", "neet", "cbse12"], flags: ["f175", "f178"] }), ["f175", "f178"]],
  ["Hindi", makeApp({ follows: ["jeemain", "cuet"], lang: "hi" }), []]]) {
  for (const id of MINE) {
    const d = app.sec(id); if (!visible(d, flags)) continue;
    let h = ""; try { h = d.html({ where: "guide" }); } catch (e) { h = "THROW " + e.message; }
    ok(typeof h === "string" && h.trim() && !htmlProblems(h).length, `R01 ${id} renders safely (${label})`, htmlProblems(h).join(",") || h.slice(0, 120));
  }
}
{ const bad = []; for (const x of A.E) { const h = A.sec("school-sub").html({ x, id: x.id, where: "sheet" }); if (typeof h !== "string" || htmlProblems(h).length) bad.push(x.id + ":" + htmlProblems(h)[0]); }
  ok(!bad.length, "R02 school-sub renders safely for every exam", bad.slice(0, 3).join(" | ")); }

/* ---------- 3. 174 calendar subscription ---------- */
{ const withFeed = A.E.filter(x => K.ics.examEvents(x, A.events(x)).length), without = A.E.filter(x => !K.ics.examEvents(x, A.events(x)).length);
  const x = withFeed[0], h = A.sec("school-sub").html({ x, id: x.id, where: "sheet" });
  ok(h.includes(`href="https://deadlinedost.netlify.app/exam/${x.id}/dates.ics"`), "C01 sheet links the exam's dates.ics over https", x.id);
  ok(h.includes(`data-dd="school-webcal" data-id="${x.id}"`) && !/href="webcal:/.test(h), "C02 webcal:// is a button, never an href");
  ok(/Google Calendar/.test(h) && /iPhone/.test(h), "C03 how-to text for Google Calendar and iPhone");
  ok(fs.existsSync(path.join(PWA, "exam", x.id, "dates.ics")), "C04 the linked dates.ics file exists (make_pages)");
  ok(!without.length || without.every(y => A.sec("school-sub").html({ x: y, id: y.id, where: "sheet" }) === ""), "C05 hidden for exams with no Official/Reported dates", without.map(y => y.id).join(",")); }

/* ---------- 4. print output via the kit (F4) ---------- */
// A tiny fake DOM: enough for K.print to clone a section into #kit-print and call window.print().
class El {
  constructor(tag, attrs = {}, kids = []) { this.tagName = tag; this.attrs = { ...attrs }; this.children = kids; this.textContent = ""; this.className = ""; this.classList = { set: new Set(), add: c => this.classList.set.add(c), remove: c => this.classList.set.delete(c) }; }
  get id() { return this.attrs.id || ""; } set id(v) { this.attrs.id = v; }
  setAttribute(k, v) { this.attrs[k] = String(v); } removeAttribute(k) { delete this.attrs[k]; } getAttribute(k) { return this.attrs[k] ?? null; }
  appendChild(c) { this.children.push(c); c.parent = this; return c; } remove() { if (this.parent) this.parent.children = this.parent.children.filter(c => c !== this); }
  cloneNode() { const c = new El(this.tagName, this.attrs, this.children.map(k => k.cloneNode())); c.textContent = this.textContent; return c; }
  all() { return this.children.flatMap(c => [c, ...c.all()]); }
  querySelectorAll(sel) { return this.all().filter(e => sel === "[id]" ? "id" in e.attrs : e.tagName === sel); }
}
function fakeDom(sectionHtml, targetId) {
  // Turn the section's <details> and id'd elements into fake nodes: enough to check what the print copy holds.
  const target = new El("div", { id: targetId }, [...sectionHtml.matchAll(/<details/g)].map(() => new El("details")));
  target.textContent = sectionHtml.replace(/<[^>]+>/g, " ");
  const body = new El("body", {}, [target]), head = new El("head"), html = new El("html");
  const doc = { body, head, documentElement: html, getElementById: id => [body, ...body.all()].find(e => e.id === id) || null, createElement: t => new El(t) };
  let printed = 0;
  const win = { print: () => { printed++; }, addEventListener() {} };
  return { doc, win, printed: () => printed, html };
}
for (const [id, target] of [["share-wall", "school-wall"], ["school-poster", "school-poster-p"], ["school-onepager", "school-one-p"], ["parents-month", "parents-month-p"], ["parents-attend", "parents-att-p"]]) {
  const app = makeApp({ follows: ["jeemain", "neet"], flags: ["f178"] }), h = app.sec(id).html({ where: "guide" });
  ok(h.includes(`id="${target}"`) && h.includes(`data-dd="kit-print" data-kit-target="${target}"`), `P01 ${id}: kit print button targets #${target}`);
  const { doc, win, printed, html } = fakeDom(h, target);
  app.ctx.document = doc; app.ctx.window = win; app.self.document = doc;
  const K2 = app.self.DD_KIT, ret = vm.runInContext(`(${(t => self.DD_KIT.print(t, "Title here")).toString()})(${JSON.stringify(target)})`, Object.assign(app.ctx, { document: doc, window: win }));
  const box = doc.body.children.find(c => c.id === "kit-print");
  ok(ret === true && printed() === 1 && box && html.classList.set.has("kit-printing"), `P02 ${id}: K.print builds #kit-print and calls window.print()`, `${ret} ${printed()}`);
  ok(box && box.children.some(c => c.tagName === "h1" && c.textContent === "Title here") && box.children.some(c => /Printed from Deadline Dost/.test(c.textContent)), `P03 ${id}: print copy has the title and the check-official footer`);
  ok(box && box.children[1].all().filter(c => c.tagName === "details").every(d => "open" in d.attrs) && !box.children[1].all().some(c => "id" in c.attrs), `P04 ${id}: print copy opens every <details> and drops ids`);
}
{ const app = makeApp({ follows: ["jeemain"] }), h = app.sec("share-wall").html({});
  ok(/<h3>[A-Z][a-z]{2} 20\d\d<\/h3>/.test(h) && /<table class="cutt">/.test(h), "P05 wall calendar groups dates by month in tables");
  const rows = [...h.matchAll(/<tr><td>([^<]+)<\/td>/g)].map(m => m[1]);
  ok(rows.length > 0 && rows.every(r => /^\d{1,2} [A-Z][a-z]{2} 20\d\d$/.test(r)), "P06 wall calendar rows have dates", rows.slice(0, 3).join(",")); }

{ const app = makeApp({ follows: ["jeemain", "neet"], flags: ["f175", "f178"] }), bad = [];
  for (const id of MINE) { const h = app.sec(id).html({}); for (const m of h.matchAll(/data-kit-target="([^"]+)"/g)) { const tg = (h.match(new RegExp(`<([a-z0-9]+)[^>]*\\sid="${m[1]}"`)) || [])[1]; if (!tg || tg === "details") bad.push(`${id}->${m[1]}:${tg}`); } }
  ok(!bad.length, "P07 every kit print target exists and is not itself a <details> (it would print closed)", bad.join(",")); }

/* ---------- 5. weekly planner print (170) ---------- */
{ const app = makeApp({ follows: ["jeemain"] }), P = app.self.DD_PLAN;
  const self2 = app.self; for (const f of fs.readdirSync(path.join(PWA, "papers")).filter(f => f.endsWith(".js"))) vm.runInContext(read("papers/" + f), app.ctx);
  vm.runInContext(read("syllabus.js"), app.ctx);
  const plan = P.assemble({ today: TODAY, exams: [{ id: "jeemain", name: "JEE Main", evs: app.events(app.byId.jeemain) }], cbse: null, subs: [], pd: {}, days: 6, per: 2, ticks: {},
    papers: self2.PAPERS || {}, boards: {}, syl: self2.SYLLABUS || {}, paperIds: ["jeemain"] });
  const firstItem = plan.weeks.flatMap(w => w.items)[0];
  const ticks = firstItem ? { [firstItem.k]: TODAY } : {};
  const s = P.weekSheet(plan, TODAY, ticks);
  ok(s && s.from <= TODAY && TODAY <= s.to && s.days.length === P.diffD(s.from, s.to) + 1 && s.days.length <= 7, "W01 weekSheet is the week holding today, one row per day", s && `${s.from}..${s.to} ${s.days.length}`);
  const wk = plan.weeks.find(w => w.from === s.from), want = wk.items.length, got = s.days.reduce((n, d) => n + d.items.length, 0);
  ok(want > 0 && got === want, "W02 every item planned this week is on the sheet, on its day", `${got}/${want}`);
  ok(!firstItem || s.days.flatMap(d => d.items).some(i => i.n === firstItem.n && i.done), "W03 ticked chapters are marked done");
  ok(s.days.filter(d => d.rest).every(d => wk.rest.includes(d.d)), "W04 rest days come from the plan");
  ok(P.weekSheet(plan, "2030-01-01", {}) === null && P.weekSheet(null, TODAY, {}) === null && P.weekSheet({ weeks: "x" }, TODAY, {}) === null, "W05 no week → null (past the plan, no plan, bad plan)");
  const syn = { weeks: [{ from: "2026-12-07", to: "2026-12-13", rest: ["2026-12-13"], events: [{ d: "2026-12-12", id: "jeemain" }],
    items: [{ k: "a", n: "Ch A", sub: "Phy", d: "2026-12-11", sl: 1 }, { k: "b", n: "Ch B", sub: "Chem", d: "2026-12-11", sl: 2 }, { k: "c", n: "Ch C", sub: "Maths", d: "2026-12-09", sl: 1 }] }] };
  const ss = P.weekSheet(syn, TODAY, { b: "2026-12-10" }), day = d => ss.days.find(x => x.d === d);
  ok(ss.days.length === 7 && day("2026-12-11").items.map(i => i.n).join() === "Ch A,Ch B" && day("2026-12-09").items.length === 1 && day("2026-12-13").rest && day("2026-12-11").items[1].done && day("2026-12-11").items[1].sl === 2 && ss.events[0].id === "jeemain",
    "W08 synthetic week: two chapters on one day, rest day, tick, chapter-days, exam marker", JSON.stringify(ss.days.map(d => d.items.length)));
  // The planner section prints it through the kit.
  app.st["ea-plan"] = JSON.stringify({ ...plan, in: { f: ["jeemain"], off: [], ses: {}, pd: {}, days: 6, per: 2, brd: false, subs: [] } });
  const h = app.sec("plan-planner").html({ where: "study" });
  ok(h.includes(`<div id="plan-wkprint"><details`) && h.includes(`data-dd="kit-print" data-kit-target="plan-wkprint"`), "W06 planner shows a kit print button for this week; the target wraps the <details> (the kit opens only <details> inside it)");
  ok(!htmlProblems(h).length && (h.match(/<tr><th scope="row">/g) || []).length === s.days.length, "W07 printable week renders one table row per day, safely", htmlProblems(h).join(",")); }

/* ---------- 6. QR code: spec vectors, structure and a full decode ---------- */
ok(S.rsRem([16, 32, 12, 86, 97, 128, 236, 17, 236, 17, 236, 17, 236, 17, 236, 17], 10).join(",") === "165,36,212,193,237,54,199,135,44,85", "Q01 Reed-Solomon matches the ISO 18004 '01234567' 1-M example");
ok(S.rsRem([32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17], 10).join(",") === "196,35,39,119,235,215,231,226,93,23", "Q02 Reed-Solomon matches the 'HELLO WORLD' 1-M example");
ok(S.formatBits(0).toString(2).padStart(15, "0") === "101010000010010" && S.formatBits(5).toString(2).padStart(15, "0") === "100000011001110", "Q03 format bits (level M, masks 0 and 5) match the spec table");
ok(S.versionBits(7).toString(2).padStart(18, "0") === "000111110010010100" && S.versionBits(10).toString(2).padStart(18, "0") === "001010010011010011", "Q04 version info bits (7, 10) match the spec table");
ok([14, 26, 42, 62, 84, 106, 122, 152, 180, 213].every((c, i) => S.byteCap(i + 1) === c), "Q05 byte capacities for versions 1-10 at level M match the spec table");
// Independent reader: format bits → mask → zigzag → de-interleave → byte segment. Checks the code reads back exactly.
function readQr(q) {
  const n = q.size, m = q.m, bit = (x, y) => m[y][x] ? 1 : 0;
  let fb = 0; for (let i = 0; i <= 5; i++) fb |= bit(8, i) << i; fb |= bit(8, 7) << 6; fb |= bit(8, 8) << 7; fb |= bit(7, 8) << 8; for (let i = 9; i < 15; i++) fb |= bit(14 - i, 8) << i;
  let fb2 = 0; for (let i = 0; i < 8; i++) fb2 |= bit(n - 1 - i, 8) << i; for (let i = 8; i < 15; i++) fb2 |= bit(8, n - 15 + i) << i;
  if (fb !== fb2) return { err: "format copies differ" };
  const raw = fb ^ 0x5412, ec = raw >>> 13, mask = (raw >>> 10) & 7;
  if (ec !== 0) return { err: "not level M" };
  const v = (n - 17) / 4, out = [];
  let cur = 0, cnt = 0;
  for (let right = n - 1; right >= 1; right -= 2) { if (right === 6) right = 5;
    for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - vert : vert;
      if (q.fn[y][x]) continue; let b = bit(x, y); if (S.MASKS[mask](x, y)) b ^= 1; cur = cur * 2 + b; if (++cnt === 8) { out.push(cur); cur = 0; cnt = 0; } } }
  const [ecw, n1, d1, n2, d2] = S.BLOCKS_M[v], nb = n1 + n2, total = n1 * (d1 + ecw) + n2 * (d2 + ecw), cw = out.slice(0, total);
  const blocks = Array.from({ length: nb }, (_, i) => ({ len: i < n1 ? d1 : d2, d: [], e: [] }));
  let k = 0; for (let i = 0; i < Math.max(d1, d2); i++) for (const b of blocks) if (i < b.len) b.d.push(cw[k++]);
  for (let i = 0; i < ecw; i++) for (const b of blocks) b.e.push(cw[k++]);
  if (!blocks.every(b => S.rsRem(b.d, ecw).join() === b.e.join())) return { err: "error-correction codewords don't check" };
  const data = blocks.flatMap(b => b.d), bits = data.flatMap(x => [7, 6, 5, 4, 3, 2, 1, 0].map(i => (x >>> i) & 1));
  const num = (a, len) => bits.slice(a, a + len).reduce((s, b) => s * 2 + b, 0);
  if (num(0, 4) !== 4) return { err: "not byte mode" };
  const cl = v < 10 ? 8 : 16, len = num(4, cl), bytes = []; for (let i = 0; i < len; i++) bytes.push(num(4 + cl + i * 8, 8));
  return { v, mask, text: Buffer.from(bytes).toString("utf8") };
}
for (const t of ["https://deadlinedost.netlify.app/", "Hi", "x".repeat(213), "school dates: भौतिकी practical 15 Jan", S.shareLink(S.encodeShare([{ d: "2027-01-15", t: "Physics practical" }, { d: "2027-01-20", t: "रसायन viva" }], TODAY))]) {
  const q = S.qr(t); const r = q ? readQr(q) : { err: "no code" };
  ok(r.text === t, `Q06 QR reads back exactly (${t.length} chars, v${q && q.v} mask ${q && q.mask})`, r.err || r.text);
  let free = 0; for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (!q.fn[y][x]) free++;
  ok(free === q.bits + q.rem, `Q07 data area size is right for version ${q.v}`, `${free} vs ${q.bits}+${q.rem}`);
}
ok(S.qr("x".repeat(214)) === null && S.qrSvg("x".repeat(214)) === "", "Q08 text longer than version 10-M holds gives no code (the app says to share the link)");
ok(new Set([0, 1, 2, 3, 4, 5, 6, 7].map(mk => readQr(S.qr("mask test", { mask: mk })).text)).size === 1 && readQr(S.qr("mask test", { mask: 6 })).mask === 6, "Q09 every one of the 8 masks reads back");
{ const svg = S.qrSvg("https://deadlinedost.netlify.app/", "QR <b>");
  ok(/^<svg [^>]*role="img" aria-label="QR &lt;b&gt;"/.test(svg) && /fill="#ffffff"/.test(svg) && /fill="#000000"/.test(svg) && !/<script|on[a-z]+=/.test(svg), "Q10 SVG: escaped label, fill colours (print-safe), no script"); }
{ const h = A.sec("school-poster").html({}); ok(h.includes('aria-label="QR code that opens the Deadline Dost app"') && /<svg/.test(h), "Q11 poster carries a QR code for the app"); }
ok(!/upi-qr/.test(read("mods/school.js")), "Q12 school.js never uses the UPI payment QR image");

/* ---------- 7. 183 share codec: payload size and strict validation of what is received ---------- */
{ const rows = Array.from({ length: 14 }, (_, i) => ({ d: S.addD(TODAY, i + 1), t: "Physics practical batch " + (i + 1) }));
  const frag = S.encodeShare([...rows, { d: "2026-12-01", t: "past one" }, { d: "2027-02-30", t: "bad date" }], TODAY), dec = S.decodeShare("#" + frag);
  ok(dec.ok && dec.rows.length === 10 && dec.rows[0].d === S.addD(TODAY, 1) && !dec.rows.some(r => r.t === "past one"), "X01 share code: future dates only, soonest first, at most 10", JSON.stringify(dec).slice(0, 120));
  ok(frag.length <= S.SD.RAW, "X02 share code fits the receiver's size limit", frag.length);
  const link = S.shareLink(frag, "https://deadlinedost.netlify.app");
  ok(link.startsWith("https://deadlinedost.netlify.app/sd/#sd1~") && S.utf8(link).length <= 213 ? S.qr(link) !== null : S.qr(link) === null, "X03 QR made only when the link fits version 10-M", S.utf8(link).length);
  const small = S.shareLink(S.encodeShare(rows.slice(0, 4), TODAY));
  ok(S.utf8(small).length <= 213 && S.qr(small) && readQr(S.qr(small)).text === small, "X04 a typical 4-date share fits in one QR and reads back", S.utf8(small).length);
  const hindi = S.encodeShare(Array.from({ length: 10 }, (_, i) => ({ d: S.addD(TODAY, i + 1), t: "भौतिकी प्रैक्टिकल परीक्षा भौतिकी प्रैक्टिकल परीक्षा" })), TODAY);
  const hd = S.decodeShare(hindi);
  ok(hindi.length <= S.SD.RAW && hd.ok && hd.rows.length >= 1 && hd.rows.length < 10, "X05 long Hindi labels: the code is cut to fit and still accepted", `${hindi.length} ${hd.rows && hd.rows.length}`);
  ok(S.encodeShare([{ d: S.addD(TODAY, 2), t: "<script>alert(1)</script> viva" }], TODAY) === encodeURIComponent("sd1~" + S.addD(TODAY, 2).slice(2).replace(/-/g, "") + "script alert(1) script viva"), "X06 labels are cleaned before sharing");
  ok(S.encodeShare([], TODAY) === "" && S.encodeShare([{ d: "2020-01-01", t: "old" }], TODAY) === "" && S.encodeShare("x", TODAY) === "", "X07 nothing to share → empty code"); }
const good = "sd1~270115Physics practical~270120Chem viva";
ok(S.decodeShare(encodeURIComponent(good)).ok && S.decodeShare("https://deadlinedost.netlify.app/sd/#" + encodeURIComponent(good)).ok, "X08 a good code is accepted as a fragment or a pasted link");
const BAD = [
  ["not a string", 42], ["empty", ""], ["only #", "#"], ["wrong prefix", "sd2~270115Physics"], ["no rows", "sd1"], ["empty row", "sd1~"],
  ["oversized", "sd1~" + "270115Physics practical~".repeat(60)], ["huge pasted text", "x".repeat(5000)], ["11 rows", "sd1" + "~270115Lab".repeat(11)],
  ["impossible date", "sd1~270230Physics"], ["month 13", "sd1~271301Physics"], ["short date", "sd1~2701Physics"],
  ["script tag", "sd1~270115<script>alert(1)</script>"], ["encoded script", "sd1~270115%3Cscript%3Ealert(1)%3C%2Fscript%3E"], ["double-encoded", "sd1~270115%253Cscript%253E"],
  ["javascript url", "sd1~270115javascript alert(1)"], ["handler", "sd1~270115x onerror=alert(1)"], ["html entity", "sd1~270115&#60;b"], ["control char", "sd1~270115Phy%00sics"],
  ["newline", "sd1~270115Phy%0Asics"], ["line separator", "sd1~270115Phy%E2%80%A8sics"], ["label too long", "sd1~270115" + "a".repeat(41)], ["leading space", "sd1~270115 Physics"],
  ["quote", 'sd1~270115Physics"x'], ["angle only", "sd1~270115a>b"], ["bad percent", "sd1~270115%E0%A4"], ["one bad row spoils all", "sd1~270115Physics~270231Chem"],
];
for (const [name, input] of BAD) { const r = S.decodeShare(input); ok(r && r.ok === false && typeof r.why === "string" && !r.rows, `X09 rejected: ${name}`, JSON.stringify(r)); }
{ const r = S.decodeShare(encodeURIComponent("sd1~270115Physics~270115Physics~270116भौतिकी (Lab-2)")); ok(r.ok && r.rows.length === 2 && r.rows[1].t === "भौतिकी (Lab-2)", "X10 duplicates dropped; Hindi, brackets and hyphens allowed", JSON.stringify(r)); }
{ const have = Array.from({ length: 29 }, (_, i) => ({ d: S.addD(TODAY, i), t: "Old " + i }));
  const m = S.mergeRows(have, [{ d: S.addD(TODAY, 0), t: "Old 0" }, { d: "2027-03-01", t: "New A" }, { d: "2027-03-02", t: "New B" }]);
  ok(m.rows.length === 30 && m.added === 1 && m.skipped === 1 && m.full === 1, "X11 merge: skips ones already saved, never more than 30", JSON.stringify({ n: m.rows.length, a: m.added, s: m.skipped, f: m.full }));
  ok(S.mergeRows("junk", []).rows.length === 0 && S.mergeRows([{ d: "x", t: "y" }, null, { d: "2027-01-01", t: "  ok  " }], []).rows[0].t === "ok", "X12 merge cleans what was saved before"); }
// In-app paste box: Check shows the dates; Add writes ea-sdates only after the tap; a bad link writes nothing.
{ const app = makeApp({ store: { "ea-sdates": JSON.stringify([{ d: "2027-01-05", t: "Pre-board" }]) } }), d = app.sec("school-share");
  const root = { addEventListener: (t, fn) => { root.fn = fn; } }; d.after(root);
  root.fn({ target: { id: "school-sd-paste", value: "https://deadlinedost.netlify.app/sd/#" + encodeURIComponent(good) } });
  app.on["school-sd-check"]();
  const h = d.html({});
  ok(/2 dates in this link/.test(h) && h.includes("Physics practical") && JSON.parse(app.st["ea-sdates"]).length === 1, "X13 checking a link shows its dates and saves nothing yet");
  app.on["school-sd-add"]();
  const saved = JSON.parse(app.st["ea-sdates"]);
  ok(saved.length === 3 && saved.some(r => r.t === "Chem viva" && r.d === "2027-01-20"), "X14 Add puts them into My school dates (ea-sdates)", app.st["ea-sdates"]);
  root.fn({ target: { id: "school-sd-paste", value: "#sd1~270115<img src=x onerror=alert(1)>" } }); app.on["school-sd-check"]();
  const h2 = d.html({}); app.on["school-sd-add"]();
  ok(/role="alert"/.test(h2) && !/<img/.test(h2) && JSON.parse(app.st["ea-sdates"]).length === 3, "X15 a bad link shows an error, renders nothing from it and saves nothing"); }
{ const app = makeApp({ store: { "ea-sdates": JSON.stringify([{ d: "2027-01-15", t: "Physics practical" }, { d: "2026-01-01", t: "old" }]) } }), h = app.sec("school-share").html({});
  ok(/<svg class="sch-qr"/.test(h) && h.includes('value="https://deadlinedost.netlify.app/sd/#sd1~270115Physics%20practical"'), "X16 sender shows a QR and the link of future dates", h.match(/value="[^"]*"/)?.[0]); }

{ const many = Array.from({ length: 12 }, (_, i) => ({ d: "2027-01-" + String(i + 10), t: "Lab " + i })), app = makeApp({ store: { "ea-sdates": JSON.stringify(many) } }), h = app.sec("school-share").html({});
  ok(/Sharing 10 of your 12 dates/.test(h), "X17 the sender is told when not every date fits in the code"); }

/* ---------- 8. /sd/ receive page (static, built by make_pages) ---------- */
{ const html = read("sd/index.html");
  ok(/<meta name="robots" content="noindex">/.test(html) && !read("sitemap.xml").includes("/sd/"), "D01 /sd/ page is noindex and not in the sitemap");
  ok(html.includes('<script src="/mods/school.js"></script>'), "D02 /sd/ uses the same checker (mods/school.js)");
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).pop();
  ok(!/innerHTML/.test(inline), "D03 /sd/ writes received text only with textContent");
  const run = (hash, store) => {
    const made = [], ls = { ...store }, el = tag => { const e = { tag, kids: [], textContent: "", className: "", listeners: {}, appendChild(c) { this.kids.push(c); return c; }, addEventListener(t, f) { this.listeners[t] = f; } }; made.push(e); return e; };
    const out = el("div"); const doc = { getElementById: () => out, createElement: el, createTextNode: t => ({ textContent: t }) };
    const c = vm.createContext({ self: {}, document: doc, location: { hash, pathname: "/sd/" }, history: { replaceState() { c.replaced = true; } }, console,
      localStorage: { getItem: k => k in ls ? ls[k] : null, setItem: (k, v) => { ls[k] = String(v); } } });
    vm.runInContext(read("mods/school.js"), c); vm.runInContext(inline, c);
    const btn = made.find(e => e.tag === "button");
    return { out, ls, btn, made, c, text: () => JSON.stringify(out.kids.map(k => k.textContent || k.kids?.map(x => x.textContent))) };
  };
  const r = run("#" + encodeURIComponent(good), { "ea-sdates": JSON.stringify([{ d: "2027-01-15", t: "Physics practical" }]) });
  ok(r.btn && /2 dates in this link/.test(r.text()) && JSON.parse(r.ls["ea-sdates"]).length === 1, "D04 /sd/ shows the dates first and saves nothing before the tap", r.text());
  r.btn.listeners.click();
  ok(JSON.parse(r.ls["ea-sdates"]).length === 2 && r.c.replaced === true && /1 already there/.test(r.text()), "D05 after Add: merged into ea-sdates, link cleared from the address bar", r.text());
  for (const [name, h] of [["script", "#sd1~270115%3Cscript%3E"], ["empty", ""], ["oversized", "#" + "a".repeat(2000)], ["bad date", "#sd1~271340Lab"]]) {
    const b = run(h, {}); ok(!b.btn && !("ea-sdates" in b.ls) && !b.made.some(e => e.tag === "ul"), `D06 /sd/ refuses a bad link (${name}) and saves nothing`, b.text());
  } }

/* ---------- 9. 185 widget: countdown maths, Official/Reported only, the page itself ---------- */
{ const N = S.nextDate, E = (k, a, b, s, t = "x") => ({ k, a, b, s, t });
  ok(N([E("exam", "2027-01-20", "", "e"), E("exam2", "2027-02-01", "", "o")], TODAY).day === "2027-02-01", "N01 Expected dates are never used, even when sooner");
  ok(N([E("exam", "2027-01-20", "", "c")], TODAY) === null && N([E("exam", "2027-01-20", "", undefined)], TODAY) === null, "N02 conflicting or unlabelled dates are not used");
  ok(N([E("exam", "2026-12-11", "", "o")], TODAY).n === 0 && N([E("exam", "2026-12-11", "", "o")], TODAY).what === "on", "N03 a date today counts as 0 days");
  ok(N([E("exam", "2026-12-12", "", "r")], TODAY).n === 1 && N([E("exam", "2027-12-11", "", "o")], TODAY).n === 365, "N04 1 day; one year = 365 days");
  { const r = N([E("form1", "2026-12-01", "2026-12-20", "o")], TODAY); ok(r.day === "2026-12-20" && r.n === 9 && r.what === "closes", "N05 an open form window counts down to its last day", JSON.stringify(r)); }
  { const r = N([E("form1", "2026-12-15", "2026-12-30", "o")], TODAY); ok(r.day === "2026-12-15" && r.what === "opens" && r.n === 4, "N06 a form not yet open counts down to its first day"); }
  ok(N([E("exam", "2026-12-10", "", "o"), E("result", "2026-11-01", "2026-12-10", "o")], TODAY) === null, "N07 dates in the past are skipped");
  { const r = N([E("result", "2027-03-01", "", "o"), E("admit", "2027-01-05", "", "r"), E("exam", "2026-12-01", "2027-01-02", "o")], TODAY); ok(r.k === "exam" && r.day === "2027-01-02" && r.what === "ends", "N08 the soonest date wins", JSON.stringify(r)); }
  ok(N([E("exam", "2027-02-30", "", "o"), E("exam", "bad", "", "o")], TODAY) === null && N(null, TODAY) === null && N([], "bad") === null, "N09 bad input → null");
  ok(N([E("exam", "2026-03-31", "", "o")], "2026-03-01").n === 30 && N([E("exam", "2026-11-01", "", "o")], "2026-10-25").n === 7, "N10 counts whole calendar days across month ends (no clock-change drift)"); }
{ const html = read("widget/index.html"), sitemap = read("sitemap.xml");
  ok(/<meta name="robots" content="noindex">/.test(html) && !sitemap.includes("/widget/"), "N11 widget page is noindex and not in the sitemap");
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).pop();
  ok(script.includes(S.nextDate.toString()), "N12 widget uses the same nextDate as mods/school.js (tested above)");
  const W = JSON.parse(script.match(/var W=(\{[\s\S]*?\}),KINDS=/)[1]);
  const all = Object.values(W).flatMap(x => x.ev);
  ok(Object.keys(W).length === A.E.length && all.length > 0 && all.every(e => e[4] === "o" || e[4] === "r"), "N13 widget data holds every exam, with Official/Reported dates only", `${Object.keys(W).length} exams, ${all.length} dates`);
  const runW = (search, now) => {
    const made = [], el = tag => { const e = { tag, kids: [], textContent: "", className: "", hidden: true, appendChild(c) { this.kids.push(c); return c; } }; made.push(e); return e; };
    const box = el("div"), docEl = { className: "" };
    class FixedDate extends Date { constructor(...a) { super(...(a.length ? a : [now])); } }
    const c = vm.createContext({ document: { getElementById: () => box, createElement: el, createTextNode: t => ({ textContent: t }), documentElement: docEl }, location: { search }, URLSearchParams, Date: FixedDate, console });
    vm.runInContext(script, c);
    const flat = e => [e.textContent, ...(e.kids || []).flatMap(flat)].join(" ");
    return { box, docEl, text: flat(box), links: made.filter(e => e.tag === "a") };
  };
  const id = Object.keys(W).find(k => S.nextDate(W[k].ev.map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] })), TODAY));
  const want = S.nextDate(W[id].ev.map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] })), TODAY);
  const r = runW("?exam=" + id, new Date(2026, 11, 11, 10, 0).getTime());
  ok(r.box.hidden === false && r.docEl.className === "emb" && r.text.includes(W[id].n) && r.text.includes(want.n === 0 ? "Today" : String(want.n)), "N14 widget shows the exam and the days left", `${id}: ${r.text.slice(0, 160)}`);
  ok(r.links.length === 1 && r.links[0].href === `https://deadlinedost.netlify.app/exam/${id}/` && r.links[0].target === "_blank" && r.links[0].rel === "noopener", "N15 widget link opens the exam page in a new tab");
  for (const bad of ["?exam=%3Cscript%3E", "?exam=nosuchexam", "?exam=" + "a".repeat(300), "", "?exam=__proto__", "?exam=constructor"]) { const b = runW(bad, Date.UTC(2026, 11, 11)); ok(b.box.hidden === true && b.box.kids.length === 0 && b.docEl.className === "", `N16 widget ignores a bad ?exam= (${bad.slice(0, 30)})`); }
  { const ids = Object.keys(W).slice(0, 6).join(","), b = runW("?exam=" + ids, Date.UTC(2026, 11, 11)); ok(b.box.kids.filter(k => k.className === "wc").length === 4, "N17 at most 4 exams in one box"); }
  ok(!/innerHTML|document\.write|eval\(|localStorage|cookie/.test(script), "N18 widget script: no innerHTML, eval, storage or cookies");
  const embed = A.sec("school-widget").html({});
  ok(embed.includes("&lt;iframe src=&quot;https://deadlinedost.netlify.app/widget/?exam=") && /title=&quot;Exam countdown from Deadline Dost&quot;/.test(embed), "N20 app shows escaped embed code with an iframe title"); }

/* ---------- 10. 182 career-day slides from the paths data ---------- */
{ const P = A.self.DD_PATHS, list = S.slides(P, A.byId);
  ok(list[0].kind === "title" && list[list.length - 1].kind === "end" && list[1].kind === "streams", "L01 slides: title, streams, …, closing slide");
  const streams = P.streams.filter(st => P.courses.some(c => c.streams.includes(st)));
  const expect = 3 + streams.reduce((n, st) => n + Math.ceil(P.courses.filter(c => c.streams.includes(st)).length / 5), 0);
  ok(list.length === expect, "L02 one slide per 5 courses in each stream (from the live data)", `${list.length} vs ${expect}`);
  for (const st of streams) { const shown = list.filter(s => s.stream === st).flatMap(s => s.items.map(i => i.id)), want = P.courses.filter(c => c.streams.includes(st)).map(c => c.id);
    ok(shown.join() === want.join(), `L03 ${st}: every course listed once, in data order`); }
  const bad = list.filter(s => s.items).flatMap(s => s.items).filter(i => i.exams.some(n => !A.E.some(x => x.n === n)) || i.exams.length > 6);
  ok(!bad.length, "L04 exam names come from data.js (at most 6 a course)", bad.map(b => b.id).join(","));
  ok(S.slides(null, {}).length === 0 && S.slides({ courses: "x" }, {}).length === 0, "L05 no paths data → no slides");
  ok(list.every(s => s.items ? s.items.length <= 5 : true), "L06 at most 5 courses a slide"); }
{ const app = makeApp(); delete app.self.DD_PATHS; const h = app.sec("school-slides").html({}); ok(/Loading/.test(h) && app.loads.includes("mods/paths-data.js"), "L07 slides load paths-data.js on first use"); }

/* ---------- 11. 168 short text, 173 month guide, 175 checklist, 178 facts ---------- */
{ const app = makeApp({ follows: ["jeemain", "neet", "cuet"] }), L = S.shortText(app.self.DD.upcoming(new Set(["jeemain", "neet", "cuet"])), TODAY, 6);
  ok(L.length > 0 && L.length <= 6 && L.every((l, i) => l.startsWith(`${i + 1}. `) && l.length < 90), "T01 short text: numbered, at most 6 short lines", L.join(" | "));
  ok(L.every(l => /\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(l)), "T02 short text lines carry dates");
  ok(S.shortText([{ x: { n: "X" }, e: { k: "exam", a: "2027-01-01", s: "e" } }], TODAY)[0] === "1. X: exam 1 Jan (expected)", "T03 Expected dates are marked");
  const h = app.sec("share-short").html({}); ok(/readonly/.test(h) && /school-short-share/.test(h) && !/<script/.test(h), "T04 share and copy buttons, read-only text"); }
{ const m = PAR.months([{ x: { n: "A" }, e: { k: "form1", a: "2026-12-01", b: "2027-01-10", s: "o" } }, { x: { n: "B" }, e: { k: "exam", a: "2027-03-05", s: "e" } }, { x: { n: "C" }, e: { k: "result", a: "2026-12-05", s: "o" } }], TODAY, 12);
  ok(m.length === 12 && m[0].m === "2026-12" && m[11].m === "2027-11", "M01 month guide covers the next 12 months");
  ok(m[0].rows.length === 1 && m[1].rows.length === 1 && m[3].rows[0].x.n === "B" && m[0].kinds.join() === "form", "M02 a window shows in each month it touches; past dates drop out", JSON.stringify(m.slice(0, 4).map(g => g.rows.length)));
  const app = makeApp({ follows: ["jeemain"], lang: "hi" }), h = app.sec("parents-month").html({});
  ok(/lang="hi"/.test(h) && /हर महीने/.test(h) && /See in English/.test(h), "M03 Hindi when the app is in Hindi, with a switch to English");
  app.on["parents-lang"](); const h2 = app.sec("parents-month").html({}); ok(/lang="en"/.test(h2) && /Every month/.test(h2), "M04 the switch shows English"); }
{ const app = makeApp({ flags: ["f175"] }), h = app.sec("parents-counsel").html({});
  ok(/data-kit-list="par-counsel"/.test(h) && (h.match(/data-dd="kit-tick"/g) || []).length === 10 && /kit-print/.test(h), "K01 counselling checklist: 10 kit ticks with print");
  ok(!/₹|\b\d{3,}\b/.test(h.replace(/<[^>]+>/g, " ")), "K02 no money figures in the checklist (the notice is the source)"); }
{ const F = PAR.facts, list = Object.entries(F), d = new Date(), localToday = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  ok(list.length >= 7 && list.every(([, f]) => f.st === "o" && f.src === "https://www.cbse.gov.in/cbsenew/documents/Strict_Compliance_attendance_10122026.pdf" && /^\d{4}-\d{2}-\d{2}$/.test(f.ck) && f.ck >= "2026-12-09" && f.ck <= localToday), "F01 every attendance fact is Official, from the CBSE circular, with a check date on or after the circular and not in the future");
  ok(/75% attendance/.test(F.rule.v) && /Rules 13 and 14/.test(F.rule.v) && /up to 25%/.test(F.relax.v) && /7 January 2027/.test(F.calc.v) && /dummy candidates/.test(F.dummy.v), "F02 rule, relaxation, deadline and dummy-candidate warning as read");
  ok(F.docs.v.length === 5 && F.docs.v.every(r => r.length === 2 && r[1].length > 20), "F03 documents table: 5 grounds, each with documents");
  const app = makeApp({ flags: ["f178"] }), h = app.sec("parents-attend").html({});
  ok(/75% attendance/.test(h) && (h.match(/Source ↗/g) || []).length >= 6 && h.includes("Strict_Compliance_attendance_10122026.pdf"), "F04 attendance section shows the facts with their source links"); }

/* ---------- 12. storage: nothing new except the checklist key ---------- */
{ const app = makeApp({ follows: ["jeemain"], flags: ["f175", "f178"] });
  for (const id of MINE) app.sec(id).html({});
  app.sec("school-sub").html({ x: app.byId.jeemain, id: "jeemain" });
  ok(Object.keys(app.st).every(k => /^ea-[a-z0-9-]+$/.test(k)) && !Object.keys(app.st).some(k => k !== "ea-kit-keys" && k !== "ea-par-counsel"), "S01 rendering saves nothing", Object.keys(app.st).join(","));
  app.on["kit-tick"]({ getAttribute: a => ({ "data-kit-list": "par-counsel", "data-kit-item": "money" })[a], checked: true });
  ok(JSON.parse(app.st["ea-par-counsel"]).money === TODAY && JSON.parse(app.st["ea-kit-keys"]).includes("ea-par-counsel"), "S02 checklist ticks go to ea-par-counsel and are listed for Clear my data"); }

console.log(`test_parents_school: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
