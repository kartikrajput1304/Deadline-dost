// Builds the search-friendly static pages from the app's own data:
//   exam-app/pwa/exam/<id>/index.html  (one per exam)
//   exam-app/pwa/about/index.html
//   exam-app/pwa/sitemap.xml, exam-app/pwa/robots.txt
// and keeps the exam count in index.html's meta tags in step with data.js.
// Run after every change to data.js or updates.json:   node exam-app/tools/make_pages.mjs
// No packages needed. The pages carry no JS: they load fast and the app stays the place for alerts.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const SITE = "https://deadlinedost.netlify.app";
const INSTA = "https://www.instagram.com/deadline__dost/";
// Leave empty until there's a real public address for the app; Instagram DMs are the contact route meanwhile.
const CONTACT_EMAIL = "";

// ---------- load the app's data exactly as the browser does ----------
const ctx = { self: {} };
vm.createContext(ctx);
for (const f of ["data.js", "syllabus.js", "cutoffs.js"]) vm.runInContext(fs.readFileSync(path.join(PWA, f), "utf8"), ctx, { filename: f });
const EXAMS = ctx.self.EXAMS, CATS = ctx.self.CATS, SUP = ctx.self.SUPPORT || {}, SYL = ctx.self.SYLLABUS || {}, CUT = ctx.self.CUTOFFS || {};
if (!Array.isArray(EXAMS) || !EXAMS.length) throw new Error("data.js gave no exams");
const feed = JSON.parse(fs.readFileSync(path.join(PWA, "updates.json"), "utf8"));
const isDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const UPDATED = isDate(feed.updated) ? feed.updated : new Date().toISOString().slice(0, 10);
const UPD = Array.isArray(feed.updates) ? feed.updates : [];


// Optional ₹15 support by UPI (self.SUPPORT in data.js). Shown on the About page only, and only when a QR image is set.
const supQR = !!SUP.qr && /^(?!\/|.*\.\.)[\w\/.-]+\.(png|jpe?g|webp|svg)$/.test(SUP.qr);
const supOK = supQR && SUP.amount > 0; // QR only: the UPI ID is never written into the public page
function supportSection() {
  if (!supOK) return "";
  const amt = String(SUP.amount);
  const qr = supQR ? `<p><img src="/${esc(SUP.qr)}" alt="UPI QR code for paying Deadline Dost" width="200" style="height:auto;background:#fff;padding:6px;border-radius:8px"></p>` : "";
  return `<h2>Support Deadline Dost</h2>
<p>Deadline Dost is free, with no ads and no login. If it helped you or your child, you can send ₹${amt} by UPI to help pay for the website and research.</p>
<p class="note"><b>Students:</b> please don't feel you have to. Only pay if a parent or guardian agrees. It's a voluntary gift: you don't get anything extra, and it can't be refunded.</p>
<p>Scan this QR code with any UPI app (on a phone, screenshot it and pick it from your gallery in the UPI app).</p>${qr}
<p>Check the name shown in your UPI app before you pay.</p>`;
}

// ---------- helpers (same wording as the app) ----------
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => typeof u === "string" && u.startsWith("https://") ? u : "";
const ST = { o: "Official", r: "Reported", e: "Expected" };
const stTag = s => { const k = ST[s] ? s : "e"; return `<span class="st ${k}">${k === "o" ? "✓ " : k === "e" ? "~ " : ""}${ST[k]}</span>`; };
const kindLabel = k => k.startsWith("form") ? "Form" : k.startsWith("exam") ? "Exam" : k.startsWith("admit") ? "Admit card" : k.startsWith("result") ? "Result" : "Notice";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = s => { const [y, m, d] = s.split("-").map(Number); return `${d} ${MON[m - 1]} ${y}`; };
const ID = /^[a-z0-9]+$/;
// Effective dates: data.js, with later announcements from updates.json on top (as events() does in the app).
function events(x) {
  const map = new Map(x.ev.map(e => [e[0], { k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] }]));
  for (const u of UPD.filter(u => u && u.exam === x.id).sort((p, q) => (p.at || 0) - (q.at || 0)))
    map.set(String(u.key || "notice"), { k: String(u.key || "notice"), a: u.a, b: u.b, t: String(u.text || "").slice(0, 160), s: ST[u.status] ? u.status : "e" });
  return [...map.values()];
}
function cycle(x) {
  const ys = events(x).map(e => e.a).filter(isDate).map(s => +s.slice(0, 4));
  if (!ys.length) return "2026–27";
  const lo = Math.min(...ys), hi = Math.max(...ys);
  return lo === hi ? String(lo) : `${lo}–${String(hi).slice(2)}`;
}
const clip = (s, n) => s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";

