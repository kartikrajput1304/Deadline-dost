// Deadline Dost for Android: two pages, Exams and Study. Everything the student does stays on the phone.
import * as L from "./lib.js";
import { getPaper, DIR } from "./papers.js";
import { phone } from "./phone.js";

const SITE = "https://deadlinedost.netlify.app";
const $ = s => document.querySelector(s), main = $("#main");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const link = (url, text, cls = "") => { try { if (new URL(url).protocol === "https:") return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"${cls ? ` class="${cls}"` : ""}>${esc(text)}</a>`; } catch { /* not a link */ } return ""; };
const LEGAL = `<p>${link(SITE + "/privacy/", "Privacy policy")}</p><p>${link(SITE + "/about/", "About and contact")}</p>`; // Google Play needs the policy linked inside the app
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const today = () => L.localDate(new Date());

const S = { tab: "exams", q: { exams: "", study: "" }, cat: "all", open: "", follows: new Set(), notes: true, subject: "", year: 0,
  saved: new Map(), busy: new Set(), errors: new Map(), sure: "", scroll: {}, day: today() };
let EX, PA; // exams.json and papers.json

/* ---------- small helpers ---------- */
let sayTimer;
function say(text) { const el = $("#say"); el.textContent = text; el.classList.add("show"); clearTimeout(sayTimer); sayTimer = setTimeout(() => { el.classList.remove("show"); el.textContent = ""; }, 4000); }
const status = s => `<span class="st ${s}">${s === "o" ? "✓ " : s === "e" ? "~ " : ""}${L.STATUS[s]}</span>`;
const saveState = () => phone.writeJson("state.json", { v: 1, follows: [...S.follows] }).catch(() => say("Couldn't save. Your phone's storage may be full."));

/* ---------- Exams page ---------- */
function examRow(x, where) {
  const e = L.nextEvent(x, S.day), key = where + x.id, open = S.open === key, on = S.follows.has(x.id);
  const when = e ? `<span class="s${e.urgent ? " urg" : ""}">${esc(e.what)} ${L.inDays(e.n, e.s)}</span><span class="s">${e.s === "e" ? "Around " : ""}${esc(L.niceDate(e.day))} ${status(e.s)}</span>` : `<span class="s">No date announced yet</span>`;
  return `<li data-key="${key}"><div class="line"><button type="button" class="row" data-open="${key}" aria-expanded="${open}"><span class="n">${esc(x.n)}</span>${when}</button>
    <button type="button" class="btn${on ? " on" : " pri"}" data-follow="${x.id}" aria-pressed="${on}" aria-label="Follow ${esc(x.n)}">${on ? "Following" : "Follow"}</button></div>${open ? examMore(x) : ""}</li>`;
}
function examMore(x) {
  const rows = x.ev.map(([k, , , t, s]) => `<dt>${esc(L.kindLabel(k))}</dt><dd>${esc(t)} ${status(L.STATUS[s] ? s : "e")}</dd>`).join("");
  return `<div class="more"><dl>${rows}${x.by ? `<dt>Held by</dt><dd>${esc(x.by)}</dd>` : ""}</dl>${x.u ? link(x.u, "Open official website", "btn") : `<p class="note">There is no single official website for this one. Check your state's or college's own website.</p>`}</div>`;
}
function examsPage() {
  const order = x => { const e = L.nextEvent(x, S.day); return e ? e.day : "9999"; };
  const sorted = [...EX.exams].sort((a, b) => order(a).localeCompare(order(b)) || a.n.localeCompare(b.n));
  const mine = sorted.filter(x => S.follows.has(x.id)), q = S.q.exams.trim();
  const list = sorted.filter(x => (S.cat === "all" || x.c === S.cat) && (!q || L.matches(q, x.n, x.kw, x.by, x.id)));
  const age = L.daysBetween(EX.updated, S.day);
  return `${!q && S.cat === "all" ? (mine.length ? `<h2>Your exams</h2><ul class="list">${mine.map(x => examRow(x, "m-")).join("")}</ul>` : `<p class="note">Tap Follow on an exam to get a reminder on this phone before its form closes and before the exam.</p>`) : ""}
    ${mine.length && !S.notes ? `<div class="strip"><span>Reminders are off on this phone.</span><button type="button" class="btn pri" data-notes>Turn on</button></div>` : ""}
    <h2>${q || S.cat !== "all" ? `${list.length} exam${list.length === 1 ? "" : "s"}` : `All ${list.length} exams`}</h2>
    ${list.length ? `<ul class="list">${list.map(x => examRow(x, "a-")).join("")}</ul>` : `<p class="empty">No exam found${q ? ` for “${esc(q)}”` : ""}. Check the spelling, or choose All.</p>`}
    <div class="foot">${age > 45 ? `<p><b>These dates are ${age} days old.</b> Connect to the internet and open the app again to update them.</p>` : ""}
      <p>✓ Official: from the exam body. Reported: from news. ~ Expected: our estimate from past years. Always check the official website before you apply.</p>
      <p>Deadline Dost is not a government app and is not linked to any exam body. The exams you follow and the papers you save stay on this phone.</p>
      <p>List made on ${L.niceDate(EX.updated)}. </p>${LEGAL}</div>`;
}

/* ---------- Study page ---------- */
const ALIAS = { maths: "mathematics math", bst: "bst business", polsci: "pol science politics", accountancy: "accounts", english: "english core", cafnd: "ca", jeemain: "iit nta", jeeadv: "iit" };
const subjectHay = s => [s.n, s.id, s.kw || "", ALIAS[s.id] || "", s.kind === "board" ? "cbse class 12 12th boards board" : "entrance"];
const yearsOf = id => [...new Set(PA.papers[id].map(p => p.y))];
const total = () => [...S.saved.values()].reduce((n, f) => n + f.size, 0);
const count = n => `${n} paper${n === 1 ? "" : "s"}`;
function subjectRow(s, year) {
  const list = PA.papers[s.id].filter(p => !year || p.y === year), ys = yearsOf(s.id);
  return `<li><div class="line"><button type="button" class="row" data-subject="${s.id}" data-year="${year || 0}"><span class="n">${esc(s.n)}</span><span class="s">${count(list.length)}, ${year || (ys.length > 1 ? `${ys[ys.length - 1]} to ${ys[0]}` : ys[0])}</span></button><span class="go" aria-hidden="true">›</span></div></li>`;
}
function studyList() {
  const { text, year } = L.splitYear(S.q.study), q = text.trim();
  const hit = PA.subjects.filter(s => PA.papers[s.id].length && (!q || L.matches(q, ...subjectHay(s))) && (!year || PA.papers[s.id].some(p => p.y === year)));
  const group = (title, kind) => { const l = hit.filter(s => s.kind === kind); return l.length ? `<h2>${title}</h2><ul class="list">${l.map(s => subjectRow(s, year)).join("")}</ul>` : ""; };
  const none = q ? EX.exams.filter(x => x.np && !PA.papers[x.id] && L.matches(q, x.n, x.kw, x.id)).slice(0, 6) : [];
  const why = x => x.np === "p" ? "The official website does not publish past papers for this exam." : x.np === "f" ? "We have not found official past papers for this exam." : x.np;
  return `${S.saved.size && !S.q.study.trim() ? `<h2>On this phone</h2><ul class="list"><li><div class="line"><button type="button" class="row" data-subject="saved"><span class="n">Saved papers</span><span class="s">${count(S.saved.size)}, ${L.sizeText(total())}. Open without internet.</span></button><span class="go" aria-hidden="true">›</span></div></li></ul>` : ""}
    ${group("Class 12 boards (CBSE)", "board")}${group("Entrance exams", "entrance")}
    ${none.length ? `<h2>No papers to show</h2><ul class="list">${none.map(x => `<li class="more"><p class="n">${esc(x.n)}</p><p class="s">${esc(why(x))}</p>${x.u ? link(x.u, "Official website") : ""}</li>`).join("")}</ul>` : ""}
    ${hit.length || none.length ? "" : `<p class="empty">No papers found for “${esc(S.q.study.trim())}”. The Class 12 papers here are from CBSE only.</p>`}
    <div class="foot"><p>Only question papers from official websites are listed. Each one downloads from that website to your phone. Deadline Dost is not a government app and is not linked to CBSE or any exam body.</p>${LEGAL}</div>`;
}
function paperRow(s, p, showSubject) {
  const f = S.saved.get(p.id), busy = S.busy.has(p.id), err = S.errors.get(p.id), name = showSubject ? `${s.n} ${p.y}` : p.l;
  const info = [showSubject ? [p.g, p.l].filter(Boolean).join(", ") : "", p.note, busy ? "Downloading…" : f ? `Saved, ${L.sizeText(f.size)}` : L.sizeText(p.s)].filter(Boolean).join(" · ");
  return `<li data-paper="${p.id}"><div class="line"><button type="button" class="row" data-get="${p.id}"${busy ? ' aria-disabled="true"' : ""}><span class="n">${esc(name)}</span><span class="s">${esc(info)}</span></button>
    ${f ? `<button type="button" class="btn" data-del="${p.id}" aria-label="${S.sure === p.id ? "Tap again to delete" : "Delete"} ${esc(name)}">${S.sure === p.id ? "Tap again" : "Delete"}</button>` : `<span class="go" aria-hidden="true">${busy ? "…" : "↓"}</span>`}</div>
    ${err ? `<div class="err">${esc(err)} ${p.url ? link(p.url, "Open this paper in your browser") : s.page ? link(s.page, `Find it on ${host(s.page)}`) : ""}</div>` : ""}</li>`;
}
function subjectView(s) {
  const years = yearsOf(s.id), year = years.includes(S.year) ? S.year : years[0], list = PA.papers[s.id].filter(p => p.y === year), groups = [...new Set(list.map(p => p.g || ""))];
  return `<div class="chips" role="group" aria-label="Year">${years.map(y => `<button type="button" data-y="${y}" aria-pressed="${y === year}">${y}</button>`).join("")}</div>
    ${s.yn && s.yn[year] ? `<p class="note">${esc(s.yn[year])}</p>` : ""}
    ${groups.map(g => `<h2>${esc(g || String(year))}</h2><ul class="list">${list.filter(p => (p.g || "") === g).map(p => paperRow(s, p)).join("")}</ul>`).join("")}
    <div class="foot"><p>Papers download from the official website and open in your phone's PDF app.</p>${link(s.page, `Official page: ${host(s.page)}`)}</div>`;
}
const findPaper = id => { for (const s of PA.subjects) { const p = PA.papers[s.id].find(x => x.id === id); if (p) return { s, p }; } return null; };
function savedView() {
  const rows = [...S.saved.keys()].map(id => findPaper(id) || { s: { n: "Saved paper", page: "" }, p: { id, y: "", l: S.saved.get(id).name.replace(/--.*$/, "").replace(/-/g, " "), s: 0 } })
    .sort((a, b) => a.s.n.localeCompare(b.s.n) || b.p.y - a.p.y);
  return rows.length ? `<p class="note">${count(rows.length)}, ${L.sizeText(total())} in all. These open without internet.</p><ul class="list">${rows.map(r => paperRow(r.s, r.p, true)).join("")}</ul>` : `<p class="empty">No saved papers. A paper is saved when you open it.</p>`;
}

/* ---------- drawing ---------- */
const place = () => S.tab === "study" && S.subject ? "s:" + S.subject : S.tab;
function draw() { // the page frame; the search box is only redrawn when the page changes, so typing is never interrupted
  const sub = S.tab === "study" && S.subject, s = sub && PA.subjects.find(x => x.id === S.subject);
  if (sub) main.innerHTML = `<button type="button" class="back" data-back>‹ All papers</button><h1 tabindex="-1">${s ? esc(s.n) : "Saved papers"}</h1><div id="body"></div>`;
  else {
    const e = S.tab === "exams";
    main.innerHTML = `<h1 tabindex="-1">${e ? "Exams" : "Study"}</h1><input type="search" id="q" value="${esc(S.q[S.tab])}" placeholder="${e ? "Search exams" : "Search papers, like physics 2025"}" aria-label="${e ? "Search exams" : "Search papers"}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search">
      ${e ? `<div class="chips" role="group" aria-label="Stream">${[["all", "All"], ...EX.cats].map(([id, n]) => `<button type="button" data-cat="${esc(id)}" aria-pressed="${S.cat === id}">${esc(n)}</button>`).join("")}</div>` : ""}<div id="body"></div>`;
  }
  for (const b of document.querySelectorAll("nav button")) b.dataset.tab === S.tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  body();
}
function body() { // the list; keeps the focused button focused
  const f = document.activeElement, at = f && $("#body") && $("#body").contains(f) ? Object.entries(f.dataset)[0] : null, li = at && f.closest("li[data-key]");
  const s = PA.subjects.find(x => x.id === S.subject);
  $("#body").innerHTML = S.tab === "exams" ? examsPage() : S.subject === "saved" ? savedView() : s ? subjectView(s) : studyList();
  if (at) { const sel = `[data-${at[0]}="${CSS.escape(at[1])}"]`, b = (li && $(`li[data-key="${li.dataset.key}"] ${sel}`)) || $("#body " + sel); if (b) b.focus({ preventScroll: true }); }
}
function go(change) { // move to another page or subject, and come back to the same place later
  S.scroll[place()] = scrollY; Object.assign(S, change); S.sure = ""; draw();
  scrollTo(0, S.scroll[place()] || 0); $("h1").focus({ preventScroll: true });
}
const back = () => {
  if (S.tab === "study" && S.subject) { S.scroll["s:" + S.subject] = 0; go({ subject: "", year: 0 }); return true; }
  if (S.tab === "study") { go({ tab: "exams" }); return true; }
  return false;
};

/* ---------- following and reminders ---------- */
let remindQueue = Promise.resolve();
const remind = () => remindQueue = remindQueue.then(async () => { S.notes = await phone.notesAllowed(); await phone.setReminders(S.notes ? L.reminderPlan(EX.exams, S.follows, new Date()) : []); }).catch(() => { S.notes = false; });
function bodyInPlace(key) { // redraws without the row under the student's finger moving, when the list above it grows or shrinks
  const row = () => key && $(`li[data-key="${key}"]`), old = row(), top = old && old.getBoundingClientRect().top;
  body(); const now = row(); if (old && now) scrollBy(0, now.getBoundingClientRect().top - top);
}
async function follow(id, li) {
  const x = EX.exams.find(e => e.id === id), on = !S.follows.has(id), key = li && li.dataset.key;
  on ? S.follows.add(id) : S.follows.delete(id);
  bodyInPlace(key);
  await saveState();
  if (on && !(await phone.notesAllowed())) await phone.askNotes();
  await remind(); if (S.tab === "exams") bodyInPlace(key);
  say(!on ? `Stopped following ${x.n}` : S.notes ? `Following ${x.n}. Reminders are on.` : `Following ${x.n}. Reminders are off.`);
}
async function turnOnNotes() {
  if (!(await phone.askNotes())) say("Open your phone's Settings, find Deadline Dost, and turn on notifications.");
  await remind(); if (S.tab === "exams") body();
}

/* ---------- papers on the phone ---------- */
async function readSaved() {
  const files = await phone.list(DIR); S.saved.clear();
  for (const f of files) { const id = L.idFromFile(f.name); if (id) S.saved.set(id, f); else if (!S.busy.size) await phone.remove(`${DIR}/${f.name}`); } // an unfinished download
}
const WHY = { secure: "This website's security setup is incomplete, so the app will not download from it. Your browser may be able to open it.", network: "Couldn't download. Check your internet and tap the paper again.", full: "Couldn't save. Your phone's storage may be full.", "old-webview": "This phone's Android System WebView is too old to open this paper. Update it in the Play Store.", gone: "This paper is not at its usual place on the official website." };
async function openSaved(id) {
  try { await phone.open(`${DIR}/${S.saved.get(id).name}`); }
  catch (e) {
    await readSaved();
    S.errors.set(id, S.saved.has(id) ? (e && String(e.code).endsWith("0010") ? "No PDF app on this phone. Install one, such as Google Drive, and tap again." : "Couldn't open this paper on your phone.") : "This paper is no longer on your phone. Tap to download it again."); body();
  }
}
async function get(id) {
  if (S.busy.has(id)) return;
  S.errors.delete(id);
  if (S.saved.has(id)) { body(); return openSaved(id); }
  const hit = findPaper(id); if (!hit) return;
  const from = place(); S.busy.add(id); body();
  try {
    await getPaper(hit.p, hit.s, PA.zips, phone); S.busy.delete(id); await readSaved(); body();
    if (place() === from && document.visibilityState === "visible") await openSaved(id); else say(`Saved: ${hit.s.n} ${hit.p.y}, ${hit.p.l}`);
  } catch (e) { S.busy.delete(id); S.errors.set(id, WHY[e.message] || WHY.gone); body(); if (place() !== from) say(`Couldn't download ${hit.s.n} ${hit.p.y}, ${hit.p.l}`); }
}
let sureTimer;
async function del(id) {
  clearTimeout(sureTimer);
  if (S.sure !== id) { S.sure = id; body(); sureTimer = setTimeout(() => { S.sure = ""; body(); }, 4000); return; }
  S.sure = ""; await phone.remove(`${DIR}/${S.saved.get(id).name}`); await readSaved(); body(); say("Deleted from this phone");
}

/* ---------- newer dates and papers from our website: data only, checked before use ---------- */
let lastCheck = 0;
async function update() {
  if (Date.now() - lastCheck < 6 * 3600e3) return;
  let changed = false, reached = false;
  for (const [file, ok, cur, set] of [["exams.json", L.validExams, () => EX, d => EX = d], ["papers.json", L.validPapers, () => PA, d => PA = d]]) {
    try {
      const d = await phone.json(`${SITE}/app/${file}`); reached = true;
      if (!ok(d, today()) || L.newest(cur(), d) !== d || JSON.stringify(d) === JSON.stringify(cur())) continue;
      await phone.writeJson(file, d); set(d); changed = true;
    } catch { /* offline, or not on the website yet: keep what we have */ }
  }
  if (reached) lastCheck = Date.now();
  if (changed) { await remind(); if (S.subject && S.subject !== "saved" && !PA.papers[S.subject]) S.subject = ""; document.activeElement && document.activeElement.id === "q" ? body() : draw(); }
}
async function resume() { if (S.day !== today()) S.day = today(); await remind(); await readSaved(); body(); update(); }

/* ---------- taps and typing ---------- */
document.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.tab) return d.tab === S.tab && !S.subject ? scrollTo(0, 0) : go(d.tab === S.tab ? { subject: "", year: 0 } : { tab: d.tab });
  if (d.follow) return follow(d.follow, b.closest("li"));
  if (d.open) { S.open = S.open === d.open ? "" : d.open; return body(); }
  if (d.cat) { S.cat = d.cat; for (const c of document.querySelectorAll("[data-cat]")) c.setAttribute("aria-pressed", c.dataset.cat === S.cat); return body(); }
  if (d.subject) return go({ subject: d.subject, year: +d.year || 0 });
  if (d.y) { S.year = +d.y; return body(); }
  if (d.get) return get(d.get);
  if (d.del) return del(d.del);
  if ("back" in d) return back();
  if ("notes" in d) return turnOnNotes();
});
document.addEventListener("input", ev => { if (ev.target.id === "q") { S.q[S.tab] = ev.target.value.slice(0, 80); body(); } });
document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.id === "q") ev.target.blur(); }); // hides the keyboard

