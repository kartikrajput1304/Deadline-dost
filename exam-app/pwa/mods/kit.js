/* Deadline Dost kit: shared building blocks for new features (FEATURE-PLAN-2 Phase 0, blocks F1-F6).
   MODS group: "boot" (also precached in sw.js). Contract: design/MODULE-CONTRACT.md. Sets self.DD_KIT.
   Modules load in any order, so read self.DD_KIT inside html(), after() and handlers (or after
   DD.load("mods/kit.js")), never at the top level of another module.
   The pure part (ics, gates, key and field rules) runs without DD or a browser, so tools/make_pages.mjs and
   tools/test_kit.mjs load this same file in node:vm.
   Storage: only keys the calling module names (ea-*), only on this phone, never sent anywhere. */
(() => {
  const root = typeof self !== "undefined" ? self : globalThis;
  const KEY = /^ea-[a-z0-9-]{1,30}$/;
  const ID = /^[a-z0-9-]{1,40}$/;
  const isDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && (() => {
    const [y, m, d] = v.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  })();
  const pad = n => String(n).padStart(2, "0");
  const addDays = (s, n) => { const [y, m, d] = s.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d + n)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };

  /* ---------- F5 calendar tools (pure) ---------- */
  const icsDay = s => s.replace(/-/g, "");
  const icsText = s => String(s).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
  // UTF-8 bytes of one character (no TextEncoder, so it also runs in a bare node:vm context).
  const bytes = ch => { const c = ch.codePointAt(0); return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; };
  // Fold lines at 75 bytes, never splitting a character (RFC 5545 3.1).
  const fold = l => { const out = []; let cur = "", n = 0; for (const ch of l) { const b = bytes(ch); if (n + b > 74) { out.push(cur); cur = " "; n = 1; } cur += ch; n += b; } out.push(cur); return out.join("\r\n"); };
  // Alarm triggers relative to the event start: "-P3D" (3 days before), "-PT3H" (9 pm the evening before an all-day
  // event), "PT7H" (7 am on the day of an all-day event), "-PT30M".
  const alarmOk = t => typeof t === "string" && /^-?P(?:\d{1,2}W|\d{1,3}D(?:T\d{1,2}H(?:\d{1,2}M)?|T\d{1,2}M)?|T\d{1,2}H(?:\d{1,2}M)?|T\d{1,3}M)$/.test(t);
  const ALARMS_MAX = 5;
  const time = s => typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  const stampOf = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  // One event. day: "YYYY-MM-DD"; end: last day (all-day, inclusive) ; at: "HH:MM" local time (then mins long).
  function event(o) {
    if (!o || !isDate(o.day) || !o.uid || !o.sum) return null;
    const alarms = [...new Set((Array.isArray(o.alarms) ? o.alarms : []).filter(alarmOk))].slice(0, ALARMS_MAX);
    const ev = { uid: String(o.uid).replace(/[^\w.@-]/g, "").slice(0, 120), day: o.day, sum: String(o.sum).slice(0, 200), desc: String(o.desc || "").slice(0, 600), alarms };
    if (time(o.at)) {
      const mins = Math.min(Math.max(Number(o.mins) || 60, 5), 24 * 60);
      const [h, m] = o.at.split(":").map(Number), [y, mo, d] = o.day.split("-").map(Number);
      const s = new Date(Date.UTC(y, mo - 1, d, h, m)), e = new Date(s.getTime() + mins * 60000);
      const f = t => `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}00`;
      ev.start = f(s); ev.endT = f(e); // floating local time: rings at that clock time on the phone
    } else ev.end = addDays(isDate(o.end) && o.end >= o.day ? o.end : o.day, 1);
    return ev;
  }
  function file(list, opt = {}) {
    const stamp = typeof opt.stamp === "string" && /^\d{8}T\d{6}Z$/.test(opt.stamp) ? opt.stamp : stampOf(new Date());
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Deadline Dost//Exam dates//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    if (opt.name) L.push(`X-WR-CALNAME:${icsText(String(opt.name).slice(0, 80))}`);
    if (opt.refresh) L.push("REFRESH-INTERVAL;VALUE=DURATION:P1D", "X-PUBLISHED-TTL:P1D");
    for (const v of list || []) {
      if (!v || !v.uid) continue;
      L.push("BEGIN:VEVENT", `UID:${v.uid}`, `DTSTAMP:${stamp}`);
      if (v.start) L.push(`DTSTART:${v.start}`, `DTEND:${v.endT}`);
      else L.push(`DTSTART;VALUE=DATE:${icsDay(v.day)}`, `DTEND;VALUE=DATE:${icsDay(v.end)}`);
      L.push(`SUMMARY:${icsText(v.sum)}`);
      if (v.desc) L.push(`DESCRIPTION:${icsText(v.desc)}`);
      for (const t of v.alarms || []) L.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(v.sum)}`, `TRIGGER:${t}`, "END:VALARM");
      L.push("END:VEVENT");
    }
    L.push("END:VCALENDAR");
    return L.map(fold).join("\r\n") + "\r\n";
  }
  const ST = { o: "Official", r: "Reported" };
  const KINDS = [["form", "Form"], ["exam", "Exam"], ["admit", "Admit card"], ["result", "Result"], ["corr", "Correction window"], ["akey", "Answer key"], ["recheck", "Re-check window"], ["supp", "Supplementary exam"], ["counsel", "Counselling round"], ["schol", "Scholarship"]]; // same as index.html
  const kindLabel = k => (KINDS.find(([p]) => String(k).startsWith(p)) || [0, "Notice"])[1];
  // Calendar events for one exam: Official and Reported dates only (Expected days would look fixed in a calendar).
  // evs: [{k, a, b, t, s}] as DD.events(x) gives. opt.today: drop windows that ended before it (omit to keep all).
  // opt.alarms: triggers for deadlines (default 3 days and 1 day before, as the app's own export).
  function examEvents(x, evs, opt = {}) {
    const out = [], url = typeof x.u === "string" && x.u.startsWith("https://") ? x.u : "";
    const alarms = Array.isArray(opt.alarms) ? opt.alarms : ["-P3D", "-P1D"];
    for (const e of evs || []) {
      if (!e || !isDate(e.a) || !ST[e.s]) continue;
      const last = isDate(e.b) && e.b >= e.a ? e.b : e.a;
      if (opt.today && last < opt.today) continue;
      const add = (day, end, what, alarm) => { const v = event({ uid: `${x.id}-${e.k}-${what.replace(/\W+/g, "")}-${icsDay(day)}@deadlinedost`, day, end, alarms: alarm ? alarms : [],
        sum: `${x.n}: ${what} (${ST[e.s]})`, desc: `${e.t}. ${ST[e.s]} date: confirm on the official website.${url ? " " + url : ""} Via Deadline Dost.` }); if (v) out.push(v); };
      if (String(e.k).startsWith("form")) { if (!opt.today || e.a >= opt.today) add(e.a, e.a, "form opens", false); if (isDate(e.b)) add(e.b, e.b, "form closes", true); }
      else add(e.a, last, kindLabel(e.k).toLowerCase(), true);
    }
    return out;
  }
  // A single dated reminder the student sets (e.g. "download the confirmation page"). Default alarm: 9 am that day.
  function reminder(o) {
    if (!o || !ID.test(String(o.id || "")) || !isDate(o.day) || !String(o.title || "").trim()) return null;
    return event({ uid: `rem-${o.id}-${icsDay(o.day)}@deadlinedost`, day: o.day, at: o.at, mins: o.mins, sum: String(o.title).trim(), desc: o.note ? `${o.note} Via Deadline Dost.` : "Via Deadline Dost.",
      alarms: Array.isArray(o.alarms) ? o.alarms : [time(o.at) ? "PT0M" : "PT9H"] });
  }

  /* ---------- F6 review gates: one flag per reviewed feature ---------- */
  // Turn on with ?flags=a,b (this REPLACES the saved list: list every flag you want on). Saved in ea-flags.
  // Reviewer kinds: mh = counsellor or psychologist; law = lawyer or CA; safe = someone who knows the official
  // reporting routes; tr = fluent translator; data = person who checks figures against official PDFs;
  // board = board and exam rules check; privacy = privacy review; career = career counsellor; copy = copyright check.
  // fNNN flags: ideas from design/FEATURE-IDEAS-2.md marked R in FEATURE-PLAN-2.md. The reviewer for each is a
  // proposal (the plan names reviewer kinds per area, not per idea). Mirror: design/REVIEW-LOG.md.
  const REVIEWERS = { mh: "Counsellor or psychologist", law: "Lawyer or CA", safe: "Someone who knows the official reporting routes",
    tr: "Fluent translator", data: "Checks figures against official PDFs", board: "Board and exam rules check", privacy: "Privacy review",
    career: "Career counsellor", copy: "Copyright and licence check", wording: "Wording, data accuracy and privacy",
    ai: "Security review of the AI endpoint, minors-safety review of the prompt, legal review of the AI provider terms" };
  const G = (name, rev, what) => [name, Object.freeze({ rev, what })];
  const GATES = Object.freeze(Object.fromEntries([
    // in use before Phase 0 (MODULE-CONTRACT.md)
    G("money", "data", "Scholarship finder, loans, cost calculator, refund and fee-waiver explainers"),
    G("calm", "mh", "Calm space"), G("quiz", "career", "Interest quiz"), G("photo", "privacy", "Photo and signature checker"),
    G("mock", "copy", "Timed mocks"), G("predictor", "wording", "College predictor and compare"), G("planb", "board", "NIOS / repeat / drop-year / compartment guides"),
    // Phase 1: safety and fraud
    G("f120", "safe", "Is this message real? check"), G("f121", "safe", "Official-link checker"), G("f149", "safe", "Fake-university search offline"),
    G("f139", "safe", "Spam admission calls: what to do"), G("f122", "safe", "Where to report a scam"), G("f123", "safe", "Scholarship and loan scam warning"),
    G("f176", "safe", "Fraud warning for parents"), G("f195", "safe", "Part-time work: safe or scam"), G("f140", "mh", "Help reply in the search box"),
    // Phase 2: results and admission
    G("f153", "board", "Plan B with forms open today"), G("f129", "mh", "Result-day plan card"), G("f144", "data", "Counselling status tracker"),
    G("f145", "data", "Choice-list builder"), G("f177", "law", "Answer-key challenge cost"), G("f124", "law", "Admission-cancellation refund card and reminder"),
    G("f148", "law", "Leaving one seat for another"), G("f150", "board", "Compartment and entrance eligibility"), G("f154", "board", "Second-chance exam calendar"),
    // Phase 3: exam day
    G("f135", "safe", "Safe travel to the exam"), G("f102", "privacy", "Exam-centre trip planner"),
    // Phase 4: study tools
    G("f142", "mh", "Pressure-free planner check"), G("f113", "mh", "Low-energy study list"), G("f112", "mh", "Attempt history for repeaters"),
    G("f151", "mh", "Drop-year month plan with attempts left"),
    // Phase 5: forms and money
    G("f116", "privacy", "Application numbers list"), G("f115", "privacy", "Same on every form card"), G("f117", "law", "Payment proof tracker"),
    G("f118", "law", "Fees month by month"), G("f126", "law", "Certificate renewal reminders"), G("f127", "law", "Bank-account readiness for scholarships"),
    G("f128", "law", "First-year money diary"), G("f125", "law", "Coaching before-you-pay checklist"),
    // Phase 6: wellbeing and rights
    G("f133", "safe", "Anti-ragging quick help"), G("f130", "mh", "Manodarpan beside Tele-MANAS"), G("f131", "mh", "My trusted people"),
    G("f179", "mh", "Talking about results: parent card"), G("f137", "mh", "Talking to parents: starter lines"), G("f132", "law", "Know your rights at coaching"),
    G("f134", "safe", "Safe-stay checklist for hostels and PGs"), G("f138", "safe", "Online safety basics"), G("f184", "safe", "Help contacts for schools"),
    G("f141", "law", "Disability support guide and exam fact row"),
    // Phase 7: language and access
    G("f155", "tr", "Bilingual term list"), G("f157", "tr", "First regional languages for the top screens"),
    // Phase 8: parents, schools and sharing
    G("f175", "data", "Counselling week checklist for parents"), G("f178", "board", "Attendance warning for parents"), G("f171", "privacy", "Shared-phone profiles"),
    // Phase 9: careers and life after 12th
    G("f190", "data", "Job difficulty line on each career"), G("f186", "data", "Apprenticeship explainer"), G("f187", "data", "Government internship schemes"),
    G("f191", "board", "Add a subject through NIOS"), G("f192", "data", "APAAR and credits explained"), G("f199", "safe", "Moving-city first week"),
    G("f194", "law", "Turning-18 admin list"), G("f198", "privacy", "Year in review"),
    // Tuition centres (design/TUITION-CENTRES-PLAN.md, stage 1)
    G("centres", "law", "Tuition centres directory, videos, notes, practice questions and result summaries"),
    // Dost Teacher (design/AI-TUTOR-RESEARCH.md, Phase 1); the server side is also off until TEACH_ENABLED=1
    G("teach", "ai", "Dost Teacher: AI tutor with explain, check me, hint ladder and notes"),
  ]));
  const gateOk = f => typeof f === "string" && Object.prototype.hasOwnProperty.call(GATES, f);

  /* ---------- F2 / F1 rules (pure) ---------- */
  // Never store secrets: a field whose id or label looks like one is refused.
  const SECRET = /pass\s*-?word|passwd|\bpwd\b|\botp\b|one[\s-]*time[\s-]*(pass|code)|\bpin\b(?!\s*-?code)|m-?pin|upi[\s-]*pin|\bcvv\b|\bcvc\b|secret|security\s*code|card\s*number|aadhaar\s*number/i;
  const FIELD_TYPES = new Set(["text", "date", "number", "note"]);
  function fieldOk(f) {
    if (!f || !/^[a-z0-9-]{1,30}$/.test(String(f.id || "")) || !String(f.label || "").trim()) return false;
    if (f.type && !FIELD_TYPES.has(f.type)) return false; // "password" and anything else is refused
    return !SECRET.test(f.id.replace(/-/g, " ")) && !SECRET.test(String(f.label));
  }
  const clean = (f, v) => {
    if (v == null) return "";
    let s = String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "");
    if (f.type !== "note") s = s.replace(/[\r\n]+/g, " ");
    s = s.slice(0, Math.min(Math.max(Number(f.max) || 120, 1), f.type === "note" ? 1000 : 200));
    if (f.type === "date") return isDate(s) ? s : "";
    if (f.type === "number") return /^-?\d{1,12}(\.\d{1,2})?$/.test(s.trim()) ? s.trim() : "";
    return s;
  };

  /* ---------- F3 exam facts (fields; values live in mods/exam-info-data.js as self.DD_EXAMINFO) ---------- */
  const INFO_FIELDS = Object.freeze({
    helpdesk: "Official helpdesk", dress: "What to wear", banned: "Items not allowed", report: "Reporting time",
    langs: "Paper languages", hindi: "Paper in Hindi", result: "Result website", akeyFee: "Answer-key challenge fee",
    akeyRefund: "Is the challenge fee refunded?", domains: "Official websites",
  });

  const K = {
    v: 1, isDate, addDays, keyOk: k => typeof k === "string" && KEY.test(k),
    ics: { text: icsText, fold, alarmOk, event, file, examEvents, reminder, ALARMS_MAX },
    GATES, REVIEWERS, gateOk, fieldOk, clean, SECRET, INFO_FIELDS,
  };
  root.DD_KIT = K;

  /* ===================== browser part (needs self.DD) ===================== */
  const DD = root.DD;
  if (!DD) return;
  const T = (k, fb, vars) => DD.t("kit." + k, fb, vars);
  const esc = s => DD.esc(String(s == null ? "" : s));
  const hasLS = () => { try { return typeof localStorage !== "undefined" && !!localStorage; } catch { return false; } };

  // ---- storage: every key a kit block uses is registered, so clearAll() (and a future "Clear my data") reaches it.
  // Keys that hold data are also listed in ea-kit-keys on the phone, so a store whose module has not loaded in this
  // session (Guide and Study modules load lazily) is still cleared.
  const INDEX = "ea-kit-keys";
  const KEYS = new Set();
  const own = key => { if (!K.keyOk(key) || key === INDEX) return false; KEYS.add(key); return true; };
  const saved = () => { const v = DD.get(INDEX, []); return Array.isArray(v) ? v.filter(k => K.keyOk(k) && k !== INDEX) : []; };
  const save = (key, value) => { DD.set(key, value); const s = saved(); if (!s.includes(key)) DD.set(INDEX, [...s, key]); };
  const readObj = key => { const v = DD.get(key, null); return v && typeof v === "object" && !Array.isArray(v) ? v : null; };
  // Removes the key itself (DD has no remove; a stored null would still sit on the phone).
  function remove(key) {
    if (!K.keyOk(key)) return;
    if (hasLS()) { try { localStorage.removeItem(key); return; } catch {} }
    DD.set(key, null);
  }
  K.keys = () => [...new Set([...KEYS, ...saved()])];
  K.remove = remove;
  K.clearAll = () => { for (const k of K.keys()) remove(k); remove(INDEX); };

  // ---- F1 tick-list card ----
  // K.ticks({ id, key: "ea-…", title, intro?, items: [{ id, label, note? }], print?: true })
  //   → { html(), done(), total, reset() }. Ticks are saved as { itemId: "YYYY-MM-DD" }.
  const LISTS = {};
  function ticks(def) {
    if (!def || !ID.test(String(def.id || "")) || !own(def.key) || !Array.isArray(def.items)) { console.error("kit.ticks: bad definition", def && def.id); return null; }
    const items = def.items.filter(i => i && /^[a-z0-9-]{1,40}$/.test(String(i.id || "")) && String(i.label || "").trim());
    const ids = new Set(items.map(i => i.id));
    const get = () => { const v = readObj(def.key) || {}, out = {}; for (const k of Object.keys(v)) if (ids.has(k) && (isDate(v[k]) || v[k] === true)) out[k] = v[k]; return out; };
    const api = {
      id: def.id, key: def.key, total: items.length, get,
      done: () => Object.keys(get()).length,
      set(itemId, on) { if (!ids.has(itemId)) return; const t = get(); if (on) t[itemId] = DD.TODAY; else delete t[itemId]; if (Object.keys(t).length) save(def.key, t); else remove(def.key); },
      reset() { remove(def.key); },
      html() {
        const t = get(), n = Object.keys(t).length, dom = `kit-l-${def.id}`;
        return `<div class="kit-list" id="${esc(dom)}" data-kit-list="${esc(def.id)}">
          ${def.title ? `<h3 class="kit-h">${esc(def.title)}</h3>` : ""}${def.intro ? `<p class="meta">${esc(def.intro)}</p>` : ""}
          <p class="meta" aria-live="polite">${esc(T("ticks.count", "{n} of {total} done", { n, total: items.length }))}</p>
          ${items.map(i => `<label class="step"><input type="checkbox" id="kit-c-${esc(def.id)}-${esc(i.id)}" data-dd="kit-tick" data-kit-list="${esc(def.id)}" data-kit-item="${esc(i.id)}"${t[i.id] ? " checked" : ""}> ${esc(i.label)}${i.note ? ` <span class="meta">${esc(i.note)}</span>` : ""}</label>`).join("")}
          <p class="kit-bar noprint">${n ? `<button class="btn" data-dd="kit-reset" data-kit-list="${esc(def.id)}">${esc(T("ticks.reset", "Clear ticks"))}</button> ` : ""}${def.print ? printButton(dom) : ""}</p>
          <p class="meta noprint">🔒 ${esc(T("ticks.private", "Ticks are saved on this phone only."))}</p></div>`;
      },
    };
    LISTS[def.id] = api;
    return api;
  }
  K.ticks = ticks;
  DD.on("kit-tick", el => { const l = LISTS[el.getAttribute("data-kit-list")]; if (!l) return; l.set(el.getAttribute("data-kit-item"), !!el.checked); DD.render(); });
  DD.on("kit-reset", el => {
    const l = LISTS[el.getAttribute("data-kit-list")]; if (!l) return;
    if (typeof confirm === "function" && !confirm(T("ticks.ask", "Clear all the ticks in this list?"))) return;
    l.reset(); DD.toast(T("ticks.cleared", "Ticks cleared.")); DD.render();
  });

  // ---- F2 my-data store ----
  // K.mine({ id, key: "ea-…", title?, why?, fields: [{ id, label, type: "text"|"date"|"number"|"note", max? }] })
  //   → { html(), on(), values(), set(fieldId, value), clear() }.
  // Off by default: nothing is saved until the student taps "Save on this phone". Turning it off deletes the key.
  const STORES = {};
  function mine(def) {
    if (!def || !ID.test(String(def.id || "")) || !K.keyOk(def.key) || !Array.isArray(def.fields) || !def.fields.length) { console.error("kit.mine: bad definition", def && def.id); return null; }
    if (!def.fields.every(fieldOk)) { console.error("kit.mine: refused field (bad id/type, or looks like a password/OTP/PIN)", def.id); return null; }
    own(def.key);
    const F = Object.fromEntries(def.fields.map(f => [f.id, f]));
    const data = () => readObj(def.key);
    const api = {
      id: def.id, key: def.key, fields: def.fields,
      on: () => !!(data() && data().on === true),
      values() { const d = data(), out = {}; if (!d || d.on !== true || !d.v || typeof d.v !== "object") return out; for (const k of Object.keys(F)) { const c = clean(F[k], d.v[k]); if (c !== "") out[k] = c; } return out; },
      set(fid, value) { if (!F[fid] || !api.on()) return false; const v = api.values(), c = clean(F[fid], value); if (c === "") delete v[fid]; else v[fid] = c; save(def.key, { on: true, v }); return true; },
      start() { if (!api.on()) save(def.key, { on: true, v: {} }); },
      clear() { remove(def.key); },
      html() {
        const on = api.on(), v = api.values(), pre = `kit-f-${def.id}-`;
        const note = `<p class="meta">🔒 ${esc(T("mine.note", "On this phone only. Not sent anywhere, not in the link. Never type passwords or OTPs here."))}</p>`;
        if (!on) return `<div class="kit-mine" data-kit-store="${esc(def.id)}">${def.title ? `<h3 class="kit-h">${esc(def.title)}</h3>` : ""}${def.why ? `<p>${esc(def.why)}</p>` : ""}${note}
          <p><button class="btn" id="kit-on-${esc(def.id)}" data-dd="kit-mine-on" data-kit-store="${esc(def.id)}">${esc(T("mine.on", "Save on this phone"))}</button></p></div>`;
        const input = f => {
          const id = pre + f.id, val = esc(v[f.id] || ""), max = Math.min(Number(f.max) || 120, f.type === "note" ? 1000 : 200);
          const a = `id="${esc(id)}" data-kit-store="${esc(def.id)}" data-kit-field="${esc(f.id)}" autocomplete="off"`;
          return `<p><label for="${esc(id)}">${esc(f.label)}</label><br>${f.type === "note"
            ? `<textarea ${a} rows="3" maxlength="${max}">${val}</textarea>`
            : `<input ${a} type="${f.type === "date" ? "date" : "text"}"${f.type === "number" ? ` inputmode="decimal"` : ""} maxlength="${max}" value="${val}">`}</p>`;
        };
        return `<div class="kit-mine" data-kit-store="${esc(def.id)}">${def.title ? `<h3 class="kit-h">${esc(def.title)}</h3>` : ""}${note}
          ${def.fields.map(input).join("")}
          <p class="noprint"><button class="btn" data-dd="kit-mine-clear" data-kit-store="${esc(def.id)}">${esc(T("mine.clear", "Delete and stop saving"))}</button></p></div>`;
      },
    };
    STORES[def.id] = api;
    return api;
  }
  K.mine = mine;
  DD.on("kit-mine-on", el => { const s = STORES[el.getAttribute("data-kit-store")]; if (!s) return; s.start(); DD.render(); });
  DD.on("kit-mine-clear", el => {
    const s = STORES[el.getAttribute("data-kit-store")]; if (!s) return;
    if (typeof confirm === "function" && !confirm(T("mine.ask", "Delete what you saved here from this phone? This can't be undone."))) return;
    s.clear(); DD.toast(T("mine.cleared", "Deleted from this phone.")); DD.render();
  });
  if (typeof document !== "undefined" && document.addEventListener) {
    const save = ev => { const el = ev.target; if (!el || !el.getAttribute || !el.getAttribute("data-kit-field")) return; const s = STORES[el.getAttribute("data-kit-store")]; if (s) s.set(el.getAttribute("data-kit-field"), el.value); };
    document.addEventListener("input", save); document.addEventListener("change", save); // saved as typed; no redraw, so typing isn't interrupted
  }

  // ---- F4 print layout: one A4 stylesheet + "Print / save as PDF" ----
  const CSS = `#kit-print{display:none}
@media print{@page{size:A4;margin:14mm}
html.kit-printing body>*:not(#kit-print){display:none!important}
html.kit-printing #kit-print{display:block!important;color:#000;background:#fff;font:11.5pt/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#kit-print h1{font-size:17pt;margin:0 0 4pt}#kit-print h2,#kit-print h3{font-size:13pt;margin:12pt 0 4pt;break-after:avoid}
#kit-print .noprint,#kit-print button,#kit-print [data-dd]:not(input){display:none!important}
#kit-print a{color:#000}#kit-print a[href^="https://"]::after{content:" (" attr(href) ")";font-size:9pt;word-break:break-all}
#kit-print li,#kit-print tr,#kit-print label{break-inside:avoid}#kit-print summary{list-style:none}#kit-print summary::-webkit-details-marker{display:none}
#kit-print *{color:#000!important;background:transparent!important;border-color:#000!important;box-shadow:none!important;text-shadow:none!important}
#kit-print .kit-pfoot{margin-top:14pt;font-size:9pt;border-top:1px solid #000;padding-top:4pt}}`;
  let styled = false;
  const style = () => { if (styled || typeof document === "undefined") return; const s = document.createElement("style"); s.id = "kit-print-css"; s.textContent = CSS; document.head.appendChild(s); styled = true; };
  function cleanup() { if (typeof document === "undefined") return; document.documentElement.classList.remove("kit-printing"); const p = document.getElementById("kit-print"); if (p) p.remove(); }
  // target: an element or an element id. Prints a copy with every <details> open, a title and a "check official" footer.
  function print(target, title) {
    if (typeof document === "undefined" || typeof window === "undefined" || typeof window.print !== "function") return false;
    const el = typeof target === "string" ? document.getElementById(target) : target;
    if (!el || !el.cloneNode) return false;
    style(); cleanup();
    const box = document.createElement("div"); box.id = "kit-print";
    if (title) { const h = document.createElement("h1"); h.textContent = String(title); box.appendChild(h); }
    const copy = el.cloneNode(true);
    copy.querySelectorAll("details").forEach(d => d.setAttribute("open", ""));
    copy.querySelectorAll("[id]").forEach(n => n.removeAttribute("id")); // no duplicate ids in the page
    box.appendChild(copy);
    const f = document.createElement("p"); f.className = "kit-pfoot";
    f.textContent = T("print.foot", "Printed from Deadline Dost on {d}. Dates and rules change: check the official website before you act.", { d: DD.fmt(DD.TODAY) });
    box.appendChild(f);
    document.body.appendChild(box);
    document.documentElement.classList.add("kit-printing");
    window.addEventListener("afterprint", cleanup, { once: true });
    window.print();
    return true;
  }
  function printButton(targetId, title) {
    return `<button class="btn" data-dd="kit-print" data-kit-target="${esc(targetId)}"${title ? ` data-kit-title="${esc(title)}"` : ""}>🖨️ ${esc(T("print.btn", "Print / save as PDF"))}</button>`;
  }
  K.print = print;
  K.printButton = printButton;
  DD.on("kit-print", el => { if (!print(el.getAttribute("data-kit-target"), el.getAttribute("data-kit-title") || "")) DD.toast(T("print.none", "Printing isn't available here. Try your browser's menu: Share → Print.")); });

  // ---- F5 in the browser: download a calendar file ----
  K.ics.download = (list, filename) => {
    const evs = (list || []).filter(Boolean);
    if (!evs.length || typeof document === "undefined" || typeof Blob === "undefined") { DD.toast(T("ics.none", "No dates to add yet.")); return false; }
    const name = /^[a-z0-9-]{1,60}\.ics$/.test(String(filename)) ? filename : "deadline-dost.ics";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([file(evs)], { type: "text/calendar" })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    DD.toast(T("ics.done", "Calendar file downloaded. Open it to add the reminder to your calendar."));
    return true;
  };

  // ---- F6 in the browser ----
  K.gate = f => gateOk(f) && DD.flag(f);

  // ---- F3 in the browser: exam facts, loaded on first use ----
  const INFO_SRC = "mods/exam-info-data.js";
  K.info = id => { const all = root.DD_EXAMINFO; return all && typeof all === "object" && all[id] && typeof all[id] === "object" ? all[id] : null; };
  K.infoLoad = () => DD.load(INFO_SRC);
  // One field as HTML through DD.fact ("Not on file yet" when missing). Booleans → Yes/No, lists → comma list.
  K.infoShow = (id, field) => {
    const x = K.info(id), f = x && x[field];
    const show = v => esc(v === true ? T("yes", "Yes") : v === false ? T("no", "No") : Array.isArray(v) ? v.join(", ") : typeof v === "number" && /Fee$/.test(field) ? "₹" + v.toLocaleString("en-IN") : v);
    return DD.fact(f && typeof f === "object" ? f : null, show);
  };
  K.infoLabel = field => T("info." + field, INFO_FIELDS[field] || field);
})();
