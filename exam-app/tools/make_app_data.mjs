// Builds the data for the Android app (exam-app/android-app) from the website's own data:
//   www/data/exams.json   from pwa/data.js
//   www/data/papers.json  from pwa/boards/*.js, pwa/papers/*.js, data-src/extra-papers.json and data-src/index.json
// and the copies the installed app checks for newer dates and papers: pwa/app/exams.json, pwa/app/papers.json.
// Usage: node exam-app/tools/make_app_data.mjs             (offline, uses data-src/index.json)
//        node exam-app/tools/make_app_data.mjs --refresh   (re-reads sizes and ZIP contents lists from the official sites)
// We host no papers. The app downloads each one from the official site to the student's phone.
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), PWA = path.join(APP, "pwa"), DROID = path.join(APP, "android-app");
const read = f => fs.readFileSync(f, "utf8"), json = f => JSON.parse(read(f));
const INDEX = path.join(DROID, "data-src", "index.json");

function siteData() {
  const c = {}; c.self = c; vm.createContext(c);
  vm.runInContext(read(path.join(PWA, "data.js")), c);
  for (const d of ["boards", "papers"]) for (const f of fs.readdirSync(path.join(PWA, d))) if (f.endsWith(".js")) vm.runInContext(read(path.join(PWA, d, f)), c);
  return JSON.parse(JSON.stringify({ exams: c.EXAMS, boards: c.BOARDS, papers: c.PAPERS }));
}
const site = siteData(), extra = json(path.join(DROID, "data-src", "extra-papers.json"));

/* ---------- official sites: sizes and ZIP contents lists ---------- */
const zipLinks = Object.values(site.boards).flatMap(b => Object.entries(b.files).flatMap(([y, f]) => [["qp", f.qp], ["qpC", f.qpC]].filter(x => x[1]).map(([k, url]) => ({ sub: b.id, y: +y, k, url }))));
const pdfLinks = [...new Set([...Object.values(site.papers).flatMap(p => p.papers.map(x => x.url)), ...extra.map(x => x.url)])];
async function pool(list, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) await fn(list[i++]); })); }
async function refresh() {
  const before = fs.existsSync(INDEX) ? json(INDEX).size : {};
  const out = { checked: new Date().toISOString().slice(0, 10), size: {}, zip: {} }, bad = [];
  const head = async u => { const r = await fetch(u, { method: "HEAD", headers: { "accept-encoding": "identity" }, signal: AbortSignal.timeout(40000) }); if (r.status !== 200) throw new Error("HTTP " + r.status); const n = +r.headers.get("content-length") || 0; if (n) return n;
    const g = await fetch(u, { headers: { Range: "bytes=0-0" }, signal: AbortSignal.timeout(40000) }); await g.body.cancel(); return +((g.headers.get("content-range") || "").split("/")[1]) || 0; }; // some sites only give the size this way
  const range = async (u, a, b) => { const r = await fetch(u, { headers: { Range: `bytes=${a}-${b}` }, signal: AbortSignal.timeout(60000) }); if (r.status !== 206) throw new Error("no range: HTTP " + r.status); return Buffer.from(await r.arrayBuffer()); };
  await pool(pdfLinks, 6, async u => { try { out.size[u] = await head(u) || before[u] || 0; /* UPSC gives no size: keep the one measured from a full download */ } catch (e) { bad.push(u + " " + e.message); } });
  await pool(zipLinks, 6, async ({ url: u }) => {
    try {
      const size = await head(u), at = Math.max(0, size - 65557), tail = await range(u, at, size - 1);
      const e = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6])); if (e < 0) throw new Error("not a ZIP");
      const n = tail.readUInt16LE(e + 10), len = tail.readUInt32LE(e + 12), off = tail.readUInt32LE(e + 16);
      const d = off >= at ? tail.subarray(off - at) : await range(u, off, off + len - 1), list = [];
      for (let p = 0, j = 0; j < n; j++) {
        if (d.readUInt32LE(p) !== 0x02014b50) throw new Error("bad contents list");
        const nl = d.readUInt16LE(p + 28), name = d.subarray(p + 46, p + 46 + nl).toString("latin1");
        if (!/[\\/]$/.test(name)) list.push([name, d.readUInt32LE(p + 42), d.readUInt32LE(p + 20), d.readUInt32LE(p + 24), d.readUInt32LE(p + 16)]); // name, offset, packed, size, crc
        p += 46 + nl + d.readUInt16LE(p + 30) + d.readUInt16LE(p + 32);
      }
      out.zip[u] = list;
    } catch (e) { bad.push(u + " " + e.message); }
  });
  if (bad.length) { console.error("LINKS THAT FAILED:\n" + bad.join("\n")); process.exitCode = 1; if (process.argv.includes("--check")) return; throw new Error(bad.length + " links failed; index.json not changed"); }
  console.log(`links ok: ${pdfLinks.length} PDFs, ${zipLinks.length} ZIPs`);
  if (!process.argv.includes("--check")) fs.writeFileSync(INDEX, JSON.stringify(out));
}

