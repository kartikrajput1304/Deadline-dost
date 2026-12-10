// Checks <subject>/explanations.json: all topics, word limits, terms, video/based_on URLs from resources.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const wc = s => String(s || "").trim().split(/\s+/).filter(Boolean).length;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(DIR).filter(d => fs.existsSync(path.join(DIR, d, "explanations.json")));
for (const id of ids) {
  const I = JSON.parse(fs.readFileSync(path.join(DIR, id, "input.json"), "utf8"));
  const R = JSON.parse(fs.readFileSync(path.join(DIR, id, "resources.json"), "utf8"));
  let E; try { E = JSON.parse(fs.readFileSync(path.join(DIR, id, "explanations.json"), "utf8")); } catch (e) { console.log(`✗ ${id}: bad JSON ${e.message}`); continue; }
  const urls = new Set([...(R.general || []), ...Object.values(R.chapters || {}).flatMap(c => c.resources || []), ...(R.topics || []).flatMap(t => t.resources || [])].map(r => r.url));
  const have = new Map((E.topics || []).map(t => [t.name + "|" + t.ch, t]));
  const miss = I.topics.filter(t => !have.has(t.name + "|" + t.ch));
  const p = []; let words = 0, n = 0, flagged = [];
  for (const t of E.topics || []) {
    if (t.check) flagged.push(t.name);
    if (t.ch === 0) continue;
    n++; const w = wc(t.explain); words += w;
    if (w < 60 || w > 180) p.push(`explain ${w}w: ${t.name}`);
    if (!(t.terms || []).length) p.push(`no terms: ${t.name}`);
    for (const x of t.terms || []) if (wc(x.meaning) > 30) p.push(`long meaning: ${t.name}/${x.term}`);
    if (!(t.remember || []).length) p.push(`no remember: ${t.name}`);
    if (t.video && !urls.has(t.video.url)) p.push(`video not in resources: ${t.name}`);
    if (!t.video) p.push(`no video: ${t.name}`);
    for (const u of t.based_on || []) if (!urls.has(u)) p.push(`based_on not in resources: ${t.name}`);
  }
  console.log(`${miss.length || p.length ? "✗" : "✓"} ${id}: ${have.size}/${I.topics.length} topics, avg ${n ? Math.round(words / n) : 0} words, ${flagged.length} flagged` +
    (miss.length ? `, MISSING ${miss.length}` : "") + (p.length ? `\n   ${p.slice(0, 8).join("\n   ")}${p.length > 8 ? `\n   …+${p.length - 8} more` : ""}` : ""));
}
