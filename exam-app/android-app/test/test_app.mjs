// Node tests for the app. Usage: node exam-app/android-app/test/test_app.mjs [--net]   (--net also downloads real papers)
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import assert from "node:assert/strict"; import { fileURLToPath } from "node:url";
import * as L from "../www/lib.js"; import { getPaper } from "../www/papers.js"; import { parseCbse } from "../../tools/make_app_data.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url)), data = f => JSON.parse(fs.readFileSync(path.join(DIR, "../www/data", f)));
const EX = data("exams.json"), PA = data("papers.json"), all = Object.values(PA.papers).flat(), today = L.localDate(new Date());
let n = 0, bad = 0; const t = async (name, f) => { n++; try { await f(); } catch (e) { bad++; console.log("FAIL " + name + "\n   " + String(e.message).split("\n").slice(0, 6).join("\n   ")); } };
const X = (id, ev, by = "NTA") => ({ id, n: id.toUpperCase(), by, kw: "", c: "eng", u: "", ev });
const at = s => { const [d, h = "0"] = s.split(" "); const x = L.parseDate(d); x.setHours(+h); return x; };

/* data */
await t("bundled files pass their own checks", () => { assert(L.validExams(EX, today)); assert(L.validPapers(PA, today)); });
await t("88 exams, unique papers, 11 board subjects", () => { assert.equal(EX.exams.length, 88); assert.equal(new Set(all.map(p => p.id)).size, all.length); assert.equal(PA.subjects.filter(s => s.kind === "board").length, 11); });
await t("exams match the website's data", () => { const c = {}; new Function("self", fs.readFileSync(path.join(DIR, "../../pwa/data.js"), "utf8"))(c); assert.deepEqual(EX.exams.map(x => [x.id, x.n, x.ev]), c.EXAMS.map(x => [x.id, x.n, x.ev.map(e => e.slice(0, 5))])); });
await t("no answer keys or marking schemes listed", () => { assert(!all.some(p => /marking|answer ?key|solution/i.test(p.l + (p.f || "") + (p.url || "")))); });
await t("every paper is on an official site", () => { assert(all.every(p => L.officialUrl(p.url || PA.zips[p.z]))); });
await t("every exam has papers or a reason", () => { for (const x of EX.exams) assert(x.np || PA.papers[x.id] || x.id === "cbse12", x.id); });
await t("no two rows look the same", () => { for (const s of PA.subjects) { const k = PA.papers[s.id].map(p => [p.y, p.g, p.l, p.note].join("|")); assert.equal(new Set(k).size, k.length, s.id); } });
await t("Biology 2024 keeps both papers printed under one code", () => { assert.equal(PA.papers.biology.filter(p => p.y === 2024 && p.l.startsWith("Set 57/5/")).length, 6); });
await t("CBSE file names", () => {
  const c = (f, sub, set, note = "") => assert.deepEqual(parseCbse(f), { sub, set, note });
  c("Biology/2401-1_57-1-1_Biology.pdf", "biology", "57/1/1"); c("55_1_1_Physics.pdf", "physics", "55/1/1"); c("1_C_1 ENGLISH CORE.pdf", "english", "1/C/1"); c("65_5_1Mathematics.pdf", "maths", "65/5/1");
  c("55 (B)_Physics for Visually Challenged Candidates.pdf", "physics", "55/B", "For visually impaired students"); c("255_C_-2 GEOGRAPHY (URDU).pdf", "geography", "255/C/2", "Urdu"); c("251-5-1 (Economics) Urdu Version.pdf", "economics", "251/5/1", "Urdu");
  c("465_C Applied Mathematics.pdf", "maths", "465/C", "Applied Maths"); c("Chemistry/58_C_1 Economics.pdf", "economics", "58/C/1"); assert.equal(parseCbse("999 Nothing.pdf"), null); });

/* dates */
await t("next event", () => {
  const x = X("a1", [["form", "2027-01-10", "2027-01-20", "", "o"], ["exam", "2027-03-01", "2027-03-05", "", "r"]]), e = d => { const r = L.nextEvent(x, d); return r && [r.what, r.n, r.urgent]; };
  assert.deepEqual(e("2027-01-01"), ["Form opens", 9, false]); assert.deepEqual(e("2027-01-10"), ["Form closes", 10, false]); assert.deepEqual(e("2027-01-20"), ["Form closes", 0, true]);
  assert.deepEqual(e("2027-01-21"), ["Exam", 39, false]); assert.deepEqual(e("2027-03-02"), ["Exam ends", 3, true]); assert.equal(e("2027-03-06"), null); });
