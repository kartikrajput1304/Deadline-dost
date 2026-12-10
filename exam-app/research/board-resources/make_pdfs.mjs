// Builds one study-resource PDF per CBSE Class 12 subject from <subject>/input.json + <subject>/resources.json.
// Usage: node make_pdfs.mjs [subject ...]    (no args = every subject folder that has a resources.json)
// HTML is printed to PDF with the installed Microsoft Edge (headless). Node standard library only.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(DIR, "pdf");
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(f => fs.existsSync(f));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const okUrl = u => /^https:\/\/[^\s"'<>]+$/.test(String(u || "")) || /^http:\/\/[^\s"'<>]+$/.test(String(u || ""));
const TYPE = { textbook: "📘 Textbook", exemplar: "🧩 Exemplar", "sample-paper": "📝 Sample paper", "marking-scheme": "✅ Marking scheme",
  "question-bank": "❓ Question bank", syllabus: "📋 Syllabus", video: "▶️ Video", interactive: "🖱️ Interactive", notes: "🗒️ Notes", lab: "🔬 Lab", practice: "✏️ Practice" };
const LANG = { en: "English", hi: "हिंदी", both: "English + हिंदी" };

function link(r, withWhy = true) {
  if (!r || !okUrl(r.url)) return "";
  const host = new URL(r.url).hostname.replace(/^www\./, "");
  return `<li><a href="${esc(r.url)}">${esc(r.title || host)}</a>
    <span class="tag">${esc(TYPE[r.type] || r.type || "")}</span>${r.lang && r.lang !== "en" ? `<span class="tag">${esc(LANG[r.lang] || r.lang)}</span>` : ""}
    ${r.pick === "popular" ? `<span class="tag fav">⭐ Student favourite${r.popular ? " · " + esc(r.popular) : ""}</span>` : r.pick === "official" ? `<span class="tag off">Official</span>` : ""}
    <span class="src">${esc(r.source || host)}</span>${withWhy && r.why ? `<div class="why">${esc(r.why)}</div>` : ""}</li>`;
}

function build(id) {
  const I = JSON.parse(fs.readFileSync(path.join(DIR, id, "input.json"), "utf8"));
  const R = JSON.parse(fs.readFileSync(path.join(DIR, id, "resources.json"), "utf8"));
  const chs = Object.keys(I.chapters).map(Number).filter(n => n > 0).sort((a, b) => a - b);
  // Average marks per chapter over full papers (years where the chapter set has marks), newest 4 years.
  const avg = ch => { const v = Object.entries(I.chAvg?.[ch] || {}).filter(([y]) => +y >= 2023).map(([, m]) => m); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length) : 0; };
  const res = new Map((R.topics || []).map(t => [t.name + "|" + t.ch, t]));
  const exFile = path.join(DIR, id, "explanations.json");
  const EX = fs.existsSync(exFile) ? JSON.parse(fs.readFileSync(exFile, "utf8")) : null;
  const exp = new Map((EX?.topics || []).map(t => [t.name + "|" + t.ch, t]));
  const okVideo = v => v && okUrl(v.url) && (R.topics || []).concat(Object.values(R.chapters || {})).some(t => (t.resources || []).some(r => r.url === v.url));
  const topicsBy = ch => I.topics.filter(t => t.ch === ch).sort((a, b) => b.papers - a.papers || b.avg - a.avg);
  const top = [...I.topics].filter(t => t.ch > 0).sort((a, b) => b.papers - a.papers || b.avg - a.avg).slice(0, 12);

  function topicCard(t, x, e) {
    const seen = `${t.years} yr${t.years === 1 ? "" : "s"} · ${t.papers} paper${t.papers === 1 ? "" : "s"}`;
    const others = (x.resources || []).filter(r => !(e?.video && r.url === e.video.url));
    return `<article class="tc">
      <h4>${esc(t.name)}<span class="seen">Asked: ${seen}</span></h4>
      ${e?.terms?.length ? `<div class="terms"><b>New words first</b><dl>${e.terms.map(w => `<dt>${esc(w.term)}</dt><dd>${esc(w.meaning)}</dd>`).join("")}</dl></div>` : ""}
      ${e?.explain ? `<p class="ex">${esc(e.explain)}</p>` : ""}
      ${e?.example ? `<p class="eg"><b>Example:</b> ${esc(e.example)}</p>` : ""}
      ${e?.remember?.length ? `<div class="rem"><b>Remember for the exam</b><ul>${e.remember.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>` : (x.tip ? `<div class="rem"><b>Tip</b> ${esc(x.tip)}</div>` : "")}
      ${okVideo(e?.video) ? `<p class="watch">▶ <b>Watch:</b> <a href="${esc(e.video.url)}">${esc(e.video.title)}</a> <span class="src">${esc(e.video.source || "")}</span></p>` : ""}
      ${others.length ? `<div class="more"><b>Read and practise</b><ul class="res sm">${others.map(r => link(r, false)).join("")}</ul></div>` : ""}
    </article>`;
  }
  const chapterHtml = chs.map(ch => {
    const C = R.chapters?.[ch] || R.chapters?.[String(ch)] || {}, ts = topicsBy(ch), a = avg(ch);
    return `<section class="ch">
      <h3><span class="num">${ch}</span>${esc(I.chapters[ch])}${a ? `<span class="marks">~${a.toFixed(1)} marks a paper</span>` : ""}</h3>
      ${(C.resources || []).length ? `<ul class="res">${C.resources.map(r => link(r)).join("")}</ul>` : `<p class="muted">No chapter resources found.</p>`}
      ${ts.length && EX ? ts.map(t => topicCard(t, res.get(t.name + "|" + t.ch) || {}, exp.get(t.name + "|" + t.ch))).join("") : ""}
      ${ts.length && !EX ? `<table class="tp"><thead><tr><th>Topic asked in past papers</th><th>Seen in</th><th>Tip and best resources</th></tr></thead><tbody>
        ${ts.map(t => { const x = res.get(t.name + "|" + t.ch) || {};
          return `<tr><td><b>${esc(t.name)}</b></td><td class="nw">${t.years} yr${t.years === 1 ? "" : "s"} · ${t.papers} paper${t.papers === 1 ? "" : "s"}</td>
            <td>${x.tip ? `<div class="tip">${esc(x.tip)}</div>` : ""}<ul class="res sm">${(x.resources || []).map(r => link(r, false)).join("")}</ul></td></tr>`; }).join("")}
      </tbody></table>` : ""}
    </section>`;
  }).join("");

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>CBSE Class 12 ${esc(I.name)}: free study resources</title>
<style>
@page{size:A4;margin:14mm 13mm 16mm}
*{box-sizing:border-box}
body{font:10.5pt/1.45 "Segoe UI","Nirmala UI",system-ui,sans-serif;color:#06222e;margin:0}
a{color:#1d5aa8;text-decoration:none;font-weight:600;word-break:break-word}
h1{font-size:25pt;line-height:1.15;margin:0 0 6px}
h2{font-size:15pt;margin:18px 0 8px;padding-bottom:4px;border-bottom:2.5px solid #06222e}
h3{font-size:12pt;margin:0 0 6px;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.cover{border:2.5px solid #06222e;border-radius:14px;padding:18px 20px;box-shadow:6px 6px 0 #ff2e7e;margin:4px 6px 18px 0}
.brand{font-weight:800;color:#c4004f;letter-spacing:.02em;margin-bottom:8px}
.hl{background:#ffd36e;padding:0 6px;border-radius:6px}
.muted,.src,.why{color:#3f5f6c}
.lede{margin:8px 0 0;color:#2c4651}
.how{margin:12px 0 0;padding-left:18px}.how li{margin:2px 0}
.num{display:inline-block;min-width:24px;text-align:center;background:#06222e;color:#fff;border-radius:6px;padding:1px 6px;font-size:10pt}
.marks{margin-left:auto;font-size:9.5pt;font-weight:600;color:#11703a;background:#e6f5ec;border-radius:6px;padding:1px 7px}
.ch{border:1.5px solid #b9dbe6;border-radius:12px;padding:10px 12px;margin:0 0 12px;break-inside:auto}
.ch h3{break-after:avoid}
ul.res{list-style:none;margin:0 0 6px;padding:0}
ul.res li{margin:0 0 5px;padding-left:12px;position:relative}
ul.res li::before{content:"›";position:absolute;left:0;color:#c4004f;font-weight:800}
ul.res.sm li{margin:0 0 3px;font-size:9.5pt}
.tag{display:inline-block;font-size:8pt;border:1px solid #b9dbe6;border-radius:5px;padding:0 5px;margin-left:5px;color:#2c4651;white-space:nowrap}
.src{font-size:8.5pt;margin-left:5px}
.tag.fav{border-color:#ffb3cf;background:#fff0f6;color:#c4004f}.tag.off{border-color:#a8dcbc;background:#e6f5ec;color:#11703a}
.why{font-size:9pt;margin-top:1px}
.tip{font-size:9.5pt;margin-bottom:3px}
table.tp{width:100%;border-collapse:collapse;margin-top:6px;font-size:9.5pt}
.tp th{text-align:left;background:#eef7fa;padding:4px 6px;font-size:8.5pt;text-transform:uppercase;letter-spacing:.03em;color:#2c4651}
.tp td{border-top:1px solid #dcedf2;padding:5px 6px;vertical-align:top}
.tp tr{break-inside:avoid}
.tp td:first-child{width:30%}.nw{white-space:nowrap;width:12%;color:#3f5f6c}
.toplist{columns:2;column-gap:18px;padding-left:18px;margin:6px 0}.toplist li{break-inside:avoid;margin:0 0 3px}
.tc{border-top:1.5px dashed #b9dbe6;padding:9px 2px 8px;break-inside:avoid-page}
.tc h4{margin:0 0 6px;font-size:11pt;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline}
.seen{font-size:8.5pt;font-weight:600;color:#3f5f6c}
.terms{background:#fff8e1;border:1px solid #ffe08a;border-radius:8px;padding:6px 9px;margin:0 0 6px;font-size:9.5pt}
.terms dl{margin:3px 0 0;display:grid;grid-template-columns:max-content 1fr;gap:2px 10px}
.terms dt{font-weight:700}.terms dd{margin:0}
.ex{margin:0 0 6px}
.eg{margin:0 0 6px;font-size:9.5pt;background:#f1f7fb;border-radius:8px;padding:5px 9px}
.rem{font-size:9.5pt;margin:0 0 6px}.rem ul{margin:2px 0 0;padding-left:18px}
.watch{margin:0 0 5px;font-size:9.5pt}
.more{font-size:9pt}.more>b{display:block;margin-bottom:2px}
.foot{margin-top:18px;font-size:8.5pt;color:#3f5f6c;border-top:1px solid #b9dbe6;padding-top:8px}
</style></head><body>
<div class="cover">
  <div class="brand">Deadline Dost · deadlinedost.netlify.app</div>
  <h1>CBSE Class 12 ${esc(I.name)}: <span class="hl">${EX ? "easy study guide" : "free study resources"}</span>, chapter by chapter</h1>
  <p class="lede">Every chapter of the ${esc(I.name)} syllabus, with the best free resources for it (official books and papers, plus the free videos students like most), and the topics CBSE has asked most often in past board papers. Links checked on ${esc(R.checked || "")}.</p>
  <ol class="how">
    ${EX ? `<li><b>Each topic starts with the new words</b> you need, then an easy explanation, what to remember for the exam, and a video to watch.</li>` : ""}
    <li><b>Read the NCERT chapter.</b> Board questions follow NCERT closely.</li>
    <li><b>Then learn and practise the topics</b> listed under each chapter, most-asked first. <b>⭐ Student favourite</b> links are free videos and pages that many students use; <b>Official</b> links are from NCERT, CBSE and other government or non-profit sources.</li>
    <li><b>Finish with CBSE sample papers and marking schemes</b> (see Start here) to learn how answers are marked.</li>
  </ol>
</div>
<h2>Start here</h2>
<ul class="res">${(R.general || []).map(r => link(r)).join("")}</ul>
${I.syllabus?.url && okUrl(I.syllabus.url) ? `<p class="muted">Official syllabus: <a href="${esc(I.syllabus.url)}">${esc(I.syllabus.label || "CBSE syllabus")}</a></p>` : ""}
<h2>Most-asked topics in past board papers</h2>
<ol class="toplist">${top.map(t => `<li><b>${esc(t.name)}</b> <span class="muted">(Ch ${t.ch}, ${t.papers} papers)</span></li>`).join("")}</ol>
<p class="muted">From our analysis of past CBSE Class 12 ${esc(I.name)} papers. This is what was asked before, not a prediction: study the full syllabus.</p>
<h2>Chapter by chapter</h2>
${chapterHtml}
${EX ? `<div class="foot"><b>About the explanations:</b> they are short summaries written in simple words from the NCERT chapter and the linked notes, to help you start a topic. They are not a replacement for the textbook: always read the NCERT chapter and check with your teacher.</div>` : ""}
<div class="foot">Made by Deadline Dost, a free student website. Not affiliated with CBSE, NCERT or any site linked here; every resource belongs to its owner and is linked, not copied. Links were checked on ${esc(R.checked || "")} and websites can change: if one breaks, search the title on the same site. Topic counts come from our own analysis of past CBSE papers and may contain mistakes; always check the official syllabus.</div>
</body></html>`;
  return html;
}

fs.mkdirSync(OUT, { recursive: true });
const ids = process.argv.slice(2).length ? process.argv.slice(2)
  : fs.readdirSync(DIR).filter(d => fs.existsSync(path.join(DIR, d, "resources.json")));
if (!EDGE) { console.error("Microsoft Edge not found"); process.exit(1); }
for (const id of ids) {
  const html = build(id), hf = path.join(OUT, `${id}.html`), pf = path.join(OUT, `CBSE-Class12-${id}-study-resources.pdf`);
  fs.writeFileSync(hf, html);
  if (fs.existsSync(pf)) fs.unlinkSync(pf);
  // Edge cannot write past Windows' 260-character path limit: print to a short temp path, then copy.
  const tmp = path.join(os.tmpdir(), `dd-${id}-${Date.now()}.pdf`);
  execFileSync(EDGE, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--user-data-dir=" + fs.mkdtempSync(path.join(os.tmpdir(), "ddpdf-")),
    "--print-to-pdf=" + tmp, pathToFileURL(hf).href], { stdio: process.env.PDFDEBUG ? "inherit" : "ignore", timeout: 120000 });
  if (fs.existsSync(tmp)) { fs.copyFileSync(tmp, pf); fs.unlinkSync(tmp); }
  console.log(fs.existsSync(pf) ? `✓ ${id}: ${(fs.statSync(pf).size / 1024).toFixed(0)} KB` : `✗ ${id}: no PDF`);
}
