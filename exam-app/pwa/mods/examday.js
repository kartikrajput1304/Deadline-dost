/* Exam day (FEATURE-PLAN-2 Phase 3). MODS group: "boot" (two sections live in the exam sheet, which needs them at
   first paint; also precached in sw.js SHELL). Contract: design/MODULE-CONTRACT.md. Uses self.DD_KIT (mods/kit.js).
   Sections:
     guide, group "Exam day":
       examday-kit      101 Exam-day kit (tick list; F1 + F3 facts)
       examday-admit    104 Admit-card checker (tick list; helpdesk if something is wrong)
       examday-shift    105 My-shift countdown (shift date and time saved on this phone only if the student asks; F2)
       examday-alarms   107 Night-before alarms (.ics with two timed reminders; F5)
       examday-pct      108 Percentile explainer (NTA's own formula and worked example, JEE Main 2027 bulletin)
       examday-omr      103 OMR practice sheet (print; F4)
       examday-travel   135 Safe travel to the exam (tick list)                     gate f135
       examday-trip     102 Exam-centre trip planner (in memory only; maps link)    gate f102
     sheet (each exam's details):
       examday-help     119 Official helpdesk card (F3)
       examday-result   143 Result-day links (F3)
   Storage (this phone only, never sent): ea-exday-kit-<id>, ea-exday-adm-<id>, ea-exday-trv, ea-exday-ovn (ticks);
   ea-exday-sh-<id> (shift date and times, off until "Save on this phone"). The trip planner keeps nothing: what is
   typed stays in memory until the page closes. Nothing here calls the network; "Open in maps" is a plain link.
   Facts: self.DD_EXAMDAY.facts, each read on the official document in src on 2026-12-11 (PDF page in the comment).
   Checked by tools/check_facts.mjs. Tested by tools/test_examday.mjs. */