const CSS = `:root{color-scheme:light dark;--bg:#f7f4ec;--paper2:#ece7da;--card:#fff;--ink:#06222e;--ink2:#2c4651;--mute:#556d77;--line:#dcdcd5;--ctl:#b9bfbe;--pink:#ff2e7e;--pinkink:#c4004f;--onink:#f7f4ec;--hl:#ffd36e;--mint:#b6ecc8;--o:#11703a;--r:#1d5aa8;--e:#5b6b72;--mono:ui-monospace,"Roboto Mono","SF Mono",Menlo,Consolas,monospace}
@media (prefers-color-scheme:dark){:root:not([data-theme]){--bg:#06222e;--paper2:#0a2c3a;--card:#0d3342;--ink:#f3efe6;--ink2:#cfd9dc;--mute:#9fb3ba;--line:#1d4a5c;--ctl:#3d6272;--pinkink:#ff6fa5;--onink:#06222e;--o:#6fdc98;--r:#8fb9f2;--e:#a9bcc3}}
:root[data-theme=light]{color-scheme:light}
:root[data-theme=doom]{color-scheme:dark;--bg:#0d0b0a;--paper2:#16110f;--card:#1a1412;--ink:#f2e9dc;--ink2:#e0d4c4;--mute:#b8aa9a;--line:#3a2e28;--line:color-mix(in srgb,var(--ink) 16%,transparent);--ctl:#5a4a40;--ctl:color-mix(in srgb,var(--ink) 28%,transparent);--hov:rgba(242,233,220,.07);--pink:#ff4d2e;--pinkink:#ff7a5c;--act:#ff7a5c;--onink:#0d0b0a;--hl:#e8ff3a;--onhl:#0d0b0a;--o:#8fe39f;--r:#ffb38a;--e:#b8aca0;--urg:#ff7a4c;--soon:#ffc94b;--mint:#9fc9a8;--c-eng:#8fb8d0;--c-med:#9fc9a8;--c-sci:#b9aed8;--c-oth:#e0a8b8;--c-off:#e8c060;--c-agn:#d8a878;--c-cen:#b0c890;--c-sta:#e09a88;--c-com:#90c8c0;--c-hum:#c8a8d0}
[data-theme=doom] .pri,[data-theme=doom] .btn.pri{box-shadow:2px 2px 0 #ff4d2e}
:root[data-theme=dark]{color-scheme:dark;--bg:#06222e;--paper2:#0a2c3a;--card:#0d3342;--ink:#f3efe6;--ink2:#cfd9dc;--mute:#9fb3ba;--line:#1d4a5c;--ctl:#3d6272;--pinkink:#ff6fa5;--onink:#06222e;--o:#6fdc98;--r:#8fb9f2;--e:#a9bcc3}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink2);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-text-size-adjust:100%}
.wrap{max-width:760px;margin:0 auto;padding:20px 18px 48px}a{color:var(--pinkink)}
.top{display:flex;align-items:center;gap:10px;font-weight:800;text-decoration:none;color:var(--ink);margin-bottom:18px}.top img{width:32px;height:32px;border-radius:8px;transform:rotate(-4deg);box-shadow:2px 2px 0 var(--pink)}
h1,h2{color:var(--ink);font-weight:800}h1{font-size:clamp(28px,6.5vw,42px);line-height:1.08;letter-spacing:-.03em;margin:0 0 8px;text-wrap:balance}h2{font-size:20px;letter-spacing:-.02em;margin:30px 0 10px}
.hl{background:var(--hl);color:#06222e;padding:0 .18em;border-radius:10px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.lede{color:var(--mute);margin:0 0 18px}.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin:14px 0}
table{width:100%;border-collapse:collapse}td{padding:10px 6px;border-top:1px solid var(--line);vertical-align:top}tr:first-child td{border-top:0}td:first-child{font-weight:700;white-space:nowrap;color:var(--ink)}
.st{display:inline-block;font:700 12px var(--mono);border:1px solid currentColor;border-radius:6px;padding:1px 7px;white-space:nowrap}.st.o{color:#06222e;background:var(--mint);border-color:rgba(0,0,0,.14)}.st.r{color:var(--r)}.st.e{color:var(--e);border-style:dashed}
dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 14px;margin:0}dt{color:var(--mute)}dd{margin:0}
@media (max-width:520px){dl{grid-template-columns:1fr}dd{margin-bottom:8px}}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:8px;font-weight:650;text-decoration:none;border:1px solid var(--ctl);background:var(--card);color:var(--ink);margin:6px 8px 0 0;touch-action:manipulation;transition:transform .12s,box-shadow .12s}
.btn.pri{background:var(--ink);border-color:var(--ink);color:var(--onink);box-shadow:2px 2px 0 var(--pink)}.btn:active{transform:translate(1px,1px)}.btn.pri:active{box-shadow:1px 1px 0 var(--pink)}
@media (hover:hover) and (pointer:fine){.btn.pri:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--pink)}}
@media (prefers-reduced-motion:reduce){.btn{transition:none}}.note{font-size:14px;color:var(--mute)}
ul.rel{padding-left:20px}footer{margin-top:36px;padding-top:16px;border-top:1px solid var(--line);font-size:14px;color:var(--mute)}
html{-webkit-tap-highlight-color:transparent}
.cutw{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;padding:6px 10px}
.cutw table.cutt{width:auto;min-width:100%;font-size:14px}
.cutt th,.cutt td{padding:7px 8px;border-top:0;border-bottom:1px solid var(--line);vertical-align:top;text-align:left;line-height:1.35}
.cutt td:first-child{font-weight:400;white-space:normal;color:inherit}
.cutt thead th{font-size:12.5px;color:var(--mute);min-width:4.5em}.cutt td{min-width:5.5em}.cutt tbody th{color:var(--ink);min-width:5em}
.cy{font:700 14px var(--mono);font-variant-numeric:tabular-nums;color:var(--ink)}
.cutw small,.cuti small{display:block;font-weight:500;font-size:12px;line-height:1.3;color:var(--mute);max-width:16em}
.cutt .n,.cutkv .n{font-family:var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.cutt td.cs{white-space:nowrap;min-width:0}.cs a,.cuth a{font-size:13px}
.cutt tr.hn>*{border-bottom:0}.cutt tr.cn td,p.cn{font-size:12.5px;color:var(--mute);padding-top:0}.cf b{color:var(--ink)}
.cuti{margin:10px 0}.cuth{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px}.cuth small{display:inline;max-width:none}
dl.cutkv{grid-template-columns:repeat(auto-fill,minmax(9em,1fr));gap:6px 12px;margin:8px 0 4px}.cutkv div{min-width:0}.cutkv dt{font-size:12px}.cutkv dd{margin:0;overflow-wrap:anywhere}
p.cn{margin:4px 0 0}`;

