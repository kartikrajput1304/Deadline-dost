// Builds the in-app topic explanations for the Boards tab: exam-app/pwa/guides/<subject>.js
// from exam-app/research/board-resources/<subject>/{explanations.json,resources.json}.
// Run:  node exam-app/tools/make_guides.mjs            (every subject that has explanations.json)
//       node exam-app/tools/make_guides.mjs physics    (one subject)
// Subjects without explanations.json (or with a file that doesn't parse yet) are skipped and keep any old guide.
// Every link must be https and listed in that subject's resources.json; anything else is dropped. Node built-ins only.
// Explanations are read inside the app. PDF files are linked only when they are official (NCERT or CBSE on their own
// government sites, e.g. the NCERT chapter); any other .pdf link is dropped. The app marks the kept ones "PDF".
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RES = path.join(HERE, "..", "research", "board-resources");
const OUT = path.join(HERE, "..", "pwa", "guides");
const BOARDS = path.join(HERE, "..", "pwa", "boards");
const SUBJECTS = ["physics", "chemistry", "maths", "biology", "english", "accountancy", "bst", "economics", "history", "polsci", "geography"];
const LINK_KEYS = ["title", "url", "source", "type", "lang", "pick", "popular"];

const str = v => typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
const isHttps = u => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
const isPdf = u => { try { return /\.pdf$/i.test(new URL(u).pathname); } catch { return true; } };
const GOV = /(^|\.)(ncert\.nic\.in|cbseacademic\.nic\.in|cbse\.gov\.in|cbse\.nic\.in)$/i;
const okPdf = r => r.pick === "official" && (() => { try { return GOV.test(new URL(r.url).hostname); } catch { return false; } })();
const readJson = f => JSON.parse(fs.readFileSync(f, "utf8").replace(/^﻿/, ""));

// The board data, only to check that topic names and chapters match what the app shows.
function boardTopics(id) {
  const f = path.join(BOARDS, `${id}.js`);
  if (!fs.existsSync(f)) return null;
  const ctx = { self: {} };
  try { vm.runInNewContext(fs.readFileSync(f, "utf8"), ctx, { timeout: 2000 }); } catch { return null; }
  const B = ctx.self.BOARDS && ctx.self.BOARDS[id];
  return B && Array.isArray(B.topics) ? new Set(B.topics.map(t => `${t.ch}|${t.name}`)) : null;
}

