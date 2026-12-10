/* Score yourself and answer-key challenge cost (FEATURE-PLAN-2 Phase 2). Guide tab, group "After the exam". MODS group: "guide".
   Sections:
     score-sheet      106 Score yourself from the response sheet        not gated
     score-challenge  177 Answer-key challenge: what it costs          gate f177 (needs a lawyer or CA review)
   How 106 works: the student pastes or types two lists, their own answers (from their official response sheet) and the
   official provisional answer key. Both stay in memory on this phone; nothing is sent and nothing is stored. The marking
   scheme is filled in only where it is on file as a fact (self.DD_FACTS[exam].marking): Official as it is, Reported
   (last year's notice) labelled and editable. Otherwise the student types it. The result is an estimate of the raw
   score only: no rank, percentile or result guess.
   Storage: only if the student taps "Save this result": ea-score-mine (K.mine) with the exam name, score and counts.
   Never the pasted text. Covered by DD_KIT.clearAll().
   Facts: special rules for dropped and multiple-correct questions, and the challenge rules, read on 2026-12-11 in each
   exam's bulletin (sections in the comments). The fee and refund rule come from mods/exam-info-data.js (F3). */
(() => {
  const CK = "2026-12-11";
  const SRC = {
    jeemain: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf", // JEE (Main) 2027 bulletin
    neet: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf",    // NEET (UG) 2026 bulletin
    cuet: "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf",    // CUET (UG) 2026 bulletin
  };
  const f = (v, st, src) => ({ v, st, src, ck: CK });
  // multi: "any"  = if more than one option is correct, marks go to those who marked any correct option.
  // all:   "attempted" = if all options are correct, marks go to everyone who attempted the question.
  // drop:  "all" = a dropped (or wrong) question gives full marks to every candidate, attempted or not.
  // A rule left out is not on file: those questions are listed apart and not counted.
  const RULES = {
    jeemain: { multi: f("any", "o", SRC.jeemain), all: f("attempted", "o", SRC.jeemain), drop: f("all", "o", SRC.jeemain) }, // 2.4.1 (4), (5); 2.4.1 note; 2.4.2 (4)
    neet: { multi: f("any", "r", SRC.neet), all: f("attempted", "r", SRC.neet), drop: f("all", "r", SRC.neet) },              // marking scheme (i), (ii), (iii)
    cuet: { multi: f("any", "r", SRC.cuet), drop: f("all", "r", SRC.cuet) },                                                   // 12.1 (iv), (v)
  };
  // Challenge rules, as each bulletin says them (11.1 JEE Main 2027; 11.1 CUET 2026).
  const CHALLENGE = {
    jeemain: f("Only paid challenges made in time through the key challenge link count. Challenges without justification or evidence, or sent any other way, are not considered. NTA's decision is final, and it does not tell candidates the outcome one by one.", "o", SRC.jeemain),
    cuet: f("2026 notice: only paid challenges made in time through the key challenge link count. Challenges without justification or evidence, or sent any other way, are not considered. NTA's decision is final, and it does not tell candidates the outcome one by one.", "r", SRC.cuet),
  };

  /* ---------- pure part (tools/test_score.mjs) ---------- */
  const BLANK = /^(|-+|NA|N\/A|NOT ANSWERED|NOT ATTEMPTED|UNANSWERED|SKIP|SKIPPED|BLANK|NONE|--)$/;
  const DROP = /^(DROP|DROPPED|BONUS|CANCELLED|CANCELED|DELETED)$/;
  const PAIR = /^(?:Q(?:UESTION)?\s*(?:NO\.?|ID)?\s*[.:#]?\s*)?([A-Z]?\d{1,12})\s*(?:[).:=\-–]\s*|\s+|$)(.*)$/;
  const norm = s => String(s == null ? "" : s).toUpperCase().replace(/\s+/g, " ").trim().replace(/^OPTION\s+/, "");
  // "1 B", "Q12: 3", "12) 4.5", "1. drop", "7 A/C". One per line, or separated by ";" or ",".
  function parsePairs(text) {
    const map = new Map(), bad = [];
    for (const raw of String(text == null ? "" : text).slice(0, 20000).split(/[\r\n;,]+/)) {
      const line = norm(raw); if (!line) continue;
      const m = PAIR.exec(line);
      if (!m) { if (bad.length < 20) bad.push(raw.trim().slice(0, 40)); continue; }
      map.set(m[1].replace(/^0+(?=\d)/, ""), norm(m[2]));
    }
    return { map, bad };
  }
  const num = s => /^[-+]?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  const same = (a, b) => a === b || (!isNaN(num(a)) && !isNaN(num(b)) && num(a) === num(b));
  // What the key says for one question.
  function keyKind(k) {
    if (DROP.test(k)) return { kind: "drop" };
    if (k === "ALL") return { kind: "all" };
    const parts = k.split(/\s*(?:\/|\||\bOR\b)\s*/).map(norm).filter(Boolean);
    return parts.length > 1 ? { kind: "multi", set: parts } : { kind: "one", set: [k] };
  }
  // scheme: { c, w, b } numbers. rules: { multi, all, drop } values ("any" / "attempted" / "all") or undefined.
  function grade(ansText, keyText, scheme, rules) {
    const A = parsePairs(ansText), K = parsePairs(keyText), R = rules || {};
    const out = { correct: 0, wrong: 0, blank: 0, dropped: 0, special: 0, score: 0, total: K.map.size, uncounted: [], differ: [], notInKey: [], noAnswer: 0, badAns: A.bad, badKey: K.bad };
    const add = (n, what) => { out.score += n; if (what) out[what]++; };
    for (const [q, k] of K.map) {
      if (BLANK.test(k)) { out.uncounted.push({ q, why: "nokey" }); continue; }
      const has = A.map.has(q), a = has ? A.map.get(q) : "", blank = BLANK.test(a), kk = keyKind(k);
      if (!has) out.noAnswer++;
      if (kk.kind === "drop") { if (R.drop === "all") add(scheme.c, "dropped"); else out.uncounted.push({ q, why: "drop" }); continue; }
      if (kk.kind === "all") { if (R.all === "attempted") { if (blank) add(scheme.b, "blank"); else add(scheme.c, "special"); } else out.uncounted.push({ q, why: "all" }); continue; }
      if (kk.kind === "multi" && R.multi !== "any") { out.uncounted.push({ q, why: "multi" }); continue; }
      if (blank) { add(scheme.b, "blank"); continue; }
      if (kk.set.some(x => same(a, x))) add(scheme.c, kk.kind === "multi" ? "special" : "correct");
      else { add(scheme.w, "wrong"); out.differ.push({ q, yours: a, key: k }); }
    }
    for (const q of A.map.keys()) if (!K.map.has(q)) out.notInKey.push(q);
    out.score = Math.round(out.score * 100) / 100;
    out.max = Math.round(K.map.size * scheme.c * 100) / 100;
    return out;
  }
  const schemeOk = s => s && [s.c, s.w, s.b].every(n => typeof n === "number" && isFinite(n) && Math.abs(n) <= 100) && s.c > 0;
  // Marking scheme on file for one exam: { c, w, b, st } or null. Uses Official and Reported facts only.
  function schemeOf(facts, id) {
    const m = facts && facts[id] && facts[id].marking; if (!m) return null;
    const ok = x => x && (x.st === "o" || x.st === "r") && typeof x.v === "number";
    if (!ok(m.correct) || !ok(m.wrong)) return null;
    const st = [m.correct, m.wrong, m.unanswered].some(x => x && x.st === "r") ? "r" : "o";
    return { c: m.correct.v, w: m.wrong.v, b: ok(m.unanswered) ? m.unanswered.v : null, st, src: m.correct.src, text: m.text && m.text.v ? m.text : null };
  }
  const rulesOf = id => { const r = RULES[id] || {}, o = {}; for (const k of Object.keys(r)) if (r[k].v != null && (r[k].st === "o" || r[k].st === "r")) o[k] = r[k].v; return o; };
  const cost = (n, fee) => Number.isInteger(n) && n >= 0 && n <= 500 && typeof fee === "number" && fee >= 0 ? n * fee : null;
  const pub = { RULES, CHALLENGE, SRC, parsePairs, grade, keyKind, schemeOf, rulesOf, schemeOk, cost };
  self.DD_SCORE = pub;

  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("score." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const K = () => self.DD_KIT;
  const GROUP = T("group", "After the exam");
  const ext = (url, text) => { const u = DD.safeUrl(url); return u ? `<a href="${E(u)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : E(text); };
  const tag = (st, src) => `<span class="meta">${DD.stTag(st)}${st === "r" ? " " + E(T("lastyear", "last year's notice")) : ""} · ${ext(src, T("source", "Source"))}</span>`;
  const exName = id => (DD.byId[id] && DD.byId[id].n) || id;

  /* ---------- 106 score yourself ---------- */
  // Memory only. Never put in storage, the URL or a network request.
  const S = { exam: "", c: "", w: "", b: "", ans: "", key: "", res: null, err: "" };
  const withScheme = () => (DD.exams || []).filter(x => schemeOf(self.DD_FACTS, x.id)).map(x => x.id);
  function pickExam(id) {
    S.exam = id; S.res = null; S.err = "";
    const sc = id ? schemeOf(self.DD_FACTS, id) : null;
    S.c = sc ? String(sc.c) : ""; S.w = sc ? String(sc.w) : ""; S.b = sc && sc.b != null ? String(sc.b) : "";
  }
  let store = null;
  const mine = () => { const k = K(); if (!k || !k.mine) return null; if (!store) store = k.mine({ id: "score-mine", key: "ea-score-mine", fields: [
    { id: "exam", label: "Exam", max: 120 }, { id: "score", label: "Estimated score", type: "number" }, { id: "correct", label: "Correct", type: "number" },
    { id: "wrong", label: "Wrong", type: "number" }, { id: "blank", label: "Left blank", type: "number" }, { id: "on", label: "Worked out on", type: "date" }] }); return store; };
  const numIn = (id, label, val) => `<label for="${id}">${E(label)}</label> <input id="${id}" inputmode="decimal" maxlength="6" size="5" value="${E(val)}" data-score-f="${id.slice(6)}">`;
  function resultHtml() {
    const r = S.res; if (!r) return "";
    const list = (a, n = 30) => a.slice(0, n).map(E).join(", ") + (a.length > n ? " …" : "");
    const parts = [
      `<p style="font-size:1.2em"><b>${E(T("est", "Estimated raw score: {s} out of {m}", { s: r.score, m: r.max }))}</b></p>`,
      `<p class="meta">${E(T("counts", "{c} matched the key, {w} differ, {b} left blank", { c: r.correct, w: r.wrong, b: r.blank }))}${r.special ? E(T("counts.sp", ", {n} with more than one correct option", { n: r.special })) : ""}${r.dropped ? E(T("counts.dr", ", {n} dropped (full marks to all)", { n: r.dropped })) : ""}.</p>`,
      ...(() => { const sc = S.exam && S.exam !== "other" ? schemeOf(self.DD_FACTS, S.exam) : null; return sc && sc.text && /\bexcept/i.test(sc.text.v) ? [`<p class="note">${E(T("estexc", "This exam has exceptions to its marking scheme (see the note above). Every question here was marked the same way, so check those questions by hand."))}</p>`] : []; })(),
      `<p class="note">${E(T("estnote", "This is an estimate from the provisional key, not your result. The final key can change, and your rank or percentile depends on everyone's scores."))}</p>`,
    ];
    if (r.differ.length) parts.push(`<h4>${E(T("differ", "Your answer differs from the key ({n})", { n: r.differ.length }))}</h4>
      <p class="meta">${E(T("differ.p", "Check these against your response sheet first. Challenge only if you have proof the key is wrong."))}</p>
      <ul>${r.differ.slice(0, 200).map(d => `<li>${E(T("q", "Q {q}", { q: d.q }))}: ${E(T("yours", "yours"))} <b>${E(d.yours)}</b>, ${E(T("key", "key"))} <b>${E(d.key)}</b></li>`).join("")}</ul>`);
    if (r.uncounted.length) parts.push(`<p class="meta">${E(T("uncounted", "Not counted ({n}): the key gives more than one answer, all answers, a dropped question or nothing, and the rule for that is not on file for this exam. Questions:", { n: r.uncounted.length }))} ${list(r.uncounted.map(u => u.q))}</p>`);
    if (r.noAnswer) parts.push(`<p class="meta">${E(T("noans", "{n} questions in the key are not in your answers; they were counted as left blank.", { n: r.noAnswer }))}</p>`);
    if (r.notInKey.length) parts.push(`<p class="meta">${E(T("notkey", "Not in the key, so not counted:"))} ${list(r.notInKey)}</p>`);
    if (r.badAns.length || r.badKey.length) parts.push(`<p class="meta">${E(T("bad", "Lines we couldn't read:"))} ${list([...r.badAns, ...r.badKey], 10)}</p>`);
    const st = mine();
    if (st) parts.push(st.on() && st.values().score != null
      ? `<p class="meta">🔒 ${E(T("saved", "Saved on this phone: {e}, {s} ({d}).", { e: st.values().exam || "", s: st.values().score, d: st.values().on ? DD.fmt(st.values().on) : "" }))} <button class="btn" data-dd="kit-mine-clear" data-kit-store="score-mine">${E(T("del", "Delete it"))}</button></p>`
      : `<p class="noprint"><button class="btn" data-dd="score-save">${E(T("save", "Save this result on this phone"))}</button> <span class="meta">${E(T("save.p", "Only the exam, score and counts are saved, never your answers. Off unless you tap it."))}</span></p>`);
    return `<div aria-live="polite">${parts.join("")}</div>`;
  }
  DD.section("guide", {
    id: "score-sheet", group: GROUP, order: 10,
    title: "🧮 " + T("title", "Score yourself from the response sheet"),
    html() {
      const ids = withScheme(), sc = S.exam ? schemeOf(self.DD_FACTS, S.exam) : null;
      const opts = [["", T("pick", "Choose…")], ...ids.map(id => [id, exName(id)]), ["other", T("other", "Another exam (I'll type the marking scheme)")]];
      const rules = S.exam && S.exam !== "other" ? RULES[S.exam] : null;
      const schemeNote = !S.exam ? "" : sc
        ? `<p class="meta">${E(T("scheme.file", "Marking scheme on file"))} ${tag(sc.st, sc.src)}${sc.st === "r" ? ` ${E(T("scheme.r", "This is from last year's notice: check this year's and change the numbers if they differ."))}` : ""}</p>${sc.text && sc.text.v ? `<p class="meta">${E(sc.text.v)}</p>` : ""}${sc.b == null ? `<p class="meta">${E(T("scheme.b", "The mark for a blank answer is not on file: type it from the notice."))}</p>` : ""}`
        : `<p class="meta">${E(T("scheme.none", "Type the marking scheme from this exam's official notice."))}</p>`;
      const ruleNote = !S.exam ? "" : rules
        ? `<p class="meta">${E(T("rules", "Dropped and multiple-correct questions are counted the way the notice says."))} ${tag(rules.drop.st, rules.drop.src)}</p>`
        : `<p class="meta">${E(T("rules.none", "Rules for dropped or multiple-correct questions are not on file for this exam, so those questions are listed apart and not counted."))}</p>`;
      return `<p>${E(T("intro", "Type or paste your answers from your official response sheet, and the official provisional answer key. We compare them on this phone and show your likely raw score and the questions that differ."))}</p>
        <p class="meta">🔒 ${E(T("private", "Nothing you type here is saved or sent. Never type your password or OTP."))}</p>
        <p><label for="score-exam">${E(T("exam", "Exam"))}</label><br><select id="score-exam">${opts.map(([v, l]) => `<option value="${E(v)}"${v === S.exam ? " selected" : ""}>${E(l)}</option>`).join("")}</select></p>
        ${S.exam ? `<fieldset style="border:0;padding:0"><legend><b>${E(T("scheme", "Marks per question"))}</b></legend>${numIn("score-c", T("c", "Correct"), S.c)} ${numIn("score-w", T("w", "Wrong"), S.w)} ${numIn("score-b", T("b", "Blank"), S.b)}</fieldset>${schemeNote}${ruleNote}
        <p class="meta">${E(T("how", "One question per line: the question number or ID, then the answer. For example: 1 B, Q12: 3, 45) 4.5. Leave the answer empty or write - for a blank. In the key, write A/C if either is correct, ALL if every option is correct, and DROP for a dropped question."))}</p>
        <p><label for="score-ans">${E(T("ans", "Your answers"))}</label><br><textarea id="score-ans" rows="6" autocomplete="off" spellcheck="false" data-score-f="ans">${E(S.ans)}</textarea></p>
        <p><label for="score-key">${E(T("keyl", "Official provisional answer key"))}</label><br><textarea id="score-key" rows="6" autocomplete="off" spellcheck="false" data-score-f="key">${E(S.key)}</textarea></p>
        <p><button class="btn pri" id="score-go" data-dd="score-go">${E(T("go", "Work out my score"))}</button> <button class="btn" data-dd="score-clear">${E(T("clear", "Clear"))}</button></p>
        ${S.err ? `<p class="note" role="alert">${E(S.err)}</p>` : ""}${resultHtml()}` : ""}
        <p class="meta">${E(T("dl", "JEE (Main) 2027: NTA says to download your response sheet and keep a copy, as it is shown only for two to three days."))} ${tag("o", SRC.jeemain)}</p>`;
    },
    after(root) {
      const ex = root.querySelector("#score-exam");
      if (ex) ex.addEventListener("change", () => { const v = ex.value; pickExam(v === "other" || withScheme().includes(v) ? v : ""); DD.render("#score-exam"); });
      root.querySelectorAll("[data-score-f]").forEach(el => el.addEventListener("input", () => { const k = el.getAttribute("data-score-f"); if (k in S) S[k] = String(el.value).slice(0, 20000); }));
    },
  });
  const toNum = s => { const t = String(s).trim().replace(/[−–]/g, "-"); return /^[-+]?\d{1,3}(\.\d{1,2})?$/.test(t) ? Number(t) : NaN; };
  DD.on("score-go", () => {
    const sc = { c: toNum(S.c), w: toNum(S.w), b: toNum(S.b) };
    S.res = null; S.err = "";
    if (!schemeOk(sc)) S.err = T("err.scheme", "Type the marks for correct, wrong and blank answers as numbers, like 4, -1 and 0.");
    else if (!String(S.key).trim()) S.err = T("err.key", "Paste the answer key first.");
    else { S.res = grade(S.ans, S.key, sc, S.exam === "other" ? {} : rulesOf(S.exam)); if (!S.res.total) { S.res = null; S.err = T("err.read", "We couldn't read any question in the key. Check the format above."); } }
    DD.render("#score-go");
  });
  DD.on("score-clear", () => { S.ans = ""; S.key = ""; S.res = null; S.err = ""; DD.render(); });
  DD.on("score-save", () => {
    const st = mine(), r = S.res; if (!st || !r) return;
    st.start();
    st.set("exam", S.exam === "other" ? T("other.n", "Other exam") : exName(S.exam));
    st.set("score", String(r.score)); st.set("correct", String(r.correct)); st.set("wrong", String(r.wrong)); st.set("blank", String(r.blank)); st.set("on", DD.TODAY);
    DD.toast(T("saved.t", "Saved on this phone only.")); DD.render();
  });

  /* ---------- 177 answer-key challenge cost ---------- */
  const cnt = {};
  let infoAsked = false;
  DD.section("guide", {
    id: "score-challenge", group: GROUP, order: 20, gated: "f177",
    title: "⚖️ " + T("ch.title", "Answer-key challenge: what it costs"),
    html() {
      const k = K();
      if (!k || !self.DD_EXAMINFO) {
        if (k && !infoAsked) { infoAsked = true; k.infoLoad().then(() => DD.render(), () => DD.render()); }
        return `<p class="meta">${E(T("loading", "Loading…"))}</p>`;
      }
      const fol = DD.follows().filter(id => DD.byId[id] && DD.byId[id].c !== "brd");
      const ids = fol.length ? fol : Object.keys(self.DD_EXAMINFO);
      const rows = ids.map(id => {
        const x = k.info(id), fee = x && x.akeyFee, ref = x && x.akeyRefund;
        if (!fee || typeof fee.v !== "number") return `<li><b>${E(exName(id))}:</b> ${E(T("ch.none", "Challenge fee not on file. Check the official notice before you pay."))}</li>`;
        const dflt = S.res && S.exam === id ? S.res.differ.length : 0, n = id in cnt ? cnt[id] : dflt, total = cost(n, fee.v);
        return `<li><b>${E(exName(id))}</b><br>${E(T("ch.fee", "Fee per question:"))} ₹${E(fee.v.toLocaleString("en-IN"))} ${tag(fee.st, fee.src)}
          ${ref && ref.v ? `<br>${E(T("ch.refund", "Refund:"))} ${E(ref.v)}` : ""}
          ${CHALLENGE[id] ? `<br><span class="meta">${E(CHALLENGE[id].v)}</span>` : ""}
          <br><label for="score-n-${E(id)}">${E(T("ch.n", "Questions you want to challenge"))}</label> <input id="score-n-${E(id)}" data-score-n="${E(id)}" inputmode="numeric" maxlength="3" size="4" value="${E(n)}">
          <b>${E(total == null ? T("ch.bad", "Type a whole number.") : T("ch.total", "Cost: ₹{t}", { t: total.toLocaleString("en-IN") }))}</b></li>`;
      }).join("");
      return `<p>${E(T("ch.intro", "Before you pay to challenge the provisional key, see what it costs and what the notice says about getting the fee back."))}</p>
        <ul>${rows}</ul>
        <p class="meta">${E(T("ch.tip", "Challenge only questions where you have proof. Use only the official challenge link from the exam's own website. This is not legal or financial advice."))}</p>`;
    },
    after(root) {
      root.querySelectorAll("[data-score-n]").forEach(el => el.addEventListener("change", () => {
        const id = el.getAttribute("data-score-n"), v = String(el.value).trim();
        cnt[id] = /^\d{1,3}$/.test(v) ? Number(v) : v.slice(0, 3); DD.render("#" + el.id);
      }));
    },
  });
})();