function shell({ title, desc, canon, body, ogType = "article" }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<script>try{var t=JSON.parse(localStorage.getItem("ea-theme"));if(t==="light"||t==="dark"||t==="doom")document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canon)}">
<meta name="theme-color" content="#06222e">
<script>try{var b={light:"#f7f4ec",dark:"#06222e",doom:"#0d0b0a"}[document.documentElement.getAttribute("data-theme")];if(b)document.querySelector('meta[name="theme-color"]').setAttribute("content",b)}catch(e){}</script>
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Deadline Dost">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canon)}">
<meta property="og:image" content="${SITE}/icons/icon-512.png">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/icons/icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="/icons/icon-180.png">
<style>${CSS}</style>
</head>
<body><div class="wrap">
<a class="top" href="/"><img src="/icons/icon-192.png" alt="" width="32" height="32">Deadline Dost</a>
${body}
<footer>
<p><b>Not an official source.</b> <span class="st o">✓ Official</span> dates come from official calendars or notices, <span class="st r">Reported</span> from education news sites, and <span class="st e">~ Expected</span> from past years' patterns. Always confirm on the official website before applying. Not affiliated with NTA, UPSC, SSC, RRB or any government body.</p>
<p><a href="/">All exams</a> · <a href="/about/">About &amp; contact</a> · <a href="${INSTA}" rel="noopener">Instagram</a></p>
</footer>
</div></body>
</html>
`;
}

const contactLine = CONTACT_EMAIL
  ? `email <a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a> or message us on Instagram <a href="${INSTA}" rel="noopener">@deadline__dost</a>`
  : `message us on Instagram <a href="${INSTA}" rel="noopener">@deadline__dost</a>`;

// ---------- previous cut-offs (same table as the app's exam sheet; data from cutoffs.js) ----------
const CUT_NOTE = "Cut-offs change every year. These are past figures, most from news and education sites; check the official notice before relying on them.";
const cutSrc = r => { const u = safeUrl(r.src); return `<span class="st ${r.s === "o" ? "o" : "r"}">${r.s === "o" ? "✓ Official" : "News"}</span>${u ? ` <a href="${esc(u)}" rel="noopener">source ↗</a>` : ""}`; };
const cutNote = r => r.note ? `${r.c ? "<b>Check:</b> " : ""}${esc(r.note)}` : "";
const cutNum = v => v.length <= 16 && /^[\d.,%/\s-]+$/.test(v);
function cutTable(t) {
  const rows = (t.years || []).filter(r => r && r.values), cols = [];
  for (const r of rows) for (const k of Object.keys(r.values)) if (!cols.includes(k)) cols.push(k);
  if (!rows.length) return "";
  const yr = r => `<span class="cy">${esc(r.year)}</span>${r.label ? `<small>${esc(r.label)}</small>` : ""}`;
  if (cols.length > 6) // too wide for a phone: one card per year
    return rows.map(r => `<div class="card cuti"><div class="cuth">${yr(r)} ${cutSrc(r)}</div><dl class="cutkv">${Object.entries(r.values).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd${cutNum(String(v)) ? ` class="n"` : ""}>${esc(v)}</dd></div>`).join("")}</dl>${r.note ? `<p class="cn${r.c ? " cf" : ""}">${cutNote(r)}</p>` : ""}</div>`).join("\n");
  return `<div class="card cutw"><table class="cutt"><thead><tr><th scope="col">Year</th>${cols.map(k => `<th scope="col">${esc(k)}</th>`).join("")}<th scope="col">Source</th></tr></thead><tbody>
${rows.map(r => `<tr${r.note ? ` class="hn"` : ""}><th scope="row">${yr(r)}</th>${cols.map(k => { const v = String(r.values[k] ?? ""); return v ? `<td${cutNum(v) ? ` class="n"` : ""}>${esc(v)}</td>` : `<td class="n">–</td>`; }).join("")}<td class="cs">${cutSrc(r)}</td></tr>${r.note ? `<tr class="cn${r.c ? " cf" : ""}"><td colspan="${cols.length + 2}">${cutNote(r)}</td></tr>` : ""}`).join("\n")}
</tbody></table></div>`;
}
function cutSection(x) {
  const d = CUT[x.id];
  if (!d) return "";
  if (d.none) return `<h2>Previous cut-offs</h2>\n<p class="note">${esc(d.none)}</p>`;
  return `<h2>Previous cut-offs</h2>
${d.what ? `<p>${esc(d.what)}</p>` : ""}${d.unit ? `<p class="note">Unit: ${esc(d.unit)}</p>` : ""}
${cutTable(d)}
${(d.more || []).map(t => `<h3>${esc(t.what)}</h3>${t.unit ? `<p class="note">Unit: ${esc(t.unit)}</p>` : ""}\n${cutTable(t)}`).join("\n")}
<p class="note">${CUT_NOTE}</p>`;
}