await t("undated or open-ended events never invent a date", () => { assert.equal(L.nextEvent(X("a1", [["form", "", "", "Varies", "e"]]), "2027-01-01"), null); assert.equal(L.nextEvent(X("a1", [["form", "2027-02-01", "", "", "o"]]), "2027-01-01").what, "Form opens"); });
await t("month, year and leap-day arithmetic", () => { assert.equal(L.daysBetween("2027-12-31", "2028-01-01"), 1); assert.equal(L.daysBetween("2028-02-28", "2028-03-01"), 2); assert(!L.isDate("2027-02-29")); assert(L.isDate("2028-02-29")); assert(!L.isDate("2027-13-01")); });

/* reminders */
const plan = (ev, now, f = ["a1"]) => L.reminderPlan([X("a1", ev)], new Set(f), at(now)).map(r => L.localDate(r.at) + " " + r.title.slice(4));
await t("official form: 7 days and 1 day before it closes", () => assert.deepEqual(plan([["form", "2027-01-01", "2027-02-20", "", "o"]], "2026-12-28"), ["2027-02-13 form closes in 7 days", "2027-02-19 form closes tomorrow"]));
await t("exam: 7 days and 1 day before it starts", () => assert.deepEqual(plan([["exam", "2027-03-10", "2027-03-20", "", "o"]], "2026-12-28"), ["2027-03-03 exam in 7 days", "2027-03-09 exam tomorrow"]));
await t("form open for under a week: first reminder on the day it opens", () => assert.deepEqual(plan([["form", "2027-01-10", "2027-01-14", "", "o"]], "2026-12-28"), ["2027-01-10 form opens today, closes in 4 days", "2027-01-13 form closes tomorrow"]));
await t("expected dates: one nudge that says it is an estimate", () => { const r = L.reminderPlan([X("a1", [["form", "2027-02-01", "2027-03-01", "", "e"]])], new Set(["a1"]), at("2026-12-28")); assert.equal(r.length, 1); assert.match(r[0].body, /estimate, not an official date/); });
await t("rows: an estimate never says today or tomorrow, an official date does", () => { assert.deepEqual([0, 1, 4].map(n => L.inDays(n, "e")), ["around now", "around now", "in about 4 days"]); assert.deepEqual([0, 1, 4].map(n => L.inDays(n, "o")), ["today", "tomorrow", "in 4 days"]); });
await t("no expected date in the real data can say closes or tomorrow", () => { const e = EX.exams.map(x => ({ ...x, ev: x.ev.filter(v => v[4] === "e") })); const r = L.reminderPlan(e, new Set(e.map(x => x.id)), at("2026-12-28")); assert(r.length > 20); assert(!r.some(x => /tomorrow|closes in/.test(x.title))); });
await t("nothing for exams not followed, past dates or other kinds", () => { assert.deepEqual(plan([["exam", "2027-03-10", "", "", "o"]], "2026-12-28", []), []); assert.deepEqual(plan([["exam", "2026-03-10", "", "", "o"]], "2026-12-28"), []); assert.deepEqual(plan([["result", "2027-03-10", "", "", "o"]], "2026-12-28"), []); });
await t("a 9 am reminder already gone is not sent late", () => { const ev = [["exam", "2027-03-10", "", "", "o"]]; assert.equal(plan(ev, "2027-03-09 8").length, 1); assert.equal(plan(ev, "2027-03-09 10").length, 0); });
await t("reported dates say so", () => assert.match(L.reminderPlan([X("a1", [["exam", "2027-03-10", "", "", "r"]])], new Set(["a1"]), at("2026-12-28"))[0].body, /not yet official/));
await t("everything followed: at most 200, no two share a number", () => { const r = L.reminderPlan(EX.exams, new Set(EX.exams.map(x => x.id)), at("2026-12-28")); assert(r.length <= 200); assert.equal(new Set(r.map(x => x.id)).size, r.length); assert(r.every(x => x.id > 0 && x.id < 2 ** 31)); });

/* search */
await t("search", () => { const f = q => EX.exams.filter(x => L.matches(q, x.n, x.kw, x.by, x.id)).map(x => x.id); assert(f("jee main").includes("jeemain")); assert(f("JEEMAIN").includes("jeemain")); assert(f("neet").includes("neet")); assert.equal(f("zzqq").length, 0); assert(!f("icse").includes("cseet")); assert.equal(L.matches("   ", "a"), true); assert.deepEqual(L.splitYear("physics 2024"), { text: "physics  ", year: 2024 }); });

