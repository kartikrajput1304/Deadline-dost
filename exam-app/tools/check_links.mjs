// Finds every https link in the site's files and checks that it still answers. Node built-ins only.
// Run: node exam-app/tools/check_links.mjs [--limit N] [--only host-substring]
// Output: a summary, then every link that failed, grouped by status, with the files that use it.
// Notes: many Indian government sites block automated requests, time out from abroad, or answer 403 to bots,
// so a failure here means "open it by hand", not "definitely broken". YouTube links are checked through
// YouTube's public oEmbed endpoint, which answers 404 for removed or private videos.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PWA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const LIMIT = +(arg("--limit") || 0), ONLY = arg("--only") || "";
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(PWA).filter(f => /\.(js|html|json)$/.test(f) && !/[\\/](icons)[\\/]/.test(f));
const uses = new Map();
for (const f of files) {
  const txt = fs.readFileSync(f, "utf8");
  // A quoted address is read up to its closing quote (it may hold spaces or brackets); a bare one up to a space.
  const found = [...txt.matchAll(/(["'`])(https:\/\/[^"'`\n]+?)\1/g)].map(m => m[2])
    .concat([...txt.replace(/(["'`])https:\/\/[^"'`\n]+?\1/g, "").matchAll(/https:\/\/[^\s"'<>`\\)\]]+/g)].map(m => m[0]));
  for (const raw of found) {
    let u = raw.replace(/[.,;:]+$/, "").replace(/&amp;/g, "&");
    if (/\s(?!.*\.(pdf|html?|aspx?)$)/i.test(u) && !/\.(pdf|html?|aspx?)(\?|$)/i.test(u)) u = u.split(/\s/)[0]; // prose like "https://x.in and more"
    if (/\$\{|deadlinedost\.netlify\.app|example\.|localhost|w3\.org\/2000|schema\.org/.test(u)) continue;
    if (ONLY && !u.includes(ONLY)) continue;
    try { if (!new URL(u).hostname.includes(".")) continue; } catch { continue; } // skip "https://…" in prose
    if (!uses.has(u)) uses.set(u, new Set());
    uses.get(u).add(path.relative(PWA, f).replace(/\\/g, "/"));
  }
}
let urls = [...uses.keys()]; if (LIMIT) urls = urls.slice(0, LIMIT);
const UA = "Mozilla/5.0 (compatible; DeadlineDost-linkcheck/1.0)";
async function check(u) {
  const yt = u.match(/^https:\/\/(?:www\.)?youtube\.com\/watch\?v=([\w-]{6,})/) || u.match(/^https:\/\/youtu\.be\/([\w-]{6,})/);
  const target = yt ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent("https://www.youtube.com/watch?v=" + yt[1])}` : encodeURI(decodeURI(u));
  for (const method of yt ? ["GET"] : ["HEAD", "GET"]) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
    try {
      const r = await fetch(target, { method, redirect: "follow", signal: ac.signal, headers: { "User-Agent": UA, "Accept": "*/*" } });
      clearTimeout(t); try { await r.body?.cancel(); } catch {}
      if (r.ok) return { u, s: r.status };
      if (method === "HEAD" && [403, 405, 400, 404, 501, 503].includes(r.status)) continue; // some servers refuse HEAD
      return { u, s: r.status };
    } catch (e) { clearTimeout(t); if (method === "HEAD") continue; return { u, s: e.name === "AbortError" ? "timeout" : (e.cause?.code || e.message || "error") }; }
  }
  return { u, s: "error" };
}
// A few at a time, and at most 2 at once per host, so no site is hammered.
const out = [], busy = new Map(), queue = [...urls];
async function worker() {
  while (queue.length) {
    const i = queue.findIndex(u => (busy.get(new URL(u).host) || 0) < 2); if (i < 0) { await new Promise(r => setTimeout(r, 200)); continue; }
    const u = queue.splice(i, 1)[0], h = new URL(u).host; busy.set(h, (busy.get(h) || 0) + 1);
    out.push(await check(u)); busy.set(h, busy.get(h) - 1);
    if (out.length % 50 === 0) console.error(`  ${out.length}/${urls.length}`);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
const bad = out.filter(r => typeof r.s !== "number" || r.s >= 400);
const groups = {}; for (const r of bad) (groups[r.s] = groups[r.s] || []).push(r);
console.log(`check_links: ${urls.length} links in ${files.length} files; ${out.length - bad.length} OK, ${bad.length} need a look`);
for (const [s, list] of Object.entries(groups).sort()) {
  console.log(`\n== ${s} (${list.length})`);
  for (const r of list) console.log(`  ${r.u}\n      used in: ${[...uses.get(r.u)].slice(0, 3).join(", ")}${uses.get(r.u).size > 3 ? " …" : ""}`);
}
