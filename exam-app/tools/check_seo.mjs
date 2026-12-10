// SEO check of every HTML page the site serves. Node built-ins only; reads files, changes nothing.
// Run: node exam-app/tools/check_seo.mjs [--verbose]
// Checklist (from the aevans-eng, AgriciDaniel claude-seo and ccforseo skill checklists, read as text only):
//   title 30-65 chars and unique; meta description 70-160 chars and unique; one canonical, absolute, self-matching;
//   og:title/description/url/image + twitter:card; html lang; exactly one h1; JSON-LD parses and has @context/@type;
//   no FAQPage/HowTo (Google no longer shows them for most sites); page is in the sitemap and the sitemap lists
//   nothing that is missing; robots.txt names the sitemap and does not block the site; main text readable without JS;
//   every internal link resolves; images have alt; llms.txt present (optional).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PWA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const ORIGIN = "https://deadlinedost.netlify.app";
const VERBOSE = process.argv.includes("--verbose");
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const pages = walk(PWA).filter(f => f.endsWith(".html") && !/google[0-9a-f]+\.html$/.test(f));
const urlOf = f => { const r = path.relative(PWA, f).replace(/\\/g, "/"); return ORIGIN + "/" + (r === "index.html" ? "" : r.replace(/index\.html$/, "")); };
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i")); return m ? (m[2] ?? m[3]) : null; };
const metas = (html, key, val) => [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]).filter(t => (attr(t, key) || "").toLowerCase() === val).map(t => attr(t, "content"));
const decode = s => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&ndash;/g, "–");
const textOf = html => decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const sitemap = fs.existsSync(path.join(PWA, "sitemap.xml")) ? [...fs.readFileSync(path.join(PWA, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]) : [];
const robots = fs.existsSync(path.join(PWA, "robots.txt")) ? fs.readFileSync(path.join(PWA, "robots.txt"), "utf8") : "";
const problems = [], notes = [], titles = new Map(), descs = new Map();
const bad = (page, msg) => problems.push(`${page}: ${msg}`);

for (const f of pages) {
  const html = fs.readFileSync(f, "utf8"), page = path.relative(PWA, f).replace(/\\/g, "/"), url = urlOf(f);
  const isApp = page === "index.html";
  const title = decode((html.match(/<title>([^<]*)<\/title>/i) || [])[1] || "").trim();
  if (!title) bad(page, "no <title>"); else if (title.length < 30 || title.length > 65) bad(page, `title is ${title.length} chars (aim 30-65): "${title}"`);
  (titles.get(title) || titles.set(title, []).get(title)).push(page);
  const desc = decode(metas(html, "name", "description")[0] || "");
  if (!desc) bad(page, "no meta description"); else if (desc.length < 70 || desc.length > 160) bad(page, `description is ${desc.length} chars (aim 70-160)`);
  (descs.get(desc) || descs.set(desc, []).get(desc)).push(page);
  const canon = [...html.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi)].map(m => attr(m[0], "href"));
  if (canon.length !== 1) bad(page, `${canon.length} canonical links (want 1)`); else if (canon[0] !== url) bad(page, `canonical ${canon[0]} is not this page's address ${url}`);
  for (const p of ["og:title", "og:description", "og:url", "og:image", "og:type"]) if (!metas(html, "property", p).length) bad(page, `no ${p}`);
  const ogu = metas(html, "property", "og:url")[0]; if (ogu && ogu !== url) bad(page, `og:url ${ogu} differs from ${url}`);
  const ogi = metas(html, "property", "og:image")[0]; if (ogi && !/^https:\/\//.test(ogi)) bad(page, "og:image is not an absolute https address");
  if (!metas(html, "name", "twitter:card").length) bad(page, "no twitter:card");
  if (!/<html\b[^>]*\slang=["'][a-z]{2}/i.test(html)) bad(page, "no <html lang>");
  if (/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(html)) notes.push(`${page}: marked noindex`);
  const h1 = (html.match(/<h1\b/gi) || []).length; if (h1 !== 1) bad(page, `${h1} <h1> in the HTML (want 1)`);
  const ld = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  if (!ld.length) bad(page, "no JSON-LD");
  for (const j of ld) { try { const o = JSON.parse(j); const items = Array.isArray(o) ? o : o["@graph"] || [o];
      if (!(Array.isArray(o) ? o[0] : o)["@context"]) bad(page, "JSON-LD without @context");
      for (const it of items) { if (!it["@type"]) bad(page, "JSON-LD item without @type"); if (/^(FAQPage|HowTo)$/.test(it["@type"])) notes.push(`${page}: uses ${it["@type"]} (Google rarely shows it now)`);
        if (it["@type"] === "Event" && (!it.startDate || !it.location || !it.eventStatus)) bad(page, `Event "${it.name}" lacks startDate, location or eventStatus`); } }
    catch (e) { bad(page, "JSON-LD does not parse: " + e.message); } }
  if (!sitemap.includes(url) && !/noindex/.test(html)) bad(page, "not in sitemap.xml");
  if (!isApp) { const words = textOf(html).split(" ").length; if (words < 150) bad(page, `only ${words} words of text without JavaScript`); }
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["']/gi)) { const h = m[1]; if (h.includes("${")) continue; if (/^(https?:|mailto:|tel:|upi:|javascript:)/.test(h) && !h.startsWith(ORIGIN)) continue;
    const local = h.startsWith(ORIGIN) ? h.slice(ORIGIN.length) : h; const abs = local.startsWith("/") ? path.join(PWA, local) : path.join(path.dirname(f), local);
    const target = abs.split("?")[0]; if (!(fs.existsSync(target) && fs.statSync(target).isFile()) && !fs.existsSync(path.join(target, "index.html"))) bad(page, `internal link to ${h} goes nowhere`); }
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) if (attr(m[0], "alt") === null) bad(page, `image without alt: ${attr(m[0], "src")}`);
}
for (const [t, ps] of titles) if (t && ps.length > 1) bad(ps.join(", "), `same title "${t}"`);
for (const [d, ps] of descs) if (d && ps.length > 1) bad(ps.slice(0, 4).join(", ") + (ps.length > 4 ? ` +${ps.length - 4}` : ""), `same description`);
for (const u of sitemap) { const rel = u.slice(ORIGIN.length + 1); const p = path.join(PWA, rel, rel === "" || rel.endsWith("/") ? "index.html" : ""); if (!fs.existsSync(p)) bad("sitemap.xml", `lists ${u}, which has no file`); }
if (!/^Sitemap:\s*https:\/\/\S+sitemap\.xml/im.test(robots)) bad("robots.txt", "no Sitemap line");
if (/^Disallow:\s*\/\s*$/im.test(robots)) bad("robots.txt", "blocks the whole site");
if (!fs.existsSync(path.join(PWA, "llms.txt"))) notes.push("no llms.txt (optional: a plain summary for AI search tools)");
const hdr = fs.existsSync(path.join(PWA, "_headers")) ? fs.readFileSync(path.join(PWA, "_headers"), "utf8") : "";
for (const h of ["X-Content-Type-Options", "Referrer-Policy", "Content-Security-Policy", ...(/\.app$/.test(new URL(ORIGIN).hostname) ? [] : ["Strict-Transport-Security"]), "X-Frame-Options|frame-ancestors"]) if (!new RegExp(h, "i").test(hdr)) notes.push(`_headers: no ${h.split("|")[0]}`);

console.log(`check_seo: ${pages.length} pages, ${sitemap.length} sitemap entries; ${problems.length} problems, ${notes.length} notes`);
const group = {}; for (const p of problems) { const k = p.replace(/^[^:]+: /, "").replace(/"[^"]*"|\d+/g, "…").slice(0, 60); (group[k] = group[k] || []).push(p); }
for (const [k, list] of Object.entries(group).sort((a, b) => b[1].length - a[1].length)) {
  console.log(`\n[${list.length}] ${k}`); for (const p of list.slice(0, VERBOSE ? 999 : 4)) console.log("   " + p); if (!VERBOSE && list.length > 4) console.log(`   … ${list.length - 4} more (--verbose)`); }
if (notes.length) { console.log("\nNotes:"); for (const n of notes) console.log("   " + n); }
process.exitCode = problems.length ? 1 : 0;
