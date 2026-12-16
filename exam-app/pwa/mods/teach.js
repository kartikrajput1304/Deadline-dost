/* 📘 Dost Teacher, Phase 1 (design/AI-TUTOR-RESEARCH.md §3, §6). Study tab; MODS group "study"; review flag "teach".
   The student picks a subject, chapter and topic from our own fact-checked topic cards (guides/<subject>.js, self.GUIDES).
   Dost explains the topic from that card, asks "check me" questions one at a time, and helps with a problem through a
   hint ladder (the full solution unlocks only after 3 hints or a try). Answers come from POST /api/teach
   (netlify/functions/teach.mjs); every one is labelled "AI explanation: check the NCERT chapter".
   Privacy: the chat lives in this page's memory only and is sent as the last 6 turns, nothing personal. The only thing
   saved is what the student saves to Notes (ea-teach-notes), plus the last picked subject/topic/language (ea-teach).
   Pure helpers are on self.DD_TEACH for exam-app/tools/test_teach_client.mjs. Contract: design/MODULE-CONTRACT.md. */
(() => {
  const DD = self.DD;

  /* ---------- settings (one place to change them) ---------- */
  const API = "/api/teach";
  // msg: a student's turn (server cap 500); assistant: Dost's turn sent back as history (server cap 1500).
  const LIM = { card: 2500, turns: 6, msg: 500, assistant: 1500, topic: 120, problem: 280, notes: 50, note: 2000, title: 120, say: 2000, checks: 3 };
  const NOTES_KEY = "ea-teach-notes", PREF_KEY = "ea-teach";
  // The 11 CBSE Class 12 subjects with a guides/<id>.js file (same names as the Boards tab).
  const SUBJECTS = [["physics", "Physics"], ["chemistry", "Chemistry"], ["maths", "Mathematics"], ["biology", "Biology"], ["english", "English Core"],
    ["accountancy", "Accountancy"], ["bst", "Business Studies"], ["economics", "Economics"], ["history", "History"], ["polsci", "Political Science"], ["geography", "Geography"]];
  const SUB = Object.fromEntries(SUBJECTS);
  const isSub = id => typeof id === "string" && Object.prototype.hasOwnProperty.call(SUB, id);
  const MODES = ["explain", "check", "solve", "notes"];
  const ERRS = ["off", "limit", "resting", "busy", "bad"];

  /* ---------- pure helpers (no DOM) ---------- */
  const str = v => typeof v === "string" ? v : "";
  const clip = (s, n) => { s = str(s).trim(); return s.length <= n ? s : s.slice(0, Math.max(0, n - 1)).replace(/\s+\S*$/, "") + "…"; };

  // CARD text sent to the server: our team-written card for one topic (terms, explanation, example, remember).
  // Never longer than LIM.card: the example goes first, then the text is cut.
  function buildCard(t, chName) {
    if (!t || typeof t !== "object") return "";
    const terms = (Array.isArray(t.terms) ? t.terms : []).filter(x => x && str(x.term)).map(x => `- ${str(x.term).trim()}: ${str(x.meaning).trim()}`);
    const rem = (Array.isArray(t.remember) ? t.remember : []).map(str).filter(Boolean).map(x => "- " + x.trim());
    const head = [`TOPIC: ${clip(t.name, LIM.topic)}`, chName ? `CHAPTER: ${clip(chName, 200)}` : ""];
    const parts = ex => head.concat(terms.length ? ["KEY TERMS:", ...terms] : [], str(t.explain) ? ["EXPLANATION: " + str(t.explain).trim()] : [],
      ex && str(t.example) ? ["EXAMPLE: " + str(t.example).trim()] : [], rem.length ? ["REMEMBER:", ...rem] : []).filter(Boolean).join("\n");
    let c = parts(true);
    if (c.length > LIM.card) c = parts(false);
    return c.length > LIM.card ? clip(c, LIM.card) : c;
  }

  // Chapters and topics for the picker, sorted like the Boards list: chapters by number (topics with no chapter, ch 0,
  // last); inside a chapter the most-asked topics first (from boards/<id>.js when loaded), else guide order.
  function topicList(G, B) {
    if (!G || !Array.isArray(G.topics)) return [];
    const st = new Map(B && Array.isArray(B.topics) ? B.topics.map(x => [`${x.ch}|${x.name}`, x]) : []);
    const names = (B && B.chapters) || {}, by = new Map();
    G.topics.forEach((t, i) => {
      if (!t || !str(t.name) || !str(t.explain) || !Number.isInteger(t.ch) || t.ch < 0) return;
      if (!by.has(t.ch)) by.set(t.ch, []);
      const s = st.get(`${t.ch}|${t.name}`) || {};
      by.get(t.ch).push({ i, name: t.name, check: !!t.check, recent: +s.recent || 0, papers: +s.papers || 0 });
    });
    return [...by.keys()].sort((a, b) => (a === 0) - (b === 0) || a - b).map(ch => ({
      ch, name: str(names[ch]),
      topics: by.get(ch).sort((a, b) => b.recent - a.recent || b.papers - a.papers || a.i - b.i).map(({ i, name, check }) => ({ i, name, check })),
    }));
  }

  // History for the server: user/assistant text only, each clipped, the last LIM.turns, and the last one the student's.
  function trimMessages(list) {
    const ok = (Array.isArray(list) ? list : []).filter(m => m && (m.role === "user" || m.role === "assistant") && str(m.content).trim())
      .map(m => ({ role: m.role, content: clip(m.content, m.role === "user" ? LIM.msg : LIM.assistant) })).slice(-LIM.turns);
    return ok.length && ok[ok.length - 1].role === "user" ? ok : [];
  }

  // Notes on this phone: [{id, title, sub, ch, body, at, tcheck}], newest first. Anything else in storage is dropped.
  // tcheck: the topic's card is still being double-checked (check:true), so the note shows that warning too.
  const isDay = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  function notesValid(raw) {
    return (Array.isArray(raw) ? raw : []).filter(n => n && typeof n === "object" && /^[a-z0-9-]{1,40}$/.test(str(n.id)) && str(n.body).trim())
      .slice(0, LIM.notes).map(n => ({ id: n.id, title: clip(n.title, LIM.title) || "Note", sub: isSub(n.sub) ? n.sub : "", ch: Number.isInteger(n.ch) && n.ch >= 0 ? n.ch : 0,
        body: clip(n.body, LIM.note), at: isDay(n.at) ? n.at : "", tcheck: n.tcheck === true }));
  }
  // Add one note. Full list: refused (never drops an old note silently).
  function notesAdd(list, note, id, day) {
    list = notesValid(list);
    const body = clip(note && note.body, LIM.note);
    if (!body) return { ok: false, why: "empty", list };
    if (list.length >= LIM.notes) return { ok: false, why: "full", list };
    const n = { id: str(id) || "n" + list.length, title: clip(note.title, LIM.title) || "Note", sub: isSub(note.sub) ? note.sub : "", ch: Number.isInteger(note.ch) && note.ch >= 0 ? note.ch : 0, body, at: isDay(day) ? day : "", tcheck: note.tcheck === true };
    return { ok: true, list: [n].concat(list), note: n };
  }
  const notesDel = (list, id) => notesValid(list).filter(n => n.id !== id);

  // The server's answer, checked strictly (it is untrusted text). -> {kind:"ok", r} | {kind:"safety", reply} | {kind:"error", code}
  function readReply(status, j) {
    if (j && typeof j === "object" && j.safety === true && str(j.reply).trim()) return { kind: "safety", reply: clip(j.reply, LIM.say) };
    if (j && typeof j === "object" && status >= 200 && status < 300 && str(j.say).trim()) {
      const r = { say: clip(j.say, LIM.say), speak: clip(str(j.speak) || j.say, LIM.say), outside: j.outside === true, model: clip(j.model, 60) };
      const c = Array.isArray(j.check) ? j.check[0] : null;
      if (c && str(c.q).trim() && Array.isArray(c.options) && c.options.length === 4 && c.options.every(o => str(o).trim()) && Number.isInteger(c.answer) && c.answer >= 0 && c.answer <= 3)
        r.check = { q: clip(c.q, 600), options: c.options.map(o => clip(o, 200)), answer: c.answer, why: clip(c.why, 600) };
      const f = j.final_number;
      if (f && typeof f === "object" && str(f.expr).trim() && typeof f.value === "number" && Number.isFinite(f.value))
        r.final = { expr: clip(f.expr, 120), value: f.value, unit: clip(f.unit, 30) };
      return { kind: "ok", r };
    }
    if (j && typeof j === "object" && ERRS.includes(j.error)) return { kind: "error", code: j.error };
    if (status === -1) return { kind: "error", code: "net" };
    if (status === 404) return { kind: "error", code: "off" }; // endpoint not deployed yet
    return { kind: "error", code: "busy" };
  }

  // Safety: copied verbatim from netlify/functions/chat.mjs, which is the source of truth (index.html has the same two
  // lines). exam-app/tools/test_teach_client.mjs checks they stay byte-identical. Checked on the phone FIRST, before the
  // personal-details check and before any network call, so the help numbers show offline, when switched off, or capped.
  const DISTRESS = /suicid|kill myself|killing myself|end my life|end it all|take my (own )?life|want to die|wanna die|better off dead|(don't|dont|do not) want to (live|be alive)|self[- ]?harm|hurt myself|cut myself|no reason to live|khudkushi|khudkhushi|aatmhatya|atmahatya|mar jaun|mar jaau|mar jana|marna chahta|marna chahti|jeena nahi|jeene ka (mann|man) nahi|jeene ki (ichha|icchha) nahi|zinda nahi rehna|आत्महत्या|ख़ुदकुशी|खुदकुशी|मरना चाहता|मरना चाहती|मर जाना|मर जाऊं|जीना नहीं|जीने का मन नहीं/i;
  const SAFE_REPLY = "I'm really sorry you're feeling this way. You don't have to handle it alone. Please talk to someone right now: call Tele-MANAS on 14416 (free, 24×7, many Indian languages), or 112 if you are in danger. A parent, teacher or friend you trust can help too. Exams matter, but you matter much more. 💙";
  // Personal details: copied verbatim from exam-app/pwa/index.html (Ask Dost, D20), the source of truth until DD.pii exists.
  const PII = [[/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, "an email address"], [/(?:^|\D)(?:\+?91[\s-]?|0)?[6-9](?:[\s-]?\d){9}(?!\d)/, "a phone number"], [/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/, "an ID number (like Aadhaar)"]];
  const looksPersonal = s => PII.some(([re]) => re.test(str(s)));
  // What to do with text the student typed, in this order: "distress" (show SAFE_REPLY, send nothing), "pii" (send
  // nothing, ask them to remove it) or "" (send). Only typed text goes here, never the app's own button messages.
  // dd: the app's DD, if any (DD.distress / DD.pii once the app exposes them; the local copies always run as well).
  function precheck(text, dd) {
    const t = str(text);
    if (DISTRESS.test(t) || (dd && typeof dd.distress === "function" && dd.distress(t))) return "distress";
    if (looksPersonal(t) || (dd && typeof dd.pii === "function" && dd.pii(t))) return "pii";
    return "";
  }

  self.DD_TEACH = Object.freeze({ API, LIM, SUBJECTS, MODES, clip, buildCard, topicList, trimMessages, notesValid, notesAdd, notesDel, readReply, looksPersonal, precheck, SAFE_REPLY });
  if (!DD || typeof DD.section !== "function") return; // loaded in Node for the test

  /* ---------- state (this page's memory only) ---------- */
  const T = (k, fb, v) => DD.t("teach." + k, fb, v), E = DD.esc;
  const pref = (p => p && typeof p === "object" ? p : {})(DD.get(PREF_KEY, null));
  const S = {
    sub: isSub(pref.sub) ? pref.sub : "", ch: Number.isInteger(pref.ch) ? pref.ch : null, tname: str(pref.topic),
    lang: pref.lang === "hi" || pref.lang === "en" ? pref.lang : (typeof DD.lang === "function" && DD.lang() === "hi" ? "hi" : "en"),
    tab: "chat", turns: [], busy: false, err: "", ask: "", solve: null, round: null, live: "", focus: "",
  };
  const savePref = () => DD.set(PREF_KEY, { sub: S.sub, ch: S.ch, topic: S.tname, lang: S.lang });
  const LD = {}; // src -> "loading" | "ok" | "fail"
  const G = () => S.sub && self.GUIDES && self.GUIDES[S.sub] && Array.isArray(self.GUIDES[S.sub].topics) ? self.GUIDES[S.sub] : null;
  const B = () => S.sub && self.BOARDS && self.BOARDS[S.sub] ? self.BOARDS[S.sub] : null;
  const memo = new Map();
  const list = () => { const g = G(); if (!g) return []; const k = S.sub + ":" + !!B(); if (!memo.has(k)) memo.set(k, topicList(g, B())); return memo.get(k); };
  const chapter = () => list().find(c => c.ch === S.ch) || null;
  const chName = c => c ? (c.ch === 0 ? T("ch0", "Other topics") : c.name ? T("chn", "Chapter {n}: {name}", { n: c.ch, name: c.name }) : T("chnum", "Chapter {n}", { n: c.ch })) : "";
  function topic() {
    const c = chapter(), g = G(); if (!c || !g) return null;
    const x = c.topics.find(t => t.name === S.tname); if (!x) return null;
    return { ...x, t: g.topics[x.i], c };
  }
  function need(id) {
    if (!isSub(id)) return;
    const files = [`guides/${id}.js`, `boards/${id}.js`];
    const have = s => s.startsWith("guides/") ? !!(self.GUIDES && self.GUIDES[id]) : !!(self.BOARDS && self.BOARDS[id]);
    const todo = files.filter(s => { if (have(s)) LD[s] = "ok"; return !LD[s]; });
    if (!todo.length) return;
    todo.forEach(s => { LD[s] = "loading"; });
    Promise.allSettled(todo.map(s => Promise.resolve(DD.load(s)).then(() => { LD[s] = have(s) ? "ok" : "fail"; }, () => { LD[s] = "fail"; })))
      .then(() => { memo.clear(); if (DD.view() === "boards") DD.render(); });
  }
  const uid = () => "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const readNotes = () => notesValid(DD.get(NOTES_KEY, []));
  const resetChat = () => { stopSay(); S.turns = []; S.round = null; S.solve = null; S.err = ""; S.ask = ""; };

  /* ---------- NCERT link for the chapter (from the guide), and the topic video ---------- */
  function ncert(tp) {
    const g = G(); if (!g || !tp) return null;
    const ok = r => r && DD.safeUrl(r.url) && str(r.title) && r.pick === "official";
    const ch = ((g.chapters || {})[tp.c.ch] || []).concat(Array.isArray(tp.t.links) ? tp.t.links : []).filter(ok);
    const book = ch.filter(r => r.type === "textbook");
    return book.find(r => r.lang === S.lang) || book[0] || null; // only the NCERT book itself, never another link
  }
  const video = tp => { const v = tp && tp.t.video; return v && DD.safeUrl(v.url) && str(v.title) ? v : null; };

  /* ---------- read aloud (the browser's own voices; the "speak" field has maths in words) ---------- */
  const TTS = typeof speechSynthesis !== "undefined" && typeof self.SpeechSynthesisUtterance === "function";
  const SPK = { i: -1, tok: 0 };
  function stopSay() { if (!TTS) return; SPK.tok++; SPK.i = -1; try { speechSynthesis.cancel(); } catch {} }
  function say(i) {
    const m = S.turns[i]; if (!TTS || !m) return;
    if (SPK.i === i) { stopSay(); return DD.render(); }
    stopSay();
    // The voice follows the language the answer was written in (m.lang), not today's toggle.
    const own = str(m.speak || m.say), lang = (m.lang ? m.lang === "hi" : S.lang === "hi") || /[ऀ-ॿ]/.test(own) ? "hi-IN" : "en-IN", tok = SPK.tok;
    let text = own;
    if (m.check) { // the app shows the question, so read it out too: question, the four options, then the feedback once answered
      const c = m.check;
      text += ` ${T("c.q", "Question {n}", { n: m.qn || 1 })}. ${c.q} ` + c.options.map((o, k) => `${T("r.opt", "Option {l}", { l: L(k) })}: ${o}.`).join(" ");
      if (m.chosen >= 0) text += " " + (m.chosen === c.answer ? T("c.right", "Right!") : T("c.wrong", "Not quite. The answer is {l}) {o}.", { l: L(c.answer), o: c.options[c.answer] })) + (c.why ? " " + c.why : "");
    }
    const vs = (speechSynthesis.getVoices && speechSynthesis.getVoices()) || [], v = vs.find(x => String(x.lang).replace("_", "-") === lang) || vs.find(x => String(x.lang).startsWith(lang.slice(0, 2)));
    const parts = text.split(/(?<=[.!?।])\s+/).flatMap(p => p.length > 220 ? p.match(/.{1,220}(\s|$)/g) : [p]).map(p => p.trim()).filter(Boolean);
    if (!parts.length) return;
    let left = parts.length; SPK.i = i;
    for (const p of parts) {
      const u = new SpeechSynthesisUtterance(p); u.lang = lang; if (v) u.voice = v;
      u.onend = u.onerror = () => { if (--left <= 0 && SPK.tok === tok) { SPK.i = -1; if (DD.view() === "boards") DD.render(); } };
      speechSynthesis.speak(u);
    }
    DD.render();
  }

  /* ---------- talking to /api/teach ---------- */
  const history = () => S.turns.filter(m => !m.noctx && !m.safety).map(m => ({ role: m.role, content: m.content }));
  // Text the student typed goes through here first, before the busy check, the topic and any network call.
  // Distress: the safe reply and the call buttons show at once, nothing is sent (works offline, off or capped).
  // Personal details: nothing is sent, the text stays in its box. -> true when the text must not be sent.
  const BOXES = { "teach-ask": () => { S.ask = ""; }, "teach-problem": () => { if (S.solve) S.solve.draft = ""; }, "teach-try": () => { if (S.solve) S.solve.attempt = ""; } };
  function gate(typed, show, box) {
    const pc = precheck(typed, DD);
    if (pc === "distress") {
      if (BOXES[box]) BOXES[box]();
      S.turns.push({ role: "user", content: clip(typed, LIM.msg), show: clip(show, LIM.msg), noctx: true }, { role: "assistant", safety: true, say: SAFE_REPLY, content: "" });
      S.err = ""; S.focus = "teach-a-" + (S.turns.length - 1); S.force = true;
    } else if (pc === "pii") { S.err = "pii"; S.focus = box; S.force = true; }
    else return false;
    if (DD.view() === "boards") { DD.render(); announce(); }
    return true;
  }
  // userText goes to the AI; show is what the student sees in the chat. Typed text has already been through gate().
  // opt: { box: the textarea to focus if it fails, restore: text to put back in the Ask box, hintStep, tried }
  async function send(mode, userText, show, hint, opt) {
    opt = opt || {};
    const tp = topic(); if (S.busy || !tp || !MODES.includes(mode)) return;
    S.err = ""; S.busy = true;
    const me = { role: "user", content: clip(userText, LIM.msg), show: clip(show, LIM.msg) };
    S.turns.push(me);
    const body = { mode, subject: S.sub, ch: tp.c.ch, topic: clip(tp.name, LIM.topic), card: buildCard(tp.t, tp.c.name), messages: trimMessages(history()),
      hint: mode === "solve" && [0, 1, 2, 3].includes(hint) ? hint : 0, lang: S.lang };
    DD.render();
    setTimeout(() => { const r = S.busy && document.getElementById("teach-live"); if (r) r.textContent = T("thinking", "Dost is thinking…"); }, 80);
    let status = -1, j = null;
    try { const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); status = r.status; j = await r.json().catch(() => null); }
    catch { status = -1; }
    S.busy = false;
    const res = readReply(status, j);
    if (!S.turns.includes(me)) { if (res.kind !== "safety") { if (DD.view() === "boards") DD.render(); return; } S.turns.push(me); } // chat was reset meanwhile: the safe reply still shows
    if (res.kind === "safety") {
      me.noctx = true; // never sent again
      S.turns.push({ role: "assistant", safety: true, say: res.reply, content: "" });
      S.focus = "teach-a-" + (S.turns.length - 1); S.force = true;
    } else if (res.kind === "ok") {
      const r = res.r, a = { role: "assistant", mode, say: r.say, speak: r.speak, outside: r.outside, model: r.model, final: mode === "solve" && hint === 3 ? r.final : null,
        check: mode === "check" ? r.check || null : null, chosen: -1, topic: tp.name, sub: S.sub, ch: tp.c.ch, tcheck: tp.check, lang: body.lang };
      // History text: the question and options first, so if the turn is ever clipped the feedback goes, not the question.
      a.content = (a.check ? `Question: ${a.check.q}\n${a.check.options.map((o, k) => "ABCD"[k] + ") " + o).join("\n")}\n` : "") + a.say;
      S.turns.push(a);
      const i = S.turns.length - 1;
      if (mode === "check" && a.check) { S.round = S.round || { n: 0, right: 0 }; S.round.n++; S.round.cur = i; a.qn = S.round.n; }
      if (mode === "solve" && S.solve) { if (opt.hintStep) S.solve.hints = Math.min(3, S.solve.hints + 1); if (opt.tried) { S.solve.tried = true; S.solve.attempt = ""; } if (hint === 3) S.solve.full = true; }
      if (mode === "notes") saveNote(i, true);
      S.live = a.say; S.focus = "teach-a-" + i; S.force = !!a.check;
    } else {
      S.turns.splice(S.turns.indexOf(me), 1); // never leave two student turns in a row
      S.err = res.code; if (opt.restore) S.ask = opt.restore;
      S.focus = opt.box || ""; S.force = !!opt.box; // back to the box that was sent, with its text in it
    }
    if (DD.view() === "boards") { DD.render(); announce(); }
  }
  // After a redraw: say the new answer (a live region created with its text in it is often not read), and move focus
  // to the answer only when the button that was pressed is gone.
  function announce() {
    const live = S.live, f = S.focus, force = S.force; S.live = ""; S.focus = ""; S.force = false;
    const ae = document.activeElement, view = document.getElementById("view"), lost = !ae || ae === document.body || (view && !view.contains(ae)) || ae.disabled;
    const el = f && (force || lost) && document.getElementById(f);
    if (el) { el.focus(); return; } // the focused answer is read out, so no second announcement
    if (live) setTimeout(() => { const r = document.getElementById("teach-live"); if (r) r.textContent = clip(live, 600); }, 80);
  }
  const errText = c => ({
    off: T("e.off", "Teacher mode is not switched on yet. Please try again later."),
    limit: T("e.limit", "You've asked Dost Teacher a lot today. Please try again tomorrow."),
    resting: T("e.resting", "Dost Teacher is resting for today. Please try again tomorrow."),
    busy: T("e.busy", "Dost Teacher is busy right now. Please try again in a minute."),
    bad: T("e.bad", "Dost Teacher couldn't read that. Try a shorter message."),
    net: T("e.net", "Couldn't reach Dost Teacher. Check your internet and try again."),
    pii: T("e.pii", "Please don't type phone numbers, emails or ID numbers here. Remove them and try again. (A big number in a problem? Write it like 9 × 10^9.)"),
  })[c] || T("e.busy", "Dost Teacher is busy right now. Please try again in a minute.");

  /* ---------- notes ---------- */
  function saveNote(i, auto) {
    const a = S.turns[i]; if (!a || a.role !== "assistant" || a.safety || a.saved) return;
    const kind = { explain: "", check: T("n.check", "Check me: "), solve: T("n.solve", "Problem help: "), notes: T("n.notes", "Notes: ") }[a.mode] || "";
    const c = a.check ? `\n\n${T("n.q", "Question")} (${T("c.aimade", "AI-made question")}): ${a.check.q}\n${a.check.options.map((o, k) => "ABCD"[k] + ") " + o).join("\n")}\n${T("n.ans", "Answer")}: ${"ABCD"[a.check.answer]}) ${a.check.options[a.check.answer]}${a.check.why ? "\n" + a.check.why : ""}` : "";
    const f = a.final ? `\n${T("num", "Arithmetic re-done")}: ${a.final.expr} = ${a.final.value} ${a.final.unit}`.trimEnd() + ` (${T("num2", "this checks the sum, not the method")})` : "";
    const r = notesAdd(readNotes(), { title: kind + a.topic, sub: a.sub, ch: a.ch, body: a.say + c + f, tcheck: !!a.tcheck }, uid(), DD.TODAY);
    if (!r.ok) { if (!auto || r.why === "full") DD.toast(r.why === "full" ? T("n.full", "Notes are full ({n}). Delete some notes first.", { n: LIM.notes }) : T("n.empty", "Nothing to save.")); return; }
    DD.set(NOTES_KEY, r.list); a.saved = r.note.id;
    DD.toast(T("n.saved", "Saved to Notes on this phone."));
  }

  /* ---------- view ---------- */
  const btn = (act, label, extra) => `<button type="button" class="btn${extra && extra.pri ? " pri" : ""}" data-dd="teach-${act}"${extra && extra.attr ? " " + extra.attr : ""}${S.busy ? ' aria-disabled="true"' : ""}>${label}</button>`;
  const chip = (attr, label, on, dis) => `<button type="button" class="chip" ${attr} aria-pressed="${on}"${dis ? " disabled" : ""}>${E(label)}</button>`;
  const L = k => "ABCD"[k];

  function aiLabel(a, tp) {
    const n = tp && tp.name === a.topic ? ncert(tp) : null, v = a.mode === "explain" && tp && tp.name === a.topic ? video(tp) : null;
    return `${v ? `<p class="teach-vid"><a class="btn" href="${E(DD.safeUrl(v.url))}" target="_blank" rel="noopener"><span aria-hidden="true">▶</span><span>${E(T("watch", "Watch: {t}", { t: v.title }))} ↗</span></a></p>` : ""}
      <p class="teach-ai">🤖 ${E(T("ai", "AI explanation: check the NCERT chapter."))}${n ? ` <a href="${E(DD.safeUrl(n.url))}" target="_blank" rel="noopener">${E(n.title)} ↗</a>` : ""}</p>
      ${a.tcheck ? `<p class="teach-ai">⚠️ ${E(T("dbl", "We're double-checking this topic. Read the NCERT chapter too."))}</p>` : ""}`;
  }
  function checkHtml(a, i) {
    const c = a.check, done = a.chosen >= 0, right = done && a.chosen === c.answer, R = S.round, last = R && R.cur === i;
    const opts = c.options.map((o, k) => { const mark = done ? (k === c.answer ? " ✓ " + T("c.correct", "correct") : k === a.chosen ? " ✗ " + T("c.yours", "your answer") : "") : "";
      return `<li><button type="button" class="btn teach-opt${done && k === c.answer ? " ok" : ""}${done && k === a.chosen && !right ? " no" : ""}" data-dd="teach-opt" data-teach-i="${i}" data-teach-o="${k}"${done || S.busy ? " disabled" : ""}><b>${L(k)})</b> ${E(o)}${mark ? `<span class="teach-mark">${E(mark)}</span>` : ""}</button></li>`; }).join("");
    let h = `<div class="teach-q" role="group" aria-labelledby="teach-q-${i}"><p class="teach-qt" id="teach-q-${i}" tabindex="-1"><b>${E(T("c.q", "Question {n}", { n: a.qn || 1 }))}</b> <small class="meta">· ${E(T("c.aimade", "AI-made question"))}</small><br>${E(c.q)}</p><ol class="teach-opts">${opts}</ol>`;
    if (done) {
      h += `<p class="teach-fb" id="teach-fb-${i}" tabindex="-1"><b>${right ? "✅ " + E(T("c.right", "Right!")) : "❌ " + E(T("c.wrong", "Not quite. The answer is {l}) {o}.", { l: L(c.answer), o: c.options[c.answer] }))}</b>${c.why ? " " + E(c.why) : ""}</p>`;
      if (last) {
        h += `<p class="meta">${E(T("c.score", "Score this round: {r} of {n}", { r: R.right, n: R.n }))}</p>`;
        h += R.n < LIM.checks ? `<p class="teach-row">${btn("next", E(T("c.next", "Next question")), { pri: 1 })} ${btn("stop", E(T("c.stop", "Stop here")))}</p>`
          : `<p><b>${E(T("c.end", "Round done: {r} of {n} right.", { r: R.right, n: R.n }))}</b> ${E(R.right === R.n ? T("c.all", "Great work!") : T("c.some", "Read the explanation again, then try another round."))}</p>`;
      }
    }
    return h + "</div>";
  }
  function turnHtml(a, i, tp) {
    if (a.role === "user") return `<li class="me"><span class="teach-who">${E(T("you", "You"))}</span><p class="teach-say">${E(a.show || a.content)}</p></li>`;
    if (a.safety) return `<li class="teach-safe" id="teach-a-${i}" tabindex="-1" role="note"><p class="teach-say"><b>${E(a.say)}</b></p>
      <p class="teach-row"><a class="btn pri" href="tel:14416">📞 ${E(T("s.tm", "Call Tele-MANAS 14416"))}</a> <a class="btn" href="tel:112">🚨 ${E(T("s.112", "Emergency 112"))}</a></p></li>`;
    const sayOn = SPK.i === i;
    return `<li id="teach-a-${i}" tabindex="-1"><span class="teach-who">📘 ${E(T("dost", "Dost Teacher"))}${a.outside ? ` <span class="teach-tag">${E(T("outside", "Outside the Class 12 syllabus"))}</span>` : ""}</span>
      <p class="teach-say">${E(a.say)}</p>
      ${a.final ? `<p class="teach-num">🔢 ${E(T("num", "Arithmetic re-done"))}: ${E(a.final.expr)} = <b>${E(String(a.final.value))}</b> ${E(a.final.unit)} <small class="meta">(${E(T("num2", "this checks the sum, not the method"))})</small></p>` : ""}
      ${a.check ? checkHtml(a, i) : ""}
      ${aiLabel(a, tp)}
      <p class="teach-row">${TTS ? `<button type="button" class="btn" data-dd="teach-say" data-teach-i="${i}" aria-pressed="${sayOn}">${sayOn ? "⏹ " + E(T("stop", "Stop reading")) : "🔊 " + E(T("read", "Read aloud"))}</button>` : ""}
        ${a.saved ? `<span class="meta">📝 ${E(T("n.in", "Saved in Notes"))}</span>` : `<button type="button" class="btn" data-dd="teach-save" data-teach-i="${i}">📝 ${E(T("n.save", "Save to Notes"))}</button>`}
        ${a.model ? `<small class="meta">${E(T("by", "Answered by {m}", { m: a.model }))}</small>` : ""}</p></li>`;
  }
  function solveHtml() {
    const s = S.solve;
    if (!s.problem) return `<form class="teach-box" id="teach-solve-form"><label for="teach-problem"><b>${E(T("p.label", "Type the problem (one question)"))}</b></label>
      <textarea id="teach-problem" rows="3" maxlength="${LIM.problem}" autocomplete="off" placeholder="${E(T("p.ph", "e.g. one question on “{t}” from your NCERT book or a past paper", { t: tpName() }))}">${E(s.draft || "")}</textarea>
      <p class="meta">${E(T("p.how", "Dost gives hints one at a time. The full solution unlocks after 3 hints, or after you send your own try."))}</p>
      <p class="teach-row"><button type="submit" id="teach-problem-send" class="btn pri"${S.busy ? ' aria-disabled="true"' : ""}>${E(T("p.start", "Get the first hint"))}</button> ${btn("solve-close", E(T("p.close", "Close")))}</p></form>`;
    const canFull = s.hints >= 3 || s.tried;
    return `<div class="teach-box"><p><b>${E(T("p.your", "Your problem"))}:</b> ${E(s.problem)}</p>
      <p class="meta" aria-live="off">${E(T("p.ladder", "Hints used: {n} of 3", { n: s.hints }))}</p>
      ${s.full ? "" : `<p class="teach-row">${s.hints < 3 ? btn("hint", E(s.hints ? T("p.next", "Next hint ({n} of 3)", { n: s.hints + 1 }) : T("p.first", "Get the first hint")), { pri: 1 }) : ""}
        ${canFull ? btn("full", E(T("p.full", "Show full solution"))) : `<span class="meta">🔒 ${E(T("p.lock", "Full solution unlocks after 3 hints or your own try."))}</span>`}</p>
      <form id="teach-try-form"><label for="teach-try">${E(T("p.try", "My try (your working or answer)"))}</label>
        <textarea id="teach-try" rows="2" maxlength="${tryRoom()}" autocomplete="off">${E(s.attempt || "")}</textarea>
        <p><button type="submit" id="teach-try-send" class="btn"${S.busy ? ' aria-disabled="true"' : ""}>${E(T("p.send", "Check my try"))}</button></p></form>`}
      <p class="teach-row">${btn("solve-new", E(T("p.new", "New problem")))}</p></div>`;
  }
  function chatHtml(tp) {
    if (!tp) return `<p class="meta">${E(T("pickfirst", "Pick a subject, chapter and topic to begin."))}</p>`;
    const anyA = S.turns.some(a => a.role === "assistant" && !a.safety);
    let h = `<p class="teach-row">${btn("explain", "📖 " + E(T("b.explain", "Teach me this")), { pri: 1 })} ${btn("check", "✅ " + E(T("b.check", "Check me")))} ${btn("solve", "🧮 " + E(T("b.solve", "Help me solve a problem")), { attr: `aria-expanded="${!!S.solve}"` })}</p>`;
    if (S.turns.length) h += `<ol class="teach-log" aria-label="${E(T("log", "Chat with Dost Teacher"))}">${S.turns.map((a, i) => turnHtml(a, i, tp)).join("")}</ol>`;
    if (S.busy) h += `<p class="meta" aria-busy="true">⏳ ${E(T("thinking", "Dost is thinking…"))}</p>`;
    if (S.err) h += `<p class="teach-err" role="alert">${E(errText(S.err))}</p>`;
    if (S.solve) h += solveHtml();
    h += `<form class="teach-box" id="teach-ask-form"><label for="teach-ask">${E(T("ask", "Ask Dost about this topic"))}</label>
      <textarea id="teach-ask" rows="2" maxlength="${LIM.msg}" autocomplete="off">${E(S.ask)}</textarea>
      <p class="teach-row"><button type="submit" id="teach-ask-send" class="btn"${S.busy ? ' aria-disabled="true"' : ""}>${E(T("send", "Ask"))}</button>
      ${anyA ? btn("mknotes", "📝 " + E(T("b.notes", "Make notes from this chat"))) : ""} ${S.turns.length ? btn("reset", E(T("b.reset", "Start a new chat"))) : ""}</p></form>`;
    return h;
  }
  function notesHtml() {
    const ns = readNotes(), K = self.DD_KIT;
    if (!ns.length) return `<p class="meta">${E(T("n.none", "No notes yet. Tap “Save to Notes” under any answer, or “Make notes from this chat”."))}</p>`;
    return `<p class="meta">🔒 ${E(T("n.private", "Notes are saved on this phone only ({n} of {max}).", { n: ns.length, max: LIM.notes }))}</p>
      <div id="teach-notes-print"><p class="teach-ai">🤖 ${E(T("n.ai", "These notes were written with AI help: check them against your NCERT book."))}</p><ol class="teach-notes">${ns.map(n => `<li><details><summary><b>${E(n.title)}</b> <small class="meta">${E(SUB[n.sub] || "")}${n.at ? " · " + E(DD.fmt(n.at)) : ""}</small></summary>
        <p class="teach-say">${E(n.body)}</p>${n.tcheck ? `<p class="teach-ai">⚠️ ${E(T("dbl", "We're double-checking this topic. Read the NCERT chapter too."))}</p>` : ""}<p><button type="button" class="btn" data-dd="teach-ndel" data-teach-id="${E(n.id)}" aria-label="${E(T("n.delq", "Delete note: {t}", { t: n.title }))}">🗑 ${E(T("n.del", "Delete"))}</button></p></details></li>`).join("")}</ol></div>
      <p class="teach-row">${K && typeof K.printButton === "function" ? K.printButton("teach-notes-print", T("n.ptitle", "My Dost Teacher notes")) : ""} <button type="button" class="btn" data-dd="teach-nclear">${E(T("n.clear", "Delete all notes"))}</button></p>`;
  }
  function html() {
    const g = G(), ld = S.sub ? LD[`guides/${S.sub}.js`] : "", tp = topic(), nn = readNotes().length;
    let h = `<div class="teach"><p class="meta">${E(T("intro", "Learn a topic with Dost: it explains from our checked topic notes, asks you questions and gives hints step by step. AI can make mistakes, so always check your NCERT book."))}</p>
      <p class="meta" id="teach-sub-l">${E(T("subject", "Subject"))}</p>
      <div class="chips2" role="group" aria-labelledby="teach-sub-l">${SUBJECTS.map(([id, n]) => chip(`data-dd="teach-sub" data-teach-sub="${id}"`, T("sub." + id, n), S.sub === id)).join("")}</div>`;
    if (S.sub && !g) {
      h += ld === "fail" ? `<p class="meta">${E(T("fail", "Couldn't load the topics right now. Check your internet and try again."))}</p><button type="button" class="btn" data-dd="teach-retry">${E(T("retry", "Try again"))}</button>`
        : `<p class="meta">${E(T("loading", "Loading topics…"))}</p>`;
    } else if (g) {
      const cs = list(), c = chapter();
      h += `<p><label for="teach-ch">${E(T("chapter", "Chapter"))}</label><select id="teach-ch" data-teach="ch"><option value="">${E(T("pickch", "Pick a chapter"))}</option>${cs.map(x => `<option value="${x.ch}"${S.ch === x.ch ? " selected" : ""}>${E(chName(x))}</option>`).join("")}</select></p>`;
      if (c) h += `<p><label for="teach-topic">${E(T("topic", "Topic"))}</label><select id="teach-topic" data-teach="topic"><option value="">${E(T("picktopic", "Pick a topic"))}</option>${c.topics.map(x => `<option value="${E(x.name)}"${S.tname === x.name ? " selected" : ""}>${E(x.name)}</option>`).join("")}</select></p>`;
    }
    h += `<p class="meta" id="teach-lang-l">${E(T("lang", "Dost answers in"))}</p><div class="chips2" role="group" aria-labelledby="teach-lang-l">${chip(`data-dd="teach-lang" data-teach-lang="en"`, "English", S.lang === "en", S.busy)}${chip(`data-dd="teach-lang" data-teach-lang="hi"`, "हिंदी", S.lang === "hi", S.busy)}</div>
      <div class="chips2 teach-tabs" role="group" aria-label="${E(T("tabs", "Teacher sections"))}">${chip(`data-dd="teach-tab" data-teach-tab="chat"`, "💬 " + T("t.chat", "Chat"), S.tab === "chat")}${chip(`data-dd="teach-tab" data-teach-tab="notes"`, "📝 " + T("t.notes", "Notes") + (nn ? ` (${nn})` : ""), S.tab === "notes")}</div>
      <div id="teach-live" class="teach-vh" role="status" aria-live="polite"></div>
      ${S.tab === "notes" ? notesHtml() : chatHtml(tp)}
      <p class="meta">${E(T("privacy", "What you type is sent to an outside AI service to answer you. Deadline Dost does not save it; only notes you save stay, on this phone. Don't type your name, phone number or other personal details."))}</p></div>`;
    return h;
  }

  /* ---------- actions ---------- */
  const FREE = new Set(["tab", "say", "save", "ndel", "nclear", "opt"]); // safe while an answer is on its way
  const one = (name, fn) => DD.on("teach-" + name, (el, ev) => { if (S.busy && !FREE.has(name)) return; fn(el, ev); });
  const tpName = () => (topic() || {}).name || "";
  one("sub", el => { const id = el.getAttribute("data-teach-sub"); if (!isSub(id) || S.busy) return; if (S.sub !== id) { S.sub = id; S.ch = null; S.tname = ""; resetChat(); savePref(); } need(id); DD.render(); });
  one("retry", () => { const s = S.sub; if (!s) return; [`guides/${s}.js`, `boards/${s}.js`].forEach(f => { if (LD[f] === "fail") delete LD[f]; }); need(s); DD.render(); });
  one("lang", el => { const l = el.getAttribute("data-teach-lang"); if ((l === "en" || l === "hi") && !S.busy) { S.lang = l; savePref(); DD.render(); } });
  one("tab", el => { const t = el.getAttribute("data-teach-tab"); if (t === "chat" || t === "notes") { S.tab = t; DD.render(); } });
  one("explain", () => send("explain", `Teach me this topic: ${tpName()}`, T("u.explain", "Teach me this")));
  one("check", () => { S.round = { n: 0, right: 0 }; send("check", `Check my understanding of ${tpName()}. Ask me one multiple-choice question.`, T("u.check", "Check me")); });
  one("next", () => {
    const R = S.round, a = R && S.turns[R.cur]; if (!R || R.n >= LIM.checks) return;
    const res = a && a.check && a.chosen >= 0 ? `I picked ${L(a.chosen)}) ${a.check.options[a.chosen]}, which was ${a.chosen === a.check.answer ? "right" : "wrong"}. ` : "";
    send("check", res + "Ask me the next question.", T("u.next", "Next question"));
  });
  one("stop", () => { const R = S.round; if (R) { R.cur = -1; DD.toast(T("c.end", "Round done: {r} of {n} right.", { r: R.right, n: R.n })); } S.round = null; DD.render(); });
  one("opt", el => {
    const i = +el.getAttribute("data-teach-i"), k = +el.getAttribute("data-teach-o"), a = S.turns[i];
    if (!a || !a.check || a.chosen >= 0 || !(k >= 0 && k <= 3)) return;
    a.chosen = k; const right = k === a.check.answer;
    if (S.round && S.round.cur === i && right) S.round.right++;
    DD.render();
    const f = document.getElementById("teach-fb-" + i); if (f) f.focus(); // the feedback is read out from here
  });
  one("solve", () => { if (!S.solve) S.solve = { problem: "", draft: "", hints: 0, tried: false, full: false, attempt: "" }; else if (!S.solve.problem) S.solve = null; DD.render(); const f = document.getElementById("teach-problem"); if (f) f.focus(); });
  one("solve-close", () => { S.solve = null; DD.render(); });
  one("solve-new", () => { S.solve = { problem: "", draft: "", hints: 0, tried: false, full: false, attempt: "" }; DD.render(); const f = document.getElementById("teach-problem"); if (f) f.focus(); });
  // Every solve message repeats the problem, so it is still there when older turns drop out of the last 6.
  const solveMsg = tail => `Problem: ${S.solve.problem}\n${tail}`;
  const TRY_TAIL = "\nTell me if I'm on the right track and give the next step only.";
  const tryRoom = () => S.solve && S.solve.problem ? Math.max(40, LIM.msg - solveMsg("My try: " + TRY_TAIL).length) : 0;
  one("hint", () => { const s = S.solve; if (!s || !s.problem || s.hints >= 3) return;
    send("solve", solveMsg(`Give me hint ${s.hints + 1} of 3 only. Don't solve it.`), T("u.hint", "Hint {n} please", { n: s.hints + 1 }), s.hints, { hintStep: 1 }); });
  one("full", () => { const s = S.solve; if (!s || !s.problem || !(s.hints >= 3 || s.tried)) return;
    send("solve", solveMsg("I've tried. Show me the full worked solution."), T("u.full", "Show the full solution"), 3); });
  one("save", el => { saveNote(+el.getAttribute("data-teach-i")); DD.render(); });
  one("mknotes", () => send("notes", "Make short revision notes from this chat.", T("u.notes", "Make notes from this chat")));
  one("reset", () => { resetChat(); DD.render(); });
  one("say", el => say(+el.getAttribute("data-teach-i")));
  one("ndel", el => { if (typeof confirm === "function" && !confirm(T("n.delask", "Delete this note?"))) return; DD.set(NOTES_KEY, notesDel(readNotes(), el.getAttribute("data-teach-id"))); S.turns.forEach(a => { if (a.saved === el.getAttribute("data-teach-id")) a.saved = ""; }); DD.render(); notesFocus(); });
  one("nclear", () => { if (typeof confirm === "function" && !confirm(T("n.clearask", "Delete all your notes from this phone? This can't be undone."))) return; DD.set(NOTES_KEY, []); S.turns.forEach(a => { a.saved = ""; }); DD.toast(T("n.cleared", "Notes deleted from this phone.")); DD.render(); notesFocus(); });
  // The deleted note's button is gone: put focus back on the Notes tab button.
  function notesFocus() { const b = document.querySelector('[data-dd="teach-tab"][data-teach-tab="notes"]'); if (b) b.focus(); }

  function after(root) {
    const det = root.closest && root.closest("details");
    if (det) { if (det.open && S.sub) need(S.sub); det.addEventListener("toggle", () => { if (det.open && S.sub) need(S.sub); }); }
    root.querySelectorAll("select[data-teach]").forEach(el => el.addEventListener("change", () => {
      if (S.busy) return;
      if (el.dataset.teach === "ch") { S.ch = el.value === "" ? null : +el.value; S.tname = ""; }
      else S.tname = el.value;
      resetChat(); savePref(); DD.render();
    }));
    const keep = (id, fn) => { const el = root.querySelector("#" + id); if (el) el.addEventListener("input", () => fn(el.value)); };
    keep("teach-ask", v => { S.ask = v; });
    keep("teach-problem", v => { if (S.solve) S.solve.draft = v; });
    keep("teach-try", v => { if (S.solve) S.solve.attempt = v; });
    const form = (id, fn) => { const f = root.querySelector("#" + id); if (f) f.addEventListener("submit", e => { e.preventDefault(); fn(); }); };
    form("teach-ask-form", () => { const q = S.ask.trim(); if (!q || gate(q, q, "teach-ask") || S.busy) return; S.ask = ""; send("explain", q, q, 0, { restore: q, box: "teach-ask" }); });
    form("teach-solve-form", () => { const s = S.solve, p = clip(s && s.draft, LIM.problem); if (!s || !p || gate(p, T("u.problem", "Problem: {p}", { p }), "teach-problem") || S.busy) return;
      s.problem = p; s.hints = 0; s.tried = false; s.full = false;
      send("solve", solveMsg("Help me solve this step by step. Give me hint 1 of 3 only. Don't solve it."), T("u.problem", "Problem: {p}", { p }), 0, { hintStep: 1, box: "teach-problem" }); });
    form("teach-try-form", () => { const s = S.solve, t = str(s && s.attempt).trim(); if (!s || !s.problem || !t || gate(t, T("u.try", "My try: {t}", { t: clip(t, 200) }), "teach-try") || S.busy) return; // the box empties only when the answer arrives
      send("solve", solveMsg(`My try: ${clip(t, tryRoom())}${TRY_TAIL}`), T("u.try", "My try: {t}", { t: clip(t, 200) }), Math.min(2, s.hints), { tried: 1, hintStep: s.hints < 3 ? 1 : 0, box: "teach-try" }); }); // a try gets the NEXT rung, and counts as a hint step
  }

  /* ---------- styles (own small sheet, existing CSS variables; hover only for mouse) ---------- */
  if (typeof document !== "undefined" && !document.getElementById("teach-css")) {
    const st = document.createElement("style"); st.id = "teach-css";
    st.textContent = `.teach{max-width:100%;overflow-wrap:anywhere}.teach select,.teach textarea{display:block;width:100%;max-width:100%;box-sizing:border-box;min-height:44px;font:inherit;font-size:16px;color:var(--ink);background:var(--card);border:1.5px solid var(--ctl);border-radius:8px;padding:8px}
.teach label{display:inline-block;margin:6px 0 4px;font-weight:600}.teach .chip,.teach .btn{min-height:44px;max-width:100%;white-space:normal;text-align:left}
.teach-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0}
.teach-log{list-style:none;padding:0;margin:10px 0}.teach-log>li{margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card)}
.teach-log>li.me{background:transparent;border-style:dashed;margin-left:12%}.teach-log>li:focus{outline:2px solid var(--act);outline-offset:2px}
.teach-who{display:block;font-size:13px;font-weight:700;color:var(--mute)}.teach-say{white-space:pre-wrap;margin:4px 0}
.teach-ai{font-size:13px;color:var(--mute);margin:4px 0}.teach-tag{display:inline-block;font-weight:600;border:1px solid var(--ctl);border-radius:6px;padding:0 6px;margin-left:4px}
.teach-vid .btn{gap:8px;align-items:flex-start}.teach-num{font-family:var(--mono,monospace);margin:6px 0}
.teach-opts{list-style:none;padding:0;margin:6px 0;display:grid;gap:6px}.teach-opts .btn{width:100%}.teach-opt.ok{border-color:var(--o);border-width:2px}.teach-opt.no{border-style:dashed}
.teach-mark{display:block;font-size:13px;font-weight:700}.teach-opts .btn:disabled{opacity:1;cursor:default}.teach-qt:focus,.teach-fb:focus{outline:2px solid var(--act);outline-offset:2px}
.teach-safe{border:2px solid var(--pinkink)!important}.teach-err{border-left:4px solid var(--urg);padding:6px 10px;margin:8px 0}
.teach-box{margin:10px 0;padding:10px 0;border-top:1px solid var(--line)}.teach-notes{padding-left:20px}.teach-notes summary{min-height:44px;cursor:pointer;padding:8px 0}
.teach-vh{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (hover:hover) and (pointer:fine){.teach-opts .btn:not(:disabled):hover,.teach-notes summary:hover{background:var(--hov)}}`;
    document.head.appendChild(st);
  }

  DD.section("study", { id: "teach", title: T("title", "📘 Dost Teacher"), order: 20, gated: "teach", html, after });
})();
