/* Practice by chapter, most-asked topics, board vs entrance overlap (Study tab; MODS group "study").
   Reads only the shipped past-paper data: papers/<exam>.js (self.PAPERS) and boards/<subject>.js (self.BOARDS).
   Everything is counted at runtime from those files; nothing here is a prediction and no question text is invented:
   we show the one-line gist the data holds and link to the official paper. Contract: design/MODULE-CONTRACT.md. */
(() => {
  const DD = self.DD;

  /* ---------- manifest (guarded against the real data by exam-app/tools/test_practice.mjs) ---------- */
  // Entrance exams with past-paper files, and the subject names inside each file (P.subjects[].name).
  const EXAMS = {
    jeemain: ["Physics", "Chemistry", "Mathematics"],
    jeeadv: ["Physics", "Chemistry", "Mathematics"],
    wbjee: ["Physics", "Chemistry", "Mathematics"],
    nest: ["Physics", "Chemistry", "Mathematics", "Biology"],
    cmi: ["Mathematics"],
    acet: ["Mathematics", "Statistics", "Data Interpretation", "English", "Logical Reasoning"],
    nda: ["Mathematics", "English", "Physics (GK)", "Chemistry (GK)", "General Science", "History & Polity", "Geography", "Current Events"],
    jeep2: ["Mathematics", "Architecture Aptitude", "Drawing Test", "Planning"],
    cafnd: ["Accounting", "Business Laws", "Business Mathematics", "Logical Reasoning", "Statistics", "Business Economics"],
    uceed: ["Design Aptitude", "Drawing & Design"],
  };
  const SHORT = { jeemain: "JEE Main", jeeadv: "JEE Advanced", wbjee: "WBJEE", nest: "NEST", cmi: "CMI", acet: "ACET", nda: "NDA", jeep2: "JEE Main Paper 2", cafnd: "CA Foundation", uceed: "UCEED", cbse: "CBSE board" };
  // [id, label, CBSE board file id or "", entrance subject names]. Only P/C/M/B board chapters share keys with entrance papers.
  const SUBJECTS = [
    ["physics", "Physics", "physics", ["Physics"]],
    ["chemistry", "Chemistry", "chemistry", ["Chemistry"]],
    ["maths", "Mathematics", "maths", ["Mathematics"]],
    ["biology", "Biology", "biology", ["Biology"]],
    ["english", "English", "english", ["English"]],
    ["accountancy", "Accountancy", "accountancy", ["Accounting"]],
    ["bst", "Business Studies", "bst", []],
    ["economics", "Economics", "economics", ["Business Economics"]],
    ["history", "History", "history", []],
    ["polsci", "Political Science", "polsci", []],
    ["geography", "Geography", "geography", ["Geography"]],
    ["stats", "Statistics", "", ["Statistics"]],
    ["bmaths", "Business Mathematics", "", ["Business Mathematics"]],
    ["blaws", "Business Laws", "", ["Business Laws"]],
    ["reasoning", "Logical Reasoning", "", ["Logical Reasoning"]],
    ["di", "Data Interpretation", "", ["Data Interpretation"]],
    ["gkphy", "Physics (NDA general knowledge)", "", ["Physics (GK)"]],
    ["gkchem", "Chemistry (NDA general knowledge)", "", ["Chemistry (GK)"]],
    ["gensci", "General Science", "", ["General Science"]],
    ["histpol", "History & Polity (NDA)", "", ["History & Polity"]],
    ["current", "Current Events", "", ["Current Events"]],
    ["design", "Design aptitude and drawing", "", ["Design Aptitude", "Drawing & Design"]],
    ["arch", "Architecture and planning", "", ["Architecture Aptitude", "Drawing Test", "Planning"]],
  ].map(([id, n, b, e]) => ({ id, n, b, e }));
  const SUB = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
  // Same rule make_papers.mjs uses for its `boards` field: P12-n ↔ physics:n, C12-n ↔ chemistry:n, M12-n ↔ maths:n, B12-n ↔ biology:n.
  const BPRE = { physics: "P", chemistry: "C", maths: "M", biology: "B" };
  const bKey = (b, n) => BPRE[b] ? `${BPRE[b]}12-${n}` : `b-${b}-${n}`;
  const OVERLAP_SUBS = SUBJECTS.filter(s => BPRE[s.b]);

  /* ---------- pure aggregation (no DOM; exposed on self.DD_PRACTICE for the Node test) ---------- */
  const examsFor = sub => Object.keys(EXAMS).filter(id => EXAMS[id].some(n => sub.e.includes(n)));
  const filesFor = sub => (sub.b ? [`boards/${sub.b}.js`] : []).concat(examsFor(sub).map(id => `papers/${id}.js`));
  const natCmp = (a, b) => String(a).localeCompare(String(b), "en", { numeric: true });
  const grpOf = (k, bch) => bch ? "b" : /^[A-Z]+11-/.test(k) ? "11" : "x";
  const paperUrl = (B, y, comp) => ((B.files || {})[y] || {})[comp ? "qpC" : "qp"] || "";

  // One record per (question, chapter) from both data shapes:
  // {k chapter key, ex exam id ("cbse" for board), y, p paper label, pk paper key, q, m marks, t type label, g gist, u url, or}
  function build(sub, PAPERS, BOARDS) {
    PAPERS = PAPERS || {}; BOARDS = BOARDS || {};
    const ch = new Map(), rows = [];
    const addCh = (k, n, bch) => { const c = ch.get(k); if (!c) ch.set(k, { k, n, g: grpOf(k, bch), bch: bch || 0 }); else if (bch && !c.bch) { c.bch = bch; c.g = "b"; c.n = n || c.n; } };
    const B = sub.b && BOARDS[sub.b];
    if (B) {
      for (const n of Object.keys(B.chapters || {}).map(Number).filter(n => n > 0).sort((a, b) => a - b)) addCh(bKey(sub.b, n), B.chapters[n], n);
      for (const r of B.q || []) {
        const base = { ex: "cbse", y: r[0], p: String(r[2]), comp: !!r[1], pk: `cbse:${r[0]}:${r[1]}:${r[2]}`, q: String(r[3]), m: r[5], t: (B.types || {})[r[6]] || r[6], u: paperUrl(B, r[0], r[1]) };
        if (r[7] > 0) rows.push({ ...base, k: bKey(sub.b, r[7]), g: r[9], or: false });
        if (r[11] > 0 && r[12] >= 0) rows.push({ ...base, k: bKey(sub.b, r[11]), g: (B.fams || [])[r[12]] || "", or: true });
      }
    }
    const exams = [];
    for (const id of examsFor(sub)) {
      const P = PAPERS[id]; if (!P) continue;
      const si = new Set(P.subjects.map((s, i) => sub.e.includes(s.name) ? i : -1).filter(i => i >= 0));
      let any = false;
      for (const r of P.q) {
        if (!si.has(r[3]) || !r[6]) continue; // questions with no chapter stay out of chapter lists
        any = true;
        const bm = P.boards && P.boards[r[6]];
        addCh(r[6], (P.chapters || {})[r[6]] || r[6], 0);
        if (bm && BPRE[sub.b] && bm[0] === sub.b && !B) addCh(r[6], P.chapters[r[6]], bm[1]); // board file missing: still group it as a Class 12 board chapter
        const pp = P.papers[r[1]] || {};
        rows.push({ k: r[6], ex: id, y: r[0], p: pp.p || "", pk: `${id}:${r[1]}`, q: String(r[2]), m: r[4], t: (P.types || {})[r[5]] || r[5], g: r[8], u: pp.url || "", or: false });
      }
      if (any) exams.push(id);
    }
    const gOrd = { b: 0, "11": 1, x: 2 };
    const chapters = [...ch.values()].sort((a, b) => gOrd[a.g] - gOrd[b.g] || (a.g === "b" ? a.bch - b.bch : natCmp(a.k, b.k)));
    const count = {}; for (const r of rows) count[r.k] = (count[r.k] || 0) + 1;
    chapters.forEach(c => { c.n = c.n || c.k; c.qn = count[c.k] || 0; });
    return { chapters, rows, exams: (B ? ["cbse"] : []).concat(exams) };
  }

  // Questions for one chapter after filters {ex, y1, y2, ty}; newest first.
  function chapterRows(model, k, f) {
    f = f || {};
    const exOrd = id => id === "cbse" ? 0 : 1 + Object.keys(EXAMS).indexOf(id);
    return model.rows.filter(r => r.k === k && (!f.ex || r.ex === f.ex) && (!f.y1 || r.y >= +f.y1) && (!f.y2 || r.y <= +f.y2) && (!f.ty || r.t === f.ty))
      .sort((a, b) => b.y - a.y || exOrd(a.ex) - exOrd(b.ex) || natCmp(a.p, b.p) || natCmp(a.q, b.q));
  }

  // Topic frequency: number of distinct official papers that asked each topic. Entrance exams share one topic list
  // (exact name match across exams); CBSE topic names are a different list, so they are counted separately.
  function topTopics(sub, PAPERS, BOARDS, limit) {
    PAPERS = PAPERS || {}; BOARDS = BOARDS || {}; limit = limit || 15;
    const mk = () => ({ map: new Map(), papers: new Set(), years: new Set(), exams: new Set() });
    const ent = mk(), brd = mk();
    const hit = (A, name, ch, pk, ex) => {
      const key = String(name).trim().toLowerCase(); if (!key) return;
      let t = A.map.get(key); if (!t) A.map.set(key, t = { name, ch, pk: new Set(), ex: new Set() });
      t.pk.add(pk); t.ex.add(ex);
    };
    for (const id of examsFor(sub)) {
      const P = PAPERS[id]; if (!P) continue;
      const si = new Set(P.subjects.map((s, i) => sub.e.includes(s.name) ? i : -1).filter(i => i >= 0));
      for (const r of P.q) {
        if (!si.has(r[3])) continue;
        const pk = `${id}:${r[1]}`;
        ent.papers.add(pk); ent.years.add(r[0]); ent.exams.add(id);
        const t = P.topics[r[7]];
        if (r[7] >= 0 && t) hit(ent, t.name, (P.chapters || {})[t.ch] || t.ch || "", pk, id);
      }
    }
    const B = sub.b && BOARDS[sub.b];
    // Board list follows the Boards tab: main papers from B.rankFrom on (older papers had a reduced syllabus).
    if (B) for (const r of B.q || []) {
      if (r[1] || r[0] < (B.rankFrom || 0)) continue;
      const pk = `${r[0]}:${r[1]}:${r[2]}`;
      brd.papers.add(pk); brd.years.add(r[0]); brd.exams.add("cbse");
      const f = (B.fams || [])[r[8]];
      if (r[8] >= 0 && f) hit(brd, f, (B.chapters || {})[r[7]] || "", pk, "cbse");
      const o = (B.fams || [])[r[12]];
      if (r[12] >= 0 && o) hit(brd, o, (B.chapters || {})[r[11]] || "", pk, "cbse");
    }
    const out = A => {
      const ys = [...A.years].sort((a, b) => a - b);
      const list = [...A.map.values()].map(t => ({ name: t.name, ch: t.ch, papers: t.pk.size, exams: [...t.ex] }))
        .sort((a, b) => b.papers - a.papers || b.exams.length - a.exams.length || a.name.localeCompare(b.name));
      return { n: A.papers.size, y1: ys[0] || 0, y2: ys[ys.length - 1] || 0, exams: [...A.exams], total: list.length, top: list.slice(0, limit) };
    };
    return { entrance: out(ent), board: out(brd) };
  }

  // For each CBSE chapter (P/C/M/B only): board question count, and how many questions each entrance exam asked from it.
  function overlap(sub, PAPERS, BOARDS) {
    PAPERS = PAPERS || {}; BOARDS = BOARDS || {};
    if (!BPRE[sub.b]) return null;
    const B = BOARDS[sub.b];
    const exams = [], perEx = {}, c11 = {}, papers = new Set(), years = new Set();
    for (const id of examsFor(sub)) {
      const P = PAPERS[id]; if (!P) continue;
      const si = new Set(P.subjects.map((s, i) => sub.e.includes(s.name) ? i : -1).filter(i => i >= 0));
      if (!si.size) continue;
      exams.push(id); const m = perEx[id] = {};
      for (const r of P.q) {
        if (!si.has(r[3])) continue;
        papers.add(`${id}:${r[1]}`); years.add(r[0]);
        if (r[6]) m[r[6]] = (m[r[6]] || 0) + 1;
        if (/^[A-Z]11-/.test(r[6])) c11[id] = (c11[id] || 0) + 1;
      }
    }
    const bq = {};
    if (B) for (const r of B.q || []) { papers.add(`cbse:${r[0]}:${r[1]}:${r[2]}`); years.add(r[0]); if (r[7] > 0) bq[r[7]] = (bq[r[7]] || 0) + 1; }
    // Chapter list: from the board file, else from the entrance files' own board links.
    let chs = B ? Object.keys(B.chapters || {}).map(Number).filter(n => n > 0).map(n => [n, B.chapters[n]]) : [];
    if (!B) { const seen = new Map(); for (const id of exams) for (const [k, v] of Object.entries(PAPERS[id].boards || {})) if (v[0] === sub.b) seen.set(v[1], PAPERS[id].chapters[k] || k); chs = [...seen.entries()]; }
    chs.sort((a, b) => a[0] - b[0]);
    const ys = [...years].sort((a, b) => a - b);
    const rows = chs.map(([n, name]) => {
      const k = bKey(sub.b, n), ex = exams.map(id => [id, perEx[id][k] || 0]).filter(x => x[1] > 0);
      return { n, k, name, board: bq[n] || 0, ex, nEx: ex.length, entQ: ex.reduce((s, x) => s + x[1], 0) };
    });
    return { board: !!B, exams, rows, c11: exams.map(id => [id, c11[id] || 0]).filter(x => x[1] > 0), n: papers.size, y1: ys[0] || 0, y2: ys[ys.length - 1] || 0 };
  }

  self.DD_PRACTICE = Object.freeze({ EXAMS, SUBJECTS, bKey, examsFor, filesFor, build, chapterRows, topTopics, overlap });
  if (!DD || typeof DD.section !== "function") return; // loaded in Node for the test

  /* ---------- loading (only from a click or an opened section; never from html()) ---------- */
  const T = (k, fb, v) => DD.t("prac." + k, fb, v), E = DD.esc;
  const LD = {}; // src -> "loading" | "ok" | "fail"
  const has = src => { const [dir, f] = src.split("/"), id = f.replace(/\.js$/, ""); const G = dir === "boards" ? self.BOARDS : self.PAPERS; return !!(G && G[id]); };
  const subState = sub => { const fs = filesFor(sub); fs.forEach(s => { if (!LD[s] && has(s)) LD[s] = "ok"; });
    return { wait: fs.some(s => !LD[s] || LD[s] === "loading"), failed: fs.filter(s => LD[s] === "fail"), started: fs.every(s => LD[s]) }; };
  function need(sub) {
    if (!sub) return;
    const todo = filesFor(sub).filter(s => !LD[s] && !(has(s) && (LD[s] = "ok")));
    if (!todo.length) return;
    todo.forEach(s => { LD[s] = "loading"; });
    Promise.allSettled(todo.map(s => Promise.resolve(DD.load(s)).then(() => { LD[s] = has(s) ? "ok" : "fail"; }, () => { LD[s] = "fail"; })))
      .then(() => { memo.clear(); if (DD.view() === "boards") DD.render(); });
  }
  const memo = new Map();
  const cached = (kind, sub, fn) => { const key = kind + ":" + sub.id + ":" + filesFor(sub).map(s => LD[s]).join(","); if (!memo.has(key)) memo.set(key, fn()); return memo.get(key); };
  const model = sub => cached("m", sub, () => build(sub, self.PAPERS, self.BOARDS));

  /* ---------- state (subject is shared by all three sections) ---------- */
  // Own keys only: a saved "constructor" or "__proto__" must not count as a subject.
  const isSub = id => typeof id === "string" && Object.prototype.hasOwnProperty.call(SUB, id);
  const saved = DD.get("ea-prac-sub", "");
  const ST = { sub: isSub(saved) ? saved : "", ch: "", ex: "", y1: "", y2: "", ty: "", lim: 40 };
  const setSub = id => { if (!isSub(id) || ST.sub === id) return; ST.sub = id; ST.ch = ""; ST.ex = ""; ST.y1 = ""; ST.y2 = ""; ST.ty = ""; ST.lim = 40; DD.set("ea-prac-sub", id); need(SUB[id]); };
  const exName = id => T("ex." + id, SHORT[id] || (self.PAPERS && self.PAPERS[id] && self.PAPERS[id].name) || id);
  const pl = (n, one, many, key) => T(n === 1 ? key + "1" : key, n === 1 ? one : many, { n });
  const linkLabel = u => /\.pdf($|\?)/i.test(u) ? T("pdf", "Official paper (PDF)") : /\.zip($|\?)/i.test(u) ? T("zip", "Official papers (ZIP)") : T("paper", "Official paper");
  const yr = (a, b) => a === b ? String(a) : `${a}–${b}`;
  const subSelect = (idp, list) => `<label class="meta" for="${idp}">${E(T("subject", "Subject"))}</label>
    <select id="${idp}" data-prac="sub"><option value="">${E(T("pick", "Pick a subject"))}</option>${list.map(s => `<option value="${s.id}"${ST.sub === s.id ? " selected" : ""}>${E(T("sub." + s.id, s.n))}</option>`).join("")}</select>`;
  const loadingHtml = () => `<p class="meta">${E(T("loading", "Loading…"))}</p>`;
  const failHtml = (st, sub) => !st.failed.length ? "" : `<p class="meta">${E(st.failed.length === filesFor(sub).length
      ? T("failall", "Couldn't load past papers right now. Check your internet and try again.")
      : T("fail", "Couldn't load some past papers right now ({list}). Showing the rest. Check your internet and try again.", { list: st.failed.map(s => s.startsWith("boards/") ? exName("cbse") : exName(s.slice(7, -3))).join(", ") }))}</p>
    <button class="btn" data-dd="prac-retry">${E(T("retry", "Try again"))}</button>`;
  const gate = (sub, st) => !sub ? `<p class="meta">${E(T("pickfirst", "Pick a subject to begin."))}</p>` : st.wait ? loadingHtml() : "";
  const linkA = (u, label) => { const s = DD.safeUrl(u); return s ? ` <a href="${E(s)}" target="_blank" rel="noopener">${E(label)} ↗</a>` : ""; };
  const pastOnly = () => E(T("pastonly", "Past papers only, not a prediction. Study the full syllabus."));

  /* ---------- 🎯 Practice by chapter ---------- */
  // One question as a mistake-notebook record (format and storage: cards.js, self.DD_CARDS.mist).
  const mistRec = (Mo, r) => {
    const MI = self.DD_CARDS && self.DD_CARDS.mist, sub = SUB[ST.sub]; if (!MI || !sub || !r) return null;
    const c = Mo.chapters.find(x => x.k === r.k);
    return MI.fromPractice(r, c ? c.n : r.k, T("sub." + sub.id, sub.n));
  };
  DD.on("prac-msave", el => {
    const sub = SUB[ST.sub], C = self.DD_CARDS; if (!sub || !ST.ch) return;
    if (!C || typeof C.saveMistakes !== "function") { DD.toast(T("m.nobook", "Couldn't open the mistake notebook. Try again.")); return; }
    const Mo = model(sub), r = chapterRows(Mo, ST.ch, ST)[Number(el.dataset.i)], rec = mistRec(Mo, r);
    if (rec && C.saveMistakes([rec])) DD.render();
  });
  function htmlChapter() {
    const sub = SUB[ST.sub], st = sub ? subState(sub) : null;
    let h = `<p class="meta">${E(T("c.intro", "Pick a subject and a chapter to see every past question from it, in CBSE board papers and the entrance exams we have."))}</p>${subSelect("prac-sub-c", SUBJECTS)}`;
    const g = gate(sub, st); if (g) return h + g;
    h += failHtml(st, sub); if (st.failed.length === filesFor(sub).length) return h;
    const M = model(sub);
    if (!M.chapters.length) return h + `<p class="meta">${E(T("c.none", "No past questions for this subject in the papers we have."))}</p>`;
    const glabel = { b: sub.b ? T("g.board", "CBSE Class 12 chapters") : T("g.c12", "Class 12 chapters"), "11": T("g.c11", "Class 11 chapters (entrance exams)"), x: T("g.other", "Other entrance exam chapters") };
    const opts = ["b", "11", "x"].map(gk => { const cs = M.chapters.filter(c => c.g === gk && c.qn); return cs.length ? `<optgroup label="${E(glabel[gk])}">${cs.map(c => `<option value="${E(c.k)}"${ST.ch === c.k ? " selected" : ""}>${E(c.n)} (${c.qn})</option>`).join("")}</optgroup>` : ""; }).join("");
    h += ` <label class="meta" for="prac-ch">${E(T("chapter", "Chapter"))}</label><select id="prac-ch" data-prac="ch"><option value="">${E(T("pickch", "Pick a chapter"))}</option>${opts}</select>`;
    if (!ST.ch || !M.chapters.some(c => c.k === ST.ch)) return h;
    const all = chapterRows(M, ST.ch, {});
    const per = {}; all.forEach(r => { per[r.ex] = (per[r.ex] || 0) + 1; });
    const exs = M.exams.filter(id => per[id]);
    const ys = [...new Set(all.map(r => r.y))].sort((a, b) => a - b);
    const tys = [...new Set(all.map(r => r.t))].sort();
    const sel = (id, key, label, list) => `<label class="meta" for="${id}">${E(label)}</label><select id="${id}" data-prac="${key}"><option value="">${E(T("any", "Any"))}</option>${list.map(([v, l]) => `<option value="${E(v)}"${String(ST[key]) === String(v) ? " selected" : ""}>${E(l)}</option>`).join("")}</select>`;
    h += `<p class="meta">${exs.map(id => `${E(exName(id))} <b>${per[id]}</b>`).join(" · ")}</p>
      <div class="chips2 prac-f">${sel("prac-f-ex", "ex", T("f.exam", "Exam"), exs.map(id => [id, exName(id)]))}
      ${sel("prac-f-y1", "y1", T("f.from", "From"), ys.map(y => [y, y]))}${sel("prac-f-y2", "y2", T("f.to", "To"), ys.map(y => [y, y]))}
      ${sel("prac-f-ty", "ty", T("f.type", "Question type"), tys.map(t => [t, t]))}</div>`;
    const rows = chapterRows(M, ST.ch, ST);
    if (!rows.length) return h + `<p class="meta">${E(T("c.nomatch", "No question matches these filters."))}</p>`;
    const shown = rows.slice(0, ST.lim);
    // Mistake notebook (idea 109): the notebook itself lives in cards.js (self.DD_CARDS).
    const MI = self.DD_CARDS && self.DD_CARDS.mist, saved = MI ? MI.valid(DD.get("ea-mistakes", null)) : null;
    const isSaved = r => { if (!MI) return false; const x = mistRec(M, r); return !!x && saved.items.some(i => i.id === x.id); };
    h += `<p class="meta">${E(pl(rows.length, "1 question. Each line is our one-line summary of the question; the full question is in the official paper.", "{n} questions. Each line is our one-line summary of the question; the full question is in the official paper.", "c.gist"))} ${pastOnly()}</p>
      <p class="meta">${E(T("m.help", "Got one wrong? Tap 📒 Save to keep it in your mistake notebook (on this phone only)."))}</p>
      <ul class="bq">${shown.map((r, i) => `<li><span class="bqh"><b>${r.y}</b> · ${E(exName(r.ex))} · ${E(r.p)}${r.comp ? " " + E(T("comp", "(compartment)")) : ""} · Q${E(r.q)} · ${E(r.t)} · ${E(pl(r.m, "1 mark", "{n} marks", "marks"))}${r.or ? ` · <i>${E(T("orchoice", "OR choice"))}</i>` : ""}</span>
        <span>${E(r.g || "")}</span>${linkA(r.u, linkLabel(r.u))}
        ${isSaved(r) ? ` <small class="meta">📒 ${E(T("m.saved", "In your notebook"))}</small>` : ` <button class="btn" id="prac-ms-${i}" data-dd="prac-msave" data-i="${i}" aria-label="${E(T("m.saveq", "Save question {q} to my mistake notebook", { q: r.q }))}">📒 ${E(T("m.save", "Save"))}</button>`}</li>`).join("")}</ul>`;
    if (rows.length > shown.length) h += `<button class="btn" data-dd="prac-more">${E(T("more", "Show {n} more", { n: Math.min(40, rows.length - shown.length) }))}</button>`;
    return h;
  }

  /* ---------- 🔥 Most-asked topics ---------- */
  function htmlTop() {
    const sub = SUB[ST.sub], st = sub ? subState(sub) : null;
    let h = `<p class="meta">${E(T("t.intro", "Topics asked in the most past papers, counted from the papers we have."))}</p>${subSelect("prac-sub-t", SUBJECTS)}`;
    const g = gate(sub, st); if (g) return h + g;
    h += failHtml(st, sub); if (st.failed.length === filesFor(sub).length) return h;
    const R = cached("t", sub, () => topTopics(sub, self.PAPERS, self.BOARDS, 15));
    const block = (A, title, board) => {
      if (!A.n) return "";
      const lbl = board ? T("t.blabel", "From {n} official main-exam papers, {years}, as in the Boards list above; past papers only, not a prediction.", { n: A.n, years: yr(A.y1, A.y2) })
        : T("t.label", "From {n} official papers, {years}; past papers only, not a prediction.", { n: A.n, years: yr(A.y1, A.y2) });
      return `<h3 class="ptop">${E(title)}</h3><p class="meta">${E(lbl)} ${E(A.exams.map(exName).join(", "))}.</p>${A.top.length ? `<ol class="btop">${A.top.map(t => `<li><span><b>${E(t.name)}</b> <small>${E(t.ch || "")}${t.exams.length > 1 || A.exams.length > 1 ? " · " + E(t.exams.map(exName).join(", ")) : ""}</small></span><span class="bn">${E(T("t.papers", "{n} of {of} papers", { n: t.papers, of: A.n }))}</span></li>`).join("")}</ol>` : `<p class="meta">${E(T("t.none", "No topic list for these papers."))}</p>`}`;
    };
    const out = block(R.entrance, T("t.ent", "Entrance exams")) + block(R.board, T("t.board", "CBSE board papers"), true);
    return h + (out || `<p class="meta">${E(T("c.none", "No past questions for this subject in the papers we have."))}</p>`) +
      (R.entrance.n && R.board.n ? `<p class="meta">${E(T("t.sep", "Board and entrance topics are named differently in our data, so they are listed separately."))}</p>` : "");
  }

  /* ---------- 🔗 Board vs entrance overlap ---------- */
  function htmlOverlap() {
    const cur = SUB[ST.sub], sub = cur && BPRE[cur.b] ? cur : null, st = sub ? subState(sub) : null;
    let h = `<p class="meta">${E(T("o.intro", "For each CBSE Class 12 chapter: which entrance exams asked from it, so you can study it once for both."))}</p>${subSelect("prac-sub-o", OVERLAP_SUBS)}`;
    if (cur && !sub) return h + `<p class="meta">${E(T("o.nomap", "Our data links CBSE chapters to entrance exams only for Physics, Chemistry, Mathematics and Biology. Pick one of these."))}</p>`;
    const g = gate(sub, st); if (g) return h + g;
    h += failHtml(st, sub); if (st.failed.length === filesFor(sub).length) return h;
    const O = cached("o", sub, () => overlap(sub, self.PAPERS, self.BOARDS));
    if (!O || !O.exams.length) return h + `<p class="meta">${E(T("o.noex", "No entrance exam papers loaded for this subject."))}</p>`;
    h += `<p class="meta">${E(T("o.label", "From {n} official papers, {years}: {exams}. Counts are questions asked; past papers only, not a prediction.", { n: O.n, years: yr(O.y1, O.y2), exams: (O.board ? ["cbse"] : []).concat(O.exams).map(exName).join(", ") }))}</p>
      <ul class="bq">${O.rows.map(r => `<li><span class="bqh"><b>${E(T("o.ch", "Ch {n}", { n: r.n }))}</b> · ${E(r.name)}${O.board ? ` · ${E(pl(r.board, "CBSE 1 question", "CBSE {n} questions", "o.bq"))}` : ""}</span>
        <span>${r.nEx ? `${E(T(O.exams.length === 1 ? "o.asked1" : "o.asked", O.exams.length === 1 ? "Asked in {exam}:" : "Asked in {k} of {of} entrance exams:", { k: r.nEx, of: O.exams.length, exam: exName(O.exams[0]) }))} ${r.ex.map(([id, n]) => `${E(exName(id))} <b>${n}</b>`).join(" · ")}` : E(T("o.notasked", "No entrance question from this chapter in the papers we have."))}</span></li>`).join("")}</ul>`;
    if (O.c11.length) h += `<p class="meta">${E(T("o.c11", "Entrance exams also ask from Class 11 chapters, which are not in the Class 12 board exam:"))} ${O.c11.map(([id, n]) => `${E(exName(id))} <b>${n}</b>`).join(" · ")}</p>`;
    return h;
  }

  /* ---------- wiring ---------- */
  function after(root) {
    const det = root.closest && root.closest("details");
    const go = () => { if (ST.sub) need(SUB[ST.sub]); };
    if (det) { if (det.open) go(); det.addEventListener("toggle", () => { if (det.open) go(); }); }
    root.querySelectorAll("select[data-prac]").forEach(el => el.addEventListener("change", () => {
      const key = el.dataset.prac, v = el.value;
      if (key === "sub") { if (v) setSub(v); else { ST.sub = ""; ST.ch = ""; } }
      else if (key === "ch") { ST.ch = v; ST.ex = ""; ST.y1 = ""; ST.y2 = ""; ST.ty = ""; ST.lim = 40; }
      else { ST[key] = v; ST.lim = 40; }
      DD.render();
    }));
  }
  DD.on("prac-more", () => { ST.lim += 40; DD.render(); });
  DD.on("prac-retry", () => { const sub = SUB[ST.sub]; if (!sub) return; filesFor(sub).forEach(s => { if (LD[s] === "fail") delete LD[s]; }); need(sub); DD.render(); });
  DD.section("study", { id: "prac-chapter", title: T("title.c", "🎯 Practice by chapter"), order: 30, html: htmlChapter, after });
  DD.section("study", { id: "prac-top", title: T("title.t", "🔥 Most-asked topics"), order: 31, html: htmlTop, after });
  DD.section("study", { id: "prac-overlap", title: T("title.o", "🔗 Board vs entrance overlap"), order: 32, html: htmlOverlap, after });
})();