/* ---------- exams ---------- */
const CAT = { brd: "boards", eng: "eng", med: "med", sci: "sci", off: "def", agn: "def", cen: "govt", sta: "govt", com: "com", hum: "arts" };
const OTH = { clat: "law", ailet: "law", ipmat: "com", jipmat: "com", cafnd: "com", uceed: "design", nid: "design", nift: "design", nchm: "other", ncet: "other", igrua: "other" };
// Why the Study page has no papers for an exam, from research/papers/STATUS.md: p = the official site publishes none, f = we found none, or a sentence.
const NONE = json(path.join(DROID, "data-src", "no-papers.json"));
const LAW = new Set(["mhlaw5", "lawcet", "slat", "nlat", "klee"]);
const CATS = [["eng", "Engineering"], ["med", "Medical"], ["sci", "Science"], ["com", "Commerce"], ["arts", "Arts"], ["law", "Law"], ["design", "Design"], ["def", "Defence"], ["govt", "Govt jobs"], ["other", "Other"]];
export function makeExams() {
  const list = site.exams.map(x => {
    const cat = LAW.has(x.id) ? "law" : x.c === "oth" ? OTH[x.id] : CAT[x.c];
    if (!cat) throw new Error("no category for " + x.id);
    return { id: x.id, n: x.n, by: x.by, kw: x.kw || "", c: cat, u: x.u || "", ev: x.ev.map(e => e.slice(0, 5)), ...(NONE[x.id] ? { np: NONE[x.id] } : {}) };
  });
  return { v: 1, updated: process.env.APP_DATA_DATE || new Date().toISOString().slice(0, 10), cats: CATS, exams: list };
}

/* ---------- papers ---------- */
// The number printed on a CBSE paper says which subject it is, whatever ZIP it was put in.
const CODE = { 67: "accountancy", 264: "accountancy:Urdu", 57: "biology", 66: "bst", 263: "bst:Urdu", 56: "chemistry", 58: "economics", 226: "economics:Punjabi", 251: "economics:Urdu", 1: "english",
  64: "geography", 227: "geography:Punjabi", 255: "geography:Urdu", 61: "history", 222: "history:Punjabi", 253: "history:Urdu", 65: "maths", 465: "maths:Applied Maths", 55: "physics", 59: "polsci", 221: "polsci:Punjabi", 252: "polsci:Urdu" };
export function parseCbse(file) { // "2401-1_57-1-1_Biology.pdf" -> { sub: "biology", set: "57/1/1" }
  const b = file.split(/[\\/]/).pop().replace(/\.pdf$/i, "").replace(/^\d{4}-\d_/, "").trim();
  const blind = /\(B\)|\bblind\b|visual|\bVI\b|^\d+[ _-]?B(?![a-z])|_C_B/i.test(b);
  const m = b.match(/^(\d{1,3})(?:[ _-]*\(?([A-Z]|\d)\)?(?![a-z]))?(?:[ _-]+(\d|[A-Z](?![A-Za-z])))?/);
  if (!m || !CODE[m[1]]) return null;
  const [sub, note = ""] = CODE[m[1]].split(":");
  const parts = blind ? [m[1], "B"] : [m[1], m[2], m[3]].filter(Boolean);
  return { sub, note: blind ? "For visually impaired students" : note, set: parts.join("/") };
}
const natural = (a, b) => a.localeCompare(b, "en", { numeric: true });
const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
export const paperLabel = (p, exam) => exam === "uceed" || exam === "nest" && !/S\d/.test(p) ? "Question paper"
  : String(p).replace(/ ?\bP(\d)\b/g, (m, n, i) => (i ? ", " : "") + "Paper " + n).replace(/ ?\bS(\d)\b/g, (m, n, i) => (i ? ", " : "") + (exam === "nest" ? "Session " : "Shift ") + n)
    .replace(/^UG$/, "Question paper").replace("Phy-Chem", "Physics and Chemistry").replace(/^(I+) /, "NDA $1, ").replace("GAT", "General Ability");