function build(id) {
  const dir = path.join(RES, id), exF = path.join(dir, "explanations.json"), reF = path.join(dir, "resources.json");
  if (!fs.existsSync(exF)) return { skip: "no explanations.json yet" };
  if (!fs.existsSync(reF)) return { skip: "no resources.json" };
  let ex, re;
  try { ex = readJson(exF); } catch (e) { return { skip: `explanations.json doesn't parse (${e.message.slice(0, 60)})` }; }
  try { re = readJson(reF); } catch (e) { return { skip: `resources.json doesn't parse (${e.message.slice(0, 60)})` }; }
  if (!Array.isArray(ex.topics)) return { skip: "explanations.json has no topics list" };

  let dropped = 0;
  // A guide older than its research files was built before a writer finished: the log says so.
  const outF = path.join(OUT, `${id}.js`), outT = fs.existsSync(outF) ? fs.statSync(outF).mtimeMs : 0;
  const stale = outT > 0 && [exF, reF].some(f => fs.statSync(f).mtimeMs > outT);
  // Every URL listed anywhere in resources.json; links are only kept if they appear here.
  const known = new Map();
  const remember = r => { if (r && typeof r.url === "string" && !known.has(r.url)) known.set(r.url, r); };
  (re.general || []).forEach(remember);
  Object.values(re.chapters || {}).forEach(c => (c.resources || []).forEach(remember));
  (re.topics || []).forEach(t => (t.resources || []).forEach(remember));
  const clean = r => {
    if (!r || !isHttps(r.url) || (isPdf(r.url) && !okPdf(r)) || !known.has(r.url) || !str(r.title)) { dropped++; return null; }
    const o = {};
    for (const k of LINK_KEYS) { const v = k === "url" ? r.url : str(r[k]); if (v) o[k] = v; }
    if (o.pick !== "official" && o.pick !== "popular") delete o.pick;
    return o;
  };

  const chapters = {};
  for (const [ch, c] of Object.entries(re.chapters || {})) {
    if (!/^\d+$/.test(ch)) continue;
    const links = (c.resources || []).map(clean).filter(Boolean);
    if (links.length) chapters[ch] = links;
  }

  const resTopic = new Map((re.topics || []).map(t => [`${t.ch}|${t.name}`, t]));
  const chRes = ch => ((re.chapters || {})[String(ch)] || {}).resources || [];
  const known2 = boardTopics(id);
  const topics = [], seen = new Set();
  let unmatched = 0, skipped = 0, videos = 0, checks = 0, links = 0;
  for (const t of ex.topics) {
    const name = str(t && t.name), ch = Number.isInteger(t && t.ch) && t.ch >= 0 ? t.ch : -1, explain = str(t && t.explain);
    const key = `${ch}|${name}`;
    if (!name || ch < 0 || !explain || seen.has(key)) { skipped++; continue; }
    seen.add(key);
    if (known2 && !known2.has(key)) unmatched++;
    const rt = resTopic.get(key) || { resources: [] };
    // The video: its URL must be https and listed in resources.json (topic first, then chapter, then anywhere).
    let video = null;
    const v = t.video;
    if (v && isHttps(v.url) && !isPdf(v.url) && known.has(v.url)) {
      const r = (rt.resources || []).find(x => x.url === v.url) || chRes(ch).find(x => x.url === v.url) || known.get(v.url);
      video = { title: str(v.title) || str(r.title), url: v.url, source: str(v.source) || str(r.source) };
      if (r.pick === "official" || r.pick === "popular") video.pick = r.pick;
      if (str(r.popular)) video.popular = str(r.popular);
      if (!video.title) video = null;
    } else if (v) dropped++;
    if (video) videos++;
    const tl = (rt.resources || []).filter(x => !video || x.url !== video.url).map(clean).filter(Boolean);
    links += tl.length;
    const terms = (Array.isArray(t.terms) ? t.terms : []).map(x => ({ term: str(x && x.term), meaning: str(x && x.meaning) })).filter(x => x.term && x.meaning);
    const rem = (Array.isArray(t.remember) ? t.remember : []).map(str).filter(Boolean);
    const o = { name, ch, terms, explain };
    if (str(t.example)) o.example = str(t.example);
    o.remember = rem;
    if (video) o.video = video;
    o.links = tl;
    o.check = !!t.check;
    if (o.check) checks++;
    topics.push(o);
  }
  if (!topics.length) return { skip: "no topic has an explanation" };
  const data = { id, written: str(ex.written), checked: str(re.checked), chapters, topics };
  return { data, stats: { topics: topics.length, skipped, unmatched, videos, checks, links, chapters: Object.keys(chapters).length, dropped, stale } };
}

const want = process.argv.slice(2);
for (const w of want) if (!SUBJECTS.includes(w)) { console.error(`Unknown subject "${w}". Known: ${SUBJECTS.join(", ")}`); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
let wrote = 0;
for (const id of want.length ? want : SUBJECTS) {
  const r = build(id);
  if (r.skip) { console.log(`${id}: skipped (${r.skip})`); continue; }
  const s = r.stats;
  // U+2028/U+2029 are line breaks to pre-2019 JS engines: escape them so the file always parses.
  const json = JSON.stringify(r.data).replace(/[\u2028\u2029]/g, c => "\\u" + c.charCodeAt(0).toString(16));
  const js = `/* Topic explanations for the Boards tab (${id}). Built by exam-app/tools/make_guides.mjs: don't edit by hand. */\n`
    + `self.GUIDES = self.GUIDES || {};\nself.GUIDES[${JSON.stringify(id)}] = ${json};\n`;
  fs.writeFileSync(path.join(OUT, `${id}.js`), js);
  wrote++;
  console.log(`${id}: ${s.topics} topics (${s.checks} being double-checked), ${s.videos} videos, ${s.links} topic links, ${s.chapters} chapters with links`
    + `${s.skipped ? `, ${s.skipped} skipped (no explanation)` : ""}${s.unmatched ? `, ${s.unmatched} NOT matching boards/${id}.js topics` : ""}${s.dropped ? `, ${s.dropped} links dropped (non-official PDF, not https or not listed)` : ""}, ${Math.round(Buffer.byteLength(js) / 1024)} KB`
    + `${s.stale ? " (the old guide was older than its research files)" : ""}`);
}
console.log(`Wrote ${wrote} guide file${wrote === 1 ? "" : "s"} to ${path.relative(process.cwd(), OUT) || OUT}`);
