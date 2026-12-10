/* Own flashcards (idea 111) and the mistake notebook (idea 109). Study tab, MODS group "study".
   Everything here is written by the student and stays on this phone: ea-cards (flashcards), ea-mistakes (notebook).
   Nothing is copied from books. Mistakes are saved from Practice by chapter (practice.js) and Timed mocks (mock.js)
   through self.DD_CARDS.saveMistakes. Both keys are listed in ea-kit-keys, so the kit's clearAll reaches them.
   The pure part (self.DD_CARDS.cards / .mist) runs in Node for exam-app/tools/test_study.mjs. Contract: design/MODULE-CONTRACT.md. */
(() => {
  /* ================= pure (no DD, no DOM, no Date.now) ================= */
  const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
  const str = (v, n) => typeof v === "string" ? v.replace(CTRL, "").slice(0, n) : "";
  const one = (v, n) => str(v, n * 2).replace(/[\r\n\t]+/g, " ").trim().slice(0, n);
  const multi = (v, n) => str(v, n * 2).replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, n);
  const isDate = v => {
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    const [y, m, d] = v.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  };

  /* ---------- flashcards: { v: 1, cards: [{ id, f, b, t, at }] } ---------- */
  const MAXC = 500, CID = /^[a-z0-9]{1,24}$/;
  const LIM = { f: 200, b: 400, t: 40 };
  const card = c => {
    if (!c || typeof c !== "object" || !CID.test(String(c.id || ""))) return null;
    const f = multi(c.f, LIM.f), b = multi(c.b, LIM.b);
    return f && b ? { id: c.id, f, b, t: one(c.t, LIM.t), at: isDate(c.at) ? c.at : "" } : null;
  };
  const C = {
    MAX: MAXC, LIM,
    valid(v) {
      const seen = new Set(), cards = [];
      for (const c of v && typeof v === "object" && Array.isArray(v.cards) ? v.cards : []) { const x = card(c); if (x && !seen.has(x.id)) { seen.add(x.id); cards.push(x); } if (cards.length >= MAXC) break; }
      return { v: 1, cards };
    },
    // Returns { ok, why: "" | "empty" | "full" | "id", state }.
    add(state, inp, id, today) {
      const s = C.valid(state), x = card({ id, f: inp && inp.f, b: inp && inp.b, t: inp && inp.t, at: today });
      if (!x) return { ok: false, why: CID.test(String(id || "")) ? "empty" : "id", state: s };
      if (s.cards.length >= MAXC) return { ok: false, why: "full", state: s };
      if (s.cards.some(c => c.id === x.id)) return { ok: false, why: "id", state: s };
      s.cards.push(x);
      return { ok: true, why: "", state: s };
    },
    remove(state, id) { const s = C.valid(state); s.cards = s.cards.filter(c => c.id !== id); return s; },
    topics(state) { return [...new Set(C.valid(state).cards.map(c => c.t).filter(Boolean))].sort((a, b) => a.localeCompare(b)); },
    deck(state, topic) { const cs = C.valid(state).cards; return topic ? cs.filter(c => c.t === topic) : cs; },
    // A shuffled order of 0..n-1 from a whole-number seed (same seed, same order).
    order(n, seed) {
      const a = Array.from({ length: Math.max(0, n | 0) }, (_, i) => i);
      let x = (Math.abs(seed | 0) % 2147483646) + 1;
      for (let i = a.length - 1; i > 0; i--) { x = x * 48271 % 2147483647; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
  };

  /* ---------- mistake notebook: { v: 1, items: [{ id, src, ex, y, p, q, ch, sub, g, u, note, at }] } ---------- */
  const MAXM = 300, MID = /^(prac|mock)\|[A-Za-z0-9|:._-]{1,110}$/;
  const sid = s => String(s == null ? "" : s).replace(/[^A-Za-z0-9:._-]+/g, "-").slice(0, 30);
  const item = r => {
    if (!r || typeof r !== "object" || !MID.test(String(r.id || "")) || (r.src !== "prac" && r.src !== "mock")) return null;
    const y = Number(r.y), u = str(r.u, 400);
    return { id: r.id, src: r.src, ex: one(r.ex, 40), y: Number.isInteger(y) && y >= 1990 && y <= 2100 ? y : 0, p: one(r.p, 80), q: one(r.q, 12),
      ch: one(r.ch, 100), sub: one(r.sub, 60), g: one(r.g, 300), u: /^https:\/\/[^\s"'<>]+$/.test(u) ? u : "", note: multi(r.note, 500), at: isDate(r.at) ? r.at : "" };
  };
  const M = {
    MAX: MAXM,
    valid(v) {
      const seen = new Set(), items = [];
      for (const r of v && typeof v === "object" && Array.isArray(v.items) ? v.items : []) { const x = item(r); if (x && !seen.has(x.id)) { seen.add(x.id); items.push(x); } if (items.length >= MAXM) break; }
      return { v: 1, items };
    },
    has(state, id) { return M.valid(state).items.some(i => i.id === id); },
    // Adds records not already saved (newest first). Returns { state, added, dup, full }.
    add(state, recs, today) {
      const s = M.valid(state); let added = 0, dup = 0, full = 0;
      for (const r of Array.isArray(recs) ? recs : []) {
        const x = item({ ...r, at: isDate(r && r.at) ? r.at : today });
        if (!x) continue;
        if (s.items.some(i => i.id === x.id)) { dup++; continue; }
        if (s.items.length >= MAXM) { full++; continue; }
        s.items.unshift(x); added++;
      }
      return { state: s, added, dup, full };
    },
    remove(state, id) { const s = M.valid(state); s.items = s.items.filter(i => i.id !== id); return s; },
    setNote(state, id, note) { const s = M.valid(state), i = s.items.find(x => x.id === id); if (i) i.note = multi(note, 500); return s; },
    // Grouped by chapter (or mock section), groups in name order, newest first inside a group.
    group(state) {
      const g = new Map();
      for (const i of M.valid(state).items) { const k = (i.ch || "?") + "\u0000" + i.sub; if (!g.has(k)) g.set(k, { ch: i.ch, sub: i.sub, items: [] }); g.get(k).items.push(i); }
      return [...g.values()].sort((a, b) => a.ch.localeCompare(b.ch) || a.sub.localeCompare(b.sub));
    },
    // r: one row of practice.js chapterRows(); ch, sub: chapter and subject names shown to the student.
    fromPractice(r, ch, sub) {
      if (!r || typeof r !== "object") return null;
      return item({ id: `prac|${sid(r.ex)}|${sid(r.y)}|${sid(r.pk)}|${sid(r.q)}|${sid(r.k)}`, src: "prac", ex: r.ex, y: r.y, p: r.p, q: r.q, ch, sub, g: r.g, u: r.u, note: "" });
    },
    // One mock question. exName: e.g. "NEST"; p: the paper object; sec: section name; yours, key: answer text.
    fromMock(e, i, p, q, sec, yours, key) {
      if (!p || typeof p !== "object") return null;
      return item({ id: `mock|${sid(e)}|${sid(i)}|${sid(q)}`, src: "mock", ex: e, y: p.year, p: p.paper, q, ch: sec, sub: "",
        g: `Your answer: ${yours || "-"}. Official key: ${key}.`, u: p.pdf, note: "" });
    },
  };
  self.DD_CARDS = { cards: C, mist: M };

  /* ================= app (needs self.DD) ================= */
  const DD = self.DD;
  if (!DD || typeof DD.section !== "function") return;
  const T = (k, fb, v) => DD.t("cards." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const KC = "ea-cards", KM = "ea-mistakes";
  // List the key in ea-kit-keys (as the kit does), so the kit's clearAll removes it even if this module has not loaded.
  const reg = key => { const s = DD.get("ea-kit-keys", []), l = Array.isArray(s) ? s.filter(k => typeof k === "string") : []; if (!l.includes(key)) DD.set("ea-kit-keys", [...l, key]); };
  const put = (key, v) => { DD.set(key, v); reg(key); };
  const del = key => { const K = self.DD_KIT; if (K && typeof K.remove === "function") K.remove(key); else DD.set(key, null); };
  const today = () => DD.TODAY;
  const rdC = () => C.valid(DD.get(KC, null)), rdM = () => M.valid(DD.get(KM, null));
  const ask = q => typeof confirm !== "function" || confirm(q);

  // Used by practice.js and mock.js. Returns the number added.
  self.DD_CARDS.saveMistakes = recs => {
    const list = (Array.isArray(recs) ? recs : []).filter(Boolean);
    if (!list.length) return 0;
    const r = M.add(rdM(), list, today());
    if (r.added) put(KM, r.state);
    DD.toast(r.added ? (r.added === 1 ? T("m.saved1", "Saved to your mistake notebook.") : T("m.saved", "{n} saved to your mistake notebook.", { n: r.added }))
      : r.full ? T("m.full", "Your notebook is full ({n}). Delete some old ones first.", { n: MAXM }) : T("m.dup", "Already in your mistake notebook."));
    return r.added;
  };

  /* ---------- 📒 Mistake notebook ---------- */
  const SRC = { prac: () => T("m.prac", "Practice"), mock: () => T("m.mock", "Timed mock") };
  const exLabel = id => (DD.byId && DD.byId[id] && DD.byId[id].n) || (id === "cbse" ? T("m.cbse", "CBSE board") : String(id || "").toUpperCase());
  DD.section("study", {
    id: "mistakes", title: T("m.title", "📒 Mistake notebook"), order: 33,
    html() {
      const s = rdM(), groups = M.group(s);
      const intro = `<p class="meta">${E(T("m.intro", "Questions you got wrong, saved from Practice by chapter and Timed mocks. Add a short note on what went wrong, and look back at them before a test."))}</p>
        <p class="meta">🔒 ${E(T("m.private", "Saved on this phone only. Not sent anywhere."))}</p>`;
      if (!s.items.length) return intro + `<p>${E(T("m.none", "Nothing saved yet. In Practice by chapter, tap 📒 Save next to a question you got wrong. After a timed mock, tap Save my wrong answers."))} <a href="#boards/prac-chapter">${E(T("m.go", "Open Practice by chapter"))}</a></p>`;
      let n = 0;
      return intro + `<p><b>${E(s.items.length === 1 ? T("m.count1", "1 question saved") : T("m.count", "{n} questions saved", { n: s.items.length }))}</b></p>` +
        groups.map(g => `<h3>${E(g.ch || T("m.noch", "No chapter"))}${g.sub ? ` <small class="meta">· ${E(g.sub)}</small>` : ""}</h3><ul class="bq">${g.items.map(i => {
          const k = n++, url = DD.safeUrl(i.u);
          return `<li><span class="bqh">${i.y ? `<b>${E(i.y)}</b> · ` : ""}${E(exLabel(i.ex))}${i.p ? " · " + E(i.p) : ""}${i.q ? " · Q" + E(i.q) : ""} · <small>${E(SRC[i.src]())}</small></span>
            ${i.g ? `<span>${E(i.g)}</span>` : ""}${url ? ` <a href="${E(url)}" target="_blank" rel="noopener">${E(T("m.paper", "Official paper"))} ↗</a>` : ""}
            <label class="meta" for="mist-n-${k}" style="display:block;margin-top:4px">${E(T("m.note", "My note (what went wrong?)"))}</label>
            <textarea id="mist-n-${k}" data-mist="${E(i.id)}" rows="2" maxlength="500" style="width:100%">${E(i.note)}</textarea>
            <button class="btn" data-dd="mist-del" data-id="${E(i.id)}" aria-label="${E(T("m.delq", "Delete this question from the notebook"))}">${E(T("m.del", "Delete"))}</button></li>`;
        }).join("")}</ul>`).join("") +
        `<p><button class="btn" data-dd="mist-clear">${E(T("m.clear", "Delete the whole notebook"))}</button></p>`;
    },
    after(root) {
      root.querySelectorAll("textarea[data-mist]").forEach(el => el.addEventListener("input", () => { put(KM, M.setNote(rdM(), el.getAttribute("data-mist"), el.value)); })); // saved as typed, no redraw
    },
  });
  DD.on("mist-del", el => { const id = el.getAttribute("data-id"); if (!ask(T("m.delask", "Delete this question from your notebook?"))) return; put(KM, M.remove(rdM(), id)); DD.render(); });
  DD.on("mist-clear", () => { if (!ask(T("m.clearask", "Delete your whole mistake notebook from this phone? This can't be undone."))) return; del(KM); DD.toast(T("m.cleared", "Notebook deleted.")); DD.render(); });

  /* ---------- 🃏 My flashcards ---------- */
  const UI = { f: "", b: "", t: "", topic: "", i: 0, show: false, seed: 0 };
  function deckNow() {
    const s = rdC(), topics = C.topics(s);
    if (UI.topic && !topics.includes(UI.topic)) UI.topic = "";
    const d = C.deck(s, UI.topic), ord = UI.seed ? C.order(d.length, UI.seed) : d.map((_, i) => i);
    if (UI.i >= d.length) UI.i = 0;
    return { s, topics, d, ord };
  }
  DD.section("study", {
    id: "cards", title: T("c.title", "🃏 My flashcards"), order: 34,
    html() {
      const { s, topics, d, ord } = deckNow();
      const form = `<h3>${E(T("c.new", "Write a card"))}</h3>
        <p><label for="cards-f">${E(T("c.front", "Front (question, formula name or date)"))}</label><br><textarea id="cards-f" rows="2" maxlength="${LIM.f}" style="width:100%">${E(UI.f)}</textarea></p>
        <p><label for="cards-b">${E(T("c.back", "Back (answer)"))}</label><br><textarea id="cards-b" rows="3" maxlength="${LIM.b}" style="width:100%">${E(UI.b)}</textarea></p>
        <p><label for="cards-t">${E(T("c.topic", "Topic (optional, e.g. Physics)"))}</label><br><input id="cards-t" type="text" maxlength="${LIM.t}" autocomplete="off" list="cards-tl" value="${E(UI.t)}">
          <datalist id="cards-tl">${topics.map(t => `<option value="${E(t)}">`).join("")}</datalist></p>
        <p><button class="btn pri" id="cards-add" data-dd="cards-add">${E(T("c.add", "Add card"))}</button></p>`;
      const intro = `<p class="meta">${E(T("c.intro", "Write your own cards for formulas, dates and definitions, then flip through them on the bus or with no internet. Use your own words; don't copy from books."))}</p>
        <p class="meta">🔒 ${E(T("c.private", "Saved on this phone only. Works offline once this tab has opened."))}</p>`;
      if (!s.cards.length) return intro + `<p>${E(T("c.none", "No cards yet."))}</p>` + form;
      const c = d[ord[UI.i]];
      const study = `<h3>${E(T("c.study", "Flip through"))}</h3>
        ${topics.length ? `<p><label for="cards-topic">${E(T("c.which", "Cards"))}</label> <select id="cards-topic"><option value="">${E(T("c.all", "All topics"))}</option>${topics.map(t => `<option value="${E(t)}"${t === UI.topic ? " selected" : ""}>${E(t)}</option>`).join("")}</select></p>` : ""}
        ${c ? `<p class="meta" aria-live="polite">${E(T("c.pos", "Card {i} of {n}", { i: UI.i + 1, n: d.length }))}${c.t ? " · " + E(c.t) : ""}</p>
        <div class="week" style="display:block;white-space:pre-wrap;min-height:64px"><b>${E(c.f)}</b>${UI.show ? `<hr><span>${E(c.b)}</span>` : ""}</div>
        <p class="row"><button class="btn pri" id="cards-flip" data-dd="cards-flip" aria-pressed="${UI.show}">${E(UI.show ? T("c.hide", "Hide answer") : T("c.show", "Show answer"))}</button>
          <button class="btn" id="cards-prev" data-dd="cards-prev">${E(T("c.prev", "Back"))}</button>
          <button class="btn" id="cards-next" data-dd="cards-next">${E(T("c.next", "Next"))}</button>
          <button class="btn" id="cards-mix" data-dd="cards-mix">${E(UI.seed ? T("c.unmix", "In order") : T("c.mix", "Shuffle"))}</button></p>` : ""}`;
      const list = `<details class="syl"><summary>${E(T("c.list", "All my cards ({n})", { n: s.cards.length }))}</summary><ul style="list-style:none;padding:0">${s.cards.map(x => `<li style="margin:6px 0;white-space:pre-wrap"><b>${E(x.f)}</b>${x.t ? ` <small class="meta">· ${E(x.t)}</small>` : ""}<br><span class="meta">${E(x.b)}</span>
        <br><button class="btn" data-dd="cards-del" data-id="${E(x.id)}" aria-label="${E(T("c.delq", "Delete card {f}", { f: x.f.slice(0, 40) }))}">${E(T("c.del", "Delete"))}</button></li>`).join("")}</ul>
        <p><button class="btn" data-dd="cards-clear">${E(T("c.clear", "Delete all my cards"))}</button></p></details>`;
      return intro + study + form + list;
    },
    after(root) {
      const on = (id, ev, fn) => { const el = root.querySelector("#" + id); if (el) el.addEventListener(ev, () => fn(el)); };
      on("cards-f", "input", el => { UI.f = el.value.slice(0, LIM.f); });
      on("cards-b", "input", el => { UI.b = el.value.slice(0, LIM.b); });
      on("cards-t", "input", el => { UI.t = el.value.slice(0, LIM.t); });
      on("cards-topic", "change", el => { UI.topic = el.value; UI.i = 0; UI.show = false; DD.render("#cards-topic"); });
    },
  });
  let made = 0;
  DD.on("cards-add", () => {
    const id = (Date.now().toString(36) + (made++).toString(36)).slice(-24);
    const r = C.add(rdC(), { f: UI.f, b: UI.b, t: UI.t }, id, today());
    if (!r.ok) return DD.toast(r.why === "full" ? T("c.full", "You have {n} cards, the most this phone keeps. Delete some first.", { n: MAXC }) : T("c.empty", "Write both the front and the back."));
    put(KC, r.state); UI.f = ""; UI.b = "";
    DD.toast(T("c.added", "Card added.")); DD.render("#cards-f");
  });
  const step = n => { const { d } = deckNow(); if (!d.length) return; UI.i = (UI.i + n + d.length) % d.length; UI.show = false; };
  DD.on("cards-flip", () => { UI.show = !UI.show; DD.render("#cards-flip"); });
  DD.on("cards-next", () => { step(1); DD.render("#cards-next"); });
  DD.on("cards-prev", () => { step(-1); DD.render("#cards-prev"); });
  DD.on("cards-mix", () => { UI.seed = UI.seed ? 0 : 1 + Math.floor(Math.random() * 1e9); UI.i = 0; UI.show = false; DD.render("#cards-mix"); });
  DD.on("cards-del", el => { if (!ask(T("c.delask", "Delete this card?"))) return; put(KC, C.remove(rdC(), el.getAttribute("data-id"))); DD.render(); });
  DD.on("cards-clear", () => { if (!ask(T("c.clearask", "Delete all your flashcards from this phone? This can't be undone."))) return; del(KC); UI.i = 0; UI.show = false; DD.toast(T("c.cleared", "Cards deleted.")); DD.render(); });
})();