/* data from the internet */
await t("bad update files are refused, never crash", () => {
  const c = f => { const d = structuredClone(EX); f(d); return L.validExams(d, today); }, p = f => { const d = structuredClone(PA); f(d); return L.validPapers(d, today); };
  for (const v of [null, undefined, 1, "x", [], {}, { v: 1 }, { v: 1, updated: today, cats: [], exams: [null] }]) { assert(!L.validExams(v, today)); assert(!L.validPapers(v, today)); }
  assert(!c(d => d.exams[0] = null)); assert(!c(d => d.exams[0].u = "javascript:alert(1)")); assert(!c(d => d.exams[0].id = '"><img')); assert(!c(d => d.updated = "2099-01-01")); assert(!c(d => d.exams[1].id = d.exams[0].id)); assert(!c(d => d.exams.length = 3)); assert(!c(d => d.exams[0].ev[0][4] = "zz")); assert(!c(d => d.exams[0].ev[0][1] = "2027-02-31")); assert(!c(d => d.exams[3].c = "nope"));
  assert(!p(d => d.zips[0] = "https://evil.example/x.zip")); assert(!p(d => d.papers.nda[0].url = "http://upsc.gov.in/x.pdf")); assert(!p(d => d.papers.maths[0].id = "../x")); assert(!p(d => delete d.papers.maths)); assert(!p(d => d.papers.maths[0].z = 9999)); });
await t("official hosts only", () => { for (const u of ["https://cbse.gov.in.evil.com/a", "https://evilgov.in/a", "http://cbse.gov.in/a", "https://x@cbse.gov.in/a", "https://cbse.gov.in:8443/a", "file:///etc", ""]) assert(!L.officialUrl(u), u); assert(L.officialUrl("https://www.cbse.gov.in/a.zip")); });
await t("newer file wins, older one does not", () => { const a = { updated: "2027-01-02" }, b = { updated: "2027-01-03" }; assert.equal(L.newest(a, b), b); assert.equal(L.newest(b, a), b); assert.equal(L.newest(a, null), a); });