function examPage(x) {
  const evs = events(x), url = safeUrl(x.u), cyc = cycle(x), syl = SYL[x.id];
  const job = CATS[x.c] && CATS[x.c][1] === "job";
  const title = `${x.n} ${cyc}: form dates, exam date & eligibility | Deadline Dost`;
  const firstForm = evs.find(e => e.k.startsWith("form"));
  const desc = clip(`${x.n} ${cyc}${firstForm ? ` form: ${firstForm.t} (${ST[firstForm.s] || "Expected"})` : ""}. Eligibility, official website and free deadline alerts. Conducted by ${x.by}.`, 158);
  const rel = EXAMS.filter(y => y.c === x.c && y.id !== x.id).slice(0, 8);
  const body = `<h1>${esc(x.n)}: <span class="hl">dates ${esc(cyc)}</span></h1>
<p class="lede">${esc(CATS[x.c] ? CATS[x.c][0] : "")} · ${esc(x.w)}</p>
<a class="btn pri" href="/#exam/${x.id}">☆ Follow for alerts in the app</a><a class="btn" href="/#exam/${x.id}/careers">Careers &amp; pay</a>
<h2>Dates</h2>
<div class="card"><table><tbody>
${evs.map(e => `<tr><td>${kindLabel(e.k)}</td><td>${esc(e.t)}</td><td>${stTag(e.s)}</td></tr>`).join("\n")}
</tbody></table></div>
<p class="note">${isDate(x.ck) ? `Dates checked on ${fmt(x.ck)}` : `Dates last updated ${fmt(UPDATED)}`}${url ? `. Confirm on <a href="${esc(url)}" rel="noopener">${esc(url.replace("https://", "").replace(/\/$/, ""))}</a>` : ""}. Wrong date? ${contactLine} with a link to the notice.</p>
<h2>About the exam</h2>
<div class="card"><dl>
<dt>Conducted by</dt><dd>${esc(x.by)}</dd>
<dt>${job ? "Posts / outcome" : "Admission to"}</dt><dd>${esc(x.f)}</dd>
<dt>Eligibility</dt><dd>${esc(x.el)}</dd>
${x.ag ? `<dt>Age</dt><dd>${esc(x.ag)} years (approx.)</dd>` : ""}
<dt>Stream</dt><dd>${esc(x.st)}</dd>
${syl && syl.pattern ? `<dt>Exam pattern</dt><dd>${esc(syl.pattern)}</dd>` : ""}
<dt>Official website</dt><dd>${url ? `<a href="${esc(url)}" rel="noopener">${esc(url.replace("https://", ""))}</a>` : "Varies by state / body"}</dd>
</dl></div>
${cutSection(x)}
<h2>Get reminded</h2>
<p>Follow ${esc(x.n)} in the free Deadline Dost app to see each new date as soon as it's announced, keep an application checklist, and add the dates to your phone's calendar. No login, no ads.</p>
<a class="btn pri" href="/#exam/${x.id}">Open ${esc(x.n)} in the app</a>
${rel.length ? `<h2>Related exams</h2><ul class="rel">${rel.map(y => `<li><a href="/exam/${y.id}/">${esc(y.n)}</a></li>`).join("")}</ul>` : ""}`;
  return shell({ title, desc, canon: `${SITE}/exam/${x.id}/`, body });
}