(() => {
  const CK = "2026-12-11";
  const SRC = {
    // JEE (Main) 2027 Information Bulletin, NTA, 24 Oct 2026 (same file as mods/exam-info-data.js).
    jm: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
    // NEET (UG) 2026 Information Bulletin, NTA (the 2027 bulletin is not out yet, so these are Reported).
    neet: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf",
    // Rail Madad (Indian Railways) home page: "139  For Security/Medical Assistance".
    rail: "https://railmadad.indianrailways.gov.in/madad/final/home.jsp",
  };
  const o = (v, src) => ({ v, st: "o", src, ck: CK });
  const r = (v, src) => ({ v, st: "r", src, ck: CK });
  const FACTS = {
    // Appendix IV, PDF page 63 (printed page 62): "100 X Number of candidates appeared in the 'Shift' with raw score EQUAL TO OR LESS than
    // the candidate. / The total number of the candidates who appeared in the 'Shift'".
    pctFormula: o("Percentile = 100 × (number of candidates in your shift with a raw score equal to or less than yours) ÷ (total number of candidates who appeared in your shift)", SRC.jm),
    pctDecimals: o(7, SRC.jm), // "calculated up to 7 decimal places to avoid the bunching effect and reduce ties"
    pctNote: o("The percentile of the total is not an average of the subject percentiles. A percentile is not the percentage of marks.", SRC.jm),
    pctTop: o("The highest raw score in each shift gets a percentile of 100.", SRC.jm),
    // Appendix IV, PDF page 65 (printed page 64): Day-2 Shift-1 with 41326 candidates; candidates A to E.
    pctExample: o({ shift: "Day-2 Shift-1", total: 41326, rows: [["A", 331, 41326, "100.0000000"], ["B", 121, 37244, "90.1224411"], ["C", 41, 20851, "50.4549194"], ["D", 25, 13102, "31.7040120"], ["E", -15, 456, "1.1034216"]] }, SRC.jm),
    // Note after 8.17, PDF page 32.
    jmDocs: o(["Printed admit card with the self-declaration (undertaking) filled in, on A4 paper",
      "2 extra passport-size photos, the same as on your form (one for the admit card, one for the attendance sheet)",
      "One original, valid photo ID (for example school ID, PAN, driving licence, voter ID, passport, Aadhaar with photo, Class 12 board admit card with photo)",
      "Disability certificate, only if you claim a PwD/PwBD benefit"], SRC.jm),
    jmNoAdmit: o("If you can't download the admit card, call the NTA helpline (10 am to 5 pm) or email jeemain@nta.ac.in before the exam.", SRC.jm), // 6.4, PDF page 29
    jmWrong: o("If your details, photo or signature on the admit card don't match your confirmation page, call the helpline at once (10 am to 5 pm). You still take the exam with the admit card you downloaded; NTA corrects its records later.", SRC.jm), // 6.5, PDF page 29
    jmKeep: o("Keep paper and phone copies of your confirmation page, admit card and scorecard. The bulletin says they won't be available after 31 July 2027.", SRC.jm), // 8.15, PDF page 32
    // NEET (UG) 2026 bulletin.
    neetDocs: r(["Printed admit card with your passport-size photo pasted on it", "One passport-size photo for the attendance sheet",
      "One post-card size (4×6 inch) colour photo with white background, pasted on the proforma that comes with the admit card",
      "One original, valid photo ID", "PwBD certificate, only if you claim that relaxation"], SRC.neet), // Exam-day instruction 6, PDF page 52
    neetWrong: r("2026 notice: if your details, photo or signature on the admit card don't match the confirmation page, call the helpline at once (10 am to 5 pm). You take the exam with the admit card you downloaded.", SRC.neet), // Admit card 6, PDF page 49
    neetMode: r("2026 notice: NEET (UG) is a pen-and-paper exam in a single shift.", SRC.neet), // PDF page 27
    neetOmr: r("2026 notice: hand your OMR sheet to the invigilator before you leave the hall. Tearing or defacing it, or erasing anything printed on it, is treated as unfair means.", SRC.neet), // instr. 9; UFM f and p, PDF pages 53-54
    neetDigi: r("2026 notice: the scanned OMR sheet and score card are kept in DigiLocker if you gave consent in your application form.", SRC.neet), // ch. 7, PDF page 59
    rail139: o("139", SRC.rail), // "For Security/Medical Assistance"
  };
  const DOCS = { jeemain: "jmDocs", neet: "neetDocs" };
  const WRONG = { jeemain: "jmWrong", neet: "neetWrong" };

  /* ---------- pure logic (tested by tools/test_examday.mjs) ---------- */
  const pad = n => String(n).padStart(2, "0");
  const isDay = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && (() => {
    const [y, m, d] = v.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  })();
  // "9:00", "09:00", "9.00" → "09:00"; anything else → "".
  const hhmm = s => { const m = String(s == null ? "" : s).trim().match(/^([01]?\d|2[0-3])[:.]([0-5]\d)$/); return m ? pad(Number(m[1])) + ":" + m[2] : ""; };
  const mins = t => { const h = hhmm(t); return h ? Number(h.slice(0, 2)) * 60 + Number(h.slice(3)) : null; };
  // NTA percentile (JEE Main 2027 bulletin, Appendix IV), to 7 decimal places. null if the inputs can't be a shift.
  function percentile(atOrBelow, total) {
    const a = Number(atOrBelow), t = Number(total);
    if (!Number.isInteger(a) || !Number.isInteger(t) || t < 1 || a < 1 || a > t) return null;
    return (100 * a / t).toFixed(7);
  }
  // Time left until a shift starts, from local date + time. now: ms (injected for tests).
  function countdown(day, start, now) {
    const m = mins(start);
    if (!isDay(day) || m == null) return null;
    const [y, mo, d] = day.split("-").map(Number);
    const at = new Date(y, mo - 1, d, Math.floor(m / 60), m % 60).getTime();
    const left = at - now;
    if (left <= 0) return { past: true, ms: left, days: 0, hours: 0, mins: 0 };
    const tm = Math.ceil(left / 60000);
    return { past: false, ms: left, days: Math.floor(tm / 1440), hours: Math.floor(tm % 1440 / 60), mins: tm % 60 };
  }
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  function countdownText(c) {
    if (!c) return "";
    if (c.past) return T("cd.past", "Your shift time has passed.");
    const parts = c.days ? [plural(c.days, "day"), plural(c.hours, "hour")] : c.hours ? [plural(c.hours, "hour"), plural(c.mins, "minute")] : [plural(c.mins, "minute")];
    return T("cd.left", "Your shift starts in {t}.", { t: parts.join(", ") });
  }
  // Leave-by time: reporting time minus travel minus extra minutes. → { at: "HH:MM", before: days before exam day } or null.
  function leaveBy(report, travel, extra) {
    const m = mins(report), tr = Number(travel), ex = extra === "" || extra == null ? 0 : Number(extra);
    if (m == null || !Number.isFinite(tr) || !Number.isFinite(ex) || tr < 0 || ex < 0 || tr > 2880 || ex > 720) return null;
    const t = m - Math.round(tr) - Math.round(ex), before = t < 0 ? Math.ceil(-t / 1440) : 0, w = t + before * 1440;
    return { at: pad(Math.floor(w / 60)) + ":" + pad(w % 60), before };
  }
  // "Open in maps" link from the typed address only. Opened by the student's tap; nothing is fetched.
  function mapsLink(addr) {
    const a = String(addr == null ? "" : addr).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
    return a ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(a) : "";
  }
  const prevDay = s => { const [y, m, d] = s.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d - 1)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };
  // Two reminders for 107: the evening before (pack the kit) and the morning (leave by). Uses kit.ics.reminder.
  function alarmEvents(K, name, id, day, packAt, leaveAt) {
    if (!K || !isDay(day)) return [];
    const out = [], p = hhmm(packAt), l = hhmm(leaveAt), n = String(name || "").slice(0, 80);
    if (p) out.push(K.ics.reminder({ id: "exday-pack-" + id, day: prevDay(day), at: p, mins: 15, title: T("al.pack", "{n}: pack your exam-day kit", { n }), note: T("al.packnote", "Admit card, photos, photo ID and what your admit card asks for. Check the banned items.") }));
    if (l) out.push(K.ics.reminder({ id: "exday-leave-" + id, day, at: l, mins: 15, title: T("al.leave", "{n}: leave for the centre now", { n }), note: T("al.leavenote", "Take the kit you packed last night.") }));
    return out.filter(Boolean);
  }
  // OMR practice sheet: n questions with 4 bubbles each, in blocks of 10.
  const OMR_SIZES = [50, 100, 180, 200];
  function omrHtml(n) {
    n = OMR_SIZES.includes(Number(n)) ? Number(n) : 50;
    let h = `<div class="examday-omr" id="examday-omr-sheet" style="columns:12em;column-gap:1.5em;font-variant-numeric:tabular-nums">`;
    for (let q = 1; q <= n; q++) h += `<div class="examday-omr-q" style="break-inside:avoid;white-space:nowrap;line-height:1.9"><b style="display:inline-block;min-width:2.2em">${q}.</b>${[1, 2, 3, 4].map(c => `<span aria-label="Q${q} option ${c}" style="display:inline-block;width:1.35em;height:1.35em;margin:0 .15em;border:1.5px solid currentColor;border-radius:50%;text-align:center;font-size:.75em;line-height:1.35em">${c}</span>`).join("")}</div>`;
    return h + `</div>`;
  }
  const LOGIC = { percentile, countdown, leaveBy, mapsLink, alarmEvents, omrHtml, hhmm, prevDay, OMR_SIZES };
  let T = (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? String(v[x]) : m) : fb;
  self.DD_EXAMDAY = { facts: FACTS, src: SRC, logic: LOGIC };

  /* ===================== browser part ===================== */
  const DD = self.DD;
  if (!DD) return;
  T = (k, fb, v) => DD.t("examday." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const KIT = () => self.DD_KIT || null;
  const GROUP = T("group", "Exam day");
  const ext = (url, text) => { const u = DD.safeUrl(url); return u ? `<a href="${E(u)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : E(text); };
  const F = (f, show) => DD.fact(f, show);
  const notFile = () => `<span class="meta">${E(T("nofile", "Not on file for this exam. Check the official notice."))}</span>`;
  const site = x => { const u = x && DD.safeUrl(x.u); return u ? ext(u, T("site", "Official site")) : ""; };
  const infoReady = () => !!self.DD_EXAMINFO;
  const loading = () => `<p class="meta">${E(T("loading", "Loading…"))}</p>`;
  // Exam-day facts load on first use; redraw the view (Guide) when they arrive.
  let infoAsked = false;
  const needInfo = () => { const K = KIT(); if (infoReady() || infoAsked || !K) return; infoAsked = true; K.infoLoad().then(() => DD.render(), () => { infoAsked = false; }); };
  const field = (id, f) => { const K = KIT(); return K && K.info(id) && K.info(id)[f] ? K.infoShow(id, f) : notFile(); };

  // The exam the Guide sections are about: picked in this session (not saved). Default: first followed entrance exam.
  const entrance = () => DD.exams.filter(x => x && x.c !== "brd");
  let pick = "";
  const cur = () => {
    if (pick && DD.byId[pick]) return DD.byId[pick];
    const f = DD.follows().map(id => DD.byId[id]).filter(x => x && x.c !== "brd");
    return f[0] || DD.byId.jeemain || entrance()[0];
  };
  function picker(sec) {
    const x = cur(), fol = new Set(DD.follows()), list = entrance();
    const opt = e => `<option value="${E(e.id)}"${e.id === x.id ? " selected" : ""}>${E(e.n)}</option>`;
    const mine = list.filter(e => fol.has(e.id)), rest = list.filter(e => !fol.has(e.id));
    return `<p class="noprint"><label for="examday-pick-${sec}">${E(T("pick", "Exam"))}</label><br><select id="examday-pick-${sec}" data-examday-pick="1">${mine.length ? `<optgroup label="${E(T("pick.mine", "Exams you follow"))}">${mine.map(opt).join("")}</optgroup><optgroup label="${E(T("pick.all", "All exams"))}">${rest.map(opt).join("")}</optgroup>` : list.map(opt).join("")}</select></p>`;
  }
  const hookPick = root => { const s = root.querySelector("[data-examday-pick]"); if (s) s.addEventListener("change", () => { if (DD.byId[s.value]) { pick = s.value; DD.render(); } }); };
  const keyFor = (p, id) => { const k = `ea-exday-${p}-${id}`; const K = KIT(); return K && K.keyOk(k) ? k : ""; };

  /* ---------- 101 exam-day kit ---------- */
  const GENERIC_KIT = () => [
    { id: "admit", label: T("kit.g.admit", "Admit card printed, and every instruction on it read") },
    { id: "asks", label: T("kit.g.asks", "Everything the admit card asks you to bring (photos, photo ID, forms)") },
    { id: "time", label: T("kit.g.time", "Reporting time and gate-closing time noted from the admit card") },
    { id: "banned", label: T("kit.g.banned", "Banned items left at home (the admit card and bulletin list them)") },
    { id: "dress", label: T("kit.g.dress", "Clothes and footwear checked against the dress rules") },
  ];
  DD.section("guide", {
    id: "examday-kit", title: "🎒 " + T("kit.title", "Exam-day kit"), group: GROUP, order: 51,
    html() {
      const K = KIT(); if (!K) return loading();
      needInfo();
      const x = cur(), docsF = DOCS[x.id] ? FACTS[DOCS[x.id]] : null, key = keyFor("kit", x.id);
      const official = docsF && docsF.st === "o" && Array.isArray(docsF.v);
      const items = official ? docsF.v.map((label, i) => ({ id: "d" + (i + 1), label })) : GENERIC_KIT();
      const list = key ? K.ticks({ id: "exday-kit-" + x.id, key, title: official ? T("kit.docs", "Documents to carry (from the bulletin)") : T("kit.gen", "Pack these (check each against your admit card)"), items, print: true }) : null;
      return `${picker("kit")}
        ${list ? list.html() : ""}
        ${official ? `<p class="meta">${F(docsF, () => E(T("kit.src", "From the {n} bulletin.", { n: x.n })))}</p>` : docsF ? `<p class="meta">${E(T("kit.docsr", "Document list:"))} ${F(docsF)}</p>` : ""}
        ${infoReady() ? `<dl class="dd-kv"><dt>${E(T("kit.report", "Reporting time"))}</dt><dd>${field(x.id, "report")}</dd>
        <dt>${E(T("kit.dress", "What to wear"))}</dt><dd>${field(x.id, "dress")}</dd>
        <dt>${E(T("kit.banned", "Items not allowed"))}</dt><dd>${field(x.id, "banned")}</dd></dl>` : loading()}
        <p class="meta">${E(T("kit.check", "Rules change each year. Your admit card and the current bulletin decide."))} ${site(x)}</p>`;
    },
    after: hookPick,
  });

  /* ---------- 104 admit-card checker ---------- */
  const ADMIT = () => [
    ["name", T("ad.name", "Your name, spelt as on your confirmation page")], ["photo", T("ad.photo", "Your photo and signature")],
    ["dob", T("ad.dob", "Date of birth")], ["cat", T("ad.cat", "Category (and PwD status, if any)")], ["paper", T("ad.paper", "Paper or subjects, and question-paper language")],
    ["date", T("ad.date", "Exam date")], ["shift", T("ad.shift", "Shift and reporting time")], ["centre", T("ad.centre", "Centre name and full address")],
  ].map(([id, label]) => ({ id, label }));
  DD.section("guide", {
    id: "examday-admit", title: "🪪 " + T("ad.title", "Admit-card checker"), group: GROUP, order: 52,
    html() {
      const K = KIT(); if (!K) return loading();
      needInfo();
      const x = cur(), key = keyFor("adm", x.id);
      const list = key ? K.ticks({ id: "exday-adm-" + x.id, key, title: T("ad.head", "Compare your admit card with your confirmation page"), items: ADMIT() }) : null;
      const wrong = WRONG[x.id] ? F(FACTS[WRONG[x.id]]) : `${notFile()}`;
      return `${picker("adm")}
        ${list ? list.html() : ""}
        <h3 class="kit-h">${E(T("ad.wrong", "Something wrong?"))}</h3>
        <p>${wrong}</p>
        <p><b>${E(T("ad.help", "Official helpdesk:"))}</b> ${infoReady() ? field(x.id, "helpdesk") : E(T("loading", "Loading…"))}</p>
        <p class="meta">${E(T("ad.only", "Use only the helpdesk in the official notice, never a number from a video or forward."))} ${site(x)}</p>`;
    },
    after: hookPick,
  });

  /* ---------- 105 my-shift countdown ---------- */
  const shiftStore = id => {
    const K = KIT(), key = keyFor("sh", id); if (!K || !key) return null;
    return K.mine({ id: "exday-sh-" + id, key, title: T("sh.store", "My shift (from my admit card)"), fields: [
      { id: "day", label: T("sh.day", "Exam date"), type: "date" },
      { id: "start", label: T("sh.start", "Exam start time (HH:MM, 24-hour)"), type: "text", max: 5 },
      { id: "report", label: T("sh.report", "Reporting or gate-closing time on the admit card (HH:MM)"), type: "text", max: 5 },
    ] });
  };
  const shiftOut = id => {
    const s = shiftStore(id), v = s ? s.values() : {};
    if (!v.day || !hhmm(v.start)) return `<p class="meta">${E(T("sh.empty", "Add your exam date and start time to see your countdown."))}</p>`;
    const c = countdown(v.day, v.start, Date.now());
    const rep = hhmm(v.report) ? ` ${E(T("sh.rep", "Be at the gate by {t} (from your admit card).", { t: hhmm(v.report) }))}` : "";
    return `<p><b>${E(countdownText(c))}</b>${c && !c.past ? rep : ""}</p><p class="meta">${E(T("sh.when", "{d}, {t}", { d: DD.fmt(v.day), t: hhmm(v.start) }))}</p>`;
  };
  DD.section("guide", {
    id: "examday-shift", title: "⏱️ " + T("sh.title", "My-shift countdown"), group: GROUP, order: 53,
    html() {
      const x = cur(), s = shiftStore(x.id); if (!s) return loading();
      return `${picker("sh")}<p>${E(T("sh.intro", "Exams with several shifts give each student a date and time on the admit card. Type yours to count down to your own start time."))}</p>
        ${s.html()}<div id="examday-sh-out" aria-live="polite">${shiftOut(x.id)}</div>
        <p class="meta">${E(T("sh.note", "This countdown is only here. The countdowns on the Exams tab still use the official exam dates."))}</p>`;
    },
    after(root) {
      hookPick(root);
      const out = root.querySelector("#examday-sh-out"), id = cur().id;
      // kit.js saves the field in a document-level listener, which runs after this one: read the values a tick later.
      if (out) root.addEventListener("input", () => { setTimeout(() => { if (out.isConnected) out.innerHTML = shiftOut(id); }, 0); });
    },
  });

  /* ---------- 107 night-before alarms ---------- */
  DD.section("guide", {
    id: "examday-alarms", title: "⏰ " + T("al.title", "Night-before alarms"), group: GROUP, order: 54,
    html() {
      const x = cur(), s = shiftStore(x.id), v = s ? s.values() : {};
      return `${picker("al")}<p>${E(T("al.intro", "One tap gives you a calendar file with two alarms: the evening before (pack your kit) and the morning of the exam (time to leave). Pick the times that suit you."))}</p>
        <p><label for="examday-al-day">${E(T("al.day", "Exam date"))}</label><br><input type="date" id="examday-al-day" value="${E(v.day || "")}"></p>
        <p><label for="examday-al-pack">${E(T("al.packat", "Evening before: pack the kit at"))}</label><br><input type="time" id="examday-al-pack" value="20:00"></p>
        <p><label for="examday-al-leave">${E(T("al.leaveat", "Exam morning: leave home at"))}</label><br><input type="time" id="examday-al-leave" value=""></p>
        <p class="noprint"><button class="btn pri" data-dd="examday-ics" data-id="${E(x.id)}">📅 ${E(T("al.btn", "Add the two alarms to my calendar"))}</button></p>
        <p class="meta">🔒 ${E(T("al.private", "The file is made on this phone and goes only to your calendar app."))}</p>`;
    },
    after: hookPick,
  });
  DD.on("examday-ics", el => {
    const K = KIT(), x = DD.byId[el.getAttribute("data-id")], root = el.closest(".dd-body");
    if (!K || !x || !root) return;
    const val = s => { const i = root.querySelector(s); return i ? i.value : ""; };
    const day = val("#examday-al-day");
    if (!isDay(day)) return DD.toast(T("al.noday", "Add your exam date first."));
    const evs = alarmEvents(K, x.n, x.id, day, val("#examday-al-pack"), val("#examday-al-leave"));
    if (!evs.length) return DD.toast(T("al.notime", "Pick at least one alarm time."));
    K.ics.download(evs, `exam-day-${x.id}.ics`);
  });

  /* ---------- 108 percentile explainer ---------- */
  let pctA = "", pctT = "";
  const pctOut = () => { const p = percentile(pctA, pctT); return p == null ? (pctA || pctT ? `<p class="meta">${E(T("pct.bad", "Use whole numbers: the first can't be more than the second."))}</p>` : "") : `<p><b>${E(T("pct.res", "Percentile: {p}", { p }))}</b></p>`; };
  DD.section("guide", {
    id: "examday-pct", title: "📈 " + T("pct.title", "JEE Main percentile: how NTA works it out"), group: GROUP, order: 55,
    html() {
      const ex = FACTS.pctExample, X = ex.v;
      return `<p>${E(T("pct.intro", "JEE Main is held in many shifts. NTA turns your marks into a percentile within your own shift, so a harder or easier paper doesn't help or hurt you. This is the method in the JEE Main 2027 bulletin (Appendix IV); other exams may differ."))}</p>
        <p><b>${E(T("pct.f", "The formula:"))}</b> ${F(FACTS.pctFormula)}</p>
        <ul><li>${F(FACTS.pctTop)}</li><li>${F(FACTS.pctNote)}</li><li>${E(T("pct.dec", "Worked out to this many decimal places, to reduce ties:"))} ${F(FACTS.pctDecimals)}</li></ul>
        <h3 class="kit-h">${E(T("pct.ex", "NTA's worked example: {s}, {n} candidates", { s: X.shift, n: X.total.toLocaleString("en-IN") }))}</h3>
        <div class="cutw"><table class="cutt"><thead><tr><th scope="col">${E(T("pct.c", "Candidate"))}</th><th scope="col">${E(T("pct.raw", "Raw score"))}</th><th scope="col">${E(T("pct.le", "Scored equal or less"))}</th><th scope="col">${E(T("pct.p", "Percentile"))}</th></tr></thead><tbody>${
          X.rows.map(([c, raw, n, p]) => `<tr><th scope="row">${E(c)}</th><td>${E(raw)}</td><td>${E(n.toLocaleString("en-IN"))}</td><td>${E(p)}</td></tr>`).join("")}</tbody></table></div>
        <p class="meta">${E(T("pct.how", "For {c}: 100 × {a} ÷ {t} = {p}.", { c: X.rows[1][0], a: X.rows[1][2].toLocaleString("en-IN"), t: X.total.toLocaleString("en-IN"), p: X.rows[1][3] }))} ${F(ex, () => E(T("pct.src", "Numbers from the bulletin.")))}</p>
        <h3 class="kit-h">${E(T("pct.try", "Try the formula"))}</h3>
        <p><label for="examday-pct-a">${E(T("pct.a", "Candidates with a score equal to or less than yours"))}</label><br><input id="examday-pct-a" inputmode="numeric" maxlength="8" autocomplete="off" value="${E(pctA)}"></p>
        <p><label for="examday-pct-t">${E(T("pct.t", "Total candidates in your shift"))}</label><br><input id="examday-pct-t" inputmode="numeric" maxlength="8" autocomplete="off" value="${E(pctT)}"></p>
        <div id="examday-pct-out" aria-live="polite">${pctOut()}</div>
        <p class="meta">${E(T("pct.no", "You can't know these counts before NTA's result, so this is not a rank or result guess. Other exam bodies may use another method: check their bulletin. What you type here is not saved or sent."))}</p>`;
    },
    after(root) {
      const a = root.querySelector("#examday-pct-a"), t = root.querySelector("#examday-pct-t"), out = root.querySelector("#examday-pct-out");
      const go = () => { pctA = a.value.trim(); pctT = t.value.trim(); out.innerHTML = pctOut(); };
      if (a && t && out) { a.addEventListener("input", go); t.addEventListener("input", go); }
    },
  });

  /* ---------- 103 OMR practice sheet ---------- */
  let omrN = 50;
  DD.section("guide", {
    id: "examday-omr", title: "🔘 " + T("omr.title", "OMR practice sheet"), group: GROUP, order: 56,
    html() {
      const K = KIT();
      return `<p>${E(T("omr.intro", "For pen-and-paper exams, practise marking answers on a sheet before the real day. Print this, then fill one bubble per question as you solve a past paper."))}</p>
        <p><b>${E(T("omr.neet", "NEET (UG):"))}</b> ${F(FACTS.neetMode)}</p><p><b>${E(T("omr.neetsheet", "NEET (UG) rules for the OMR sheet:"))}</b> ${F(FACTS.neetOmr)}</p>
        <p class="meta">${E(T("omr.rules", "Your exam's own answer sheet and test booklet print the rules for marking (pen colour, how to fill a bubble). Follow those; this sheet is only for practice."))}</p>
        <div class="chips2 noprint">${OMR_SIZES.map(n => `<button class="chip" data-dd="examday-omr-n" data-n="${n}" aria-pressed="${n === omrN}">${E(T("omr.n", "{n} questions", { n }))}</button>`).join("")}</div>
        <p class="noprint">${K ? K.printButton("examday-omr-sheet", T("omr.ptitle", "OMR practice sheet ({n} questions)", { n: omrN })) : ""}</p>
        ${omrHtml(omrN)}`;
    },
  });
  DD.on("examday-omr-n", el => { const n = Number(el.getAttribute("data-n")); if (OMR_SIZES.includes(n)) { omrN = n; DD.render(); } });

  /* ---------- 135 safe travel (gate f135) ---------- */
  const TRAVEL = () => [
    ["route", T("tr.route", "Find the centre on a map before the day. If it's far, plan to reach the city a day early.")],
    ["share", T("tr.share", "Tell family your route and times. Share your live location with them from your phone's own share or maps app.")],
    ["stay", T("tr.stay", "Staying overnight? Book a place a family member has checked, and tell them where it is.")],
    ["phone", T("tr.phone", "Check your exam's banned items (Exam-day kit above): if you can't take your phone in, plan who keeps it, and note key numbers on paper.")],
    ["cash", T("tr.cash", "Carry some cash and a printed copy of your admit card, in case your phone dies.")],
    ["together", T("tr.together", "If you can, travel with a parent, friend or someone you trust.")],
  ].map(([id, label]) => ({ id, label }));
  DD.section("guide", {
    id: "examday-travel", title: "🧳 " + T("tr.title", "Safe travel to the exam"), group: GROUP, order: 57, gated: "f135",
    html() {
      const K = KIT(); if (!K) return loading();
      const l = K.ticks({ id: "exday-trv", key: "ea-exday-trv", title: T("tr.head", "Before you travel"), items: TRAVEL(), print: true });
      return `<p>${E(T("tr.intro", "Many students travel alone to an exam for the first time. A few steps make it safer."))}</p>${l ? l.html() : ""}
        <p><b>${E(T("tr.rail", "On a train, for security or medical help, Indian Railways' Rail Madad number:"))}</b> ${F(FACTS.rail139, v => `<a href="tel:${E(v)}">${E(v)}</a>`)}</p>
        <p class="meta">${E(T("tr.local", "For other emergencies, use the numbers your state police publish on their official website."))}</p>`;
    },
  });

  /* ---------- 102 trip planner (gate f102): in memory only ---------- */
  const TRIP = { addr: "", report: "", travel: "", extra: "" };
  const tripOut = () => {
    const lb = leaveBy(TRIP.report, TRIP.travel, TRIP.extra), link = mapsLink(TRIP.addr);
    let h = "";
    if (lb) h += `<p><b>${E(lb.before ? T("trip.before", "Leave by {t}, {n} day(s) before the exam. Think about staying near the centre the night before.", { t: lb.at, n: lb.before }) : T("trip.leave", "Leave by {t} on the exam day.", { t: lb.at }))}</b></p>`;
    else if (TRIP.report || TRIP.travel) h += `<p class="meta">${E(T("trip.need", "Add the reporting time (HH:MM) and your travel time in minutes."))}</p>`;
    if (link) h += `<p><a class="btn" href="${E(link)}" target="_blank" rel="noopener">🗺️ ${E(T("trip.maps", "Open in maps"))} ↗</a></p><p class="meta">${E(T("trip.mapsnote", "This opens Google Maps. The address goes to Google only when you tap this link."))}</p>`;
    return h;
  };
  const OVERNIGHT = () => [
    ["admit", T("ov.admit", "Admit card printouts, photos and photo ID")], ["clothes", T("ov.clothes", "Clothes that meet the dress rules")],
    ["book", T("ov.book", "Stay booked and the address shared with family")], ["alarm", T("ov.alarm", "Alarm set for the leave-by time")],
    ["route", T("ov.route", "Route from the stay to the centre checked")], ["cash", T("ov.cash", "Some cash, and medicines you need")],
  ].map(([id, label]) => ({ id, label }));
  DD.section("guide", {
    id: "examday-trip", title: "🗺️ " + T("trip.title", "Exam-centre trip planner"), group: GROUP, order: 58, gated: "f102",
    html() {
      const K = KIT(); if (!K) return loading();
      const inp = (id, label, extra) => `<p><label for="examday-trip-${id}">${E(label)}</label><br><input id="examday-trip-${id}" data-examday-trip="${id}" autocomplete="off" ${extra} value="${E(TRIP[id])}"></p>`;
      const l = K.ticks({ id: "exday-ovn", key: "ea-exday-ovn", title: T("ov.head", "Overnight-stay checklist"), items: OVERNIGHT() });
      return `<p>${E(T("trip.intro", "Once your city slip or admit card is out, work out when to leave."))}</p>
        <p class="meta">🔒 ${E(T("trip.private", "Nothing you type here is saved or sent. It's gone when you close the app."))}</p>
        ${inp("addr", T("trip.addr", "Centre address (from the admit card)"), `maxlength="200" style="width:100%;box-sizing:border-box"`)}
        ${inp("report", T("trip.report", "Reporting time on the admit card (HH:MM, 24-hour)"), `maxlength="5"`)}
        ${inp("travel", T("trip.travel", "Travel time from home, in minutes"), `inputmode="numeric" maxlength="4"`)}
        ${inp("extra", T("trip.extra", "Extra minutes for traffic and delays"), `inputmode="numeric" maxlength="3"`)}
        <div id="examday-trip-out" aria-live="polite">${tripOut()}</div>
        ${l ? l.html() : ""}`;
    },
    after(root) {
      const out = root.querySelector("#examday-trip-out");
      root.querySelectorAll("[data-examday-trip]").forEach(i => i.addEventListener("input", () => { TRIP[i.getAttribute("data-examday-trip")] = i.value; if (out) out.innerHTML = tripOut(); }));
    },
  });

  /* ---------- exam sheet: 119 helpdesk and 143 result-day links ---------- */
  // html() is synchronous: before the exam facts load it shows "Loading…", and after() fills the body when they arrive.
  const helpBody = x => `<p><b>${E(T("help.desk", "Helpdesk:"))}</b> ${field(x.id, "helpdesk")}</p>
    ${x.id === "jeemain" ? `<p><b>${E(T("help.when", "When to call:"))}</b></p><ul><li>${F(FACTS.jmNoAdmit)}</li><li>${F(FACTS.jmWrong)}</li></ul>` : WRONG[x.id] ? `<p><b>${E(T("help.when", "When to call:"))}</b> ${F(FACTS[WRONG[x.id]])}</p>` : ""}
    <p class="meta">${E(T("help.only", "Students in trouble often find fake helpline numbers online. Use only the numbers in the official notice."))} ${site(x)}</p>`;
  const resultBody = x => {
    const K = KIT(), info = K && K.info(x.id);
    return `<p><b>${E(T("res.site", "Result website:"))}</b> ${info && info.result ? F(info.result, v => ext(v, String(v).replace(/^https:\/\//, ""))) : notFile()}</p>
      ${x.id === "jeemain" ? `<p>${F(FACTS.jmKeep)}</p>` : ""}
      ${x.id === "neet" ? `<p><b>${E(T("res.digi", "DigiLocker copy of the OMR sheet and score card:"))}</b> ${F(FACTS.neetDigi)}</p>` : ""}
      <p>${E(T("res.pdf", "Save the scorecard as a PDF on the day: open it on the official site and use your browser's Share or Print → Save as PDF. Keep a printed copy too."))}</p>
      <p class="meta">${E(T("res.slow", "Result sites get slow and fake copies spread. Open the result only from the official site, never from a forwarded link."))} ${site(x)}</p>`;
  };
  const sheetSection = (id, title, order, body, show) => DD.section("sheet", {
    id, title, order,
    html(ctx) { const x = ctx.x; if (!x || !show(x)) return ""; return infoReady() ? body(x) : loading(); },
    after(root, ctx) {
      const K = KIT(), x = ctx.x;
      if (infoReady() || !K) return;
      // Offline, the service worker may answer a never-cached file with index.html: the load "succeeds" with no data.
      const failed = () => `<p class="meta">${E(T("nofacts", "Couldn't load these details right now. Check your internet, or see the official site."))} ${site(x)}</p>`;
      K.infoLoad().then(() => { if (root.isConnected) root.innerHTML = infoReady() ? body(x) : failed(); }, () => { if (root.isConnected) root.innerHTML = failed(); });
    },
  });
  sheetSection("examday-help", "☎️ " + T("help.title", "Official helpdesk"), 20, helpBody, () => true);
  sheetSection("examday-result", "🏁 " + T("res.title", "Result-day links"), 25, resultBody, x => x.c !== "brd");
})();
