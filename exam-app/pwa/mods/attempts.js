/* Attempt history for repeaters (idea 112). Study tab, MODS group "study", shown next to the college predictor.
   Gated "f112" until a counsellor reviews the wording (design/REVIEW-LOG.md). Personal data: off by default; nothing
   is saved until the student taps "Save on this phone". Stored only here, as ea-attempts, listed in ea-kit-keys so the
   kit's clearAll reaches it. Never sent anywhere. The pure part (self.DD_ATTEMPTS) runs in Node for tools/test_study.mjs. */
(() => {
  /* ================= pure ================= */
  const KINDS = ["score", "pct", "rank"]; // marks (out of a total), percentile, rank
  const NUM = { score: /^-?\d{1,4}(\.\d{1,2})?$/, pct: /^\d{1,3}(\.\d{1,7})?$/, rank: /^\d{1,8}$/ };
  const one = (v, n) => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n) : "";
  // A typed number, or "" if it doesn't fit the kind (percentiles keep up to 7 decimals, as NTA prints them).
  function num(kind, s) {
    const t = String(s == null ? "" : s).trim().replace(/,/g, "");
    if (!NUM[kind] || !NUM[kind].test(t)) return "";
    const x = Number(t);
    if (kind === "pct" && x > 100) return "";
    if (kind === "rank" && x < 1) return "";
    return t;
  }
  const row = r => {
    if (!r || typeof r !== "object" || !/^[a-z0-9]{1,24}$/.test(String(r.id || "")) || !KINDS.includes(r.k)) return null;
    const y = Number(r.y), v = num(r.k, r.v), of = r.k === "score" ? num("score", r.of) : "";
    if (!Number.isInteger(y) || y < 2000 || y > 2100 || v === "") return null;
    return { id: r.id, ex: /^[a-z0-9-]{1,30}$/.test(String(r.ex || "")) ? r.ex : "", y, s: one(r.s, 20), k: r.k, v, of: of && Number(of) > 0 ? of : "" };
  };
  const A = {
    KINDS, num, MAX: 60,
    valid(v) {
      if (!v || typeof v !== "object" || v.on !== true) return { on: false, rows: [] };
      const seen = new Set(), rows = [];
      for (const r of Array.isArray(v.rows) ? v.rows : []) { const x = row(r); if (x && x.ex && !seen.has(x.id)) { seen.add(x.id); rows.push(x); } if (rows.length >= A.MAX) break; }
      return { on: true, rows };
    },
    add(state, r) {
      const s = A.valid(state); if (!s.on) return { ok: false, why: "off", state: s };
      const x = row(r); if (!x || !x.ex) return { ok: false, why: "bad", state: s };
      if (s.rows.length >= A.MAX) return { ok: false, why: "full", state: s };
      s.rows.push(x); return { ok: true, why: "", state: s };
    },
    remove(state, id) { const s = A.valid(state); s.rows = s.rows.filter(r => r.id !== id); return s; },
    // Per exam and kind, oldest first, with the change from the attempt before.
    // better: true / false / null (same). For a rank, lower is better; marks compare only when out of the same total.
    trend(state) {
      const g = new Map();
      for (const r of A.valid(state).rows) { const k = r.ex + "|" + r.k; if (!g.has(k)) g.set(k, { ex: r.ex, k: r.k, rows: [] }); g.get(k).rows.push(r); }
      return [...g.values()].map(G => {
        const rows = G.rows.slice().sort((a, b) => a.y - b.y); // stable: within a year, the order they were added
        return { ex: G.ex, k: G.k, rows: rows.map((r, i) => {
          const p = rows[i - 1];
          if (!p || (G.k === "score" && p.of !== r.of)) return { ...r, d: null, better: null };
          const d = Math.round((Number(r.v) - Number(p.v)) * 1e7) / 1e7;
          return { ...r, d, better: d === 0 ? null : G.k === "rank" ? d < 0 : d > 0 };
        }) };
      }).sort((a, b) => a.ex.localeCompare(b.ex) || KINDS.indexOf(a.k) - KINDS.indexOf(b.k));
    },
  };
  self.DD_ATTEMPTS = A;

  /* ================= app ================= */
  const DD = self.DD;
  if (!DD || typeof DD.section !== "function") return;
  const T = (k, fb, v) => DD.t("att." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const KEY = "ea-attempts";
  const reg = key => { const s = DD.get("ea-kit-keys", []), l = Array.isArray(s) ? s.filter(k => typeof k === "string") : []; if (!l.includes(key)) DD.set("ea-kit-keys", [...l, key]); };
  const put = v => { DD.set(KEY, v); reg(KEY); };
  const del = () => { const K = self.DD_KIT; if (K && typeof K.remove === "function") K.remove(KEY); else DD.set(KEY, null); };
  const rd = () => A.valid(DD.get(KEY, null));
  const KN = { score: () => T("k.score", "Marks"), pct: () => T("k.pct", "Percentile"), rank: () => T("k.rank", "Rank") };
  const exName = id => (DD.byId && DD.byId[id] && DD.byId[id].n) || id;
  const UI = { ex: "", y: "", s: "", k: "pct", v: "", of: "" };
  const fmtV = r => r.k === "score" && r.of ? `${r.v} / ${r.of}` : r.k === "rank" ? Number(r.v).toLocaleString("en-IN") : r.v;
  const fmtD = (k, d) => k === "rank" ? Math.abs(d).toLocaleString("en-IN") : String(Math.abs(d));

  DD.section("study", {
    id: "attempts", title: T("title", "📈 My attempt history"), order: 62, gated: "f112",
    html() {
      const s = rd();
      const note = `<p class="meta">🔒 ${E(T("private", "On this phone only. Not sent anywhere, not in the link, not used by the predictor."))}</p>`;
      const intro = `<p class="meta">${E(T("intro", "Taking an exam again? Note your own score, percentile or rank from each attempt and see how it moves. Type them from your official scorecards."))}</p>`;
      if (!s.on) return intro + note + `<p><button class="btn" id="att-on" data-dd="att-on">${E(T("on", "Save on this phone"))}</button></p>`;
      const exams = (DD.exams || []).filter(x => x && x.c !== "brd");
      const fol = new Set(typeof DD.follows === "function" ? DD.follows() : []);
      const list = [...exams.filter(x => fol.has(x.id)), ...exams.filter(x => !fol.has(x.id))];
      const cy = Number(String(DD.TODAY).slice(0, 4)) || 2026;
      const opt = (v, cur, lab) => `<option value="${E(v)}"${String(v) === String(cur) ? " selected" : ""}>${E(lab)}</option>`;
      const form = `<h3>${E(T("add", "Add an attempt"))}</h3>
        <p style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
          <label for="att-ex">${E(T("f.ex", "Exam"))}<br><select id="att-ex">${opt("", UI.ex, T("f.pick", "Choose…"))}${list.map(x => opt(x.id, UI.ex, x.n)).join("")}</select></label>
          <label for="att-y">${E(T("f.y", "Year"))}<br><select id="att-y">${opt("", UI.y, T("f.pick", "Choose…"))}${Array.from({ length: 8 }, (_, i) => cy - i).map(y => opt(y, UI.y, String(y))).join("")}</select></label>
          <label for="att-s">${E(T("f.s", "Session (optional)"))}<br><input id="att-s" type="text" maxlength="20" autocomplete="off" size="10" value="${E(UI.s)}"></label>
          <label for="att-k">${E(T("f.k", "What"))}<br><select id="att-k">${A.KINDS.map(k => opt(k, UI.k, KN[k]())).join("")}</select></label>
          <label for="att-v">${E(T("f.v", "Your number"))}<br><input id="att-v" type="text" inputmode="decimal" maxlength="14" autocomplete="off" size="10" value="${E(UI.v)}"></label>
          ${UI.k === "score" ? `<label for="att-of">${E(T("f.of", "Out of (optional)"))}<br><input id="att-of" type="text" inputmode="decimal" maxlength="7" autocomplete="off" size="6" value="${E(UI.of)}"></label>` : ""}
          <button class="btn pri" id="att-add" data-dd="att-add">${E(T("f.add", "Add"))}</button></p>`;
      const tr = A.trend(s);
      const trend = tr.length ? tr.map(G => `<h3>${E(exName(G.ex))} · ${E(KN[G.k]())}</h3><ul style="list-style:none;padding:0;margin:0">${G.rows.map(r => `<li style="display:flex;gap:10px;align-items:center;margin:6px 0;min-height:44px">
          <span style="flex:1;min-width:0"><b>${E(r.y)}${r.s ? " · " + E(r.s) : ""}</b>: ${E(fmtV(r))}${r.d == null ? "" : ` <small class="meta">· ${E(r.better === null ? T("same", "same as before") : r.better
            ? (r.k === "rank" ? T("up.rank", "{d} places better", { d: fmtD(r.k, r.d) }) : T("up", "up {d}", { d: fmtD(r.k, r.d) }))
            : (r.k === "rank" ? T("down.rank", "{d} places lower", { d: fmtD(r.k, r.d) }) : T("down", "down {d}", { d: fmtD(r.k, r.d) })))}</small>`}</span>
          <button class="btn" data-dd="att-del" data-id="${E(r.id)}" aria-label="${E(T("delq", "Delete {y} {e}", { y: r.y, e: exName(G.ex) }))}">✕</button></li>`).join("")}</ul>`).join("")
        + `<p class="meta">${E(T("soft", "One number doesn't tell the whole story. Look at which subjects and chapters moved, and plan from there."))}</p>`
        : `<p class="meta">${E(T("none", "No attempts added yet."))}</p>`;
      return intro + note + trend + form + `<p><button class="btn" data-dd="att-clear">${E(T("clear", "Delete and stop saving"))}</button></p>`;
    },
    after(root) {
      const on = (id, ev, fn, redraw) => { const el = root.querySelector("#" + id); if (el) el.addEventListener(ev, () => { fn(el.value); if (redraw) DD.render("#" + id); }); };
      on("att-ex", "change", v => { UI.ex = v; });
      on("att-y", "change", v => { UI.y = v; });
      on("att-s", "input", v => { UI.s = v.slice(0, 20); });
      on("att-k", "change", v => { UI.k = A.KINDS.includes(v) ? v : "pct"; }, true);
      on("att-v", "input", v => { UI.v = v.slice(0, 14); });
      on("att-of", "input", v => { UI.of = v.slice(0, 7); });
    },
  });
  DD.on("att-on", () => { put({ on: true, rows: [] }); DD.render(); });
  let made = 0;
  DD.on("att-add", () => {
    if (!UI.ex || !(DD.byId && DD.byId[UI.ex])) return DD.toast(T("e.ex", "Choose the exam."));
    if (!UI.y) return DD.toast(T("e.y", "Choose the year."));
    if (A.num(UI.k, UI.v) === "") return DD.toast(UI.k === "pct" ? T("e.pct", "Type a percentile from 0 to 100, as on your scorecard.") : UI.k === "rank" ? T("e.rank", "Type your rank as a whole number.") : T("e.score", "Type your marks as a number."));
    const r = A.add(rd(), { id: (Date.now().toString(36) + (made++).toString(36)).slice(-24), ex: UI.ex, y: Number(UI.y), s: UI.s, k: UI.k, v: UI.v, of: UI.of });
    if (!r.ok) return DD.toast(r.why === "full" ? T("e.full", "That's the most this list keeps. Delete an old one first.") : T("e.bad", "Check what you typed."));
    put(r.state); UI.v = ""; UI.of = ""; UI.s = "";
    DD.toast(T("added", "Added, on this phone only.")); DD.render("#att-v");
  });
  DD.on("att-del", el => { if (typeof confirm === "function" && !confirm(T("delask", "Delete this attempt?"))) return; put(A.remove(rd(), el.getAttribute("data-id"))); DD.render(); });
  DD.on("att-clear", () => { if (typeof confirm === "function" && !confirm(T("clearask", "Delete your attempt history from this phone and stop saving? This can't be undone."))) return; del(); DD.toast(T("cleared", "Deleted from this phone.")); DD.render(); });
})();