function aboutPage() {
  const body = `<h1>About Deadline Dost</h1>
<p class="lede">A free app that tracks form and exam dates for ${EXAMS.length} college entrance and government job exams after Class 12 (Science, Commerce, Arts) in India.</p>
<h2>How dates are labelled</h2>
<div class="card"><table><tbody>
<tr><td>${stTag("o")}</td><td>From the exam body's own calendar or notice.</td></tr>
<tr><td>${stTag("r")}</td><td>Reported by education news sites; not yet in an official notice.</td></tr>
<tr><td>${stTag("e")}</td><td>Estimated from past years' patterns. Treat as a rough guide only.</td></tr>
</tbody></table></div>
<p>Dates were last updated on ${fmt(UPDATED)}. Always confirm on the exam's official website before applying or paying a fee.</p>
<h2>Pay and careers figures</h2>
<p>Pay, fees and placements are approximate. College figures are medians from NIRF reports where available; government pay is worked out from official pay levels. Figures not yet checked against an official source are marked in the app.</p>
<h2>Your data</h2>
<p>There's no account and no login. The exams you follow, your checklist ticks and your settings are saved only on your phone, in the app's own storage. Clearing your browser data removes them.</p>
<h2>Independent</h2>
<p>Deadline Dost isn't affiliated with NTA, UPSC, SSC, RRB, any exam body or any government department.</p>
<h2>Contact and corrections</h2>
<p>Spotted a wrong date or a missing exam? ${contactLine[0].toUpperCase() + contactLine.slice(1)}. A link to the official notice helps us fix it quickly.</p>
${supportSection()}
<a class="btn pri" href="/">Open the app</a>`;
  return shell({ title: "About Deadline Dost: how exam dates are checked", desc: `How Deadline Dost labels exam dates (Official, Reported, Expected), where pay figures come from, what's stored on your phone, and how to report a wrong date.`, canon: `${SITE}/about/`, body, ogType: "website" });
}

