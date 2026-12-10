// Checks <subject>/resources.json against input.json and verified.txt. Usage: node check.mjs [subject ...]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(DIR).filter(d => fs.existsSync(path.join(DIR, d, "resources.json")));
for (const id of ids) {
  const I = JSON.parse(fs.readFileSync(path.join(DIR, id, "input.json"), "utf8"));
  let R; try { R = JSON.parse(fs.readFileSync(path.join(DIR, id, "resources.json"), "utf8")); } catch (e) { console.log(`✗ ${id}: bad JSON ${e.message}`); continue; }
  const v = fs.existsSync(path.join(DIR, id, "verified.txt")) ? fs.readFileSync(path.join(DIR, id, "verified.txt"), "utf8") : "";
  const all = [...(R.general || []), ...Object.values(R.chapters || {}).flatMap(c => c.resources || []), ...(R.topics || []).flatMap(t => t.resources || [])];
  const urls = [...new Set(all.map(r => r.url))];
  const have = new Set((R.topics || []).map(t => t.name + "|" + t.ch));
  const missingTopics = I.topics.filter(t => !have.has(t.name + "|" + t.ch));
  const noCh = Object.keys(I.chapters).filter(c => +c > 0 && !(R.chapters?.[c]?.resources || []).length);
  const unverified = urls.filter(u => !v.includes(u));
  const insecure = urls.filter(u => !/^https?:\/\/[^\s"'<>]+$/.test(u || ""));
  const topicNoVideo = (R.topics || []).filter(t => t.ch > 0 && !(t.resources || []).some(r => r.type === "video")).length;
  const pop = all.filter(r => r.pick === "popular").length;
  console.log(`${missingTopics.length || noCh.length || unverified.length || insecure.length ? "✗" : "✓"} ${id}: ${urls.length} urls, ${pop} popular links, topics ${have.size}/${I.topics.length}` +
    (missingTopics.length ? `, MISSING topics ${missingTopics.length}` : "") + (noCh.length ? `, chapters without resources ${noCh}` : "") +
    (unverified.length ? `, UNVERIFIED ${unverified.length} e.g. ${unverified[0]}` : "") + (insecure.length ? `, bad urls ${insecure.length}` : "") +
    `, topics without a video ${topicNoVideo}`);
}
