// Builds the search-friendly static pages from the app's own data:
//   exam-app/pwa/exam/<id>/index.html  (one per exam)
//   exam-app/pwa/about/index.html, exam-app/pwa/privacy/index.html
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
// The app's shared calendar code (mods/kit.js, pure part only: no DD here) builds the per-exam calendar feeds.
vm.runInContext(fs.readFileSync(path.join(PWA, "mods", "kit.js"), "utf8"), ctx, { filename: "mods/kit.js" });
const KIT = ctx.self.DD_KIT;
// mods/school.js (pure part: no DD here) gives the widget's countdown and the /sd/ page's checks, so they match the app.
vm.runInContext(fs.readFileSync(path.join(PWA, "mods", "school.js"), "utf8"), ctx, { filename: "mods/school.js" });
const SCH = ctx.self.DD_SCHOOL;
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
const KINDS = [["form","Form"],["exam","Exam"],["admit","Admit card"],["result","Result"],["corr","Correction window"],["akey","Answer key"],["recheck","Re-check window"],["supp","Supplementary exam"],["counsel","Counselling round"],["schol","Scholarship"]]; // same as index.html
const kindLabel = k => (KINDS.find(([p]) => String(k).startsWith(p)) || [0, "Notice"])[1];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = s => { const [y, m, d] = s.split("-").map(Number); return `${d} ${MON[m - 1]} ${y}`; };
const ID = /^[a-z0-9]+$/;
// Effective dates: data.js, with later announcements from updates.json on top (as events() does in the app).
function events(x) {
  const map = new Map(x.ev.map(e => [e[0], { k: e[0], a: e[1], b: e[2], t: e[3], s: e[4], src: safeUrl(e[5]) }]));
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

// Search titles: Google shows about 60 characters, so take the first wording that fits in 65.
function examTitle(n, cyc) {
  const opts = [`${n} ${cyc}: form dates, exam date & eligibility | Deadline Dost`, `${n} ${cyc}: form & exam dates, eligibility | Deadline Dost`,
    `${n} ${cyc}: exam dates & eligibility | Deadline Dost`, `${n} ${cyc}: dates & eligibility | Deadline Dost`, `${n} ${cyc}: exam dates & eligibility`, `${n} ${cyc}: dates & eligibility`];
  return opts.find(t => t.length <= 65) || `${n} ${cyc} dates`;
}
// Structured data (JSON-LD). No Event markup: many dates are only "Expected", and Google's event results are for
// public events people attend. No FAQPage/HowTo: Google shows them for few sites now.
const ORG = { "@type": "Organization", "@id": `${SITE}/#org`, name: "Deadline Dost", url: `${SITE}/`, logo: `${SITE}/icons/icon-512.png`, sameAs: [INSTA] };
const ldTag = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const crumbs = list => ({ "@type": "BreadcrumbList", itemListElement: list.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) });
const pageLd = ({ type = "WebPage", name, desc, url, modified, trail }) => ldTag({ "@context": "https://schema.org", "@graph": [
  { "@type": type, "@id": url, url, name, description: desc, inLanguage: "en-IN", isPartOf: { "@id": `${SITE}/#site` }, publisher: { "@id": `${SITE}/#org` }, ...(modified ? { dateModified: modified } : {}) },
  crumbs(trail), ORG] });
const lastChecked = x => isDate(x.ck) && x.ck > UPDATED ? x.ck : UPDATED;