// ---------- write everything ----------
const write = (rel, text) => { const f = path.join(PWA, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
// Remove pages of exams that no longer exist, so the site never serves a dropped exam.
const examDir = path.join(PWA, "exam");
const ids = new Set(EXAMS.map(x => x.id));
if (fs.existsSync(examDir)) for (const d of fs.readdirSync(examDir)) if (!ids.has(d)) fs.rmSync(path.join(examDir, d), { recursive: true, force: true });
for (const x of EXAMS) { if (!ID.test(x.id)) throw new Error(`bad exam id: ${x.id}`); write(`exam/${x.id}/index.html`, examPage(x)); }
write("about/index.html", aboutPage());
const urls = [`${SITE}/`, `${SITE}/about/`, ...EXAMS.map(x => `${SITE}/exam/${x.id}/`)];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc><lastmod>${UPDATED}</lastmod></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
// Keep the exam count in the home page's share text true.
const ip = path.join(PWA, "index.html");
const html = fs.readFileSync(ip, "utf8");
const next = html.replace(/(<meta property="og:description" content="Form dates, exam dates, syllabus and free alerts for )\d+( exams)/, `$1${EXAMS.length}$2`)
                 .replace(/(<span id="count">)\d+(<\/span>)/, `$1${EXAMS.length}$2`);
if (next !== html) fs.writeFileSync(ip, next);
console.log(`Built ${EXAMS.length} exam pages, about page, sitemap (${urls.length} URLs), robots.txt. Dates updated ${UPDATED}.`);
