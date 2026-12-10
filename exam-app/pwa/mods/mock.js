/* Timed mock tests on official papers (item 25). Study tab, gated "mock" until the copyright/licence review.
   The student opens the official PDF from the exam body's own site; we store only question numbers, types,
   marks and the official key (mods/mock-data.js). Answers and results stay on this phone (ea-mock). */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("mock." + k, fb, v);
  const KEY = "ea-mock";
  const NAMES = { uceed: "UCEED", acet: "IAI ACET", nest: "NEST", nda: "NDA", cmi: "CMI" };
  const OPTS = ["A", "B", "C", "D"];

  /* ---------- pure scoring (also used by tools/test_mock.mjs) ---------- */
  const c100 = x => Math.round(x * 100); // work in hundredths so -0.71 x n adds up exactly
  const cleanNum = s => String(s == null ? "" : s).trim().replace(/,/g, "");
  function scoreQ(q, a, paper) {
    const blank = a == null || a === "" || (Array.isArray(a) && !a.length);
    if (blank) return { got: 0, res: "blank" };
    if (q.type === "MCQ1") {
      return String(a) === q.key ? { got: c100(q.marks), res: "right" } : { got: 0 - c100(q.neg), res: "wrong" };
    }
    if (q.type === "MCQM") {
      const pick = [...new Set(String(a).toUpperCase().split("").filter(x => OPTS.includes(x)))];
      if (!pick.length) return { got: 0, res: "blank" };
      let best = null;
      for (const alt of q.key) {
        const K = new Set(alt.split(""));
        let r;
        if (pick.some(x => !K.has(x))) r = { got: 0 - c100(q.neg), res: "wrong" };
        else if (pick.length === K.size) r = { got: c100(q.marks), res: "right" };
        // Printed partial rule (UCEED): +3 / +2 / +1 for 3 / 2 / 1 correct options chosen and no wrong one.
        else if (paper && paper.msqPartial) r = { got: c100(q.marks * pick.length / 4), res: "partial" };
        else r = { got: 0 - c100(q.neg), res: "wrong" };
        if (!best || r.got > best.got) best = r;
      }
      return best;
    }
    if (q.type === "NUM") {
      const s = cleanNum(a);
      if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { got: 0, res: "blank" };
      const x = Number(s);
      const ok = q.key.some(([lo, hi]) => x >= lo - 1e-9 && x <= hi + 1e-9);
      return ok ? { got: c100(q.marks), res: "right" } : { got: 0 - c100(q.neg), res: "wrong" };
    }
    return { got: 0, res: "blank" };
  }
  function score(paper, ans) {
    ans = ans || {};
    const secs = paper.sections.map(s => ({ name: s.name, from: s.from, to: s.to, got: 0, max: 0, right: 0, wrong: 0, partial: 0, blank: 0 }));
    const perQ = [];
    let got = 0, max = 0;
    for (const q of paper.questions) {
      const r = scoreQ(q, ans[q.q], paper);
      const s = secs.find(x => q.q >= x.from && q.q <= x.to);
      if (s) { s.got += r.got; s.max += c100(q.marks); s[r.res]++; }
      got += r.got; max += c100(q.marks);
      perQ.push({ q: q.q, res: r.res, got: r.got / 100 });
    }
    secs.forEach(s => { s.got /= 100; s.max /= 100; });
    const sum = k => secs.reduce((a, s) => a + s[k], 0);
    return { got: got / 100, max: max / 100, right: sum("right"), wrong: sum("wrong"), partial: sum("partial"), blank: sum("blank"), sections: secs, perQ };
  }

  /* ---------- state (this phone only) ---------- */
  const st0 = () => ({ cur: null, last: null, hist: [] });
  // Keep only well-formed parts of what was saved: an old or damaged value must not hide the section or show NaN.
  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  const load = () => {
    const s = DD.get(KEY, null), o = st0(); if (!isObj(s)) return o;
    if (isObj(s.cur) && Number.isFinite(s.cur.t0) && (s.cur.ans == null || isObj(s.cur.ans))) o.cur = s.cur;
    if (isObj(s.last)) o.last = s.last;
    if (Array.isArray(s.hist)) o.hist = s.hist.filter(isObj);
    return o;
  };
  const save = s => DD.set(KEY, s);
  const data = () => self.DD_MOCK || null;
  const paperOf = (e, i) => { const D = data(); return D && D[e] && D[e][i] ? D[e][i] : null; };
  const pick = { e: "", i: 0 };
  let loading = false, timer = 0;

  const mmss = ms => {
    const t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : String(m)) + ":" + String(s).padStart(2, "0");
  };
  const left = (cur, p) => cur.t0 + p.minutes * 60000 - Date.now();
  const fmtN = n => String(Math.round(n * 100) / 100);

  function finish(auto) {
    const s = load(), cur = s.cur; if (!cur) return;
    const p = paperOf(cur.e, cur.i); if (!p) { s.cur = null; save(s); return; }
    const end = Math.min(Date.now(), cur.t0 + p.minutes * 60000);
    const r = score(p, cur.ans);
    s.last = { e: cur.e, i: cur.i, ans: cur.ans, t0: cur.t0, t1: end, auto: !!auto };
    s.hist = [{ e: cur.e, y: p.year, paper: p.paper, at: end, got: r.got, max: r.max, used: end - cur.t0 }, ...(s.hist || [])].slice(0, 20);
    s.cur = null; save(s);
  }

  /* ---------- views ---------- */
  function vPick(D) {
    const exams = Object.keys(D);
    if (!pick.e || !D[pick.e]) { pick.e = exams[0]; pick.i = 0; }
    if (!D[pick.e][pick.i]) pick.i = 0;
    const p = D[pick.e][pick.i];
    const n = p.questions.length;
    const types = [...new Set(p.questions.map(q => q.type))].map(t => T("type-" + t, t === "MCQ1" ? "single answer" : t === "MCQM" ? "one or more answers" : "number answer")).join(", ");
    const hist = (load().hist || []).slice(0, 5);
    return `
      <p class="meta">${DD.esc(T("intro", "Take a real past paper against the clock. Open the official paper, mark your answers here, and we score them with the official answer key and the paper's own marking."))}</p>
      <div class="bar">
        <label>${DD.esc(T("exam", "Exam"))} <select id="mock-e">${exams.map(e => `<option value="${DD.esc(e)}"${e === pick.e ? " selected" : ""}>${DD.esc(NAMES[e] || e.toUpperCase())}</option>`).join("")}</select></label>
        <label>${DD.esc(T("paper", "Paper"))} <select id="mock-p">${D[pick.e].map((x, i) => `<option value="${i}"${i === pick.i ? " selected" : ""}>${DD.esc(x.paper)}</option>`).join("")}</select></label>
      </div>
      <ul class="meta">
        <li>${DD.esc(T("time", "Time: {m} minutes", { m: p.minutes }))}</li>
        <li>${DD.esc(T("count", "{n} questions, {t} marks ({types})", { n, t: p.total, types }))}</li>
        <li>${DD.esc(T("marking", "Marking: {s}", { s: p.scheme }))}${String(p.schemeSrc || "").startsWith("https://") ? ` <a href="${DD.esc(DD.safeUrl(p.schemeSrc))}" target="_blank" rel="noopener">${DD.esc(T("schemeLink", "Source"))} ↗</a>` : p.schemeSrc ? ` (${DD.esc(p.schemeSrc)})` : ""}</li>
        ${(p.notes || []).map(x => `<li>${DD.esc(x)}</li>`).join("")}
      </ul>
      ${note(p)}
      <p class="meta">${DD.esc(T("net", "You need internet to open the paper. The timer keeps running if you switch apps or lock the phone."))}</p>
      <div class="bar"><a class="btn pri" id="mock-start" href="${DD.esc(DD.safeUrl(p.pdf))}" target="_blank" rel="noopener" data-dd="mock-start">${DD.esc(T("start", "Start: open paper and timer"))} ↗</a></div>
      ${hist.length ? `<h3>${DD.esc(T("past", "Your past attempts (on this phone)"))}</h3><ul class="meta">${hist.map(h => `<li>${DD.esc(h.paper)}: ${DD.esc(fmtN(h.got))} / ${DD.esc(fmtN(h.max))} · ${DD.esc(T("used", "time used {t}", { t: mmss(h.used) }))} · ${DD.esc(DD.fmt(new Date(h.at).toISOString().slice(0, 10)))}</li>`).join("")}</ul>
        <div class="bar"><button class="btn" data-dd="mock-clear">${DD.esc(T("clear", "Delete my attempts"))}</button></div>` : ""}`;
  }
  function note(p) {
    return `<p class="meta">${DD.esc(T("note", "Official paper and official answer key from {body}. Practice only.", { body: p.body }))}
      <a href="${DD.esc(DD.safeUrl(p.pdf))}" target="_blank" rel="noopener">${DD.esc(T("paperLink", "Paper"))} ↗</a> ·
      <a href="${DD.esc(DD.safeUrl(p.key))}" target="_blank" rel="noopener">${DD.esc(T("keyLink", "Answer key"))} ↗</a> ·
      <a href="${DD.esc(DD.safeUrl(p.page))}" target="_blank" rel="noopener">${DD.esc(T("srcLink", "Official page"))} ↗</a>
      · ${DD.esc(T("private", "Nothing leaves your phone."))}</p>`;
  }
  function vSheet(cur, p) {
    const a = cur.ans || {};
    const done = p.questions.filter(q => a[q.q] != null && a[q.q] !== "").length;
    const row = q => {
      const v = a[q.q];
      let inp;
      if (q.type === "NUM") {
        inp = `<input id="mock-n-${q.q}" class="mock-num" data-q="${q.q}" inputmode="decimal" autocomplete="off" size="8" value="${DD.esc(v == null ? "" : v)}" aria-label="${DD.esc(T("qn", "Question {q}", { q: q.q }))}">`;
      } else {
        const sel = String(v || "");
        inp = OPTS.map(o => `<button class="btn${sel.includes(o) ? " on" : ""}" id="mock-b-${q.q}-${o}" data-dd="mock-pick" data-q="${q.q}" data-o="${o}" aria-pressed="${sel.includes(o)}">${o}</button>`).join("");
      }
      return `<div class="mock-row" data-q="${q.q}"><b>${q.q}.</b> ${inp}</div>`;
    };
    return `
      <p><b>${DD.esc(p.paper)}</b> · <span id="mock-clock" aria-live="off">${DD.esc(mmss(left(cur, p)))}</span> ${DD.esc(T("leftWord", "left"))} · <span id="mock-done">${DD.esc(T("answered", "{d} of {n} answered", { d: done, n: p.questions.length }))}</span></p>
      <div class="bar"><a class="btn" href="${DD.esc(DD.safeUrl(p.pdf))}" target="_blank" rel="noopener">${DD.esc(T("reopen", "Open the paper again"))} ↗</a></div>
      <p class="meta">${DD.esc(T("how", "Tap an option to choose it; tap it again to remove it. Multi-answer questions take more than one option. Type number answers in the box. Leave a question blank to skip it."))}</p>
      ${p.sections.map(s => `<h3>${DD.esc(s.name)}</h3>${p.questions.filter(q => q.q >= s.from && q.q <= s.to).map(row).join("")}`).join("")}
      <div class="bar"><button class="btn pri" data-dd="mock-submit">${DD.esc(T("submit", "Submit and score"))}</button><button class="btn" data-dd="mock-quit">${DD.esc(T("quit", "Stop without scoring"))}</button></div>
      ${note(p)}`;
  }
  const RES = { right: "✓", wrong: "✗", partial: "½", blank: "–" };
  const keyText = q => q.type === "MCQ1" ? q.key : q.type === "MCQM" ? q.key.join(T("or", " or ")) : q.key.map(([lo, hi]) => lo === hi ? fmtN(lo) : `${fmtN(lo)}–${fmtN(hi)}`).join(T("or", " or "));
  function vResult(last, p) {
    const r = score(p, last.ans), keyTxt = keyText;
    return `
      <h3>${DD.esc(T("result", "Your score: {g} / {m}", { g: fmtN(r.got), m: fmtN(r.max) }))}</h3>
      <p class="meta">${DD.esc(T("summary", "Right {r} · Part marks {p} · Wrong {w} · Unanswered {b} · Time used {t}", { r: r.right, p: r.partial, w: r.wrong, b: r.blank, t: mmss(last.t1 - last.t0) }))}${last.auto ? " · " + DD.esc(T("timeup", "Time ran out, so we scored what you had.")) : ""}</p>
      <table class="mock-tab"><thead><tr><th>${DD.esc(T("section", "Section"))}</th><th>${DD.esc(T("marks", "Marks"))}</th><th>✓</th><th>½</th><th>✗</th><th>–</th></tr></thead><tbody>
        ${r.sections.map(s => `<tr><td>${DD.esc(s.name)}</td><td>${DD.esc(fmtN(s.got))} / ${DD.esc(fmtN(s.max))}</td><td>${s.right}</td><td>${s.partial}</td><td>${s.wrong}</td><td>${s.blank}</td></tr>`).join("")}
      </tbody></table>
      <p class="meta">${DD.esc(T("scored", "Scored against the official key: {k}. We don't estimate rank or percentile.", { k: p.keyName }))}</p>
      ${(p.notes || []).length ? `<ul class="meta">${p.notes.map(x => `<li>${DD.esc(x)}</li>`).join("")}</ul>` : ""}
      <details><summary>${DD.esc(T("each", "Each question: your answer and the official key"))}</summary>
        <ul class="meta">${p.questions.map((q, i) => { const a = last.ans && last.ans[q.q]; return `<li>${q.q}. ${RES[r.perQ[i].res]} ${DD.esc(T("yours", "yours"))}: ${DD.esc(a == null || a === "" ? "–" : Array.isArray(a) ? a.join("") : String(a))} · ${DD.esc(T("key", "key"))}: ${DD.esc(keyTxt(q))} (${DD.esc(fmtN(r.perQ[i].got))})</li>`; }).join("")}</ul>
      </details>
      ${note(p)}
      ${r.wrong + r.partial ? `<div class="bar"><button class="btn" id="mock-msave" data-dd="mock-msave">📒 ${DD.esc(T("msave", "Save my {n} wrong or part-marked answers to the mistake notebook", { n: r.wrong + r.partial }))}</button></div>` : ""}
      <div class="bar"><button class="btn pri" data-dd="mock-again">${DD.esc(T("again", "Pick another paper"))}</button></div>`;
  }

  function showDone(cur, p) {
    const el = typeof document !== "undefined" && document.getElementById("mock-done"); if (!el) return;
    const a = cur.ans || {};
    el.textContent = T("answered", "{d} of {n} answered", { d: p.questions.filter(q => a[q.q] != null && a[q.q] !== "").length, n: p.questions.length });
  }
  function tick() {
    const el = document.getElementById("mock-clock");
    const s = load(), cur = s.cur, p = cur && paperOf(cur.e, cur.i);
    if (!el || !p) { clearInterval(timer); timer = 0; return; }
    const ms = left(cur, p);
    if (ms <= 0) { clearInterval(timer); timer = 0; finish(true); DD.toast(T("timeupT", "Time's up. Your answers were scored.")); DD.render(); return; }
    el.textContent = mmss(ms);
  }

  DD.section("study", {
    id: "mock",
    title: T("title", "⏱ Timed mock (official papers)"),
    gated: "mock",
    order: 60,
    score, scoreQ, mistakeRecs, // pure functions, exposed for tests
    html() {
      const D = data();
      if (!D) {
        if (!loading) { loading = true; Promise.resolve(DD.load("mods/mock-data.js")).then(() => DD.render(), () => { loading = false; }); }
        return `<p class="meta">${DD.esc(T("loading", "Loading…"))}</p>`;
      }
      const s = load();
      if (s.cur) {
        const p = paperOf(s.cur.e, s.cur.i);
        if (p && left(s.cur, p) <= 0) { finish(true); return vResult(load().last, p); }
        if (p) return vSheet(s.cur, p);
        s.cur = null; save(s);
      }
      if (s.last) { const p = paperOf(s.last.e, s.last.i); if (p) return vResult(s.last, p); }
      return vPick(D);
    },
    after(root) {
      const e = root.querySelector("#mock-e"), p = root.querySelector("#mock-p");
      if (e) e.addEventListener("change", () => { pick.e = e.value; pick.i = 0; DD.render("#mock-e"); });
      if (p) p.addEventListener("change", () => { pick.i = Number(p.value) || 0; DD.render("#mock-p"); });
      root.querySelectorAll("input.mock-num").forEach(inp => inp.addEventListener("input", () => {
        const v = inp.value.replace(/[^0-9.\-]/g, "").slice(0, 12);
        if (v !== inp.value) inp.value = v;
        const s = load(); if (!s.cur) return;
        s.cur.ans = s.cur.ans || {};
        if (v === "") delete s.cur.ans[inp.dataset.q]; else s.cur.ans[inp.dataset.q] = v;
        save(s); const p2 = paperOf(s.cur.e, s.cur.i); if (p2) showDone(s.cur, p2);
      }));
      if (root.querySelector("#mock-clock") && !timer) timer = setInterval(tick, 1000);
    },
  });

  DD.on("mock-start", () => {
    const p = paperOf(pick.e, pick.i); if (!p) return;
    const s = load();
    s.cur = { e: pick.e, i: pick.i, t0: Date.now(), ans: {} }; s.last = null;
    save(s); setTimeout(() => DD.render(), 0);
  });
  DD.on("mock-pick", el => {
    const s = load(), cur = s.cur; if (!cur) return;
    const p = paperOf(cur.e, cur.i); if (!p) return;
    const q = p.questions.find(x => String(x.q) === el.dataset.q), o = el.dataset.o;
    if (!q || !OPTS.includes(o)) return;
    cur.ans = cur.ans || {};
    const was = String(cur.ans[q.q] || "");
    let now;
    if (q.type === "MCQM") now = was.includes(o) ? was.replace(o, "") : OPTS.filter(x => x === o || was.includes(x)).join("");
    else now = was === o ? "" : o;
    if (now) cur.ans[q.q] = now; else delete cur.ans[q.q];
    save(s);
    const row = el.closest && el.closest(".mock-row");
    if (row) row.querySelectorAll("button[data-o]").forEach(b => { const on = now.includes(b.dataset.o); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    showDone(cur, p);
  });
  DD.on("mock-submit", () => {
    const s = load(); if (!s.cur) return;
    if (typeof confirm === "function" && !confirm(T("sure", "Submit now and see your score?"))) return;
    finish(false); DD.render();
  });
  DD.on("mock-quit", () => {
    if (typeof confirm === "function" && !confirm(T("sureQuit", "Stop this test? Your answers will be removed."))) return;
    const s = load(); s.cur = null; save(s); DD.render();
  });
  // Mistake notebook (idea 109): wrong and part-marked answers of the last scored paper. Storage: cards.js (ea-mistakes).
  function mistakeRecs(last, p, MI) {
    const r = score(p, last.ans), out = [];
    p.questions.forEach((q, i) => {
      if (r.perQ[i].res !== "wrong" && r.perQ[i].res !== "partial") return;
      const s = p.sections.find(x => q.q >= x.from && q.q <= x.to), a = last.ans && last.ans[q.q];
      const rec = MI.fromMock(last.e, last.i, p, q.q, s ? s.name : "", a == null ? "" : String(a), keyText(q));
      if (rec) out.push(rec);
    });
    return out;
  }
  DD.on("mock-msave", () => {
    const s = load(), last = s.last, p = last && paperOf(last.e, last.i), C = self.DD_CARDS;
    if (!p) return;
    if (!C || typeof C.saveMistakes !== "function") { DD.toast(T("mnobook", "Couldn't open the mistake notebook. Try again.")); return; }
    C.saveMistakes(mistakeRecs(last, p, C.mist));
  });
  DD.on("mock-again", () => { const s = load(); s.last = null; save(s); DD.render(); });
  DD.on("mock-clear", () => {
    if (typeof confirm === "function" && !confirm(T("sureClear", "Delete all your saved attempts on this phone?"))) return;
    save(st0()); DD.render();
  });
})();