export function makePapers(idx) {
  const zips = [], files = [], skipped = [], seen = new Map(), papers = {};
  const zi = u => { let i = zips.indexOf(u); if (i < 0) i = zips.push(u) - 1; return i; };
  for (const z of [...zipLinks]) for (const [name, o, c, u, crc] of idx.zip[z.url] || []) {
    // Three 2026 ZIPs also hold a RAR of the same sets (checked 28 Dec 2026: every PDF in them is beside them too).
    if (!/\.pdf$/i.test(name)) { skipped.push(name); continue; }
    const p = parseCbse(name); if (!p) { skipped.push(z.sub + z.y + z.k + " " + name); continue; }
    const g = z.k === "qp" ? "Main exam" : "Compartment exam", key = [p.sub, z.y, g, p.set, p.note].join("|"), own = p.sub === z.sub;
    const row = { sub: p.sub, y: z.y, g, l: "Set " + p.set, note: p.note, z: zi(z.url), f: name, o, c, s: u, crc };
    // Only an identical copy (same checksum) is dropped. CBSE has put two different papers under one set code (Biology 2024, 57/5/1 to 57/5/3): both stay.
    const same = seen.get(key) || seen.set(key, []).get(key), old = same.find(x => x.row.crc === crc && x.row.s === u);
    if (!old) { if (same.length) row.l += ` (paper ${same.length + 1})`; same.push({ own, row }); files.push(row); }
    else if (own && !old.own) { row.l = old.row.l; files[files.indexOf(old.row)] = row; old.own = own; old.row = row; } // prefer the subject's own ZIP
  }
  const boards = Object.values(site.boards).map(b => ({ id: b.id, n: b.name, kind: "board", page: b.pages.qp }));
  const names = Object.fromEntries(site.exams.map(x => [x.id, x.n])), kw = Object.fromEntries(site.exams.map(x => [x.id, x.kw || ""]));
  const ent = new Map(Object.values(site.papers).map(p => [p.id, { id: p.id, n: names[p.id] || p.name, kind: "entrance", page: p.page, kw: kw[p.id] || "" }]));
  const have = new Set();
  for (const p of Object.values(site.papers)) for (const x of p.papers) { have.add(x.url); files.push({ sub: p.id, y: x.y, g: "", l: paperLabel(x.p, p.id), note: p.id === "nest" ? "With answers" : "", url: x.url, s: idx.size[x.url] || 0, d: x.date || "" }); }
  for (const x of extra) if (!have.has(x.url)) {
    if (!ent.has(x.exam)) ent.set(x.exam, { id: x.exam, n: names[x.exam], kind: "entrance", page: x.page, kw: kw[x.exam] || "" });
    files.push({ sub: x.exam, y: x.y, g: "", l: x.l, note: x.note || "", url: x.url, s: idx.size[x.url] || 0, d: x.d || "" });
  }
  const order = f => /^\d{4}-\d\d/.test(f.d || "") ? f.d.slice(0, 10) : (() => { const m = f.l.match(/(?:(\d{1,2}) )?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/); return m ? `${f.y}-${String(MON[m[2]]).padStart(2, "0")}-${String(m[1] || 0).padStart(2, "0")}` : ""; })();
  const rank = f => f.g && f.note ? 1 : /AAT/.test(f.l) ? 2 : 0;
  files.sort((a, b) => b.y - a.y || b.g.localeCompare(a.g) || rank(a) - rank(b) || (a.g ? 0 : order(b).localeCompare(order(a))) || a.note.localeCompare(b.note) || natural(a.l, b.l));
  const subjects = [...boards, ...[...ent.values()].sort((a, b) => natural(a.n, b.n))];
  for (const s of subjects) {
    papers[s.id] = files.filter(f => f.sub === s.id).map(f => {
      const r = { id: f.url ? "u" + hash(f.url) : "z" + hash(zips[f.z] + "|" + f.f), y: f.y, l: f.l, s: f.s };
      if (f.g) r.g = f.g; if (f.note) r.note = f.note;
      if (f.url) r.url = f.url; else Object.assign(r, { z: f.z, f: f.f, o: f.o, c: f.c, crc: f.crc });
      return r;
    }).filter((r, i, a) => a.findIndex(x => x.id === r.id) === i);
    const notes = site.boards[s.id] && Object.entries(site.boards[s.id].years).filter(([, v]) => v.note).map(([y, v]) => [y, v.note]);
    if (notes && notes.length) s.yn = Object.fromEntries(notes);
  }
  return { data: { v: 1, updated: idx.checked, zips, subjects, papers }, skipped };
}
export function hash(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (const ch of s) { const c = ch.codePointAt(0); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--refresh") || process.argv.includes("--check")) await refresh();
  if (!process.argv.includes("--check")) {
    const ex = makeExams(), { data, skipped } = makePapers(json(INDEX));
    if (skipped.length) console.log("NOT USED:", skipped.join(" | "));
    for (const dir of [path.join(DROID, "www", "data"), path.join(PWA, "app")]) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "exams.json"), JSON.stringify(ex)); fs.writeFileSync(path.join(dir, "papers.json"), JSON.stringify(data)); }
    console.log(`exams ${ex.exams.length}; papers ${Object.values(data.papers).flat().length}: ` + data.subjects.map(s => `${s.id} ${data.papers[s.id].length}`).join(", "));
  }
}
