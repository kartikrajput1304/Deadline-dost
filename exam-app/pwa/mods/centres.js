/* Tuition centres (design/TUITION-CENTRES-PLAN.md, stage 1). Its own page, #centres (MODS group "centres"), linked from Home and Study. Gated "centres" until a
   lawyer reviews the listing wording and the owner settles the open questions in the plan (design/REVIEW-LOG.md).
   Stage 1 has no logins and no uploads: the owner adds checked centres to mods/centres-data.js by hand.
   Students: browse, open videos (YouTube links) and notes, try practice questions, see anonymous test summaries.
   Nothing about students is stored or sent: quiz answers stay in memory and are gone when the page closes.
   The pure part (self.DD_CENTRES) runs in Node for tools/test_centres.mjs. */
(() => {
  /* ================= pure ================= */
  const one = (v, n) => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "";
  const ID = /^[a-z0-9-]{1,60}$/, DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  const https = u => { try { const x = new URL(String(u)); return x.protocol === "https:" && !x.username && !x.password && x.hostname.includes(".") ? x.href : ""; } catch { return ""; } };
  const YT = new Set(["www.youtube.com", "youtube.com", "m.youtube.com", "youtu.be"]);
  // YouTube watch, short or playlist links only (we don't host videos).
  const yt = u => {
    const h = https(u); if (!h) return "";
    const x = new URL(h); if (!YT.has(x.hostname)) return "";
    if (x.hostname === "youtu.be") return /^\/[\w-]{6,20}$/.test(x.pathname) ? h : "";
    if (x.pathname === "/watch") return /^[\w-]{6,20}$/.test(x.searchParams.get("v") || "") ? h : "";
    if (x.pathname === "/playlist") return /^[\w-]{10,64}$/.test(x.searchParams.get("list") || "") ? h : "";
    return "";
  };
  const phone = p => { const s = one(p, 20); return /^\+?[0-9 -]{8,18}$/.test(s) && s.replace(/\D/g, "").length >= 10 ? s : ""; };
  const pct = n => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 100 ? Math.round(n * 10) / 10 : null;
  // Claims a listing may not carry (the plan: no selection guarantees, no topper or rank-1 claims).
  const CLAIM = /(\b100\s*%|\bguarantee|\btopper|\brank\s*(no\.?\s*)?1\b|\bair\s*1\b|\bselection\s*(rate|record)|\bassured\b)/i;
  const list = (v, n) => Array.isArray(v) ? v.slice(0, n) : [];

  function centre(c, exams, bad) {
    const where = c && typeof c === "object" && ID.test(String(c.id || "")) ? c.id : "(no id)";
    const no = why => { bad.push(`${where}: ${why}`); return null; };
    if (!c || typeof c !== "object") return no("not an object");
    if (!ID.test(String(c.id || ""))) return no("id must be a-z, 0-9 and -");
    const name = one(c.name, 80), city = one(c.city, 40), state = one(c.state, 40);
    if (!name || !city || !state) return no("name, city and state are needed");
    for (const [k, v] of [["name", name], ["area", c.area]]) if (CLAIM.test(String(v || ""))) return no(`${k} makes a results claim`);
    const ex = list(c.exams, 20).filter(e => typeof e === "string");
    const exOk = ex.filter(e => exams.has(e));
    if (exOk.length !== ex.length) bad.push(`${where}: unknown exam ids dropped (${ex.filter(e => !exams.has(e)).join(", ")})`);
    const checked = DATE.test(String(c.checked || "")) ? c.checked : "";
    if (c.checked && !checked) bad.push(`${where}: checked must be a YYYY-MM-DD date`);
    const item = (kind, it, i, url) => {
      const t = one(it && it.t, 100);
      if (!t || !url) { bad.push(`${where}: ${kind} ${i + 1} dropped (needs a title and a ${kind === "video" ? "YouTube" : "https"} link)`); return null; }
      if (CLAIM.test(t)) { bad.push(`${where}: ${kind} ${i + 1} dropped (results claim in the title)`); return null; }
      return { t, url, subject: one(it.subject, 40) };
    };
    const videos = list(c.videos, 60).map((v, i) => item("video", v, i, yt(v && v.url))).filter(Boolean);
    const notes = list(c.notes, 60).map((v, i) => item("note", v, i, https(v && v.url))).filter(Boolean);
    const quizzes = list(c.quizzes, 30).map((z, i) => {
      const t = one(z && z.t, 100);
      const qs = list(z && z.qs, 40).map(q => {
        const o = list(q && q.o, 6).map(x => one(x, 200)).filter(Boolean);
        const a = q && Number.isInteger(q.a) ? q.a : -1;
        const text = one(q && q.q, 500);
        return text && o.length >= 2 && a >= 0 && a < o.length ? { q: text, o, a, why: one(q.why, 400) } : null;
      }).filter(Boolean);
      if (!t || !qs.length) { bad.push(`${where}: practice set ${i + 1} dropped (needs a title and at least one valid question)`); return null; }
      if (qs.length !== list(z.qs, 40).length) bad.push(`${where}: practice set ${i + 1}: some questions dropped (need text, 2-6 options and a valid answer index)`);
      return { t, subject: one(z.subject, 40), qs };
    }).filter(Boolean);
    const results = list(c.results, 30).map((r, i) => {
      const test = one(r && r.test, 80), takers = r && Number.isInteger(r.takers) && r.takers > 0 && r.takers < 100000 ? r.takers : 0;
      const avg = pct(r && r.avg), top = pct(r && r.top);
      if (!test || !DATE.test(String(r && r.date || "")) || !takers || avg === null || top === null || top < avg || CLAIM.test(test)) {
        bad.push(`${where}: result ${i + 1} dropped (needs test, date, takers, avg and top as percentages, top ≥ avg)`); return null;
      }
      // Only these fields are kept, so names or roll numbers added by mistake never reach the page.
      return { test, date: r.date, takers, avg, top };
    }).filter(Boolean);
    return { id: c.id, name, city, state, area: one(c.area, 60), exams: exOk, subjects: list(c.subjects, 20).map(s => one(s, 40)).filter(Boolean),
      phone: phone(c.phone), site: https(c.site), checked, videos, notes, quizzes, results };
  }

  const C = {
    yt, https, phone, CLAIM,
    // Validated centres, plus a list of problems (tools/test_centres.mjs requires none for the real data file).
    clean(data, examIds) {
      const exams = new Set(examIds || []), problems = [], seen = new Set(), centres = [];
      if (!data || typeof data !== "object" || !Array.isArray(data.centres)) return { centres, problems: ["data must be { centres: [...] }"] };
      for (const c of data.centres.slice(0, 500)) {
        const x = centre(c, exams, problems);
        if (!x) continue;
        if (seen.has(x.id)) { problems.push(`${x.id}: duplicate id`); continue; }
        seen.add(x.id); centres.push(x);
      }
      centres.sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name)); // no ranking: city, then name
      return { centres, problems };
    },
    filter(cs, f = {}) {
      return cs.filter(c => (!f.city || c.city === f.city) && (!f.exam || c.exams.includes(f.exam)) && (!f.subject || c.subjects.includes(f.subject)));
    },
    options(cs) {
      const u = a => [...new Set(a)].sort((x, y) => x.localeCompare(y));
      return { cities: u(cs.map(c => c.city)), exams: u(cs.flatMap(c => c.exams)), subjects: u(cs.flatMap(c => c.subjects)) };
    },
    grade(quiz, picks) {
      const rows = (quiz && quiz.qs || []).map((q, i) => { const p = Array.isArray(picks) && Number.isInteger(picks[i]) ? picks[i] : -1; return { pick: p, a: q.a, ok: p === q.a }; });
      return { right: rows.filter(r => r.ok).length, total: rows.length, rows };
    },
  };
  self.DD_CENTRES = C;
  if (!self.DD) return;

  /* ================= UI ================= */
  const DD = self.DD;
  const T = (k, fb, v) => DD.t("ctr." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const UI = { city: "", exam: "", subject: "", open: "", quiz: -1, picks: [], done: false };
  let tried = false, failed = false, memo = null;
  const all = () => {
    const D = self.DD_CENTRES_DATA;
    if (!D) {
      if (!tried) { tried = true; Promise.resolve(DD.load("mods/centres-data.js")).then(() => DD.render()).catch(() => { failed = true; DD.render(); }); }
      return null;
    }
    if (!memo || memo.D !== D) memo = { D, cs: C.clean(D, Object.keys(DD.byId || {})).centres };
    return memo.cs;
  };
  const exName = id => (DD.byId && DD.byId[id] && DD.byId[id].n) || id;
  const out = (url, label) => `<a href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(label)} ↗</a>`;
  const IG = "https://www.instagram.com/deadline__dost/";
  const checkedLine = c => c.checked
    ? `✓ ${E(T("checked", "Contact details checked by Deadline Dost on {d}", { d: DD.fmt ? DD.fmt(c.checked) : c.checked }))}`
    : E(T("unchecked", "Contact details not checked yet"));
  const NOTICE = () => `<p class="meta">${E(T("notice", "Deadline Dost does not rank or recommend centres, and has not checked their teaching or results. Centres are listed by city, then name."))}</p>`;
  const sel = (id, label, cur, opts, all_) => `<label for="${id}">${E(label)}<br><select id="${id}"><option value="">${E(all_)}</option>${opts.map(([v, t]) => `<option value="${E(v)}"${v === cur ? " selected" : ""}>${E(t)}</option>`).join("")}</select></label>`;

  function listHtml(cs) {
    const o = C.options(cs), shown = C.filter(cs, UI);
    const filters = `<div class="ctr-f">${sel("ctr-city", T("f.city", "City"), UI.city, o.cities.map(c => [c, c]), T("f.all", "All"))}
      ${sel("ctr-exam", T("f.exam", "Exam"), UI.exam, o.exams.map(e => [e, exName(e)]), T("f.all", "All"))}
      ${sel("ctr-subject", T("f.subject", "Subject"), UI.subject, o.subjects.map(s => [s, s]), T("f.all", "All"))}</div>`;
    const card = c => `<div class="card"><b>${E(c.name)}</b><span class="meta">${E([c.area, c.city].filter(Boolean).join(", "))}${c.exams.length ? " · " + E(c.exams.map(exName).join(", ")) : ""}</span>
      <span>${E(T("count", "Videos: {v} · Notes: {n} · Practice sets: {q}", { v: c.videos.length, n: c.notes.length, q: c.quizzes.length }))}</span>
      <span class="meta">${checkedLine(c)}</span>
      <p><button class="btn" data-dd="ctr-open" data-id="${E(c.id)}">${E(T("open", "Open {n}", { n: c.name }))}</button></p></div>`;
    return filters + `<p class="meta" aria-live="polite">${E(T("shown", "{n} of {t} centres", { n: shown.length, t: cs.length }))}</p>`
      + (shown.length ? `<div class="grid">${shown.map(card).join("")}</div>` : `<p>${E(T("nomatch", "No centre matches. Try All."))}</p>`);
  }

  function quizHtml(z, i) {
    if (UI.quiz !== i) return `<li><b>${E(z.t)}</b>${z.subject ? ` <span class="meta">· ${E(z.subject)}</span>` : ""} <span class="meta">· ${E(T("qn", "{n} questions", { n: z.qs.length }))}</span>
      <button class="btn" data-dd="ctr-quiz" data-i="${i}">${E(T("start", "Start"))}</button></li>`;
    const g = UI.done ? C.grade(z, UI.picks) : null;
    const qs = z.qs.map((q, j) => {
      const r = g && g.rows[j];
      return `<fieldset class="ctr-q"><legend>${j + 1}. ${E(q.q)}</legend>${q.o.map((o, k) => `<label class="ctr-o"><input type="radio" name="ctr-q${j}" value="${k}"${UI.picks[j] === k ? " checked" : ""}${UI.done ? " disabled" : ""}> ${E(o)}</label>`).join("")}
        ${r ? `<p class="${r.ok ? "ok" : "bad"}">${r.ok ? "✓ " + E(T("right", "Right")) : "✗ " + E(T("wrong", "The answer is: {a}", { a: q.o[q.a] }))}${q.why ? ` <span class="meta">${E(q.why)}</span>` : ""}</p>` : ""}</fieldset>`;
    }).join("");
    const foot = g ? `<p><b>${E(T("score", "{r} of {t} right", { r: g.right, t: g.total }))}</b> <button class="btn" data-dd="ctr-again">${E(T("again", "Try again"))}</button> <button class="btn" data-dd="ctr-close">${E(T("closeq", "Close"))}</button></p>`
      : `<p><button class="btn pri" data-dd="ctr-check">${E(T("check", "Check answers"))}</button> <button class="btn" data-dd="ctr-close">${E(T("closeq", "Close"))}</button></p>`;
    return `<li><b>${E(z.t)}</b><div class="ctr-quiz">${qs}${foot}<p class="meta">${E(T("qprivate", "Your answers stay on this screen. Nothing is saved or sent."))}</p></div></li>`;
  }

  function detailHtml(c) {
    const items = (arr, f) => `<ul>${arr.map(f).join("")}</ul>`;
    const sub = s => s ? ` <span class="meta">· ${E(s)}</span>` : "";
    return `<p><button class="btn" data-dd="ctr-back">← ${E(T("back", "All centres"))}</button></p>
      <h3>${E(c.name)}</h3>
      <p class="meta">${E([c.area, c.city, c.state].filter(Boolean).join(", "))}</p>
      ${c.exams.length ? `<p>${E(T("exams", "Exams"))}: ${E(c.exams.map(exName).join(", "))}</p>` : ""}
      ${c.subjects.length ? `<p>${E(T("subjects", "Subjects"))}: ${E(c.subjects.join(", "))}</p>` : ""}
      <p>${c.phone ? `📞 <a href="tel:${E(c.phone.replace(/[^\d+]/g, ""))}">${E(c.phone)}</a> ` : ""}${c.site ? out(c.site, T("site", "Website")) : ""}</p>
      <p class="meta">${checkedLine(c)}</p>
      <h4>📹 ${E(T("videos", "Videos"))}</h4>${c.videos.length ? items(c.videos, v => `<li>${out(v.url, v.t)}${sub(v.subject)}</li>`) : `<p class="meta">${E(T("none", "None yet."))}</p>`}
      <h4>📄 ${E(T("notes", "Notes"))}</h4>${c.notes.length ? items(c.notes, v => `<li>${out(v.url, v.t)}${sub(v.subject)}</li>`) : `<p class="meta">${E(T("none", "None yet."))}</p>`}
      <h4>✍️ ${E(T("practice", "Practice questions"))}</h4>${c.quizzes.length ? `<ul class="ctr-qs">${c.quizzes.map(quizHtml).join("")}</ul>` : `<p class="meta">${E(T("none", "None yet."))}</p>`}
      <h4>📊 ${E(T("results", "Test results (summary)"))}</h4>${c.results.length ? `<div class="tw"><table><thead><tr><th scope="col">${E(T("r.test", "Test"))}</th><th scope="col">${E(T("r.date", "Date"))}</th><th scope="col">${E(T("r.takers", "Students"))}</th><th scope="col">${E(T("r.avg", "Average"))}</th><th scope="col">${E(T("r.top", "Highest"))}</th></tr></thead><tbody>${c.results.map(r => `<tr><td>${E(r.test)}</td><td>${E(DD.fmt ? DD.fmt(r.date) : r.date)}</td><td>${E(r.takers)}</td><td>${E(r.avg)}%</td><td>${E(r.top)}%</td></tr>`).join("")}</tbody></table></div>
        <p class="meta">${E(T("r.note", "Reported by the centre. Deadline Dost has not checked these results. No student names are shown."))}</p>` : `<p class="meta">${E(T("none", "None yet."))}</p>`}
      <p class="meta">${E(T("report", "Something wrong, copied or harmful here? Tell us and we'll check it:"))} ${out(IG, "@deadline__dost")}</p>`;
  }

  DD.section("centres", {
    id: "centres", title: "🏫 " + T("title", "Tuition centres"), order: 1, gated: "centres",
    html() {
      const cs = all();
      if (!cs) return `<p class="meta">${E(failed ? T("failed", "Couldn't load the list. Check your internet and open this again.") : T("loading", "Loading…"))}</p>`;
      const intro = `<p>${E(T("intro", "Coaching and tuition centres that share free videos, notes and practice questions."))}</p>`;
      const apply = `<p class="meta">${E(T("apply", "Run a centre? Ask to be listed: send your centre's name, address, phone and the exams you teach to"))} ${out(IG, "@deadline__dost")}. ${E(T("apply2", "We check contact details before listing."))}</p>`;
      if (!cs.length) return intro + `<p>${E(T("empty", "No centres are listed yet."))}</p>` + apply + NOTICE();
      const c = UI.open && cs.find(x => x.id === UI.open);
      return intro + (c ? detailHtml(c) : listHtml(cs) + apply) + NOTICE();
    },
    after(root) {
      const pick = (id, k) => { const el = root.querySelector("#" + id); if (el) el.addEventListener("change", () => { UI[k] = el.value; DD.render("#" + id); }); };
      pick("ctr-city", "city"); pick("ctr-exam", "exam"); pick("ctr-subject", "subject");
      root.querySelectorAll('.ctr-quiz input[type=radio]').forEach(r => r.addEventListener("change", () => {
        const j = Number(r.name.slice(5)), k = Number(r.value); if (Number.isInteger(j) && Number.isInteger(k)) UI.picks[j] = k;
      }));
    },
  });
  const valid = id => typeof id === "string" && (all() || []).some(c => c.id === id);
  // Opening a centre or going back: start at the top of the page, not where the tapped button was.
  const top = () => { if (typeof document !== "undefined") { const el = document.querySelector('#view [data-dd-sec="centres"]'); if (el) el.scrollIntoView({ block: "start" }); } };
  DD.on("ctr-open", el => { if (!valid(el.dataset.id)) return; UI.open = el.dataset.id; UI.quiz = -1; UI.picks = []; UI.done = false; DD.render(); top(); });
  DD.on("ctr-back", () => { UI.open = ""; UI.quiz = -1; UI.picks = []; UI.done = false; DD.render(); top(); });
  DD.on("ctr-quiz", el => { const i = Number(el.dataset.i); if (!Number.isInteger(i)) return; UI.quiz = i; UI.picks = []; UI.done = false; DD.render(); });
  DD.on("ctr-check", () => {
    const c = (all() || []).find(x => x.id === UI.open), z = c && c.quizzes[UI.quiz]; if (!z) return;
    if (UI.picks.filter(p => Number.isInteger(p)).length < z.qs.length) return DD.toast(T("answerall", "Answer every question first."));
    UI.done = true; DD.render();
  });
  DD.on("ctr-again", () => { UI.picks = []; UI.done = false; DD.render(); });
  DD.on("ctr-close", () => { UI.quiz = -1; UI.picks = []; UI.done = false; DD.render(); });
})();