/* ---------- start ---------- */
async function start() {
  const built = f => fetch("data/" + f).then(r => r.json());
  const [ex, pa, ex2, pa2, state] = await Promise.all([built("exams.json"), built("papers.json"), phone.readJson("exams.json"), phone.readJson("papers.json"), phone.readJson("state.json")]);
  EX = L.newest(ex, L.validExams(ex2, today()) ? ex2 : null); PA = L.newest(pa, L.validPapers(pa2, today()) ? pa2 : null);
  if (state && Array.isArray(state.follows)) for (const id of state.follows) if (EX.exams.some(x => x.id === id)) S.follows.add(id);
  await readSaved(); S.notes = await phone.notesAllowed();
  draw();
  phone.onBack(back); phone.onResume(resume);
  phone.onNoteTap(id => { if (!EX.exams.some(x => x.id === id)) return; go({ tab: "exams", subject: "", cat: "all", open: (S.follows.has(id) ? "m-" : "a-") + id, q: { ...S.q, exams: "" } }); const li = $(`li[data-key="${S.open}"]`); if (li) li.scrollIntoView({ block: "center" }); });
  await remind(); update();
}
start().catch(() => { main.innerHTML = `<h1>Deadline Dost</h1><p>The app couldn't start. Close it and open it again.</p>`; });