/* bytes, names, ZIPs */
await t("base64 and checksum", () => { const u = Uint8Array.from({ length: 70000 }, (_, i) => i * 7 & 255); assert.deepEqual(L.fromBase64(L.toBase64(u)), u); assert.equal(L.crc32(u), zlib.crc32(u)); });
await t("file names are safe and lead back to the paper", () => { for (const s of PA.subjects) for (const p of PA.papers[s.id]) { const f = L.fileName(s, p); assert.match(f, /^[A-Za-z0-9-]+\.pdf$/); assert(f.length < 110); assert.equal(L.idFromFile(f), p.id); } });
const pdf = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(5000, "exam ")]);
function makeZip(list, pad = 0) { // [name, bytes, method]
  const out = [Buffer.alloc(pad)], dir = []; let at = pad; const e = {};
  for (const [name, b, m] of list) { const d = m ? zlib.deflateRawSync(b) : b, h = Buffer.alloc(30 + 9), nm = Buffer.from(name, "latin1"), crc = zlib.crc32(b); h.writeUInt32LE(0x04034b50); h.writeUInt16LE(m, 8); h.writeUInt16LE(nm.length, 26); h.writeUInt16LE(9, 28);
    out.push(h.subarray(0, 30), nm, h.subarray(30), d); const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50); c.writeUInt16LE(m, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(d.length, 20); c.writeUInt32LE(b.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(at, 42); dir.push(c, nm);
    e[name] = { f: name, o: at, c: d.length, s: b.length, crc }; at += 39 + nm.length + d.length; }
  const cd = Buffer.concat(dir), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50); end.writeUInt16LE(list.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(at, 16);
  return { zip: Buffer.concat([...out, cd, end]), e };
}
const fakePhone = (files, opt = {}) => { const disk = new Map(), log = []; return { disk, log, mkdir: async () => {}, size: async u => files[u] ? files[u].length : 0,
  bytes: async (u, a, b) => { log.push([a, b]); if (opt.offline) throw new Error("network"); return files[u] ? new Uint8Array(files[u].subarray(a, b + 1)) : null; },
  download: async (u, p) => { if (opt.offline) throw new Error("network"); if (!files[u]) throw new Error("gone"); disk.set(p, new Uint8Array(files[u])); },
  save: async (p, b) => { if (opt.full) throw new Error("ENOSPC"); disk.set(p, b); }, start: async (p, k) => disk.get(p).subarray(0, k), remove: async p => { disk.delete(p); }, rename: async (a, b) => { disk.set(b, disk.get(a)); disk.delete(a); } }; };
const U = "https://www.cbse.gov.in/x.zip", subj = { n: "Physics" }, paper = e => ({ id: "zabcdef", y: 2025, l: "Set 55/1/1", z: 0, ...e });
for (const m of [0, 8]) await t(`one paper out of a ZIP (${m ? "packed" : "stored"})`, async () => { const { zip, e } = makeZip([["a.pdf", pdf, 8], ["b.pdf", pdf, m]]), ph = fakePhone({ [U]: zip }); const name = await getPaper(paper(e["b.pdf"]), subj, [U], ph); assert.deepEqual([...ph.disk.keys()], ["papers/" + name]); assert.deepEqual(Buffer.from(ph.disk.get("papers/" + name)), pdf); assert.equal(ph.log.length, 1); });
await t("ZIP replaced on the website: found again by name", async () => { const old = makeZip([["b.pdf", pdf, 8]]).e["b.pdf"], ph = fakePhone({ [U]: makeZip([["a.pdf", pdf, 8], ["b.pdf", Buffer.concat([pdf, Buffer.from("new")]), 8]], 90000).zip }); const name = await getPaper(paper(old), subj, [U], ph); assert.equal(ph.disk.get("papers/" + name).length, pdf.length + 3); });
await t("ZIP with a contents list longer than one read", async () => { const many = Array.from({ length: 1500 }, (_, i) => [`folder/some quite long paper name ${i}.pdf`, i === 3 ? pdf : Buffer.from("%PDF-x" + i), 0]), { zip } = makeZip(many); const ph = fakePhone({ [U]: zip }); await getPaper(paper({ f: many[3][0], o: 7, c: 9, s: 9, crc: 1 }), subj, [U], ph); assert.equal(ph.log.length, 4); });
await t("paper gone, site gone, offline, storage full, web page instead of a PDF: a clear reason and nothing left behind", async () => {
  const { zip, e } = makeZip([["b.pdf", pdf, 8]]), P = "https://upsc.gov.in/a.pdf", say = async (p, ph) => { await assert.rejects(getPaper(p, subj, [U], ph), x => (say.m = x.message, true)); assert.equal(ph.disk.size, 0); return say.m; };
  assert.equal(await say(paper({ ...e["b.pdf"], f: "zz.pdf" }), fakePhone({ [U]: zip })), "gone"); assert.equal(await say(paper(e["b.pdf"]), fakePhone({})), "gone"); assert.equal(await say(paper(e["b.pdf"]), fakePhone({ [U]: zip }, { offline: 1 })), "network"); assert.equal(await say(paper(e["b.pdf"]), fakePhone({ [U]: zip }, { full: 1 })), "full");
  assert.equal(await say({ id: "uabcdef", y: 1, l: "x", url: P }, fakePhone({ [P]: Buffer.from("<html>Not found</html>") })), "gone"); assert.equal(await say({ id: "uabcdef", y: 1, l: "x", url: "https://evil.example/a.pdf" }, fakePhone({})), "gone"); });
await t("a damaged paper is never saved", async () => { const { zip, e } = makeZip([["b.pdf", pdf, 0]]); zip[e["b.pdf"].o + 200] ^= 255; const ph = fakePhone({ [U]: zip }); await assert.rejects(getPaper(paper(e["b.pdf"]), subj, [U], ph), /gone/); assert.equal(ph.disk.size, 0); });

/* real downloads from the official sites */
if (process.argv.includes("--net")) {
  const net = { ...fakePhone({}), size: async u => +(await fetch(u, { method: "HEAD" })).headers.get("content-length"), bytes: async (u, a, b) => { const r = await fetch(u, { headers: { Range: `bytes=${a}-${b}` } }); return r.status === 206 ? new Uint8Array(await r.arrayBuffer()) : (await r.body.cancel(), null); }, download: async (u, p) => { const r = await fetch(u); if (!r.ok) throw new Error("gone"); net.disk.set(p, new Uint8Array(await r.arrayBuffer())); } };
  const pick = PA.subjects.map(s => { const by = [...PA.papers[s.id]].sort((a, b) => a.s - b.s), l = by.slice(0, Math.max(1, by.filter(p => p.s < 6e6).length)); return [s, l[(new Date().getDate() * 7) % l.length]]; });
  const queue = [...pick], five = f => Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await f(queue.shift()); }));
  await five(([s, p]) => t(`real paper: ${s.n} ${p.y} ${p.l}`, async () => { const f = await getPaper(p, s, PA.zips, net), b = net.disk.get("papers/" + f); assert(L.isPdf(b)); if (p.s) assert.equal(b.length, p.s); }));
  await t("real ZIP with a wrong position: recovers", async () => { const p = { ...PA.papers.maths[0], o: 5 }; const f = await getPaper(p, PA.subjects.find(s => s.id === "maths"), PA.zips, net); assert.equal(net.disk.get("papers/" + f).length, p.s); });
}
console.log(`${n - bad}/${n} passed`); process.exitCode = bad ? 1 : 0;