function shell({ title, desc, canon, body, ogType = "article", ld = "", noindex = false, tail = "" }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<script>try{var t=JSON.parse(localStorage.getItem("ea-theme"));if(t==="light"||t==="dark"||t==="doom")document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>${noindex ? `\n<meta name="robots" content="noindex">` : ""}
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
${ld}
<style>${CSS}</style>
</head>
<body><div class="wrap">
<a class="top" href="/"><img src="/icons/icon-192.png" alt="" width="32" height="32">Deadline Dost</a>
${body}
<footer>
<p><b>Not an official source.</b> <span class="st o">✓ Official</span> dates come from official calendars or notices, <span class="st r">Reported</span> from education news sites, and <span class="st e">~ Expected</span> from past years' patterns. Always confirm on the official website before applying. Not affiliated with NTA, UPSC, SSC, RRB or any government body.</p>
<p><a href="/">All exams</a> · <a href="/about/">About &amp; contact</a> · <a href="/privacy/">Privacy</a> · <a href="${INSTA}" rel="noopener">Instagram</a></p>
</footer>
</div>${tail}</body>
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

// Static calendar feed per exam (exam/<id>/dates.ics): Official and Reported dates only, no personal data.
// Past dates stay in (a calendar keeps history), and DTSTAMP is the data date, so an unchanged exam gives an unchanged file.
const feedEvents = x => KIT.ics.examEvents(x, events(x));
function examFeed(x) {
  return KIT.ics.file(feedEvents(x), { name: `${x.n} dates (Deadline Dost)`, refresh: true, stamp: UPDATED.replace(/-/g, "") + "T000000Z" });
}

function examPage(x) {
  const evs = events(x), url = safeUrl(x.u), cyc = cycle(x), syl = SYL[x.id];
  const job = CATS[x.c] && CATS[x.c][1] === "job";
  const title = examTitle(x.n, cyc);
  const firstForm = evs.find(e => e.k.startsWith("form"));
  const desc = clip(`${x.n} ${cyc}${firstForm ? ` form: ${firstForm.t} (${ST[firstForm.s] || "Expected"})` : ""}. Eligibility, official website and free deadline alerts. Conducted by ${x.by}.`, 158);
  const rel = EXAMS.filter(y => y.c === x.c && y.id !== x.id).slice(0, 8);
  const body = `<h1>${esc(x.n)}: <span class="hl">dates ${esc(cyc)}</span></h1>
<p class="lede">${esc(CATS[x.c] ? CATS[x.c][0] : "")} · ${esc(x.w)}</p>
<a class="btn pri" href="/#exam/${x.id}">☆ Follow for alerts in the app</a><a class="btn" href="/#exam/${x.id}/careers">Careers &amp; pay</a>
<h2>Dates</h2>
<div class="card"><table><tbody>
${evs.map(e => `<tr><td>${kindLabel(e.k)}</td><td>${esc(e.t)}</td><td>${stTag(e.s)}${e.src ? ` <a href="${esc(e.src)}" rel="noopener">source</a>` : ""}</td></tr>`).join("\n")}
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
${feedEvents(x).length ? `<p class="note">Calendar feed: <a href="/exam/${x.id}/dates.ics">${esc(x.n)} dates (.ics)</a>. Add this link once in your calendar app ("subscribe" or "add from URL") and new Official and Reported dates show up by themselves. It holds exam dates only, nothing about you.</p>` : ""}
${rel.length ? `<h2>Related exams</h2><ul class="rel">${rel.map(y => `<li><a href="/exam/${y.id}/">${esc(y.n)}</a></li>`).join("")}</ul>` : ""}`;
  const canon = `${SITE}/exam/${x.id}/`;
  return shell({ title, desc, canon, body, ld: pageLd({ name: title, desc, url: canon, modified: lastChecked(x), trail: [["All exams", `${SITE}/`], [x.n, canon]] }) });
}

/* ---------- privacy policy (for the website and the Android app; Google Play links here) ----------
   Every sentence describes what the code does. Change this page and PRIVACY_DATE when any of these change:
   netlify/functions/chat.mjs and teach.mjs (AI companies, limits), exam-app/android-app/www/phone.js (what the app sends),
   exam-app/android-app/build.mjs (permissions). Needs a qualified person's review before it is relied on. */
const PRIVACY_DATE = "2026-12-31";
function privacyPage() {
  const ext = (u, t) => `<a href="${u}" rel="noopener">${t}</a>`;
  const body = `<h1>Privacy policy</h1>
<p class="lede">For the Deadline Dost Android app and the website ${SITE.replace("https://", "")}. Last updated: ${fmt(PRIVACY_DATE)}.</p>
<div class="card"><p style="margin-top:0"><b>In short</b></p><ul class="rel">
<li>There is no account and no login. We don't ask for your name, phone number or email.</li>
<li>There are no ads and no tracking tools.</li>
<li>In the Android app, the exams you follow and the papers you save stay on your phone.</li>
<li>On the website only, questions you ask the AI are sent to AI companies to get an answer, along with some of the exams you follow. The Android app has no AI.</li></ul></div>

<h2>The Android app</h2>
<p><b>Saved on your phone:</b> the exams you follow, your reminders, the question papers you download and a copy of the exam dates. We never receive any of this. Other apps can't read it, and the app turns off Android's cloud backup for it.</p>
<p><b>Sent over the internet:</b></p><ul class="rel">
<li>The app asks our website for newer exam dates and paper lists. It doesn't send which exams you follow.</li>
<li>When you download a paper, your phone gets it straight from the official website, such as CBSE or UPSC.</li></ul>
<p>As with any website visit, these sites can see your internet (IP) address, basic details about your phone and the file you asked for. Official websites may also set cookies. They follow their own privacy policies.</p>
<p><b>Permissions:</b> internet access, notifications (only if you allow them, for exam reminders), and starting after a restart and waking the phone (so reminders still arrive). The app doesn't ask for your location, contacts, camera, microphone or photos.</p>
<p><b>Other apps:</b> papers open in your phone's PDF app and links open in your browser. Those apps have their own privacy policies.</p>
<p><b>Google Play:</b> Google may show us totals, such as the number of installs, and crash reports that don't name you.</p>

<h2>The website</h2>
<p><b>Saved in your browser:</b> the exams you follow, checklist ticks, settings, saved answers and anything you choose to save in our tools, such as marks or notes. It stays on your device, apart from what is sent when you use the AI (see below). Your AI chat is kept only until you close the tab, unless you save an answer. The photo tool works on your device and never uploads your photo.</p>
<p><b>Questions to the AI (Ask Dost, Talk to Dost and Dost Teacher):</b> when you ask something, we send an AI company your question, the recent messages in that chat and the exam or topic it is about. We also send up to five exams you follow, unless you untick “Use my followed exams” in the chat. We don't pass on your IP address, and we don't keep your questions or the answers on our server.</p>
<ul class="rel">
<li><b>Groq</b> says it doesn't keep questions by default, but may keep some for up to 30 days to fix faults or look into misuse. ${ext("https://console.groq.com/docs/your-data", "How Groq handles data")}</li>
<li><b>Google (Gemini)</b> may use questions sent to its free service to improve its products, and people may read them. ${ext("https://ai.google.dev/gemini-api/terms", "Gemini API terms")}</li>
<li><b>OpenRouter</b> passes questions to the companies running the other models you can pick. These are free versions, and those companies may keep questions or use them to improve their products. ${ext("https://openrouter.ai/privacy", "OpenRouter's privacy policy")}</li></ul>
<p><b>Please don't type or say</b> your name, phone number, address, marks, passwords or OTPs in the chat. You can use the rest of the website without the AI.</p>
<p><b>Voice:</b> if you use the microphone, your browser turns your speech into text. In Chrome, Google does this. We get only the text, never a recording.</p>
<p><b>Daily limits:</b> to stop misuse, our server turns your IP address into a short code and counts questions against it. The code is held in memory for about a day and is never written to a file.</p>
<p><b>Hosting:</b> the website runs on Netlify, which handles every visit and can see your IP address. ${ext("https://www.netlify.com/privacy/", "Netlify's privacy policy")}</p>
<p><b>Gifts:</b> if you choose to support us by UPI, your payment app handles it, and it may show us your name and UPI ID. We never see your bank details or PIN.</p>

<h2>Who we share data with</h2>
<p>We don't sell your data or give it to advertisers. Information goes only to the services named on this page, for the reasons given.</p>

<h2>Security</h2>
<p>The app and the website use encrypted (https) connections. The app won't download from a website whose security certificate can't be checked.</p>

<h2>How long data is kept, and how to delete it</h2>
<ul class="rel">
<li><b>Android app:</b> unfollow an exam to remove it and its reminders, and tap Delete on a saved paper. Uninstalling the app removes everything it saved.</li>
<li><b>Website:</b> clear the browser's data for this site to remove everything it saved.</li>
<li><b>Our side:</b> we have no accounts and keep no record of you, so there is usually nothing for us to delete. If you've messaged us, you can ask us to delete that conversation.</li></ul>

<h2>Students under 18</h2>
<p>Deadline Dost is made for students finishing Class 12, and some are under 18. We don't ask for personal details. If you're under 18, please read this page with a parent or guardian, and check with them before using the AI chat.</p>

<h2>Changes</h2>
<p>If we change how data is handled, we'll update this page and the date at the top.</p>

<h2>Contact</h2>
<p>For any privacy question or request, message us on Instagram ${ext(INSTA, "@deadline__dost")}. Please don't include passwords, OTPs or ID numbers.</p>
<p class="note">Deadline Dost isn't a government app and isn't linked to any exam body.</p>`;
  const title = "Deadline Dost privacy policy: Android app and website", desc = "What the Deadline Dost Android app and website save on your phone, what is sent over the internet and to whom, and how to delete it.";
  return shell({ title, desc, canon: `${SITE}/privacy/`, body, ogType: "website", ld: pageLd({ name: title, desc, url: `${SITE}/privacy/`, modified: PRIVACY_DATE, trail: [["All exams", `${SITE}/`], ["Privacy policy", `${SITE}/privacy/`]] }) });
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
<p>There's no account and no login. The exams you follow, your checklist ticks and your settings are saved only on your phone, in the app's own storage. Clearing your browser data removes them. Questions you ask the AI are sent to AI companies to get an answer. Read the <a href="/privacy/">privacy policy</a>.</p>
<h2>Independent</h2>
<p>Deadline Dost isn't affiliated with NTA, UPSC, SSC, RRB, any exam body or any government department.</p>
<h2>Contact and corrections</h2>
<p>Spotted a wrong date or a missing exam? ${contactLine[0].toUpperCase() + contactLine.slice(1)}. A link to the official notice helps us fix it quickly.</p>
${supportSection()}
<a class="btn pri" href="/">Open the app</a>`;
  const title = "About Deadline Dost: how exam dates are checked", desc = `How Deadline Dost labels exam dates (Official, Reported, Expected), where pay figures come from, what's stored on your phone, and how to report a wrong date.`;
  return shell({ title, desc, canon: `${SITE}/about/`, body, ogType: "website", ld: pageLd({ type: "AboutPage", name: title, desc, url: `${SITE}/about/`, modified: UPDATED, trail: [["All exams", `${SITE}/`], ["About", `${SITE}/about/`]] }) });
}

// ---------- 185: countdown box for school websites (widget/index.html?exam=<id>[,<id>…]) ----------
// Each exam's Official and Reported dates are written into the page; the next one is picked in the visitor's browser
// on the day they look (SCH.nextDate, the same function the tests check), so the countdown never goes stale by itself.
// noindex and not in the sitemap. Framing by other sites needs a _headers change (see the Phase 8 report): not made here.
function widgetData() {
  const W = {};
  for (const x of EXAMS) {
    const ev = events(x).filter(e => (e.s === "o" || e.s === "r") && isDate(e.a) && (isDate(e.b) && e.b >= e.a ? e.b : e.a) >= UPDATED)
      .map(e => [String(e.k).slice(0, 20), e.a, isDate(e.b) ? e.b : "", String(e.t || "").slice(0, 80), e.s]);
    W[x.id] = { n: String(x.n).slice(0, 80), ev };
  }
  return W;
}
function widgetPage() {
  const title = "Exam countdown box for school websites | Deadline Dost";
  const desc = "A free countdown box for school websites: days left to an exam's next Official or Reported date, from Deadline Dost. No ads, no cookies, no tracking.";
  const canon = `${SITE}/widget/`;
  const data = JSON.stringify(widgetData()).replace(/</g, "\\u003c");
  const kinds = JSON.stringify(KINDS);
  const script = `(function(){"use strict";
var W=${data},KINDS=${kinds},SITE=${JSON.stringify(SITE)},MON=${JSON.stringify(MON)};
var isDate=${SCH.isDate.toString()};
var dayN=${SCH.dayN.toString()};
var diffD=${SCH.diffD.toString()};
var nextDate=${SCH.nextDate.toString()};
var kindLabel=function(k){for(var i=0;i<KINDS.length;i++)if(String(k).indexOf(KINDS[i][0])===0)return KINDS[i][1];return "Notice";};
var p2=function(n){return String(n).padStart(2,"0");},d=new Date(),today=d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
var fmt=function(s){return (+s.slice(8))+" "+MON[+s.slice(5,7)-1]+" "+s.slice(0,4);};
var q=new URLSearchParams(location.search).get("exam")||"";
var ids=q.length>200?[]:q.split(",").filter(function(id,i,a){return /^[a-z0-9]{1,20}$/.test(id)&&Object.prototype.hasOwnProperty.call(W,id)&&a.indexOf(id)===i;}).slice(0,4);
if(!ids.length)return;
var el=function(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;};
var box=document.getElementById("w");
ids.forEach(function(id){var x=W[id],n=nextDate(x.ev.map(function(e){return {k:e[0],a:e[1],b:e[2],t:e[3],s:e[4]};}),today),c=el("div","wc");
c.appendChild(el("p","wn",x.n));
if(!n){c.appendChild(el("p","wt","No Official or Reported date on file yet."));}
else{var what=n.what==="opens"?"Form opens":n.what==="closes"?"Form closes":kindLabel(n.k)+(n.what==="ends"?" ends":"");
var big=el("p","wd");big.appendChild(el("b",null,n.n===0?"Today":String(n.n)));if(n.n>0)big.appendChild(document.createTextNode(n.n===1?" day":" days"));c.appendChild(big);
c.appendChild(el("p","wt",what+": "+fmt(n.day)));var s=el("span","st "+n.s,n.s==="o"?"\\u2713 Official":"Reported");c.appendChild(s);}
var a=el("a",null,"All dates \\u2197");a.href=SITE+"/exam/"+id+"/";a.target="_blank";a.rel="noopener";var f=el("p","wf");f.appendChild(a);c.appendChild(f);box.appendChild(c);});
var foot=el("p","wx","Deadline Dost \\u00b7 check the official website before you act");box.appendChild(foot);
box.hidden=false;document.documentElement.className="emb";})();`;
  const css = `:root{color-scheme:light dark;--bg:#f7f4ec;--card:#fff;--ink:#06222e;--mute:#556d77;--line:#dcdcd5;--pinkink:#c4004f;--mint:#b6ecc8;--r:#1d5aa8}
@media (prefers-color-scheme:dark){:root{--bg:#06222e;--card:#0d3342;--ink:#f3efe6;--mute:#9fb3ba;--line:#1d4a5c;--pinkink:#ff6fa5;--r:#8fb9f2}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--pinkink)}.help{max-width:720px;margin:0 auto;padding:18px}.emb .help{display:none}#w{padding:8px}
.wc{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 8px}.wc p{margin:0}
.wn{font-weight:800}.wd{font-size:28px;line-height:1.2}.wd b{font-size:34px}.wt{color:var(--mute);font-size:14px}.wf{font-size:13px;margin-top:4px!important}
.wx{font-size:11px;color:var(--mute);margin:0}.st{display:inline-block;font:700 12px ui-monospace,Menlo,Consolas,monospace;border:1px solid currentColor;border-radius:6px;padding:1px 7px}
.st.o{color:#06222e;background:var(--mint);border-color:rgba(0,0,0,.14)}.st.r{color:var(--r)}pre{white-space:pre-wrap;word-break:break-all;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:10px;font-size:13px}`;
  const sample = EXAMS.find(x => x.id === "jeemain") ? "jeemain" : EXAMS[0].id;
  const embed = `<iframe src="${SITE}/widget/?exam=${sample}" title="Exam countdown from Deadline Dost" width="320" height="200" style="border:0;max-width:100%" loading="lazy"></iframe>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="robots" content="noindex">
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Deadline Dost">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${SITE}/icons/icon-512.png">
<meta name="twitter:card" content="summary">
<meta name="referrer" content="no-referrer">
${pageLd({ name: title, desc, url: canon, modified: UPDATED, trail: [["All exams", `${SITE}/`], ["Countdown box", canon]] })}
<style>${css}</style>
</head>
<body>
<div id="w" hidden aria-live="polite"></div>
<main class="help">
<h1>Exam countdown box for school websites</h1>
<p>This small box shows how many days are left until an exam's next date: a form opening or closing, an admit card, the exam itself or a result. It only counts down to dates marked Official (from the exam body's own notice) or Reported (from news sites). Expected dates, which are guesses from past years, are never used.</p>
<h2>How to add it to your school website</h2>
<p>Copy the code below and paste it into your website's page editor where it accepts HTML. Change <b>${esc(sample)}</b> to the exam you want. You can list up to four exams, separated by commas. The easiest way to get the code for any exam is the "Countdown box for your school website" section in the app's Guide tab.</p>
<pre>${esc(embed)}</pre>
<h2>Privacy</h2>
<p>The box has no ads, sets no cookies and does no tracking. It does not read or store anything about the people who visit your website. The dates are written into this page when Deadline Dost updates its data, and the count of days is worked out in the visitor's own browser.</p>
<p>Dates last updated ${fmt(UPDATED)}. Deadline Dost is not an official source: always confirm dates on the exam's official website. <a href="/">Open the Deadline Dost app</a>.</p>
</main>
<script>${script}</script>
</body>
</html>
`;
}

// ---------- 183: receive shared school dates (sd/#sd1~…) ----------
// The dates are in the #fragment, which browsers never send to the server. mods/school.js checks them as untrusted
// input; nothing is saved until the student taps Add. noindex and not in the sitemap.
function sdPage() {
  const title = "Add shared school dates | Deadline Dost";
  const desc = "Add practical, viva and pre-board dates that a classmate or teacher shared with you by QR code or link. Saved only on your phone.";
  const canon = `${SITE}/sd/`;
  const body = `<h1>Add shared school dates</h1>
<div class="card" id="sd-out" aria-live="polite"><p>Checking the dates in this link…</p><noscript><p>This page needs JavaScript to read the dates in the link.</p></noscript></div>
<h2>What this page does</h2>
<p>A classmate or teacher made a QR code or link of school dates, such as practicals, viva or pre-board exams, in the Deadline Dost app. The dates are inside the link itself, after the # sign. Browsers never send that part of a link to a website's server, so the dates go straight from their phone to yours.</p>
<p>This page checks the dates strictly. If anything in the link looks wrong, nothing is added. If the dates look fine, you see them first, and they are saved only when you tap Add. They go into "My school dates" in the Study tab of the app, on this phone only. You can delete any of them there.</p>
<p>School dates come from your school, not from Deadline Dost. If a date looks wrong, ask your teacher. My school dates holds up to 30 dates.</p>
<p><a class="btn" href="/">Open the Deadline Dost app</a></p>`;
  const tail = `
<script src="/mods/school.js"></script>
<script>(function(){"use strict";
var S=self.DD_SCHOOL,out=document.getElementById("sd-out"),MON=${JSON.stringify(MON)};
var p=function(t){var e=document.createElement("p");e.textContent=t;return e;};
var fmt=function(s){return (+s.slice(8))+" "+MON[+s.slice(5,7)-1]+" "+s.slice(0,4);};
var show=function(){out.textContent="";for(var i=0;i<arguments.length;i++)out.appendChild(arguments[i]);};
if(!S){show(p("Couldn't load the checker. Check your internet and open the link again."));return;}
if(location.hash.length<2){show(p("This link has no school dates in it. Ask for the QR code or link again."));return;}
var r=S.decodeShare(location.hash);
if(!r.ok){show(p(r.why==="long"?"This link is too long to be a school-dates link, so nothing was added.":"This isn't a valid school-dates link, so nothing was added. Ask for a new QR code or link."));return;}
var ul=document.createElement("ul");r.rows.forEach(function(x){var li=document.createElement("li");li.textContent=fmt(x.d)+" \\u00b7 "+x.t;ul.appendChild(li);});
var b=document.createElement("button");b.className="btn pri";b.type="button";b.textContent="Add to My school dates";
var c=document.createElement("a");c.className="btn";c.href="/";c.textContent="Cancel";
b.addEventListener("click",function(){var old=[];try{old=JSON.parse(localStorage.getItem("ea-sdates"))||[];}catch(e){old=[];}
var m=S.mergeRows(old,r.rows);try{localStorage.setItem("ea-sdates",JSON.stringify(m.rows));}catch(e){show(p("Couldn't save on this phone. Is private browsing on?"));return;}
try{history.replaceState(null,"",location.pathname);}catch(e){}
var a=document.createElement("a");a.className="btn pri";a.href="/#boards/plan-school";a.textContent="Open My school dates";
show(p("Added "+m.added+" date"+(m.added===1?"":"s")+" to My school dates"+(m.skipped?" ("+m.skipped+" already there)":"")+(m.full?". "+m.full+" left out: the list is full (30).":".")),a);});
show(p(r.rows.length+" date"+(r.rows.length===1?"":"s")+" in this link. Check them, then tap Add."),ul,b,c);})();</script>
`;
  return shell({ title, desc, canon, body, ogType: "website", noindex: true, tail, ld: pageLd({ name: title, desc, url: canon, modified: UPDATED, trail: [["All exams", `${SITE}/`], ["Shared school dates", canon]] }) });
}

// ---------- write everything ----------
const write = (rel, text) => { const f = path.join(PWA, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
// Remove pages of exams that no longer exist, so the site never serves a dropped exam.
const examDir = path.join(PWA, "exam");
const ids = new Set(EXAMS.map(x => x.id));
if (fs.existsSync(examDir)) for (const d of fs.readdirSync(examDir)) if (!ids.has(d)) fs.rmSync(path.join(examDir, d), { recursive: true, force: true });
for (const x of EXAMS) { if (!ID.test(x.id)) throw new Error(`bad exam id: ${x.id}`); write(`exam/${x.id}/index.html`, examPage(x)); write(`exam/${x.id}/dates.ics`, examFeed(x)); }
write("about/index.html", aboutPage());
write("privacy/index.html", privacyPage());
write("widget/index.html", widgetPage()); // noindex, not in the sitemap
write("sd/index.html", sdPage());         // noindex, not in the sitemap
// lastmod per page: an exam page changes when its own dates were last checked (Google uses lastmod only when it's honest).
const urls = [[`${SITE}/`, UPDATED], [`${SITE}/about/`, UPDATED], [`${SITE}/privacy/`, PRIVACY_DATE], ...EXAMS.map(x => [`${SITE}/exam/${x.id}/`, lastChecked(x)])];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join("\n")}\n</urlset>\n`);
// llms.txt: a plain-text map of the site for AI search tools (llmstxt.org format).
const byCat = {}; for (const x of EXAMS) (byCat[x.c] = byCat[x.c] || []).push(x);
write("llms.txt", `# Deadline Dost

> Free, no-login app with form dates, exam dates, eligibility and deadline alerts for ${EXAMS.length} college entrance and government job exams after Class 12 in India (Science, Commerce, Arts). Each date is labelled Official (from the exam body), Reported (from news sites) or Expected (from past years). Not an official source: always confirm on the exam's official website.

Dates last updated: ${UPDATED}.

- [About and how dates are checked](${SITE}/about/)
- [Privacy policy](${SITE}/privacy/)
- [The app](${SITE}/)
${Object.entries(byCat).map(([c, xs]) => `\n## ${CATS[c] ? CATS[c][0] : c}\n\n${xs.map(x => `- [${x.n}](${SITE}/exam/${x.id}/): ${x.by}`).join("\n")}`).join("\n")}
`);
write("robots.txt", `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
// Keep the exam count in the home page's share text true.
const ip = path.join(PWA, "index.html");
const html = fs.readFileSync(ip, "utf8");
const next = html.replace(/(<meta property="og:description" content="Form dates, exam dates, syllabus and free alerts for )\d+( exams)/, `$1${EXAMS.length}$2`)
                 .replace(/(<span id="count">)\d+(<\/span>)/, `$1${EXAMS.length}$2`);
if (next !== html) fs.writeFileSync(ip, next);
console.log(`Built ${EXAMS.length} exam pages, about and privacy pages, sitemap (${urls.length} URLs), robots.txt. Dates updated ${UPDATED}.`);
