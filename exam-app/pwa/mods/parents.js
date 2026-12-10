/* For parents (FEATURE-PLAN-2 Phase 8: ideas 173, 175, 178). MODS group "guide". Contract: design/MODULE-CONTRACT.md.
   Guide sections, group "For parents":
     parents-month   (173) month-by-month guide in English and Hindi, built from the followed exams' own dates. Open.
     parents-counsel (175) counselling-week checklist (kit F1 tick list, printable). Gated "f175".
     parents-attend  (178) CBSE 75% attendance rule, from the CBSE circular of 9 Dec 2026. Gated "f178".
   Storage: ea-par-counsel (tick list, through the kit, so "clear" reaches it). The language choice lives in memory only.
   Facts: self.DD_PARENTS.facts, shape {v, st, src, ck}; only what was read on cbse.gov.in. Hindi wording needs a
   fluent reviewer before it is relied on. */
(() => {
  const root = typeof self !== "undefined" ? self : globalThis;
  const CBSE_ATT = "https://www.cbse.gov.in/cbsenew/documents/Strict_Compliance_attendance_10122026.pdf";
  const CK = "2026-12-11";
  const F = (v) => ({ v, st: "o", src: CBSE_ATT, ck: CK });
  // CBSE circular CBSE/COORD/Shortage-Attend./2026-2027, dated 9 December 2026 (pages 1-3 read).
  const FACTS = {
    circular: F("CBSE circular of 9 December 2026, for the Class X and XII Board Examinations 2026-27"),
    rule: F("A minimum of 75% attendance is needed to appear in the Board Examinations (Rules 13 and 14 of the CBSE Examination Bye-Laws)."),
    relax: F("A relaxation of up to 25% may be considered only for genuine reasons: prolonged medical illness, taking part in authorised national or international sports events, or other serious circumstances. It is not automatic, and every request needs the documents."),
    leave: F("Every absence needs a written leave request. For illness, the leave application and medical papers go to the school straight after the leave. Leave without a written request is treated as unauthorised absence."),
    warn: F("When a student is often absent, the school must tell parents in writing (Registered Post, Speed Post or email)."),
    calc: F("Attendance is counted up to 1 January of the academic session. Schools must send shortage cases to the CBSE Regional Office by 7 January 2027; cases after that are not accepted."),
    dummy: F("CBSE may make surprise inspections. Students found absent without valid leave records may be treated as non-attending or dummy candidates and may be declared ineligible to appear in the Board Examinations."),
    docs: F([
      ["Prolonged illness", "Request from parent(s); medical certificate from a Government doctor covering the period of absence; relevant medical reports and X-rays; school recommendation in the set form."],
      ["Death of a father or mother, or a similar serious incident", "Request from parent or guardian; death certificate from the competent authority; school recommendation in the set form."],
      ["Any other similarly serious reason", "Request from parent; certificate from the concerned Government authority backing the reason; school recommendation in the set form."],
      ["National-level sports organised by CBSE or SGFI", "Request from parent; certificate from the competent authority; school recommendation in the set form."],
      ["National or international sports, as per CBSE SOPs", "Request from parent; recommendation letter from the Sports Authority of India where required; school recommendation in the set form; following the CBSE SOPs for that event; request within the set schedule."],
    ]),
  };
  const isDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const KINDS = ["form", "admit", "exam", "result", "counsel", "schol"];
  const kindOf = k => KINDS.find(p => String(k).startsWith(p)) || "other";
  // Pure: the next n months (YYYY-MM) from today → [{ m, rows: [{x, e}], kinds }] with the dates that touch each month.
  function months(list, today, n = 12) {
    const out = [];
    let [y, mo] = today.slice(0, 7).split("-").map(Number);
    for (let i = 0; i < n; i++) {
      const m = `${y}-${String(mo).padStart(2, "0")}`, a = m + "-01", b = m + "-31";
      const rows = (list || []).filter(({ e }) => { if (!e || !isDate(e.a)) return false; const end = isDate(e.b) && e.b >= e.a ? e.b : e.a; return e.a <= b && end >= a && end >= today; });
      out.push({ m, rows, kinds: [...new Set(rows.map(({ e }) => kindOf(e.k)))] });
      if (++mo > 12) { mo = 1; y++; }
    }
    return out;
  }
  root.DD_PARENTS = Object.freeze({ facts: FACTS, months, kindOf });

  /* ===================== browser part ===================== */
  const DD = root.DD;
  if (!DD || typeof DD.section !== "function") return;
  const T = (k, fb, vars) => DD.t("parents." + k, fb, vars);
  const esc = v => DD.esc(String(v == null ? "" : v));
  const kit = () => root.DD_KIT || null;
  const GRP = T("grp", "For parents");
  const printBtn = (id, title) => { const K = kit(); return K && typeof K.printButton === "function" ? `<p class="noprint">${K.printButton(id, title)}</p>` : ""; };
  const follows = () => DD.follows().filter(id => DD.byId[id]);

  /* ---------- 173 month-by-month guide (English / हिंदी) ---------- */
  // Two languages side by side in one table, so a parent can switch without changing the whole app.
  const L = {
    en: {
      intro: "What Class 12 needs from you, month by month, for the exams your child follows. Dates come from the app (Official, Reported or Expected). Always check the official website.",
      none: "Ask your child to follow their exams in the app (the star on each exam). This guide then fills in month by month.",
      every: "Every month",
      e1: "Ask what is due this month: forms, fees, practicals, tests.",
      e2: "Keep one folder for marksheets, certificates, photos and ID proof.",
      e3: "Pay fees only on the official website. Save every receipt.",
      e4: "Sleep, food and short breaks matter as much as study hours.",
      form: "Forms: help with the fee and documents; check the photo and signature rules in the notice.",
      admit: "Admit card: help download and print it; check the name, photo and centre.",
      exam: "Exam: plan the trip to the centre and leave early; keep ID and admit card ready the night before.",
      result: "Result: check it only on the official website; stay calm whatever the marks.",
      counsel: "Counselling: read the official notice together; keep original documents and money for the seat fee ready.",
      schol: "Scholarship: keep income and caste certificates and the bank account details ready.",
      other: "Watch for the official notice and its dates.",
      nothing: "No dates on file for this month.",
      lang: "हिंदी में देखें", th: "Month",
    },
    hi: {
      intro: "बच्चे की 12वीं के लिए हर महीने आपसे क्या चाहिए, उन परीक्षाओं के हिसाब से जो बच्चा ऐप में फ़ॉलो करता है। तारीखें ऐप से हैं (Official, Reported या Expected)। हमेशा आधिकारिक वेबसाइट पर जाँच लें।",
      none: "बच्चे से कहें कि ऐप में अपनी परीक्षाएँ फ़ॉलो करे (हर परीक्षा पर स्टार)। फिर यह गाइड महीने-दर-महीने भर जाएगी।",
      every: "हर महीने",
      e1: "पूछें कि इस महीने क्या करना है: फ़ॉर्म, फ़ीस, प्रैक्टिकल, टेस्ट।",
      e2: "मार्कशीट, प्रमाणपत्र, फ़ोटो और पहचान पत्र एक ही फ़ोल्डर में रखें।",
      e3: "फ़ीस सिर्फ़ आधिकारिक वेबसाइट पर भरें। हर रसीद संभाल कर रखें।",
      e4: "नींद, खाना और छोटे ब्रेक पढ़ाई के घंटों जितने ही ज़रूरी हैं।",
      form: "फ़ॉर्म: फ़ीस और दस्तावेज़ों में मदद करें; नोटिस में फ़ोटो और हस्ताक्षर के नियम देखें।",
      admit: "एडमिट कार्ड: डाउनलोड और प्रिंट करने में मदद करें; नाम, फ़ोटो और सेंटर जाँचें।",
      exam: "परीक्षा: सेंटर तक जाने की योजना बनाएँ और जल्दी निकलें; पहचान पत्र और एडमिट कार्ड एक रात पहले तैयार रखें।",
      result: "रिज़ल्ट: सिर्फ़ आधिकारिक वेबसाइट पर देखें; नंबर जो भी हों, शांत रहें।",
      counsel: "काउंसलिंग: आधिकारिक नोटिस साथ में पढ़ें; मूल दस्तावेज़ और सीट फ़ीस के पैसे तैयार रखें।",
      schol: "छात्रवृत्ति: आय और जाति प्रमाणपत्र और बैंक खाते की जानकारी तैयार रखें।",
      other: "आधिकारिक नोटिस और उसकी तारीखों पर नज़र रखें।",
      nothing: "इस महीने की कोई तारीख दर्ज नहीं है।",
      lang: "See in English", th: "महीना",
    },
  };
  const HI_MON = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
  const EN_MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const ST_HI = { o: "आधिकारिक", r: "रिपोर्टेड", e: "अनुमानित" };
  const UI = { lang: "" };
  const lang = () => UI.lang || (DD.lang && DD.lang() === "hi" ? "hi" : "en");
  DD.section("guide", {
    id: "parents-month", title: T("month.title", "Month by month for parents (English / हिंदी)"), group: GRP, order: 10,
    html() {
      const lg = lang(), S = L[lg], f = follows();
      const switcher = `<p class="noprint"><button class="btn" id="parents-lang" data-dd="parents-lang" lang="${lg === "hi" ? "en" : "hi"}">${esc(S.lang)}</button></p>`;
      const every = `<h3>${esc(S.every)}</h3><ul>${["e1", "e2", "e3", "e4"].map(k => `<li>${esc(S[k])}</li>`).join("")}</ul>`;
      if (!f.length) return `<div lang="${lg}">${switcher}<p>${esc(S.none)}</p>${every}</div>`;
      const list = DD.upcoming(new Set(f));
      const ms = months(list, DD.TODAY, 12).filter(g => g.rows.length);
      const mname = m => (lg === "hi" ? HI_MON : EN_MON)[+m.slice(5) - 1] + " " + m.slice(0, 4);
      const st = s => lg === "hi" ? `<span class="meta">(${esc(ST_HI[s] || ST_HI.e)})</span>` : DD.stTag(s === "o" || s === "r" ? s : "e");
      const body = ms.map(g => `<h3>${esc(mname(g.m))}</h3>
        <ul>${g.rows.slice(0, 12).map(({ x, e }) => `<li><b>${esc(x.n)}</b>: ${esc(e.t)} ${st(e.s)}</li>`).join("")}</ul>
        <ul class="meta">${g.kinds.map(k => `<li>${esc(S[k])}</li>`).join("")}</ul>`).join("") || `<p>${esc(S.nothing)}</p>`;
      return `<div id="parents-month-p" lang="${lg}">${switcher}<p class="meta">${esc(S.intro)}</p>${body}${every}</div>${printBtn("parents-month-p", "")}`;
    },
  });
  DD.on("parents-lang", () => { UI.lang = lang() === "hi" ? "en" : "hi"; DD.render("#parents-lang"); });

  /* ---------- 175 counselling-week checklist (gated f175) ---------- */
  const COUNSEL = [
    ["notice", "Read the official counselling notice together: the dates for registration, choice filling, seat allotment and reporting."],
    ["who", "Decide who goes with your child if a visit is needed, and keep that person's photo ID."],
    ["travel", "Book travel for the reporting day early, and keep a spare day in case of delays."],
    ["money", "Find the seat-acceptance fee in the official notice and keep that amount ready in the account you will pay from."],
    ["payofficial", "Pay only on the official counselling website. Nobody can buy or \"confirm\" a seat for you."],
    ["originals", "Put every original document the notice lists in one folder."],
    ["copies", "Make photocopy sets of each document, as many as the notice asks for."],
    ["photos", "Keep passport-size photos, the same as the one on the application form."],
    ["receipts", "Download and print the allotment letter and every payment receipt."],
    ["deadline", "Write down each round's last date from the notice, and act a day early."],
  ];
  DD.section("guide", {
    id: "parents-counsel", title: T("counsel.title", "Counselling week: checklist for parents"), group: GRP, order: 20, gated: "f175",
    html() {
      const K = kit(); if (!K || typeof K.ticks !== "function") return `<p class="meta">${esc(T("load", "Loading…"))}</p>`;
      const l = K.ticks({ id: "par-counsel", key: "ea-par-counsel", title: "", print: true, intro: T("counsel.intro", "For the week of counselling and seat reporting. Fees and documents differ by exam: the official notice is the final word."),
        items: COUNSEL.map(([id, label]) => ({ id, label: T("counsel." + id, label) })) });
      const rows = DD.upcoming(new Set(follows())).filter(({ e }) => String(e.k).startsWith("counsel")).slice(0, 8);
      return (rows.length ? `<p><b>${esc(T("counsel.dates", "Counselling dates on file for your exams:"))}</b></p><ul>${rows.map(({ x, e }) => `<li>${esc(x.n)}: ${esc(e.t)} ${DD.stTag(e.s === "o" || e.s === "r" ? e.s : "e")}</li>`).join("")}</ul>` : "") + (l ? l.html() : "");
    },
  });

  /* ---------- 178 CBSE attendance rule (gated f178) ---------- */
  DD.section("guide", {
    id: "parents-attend", title: T("att.title", "School attendance: the CBSE 75% rule"), group: GRP, order: 30, gated: "f178",
    html() {
      const fact = f => DD.fact(f, v => esc(v));
      const docs = FACTS.docs.v;
      return `<div id="parents-att-p"><p class="meta">${esc(T("att.for", "For CBSE schools. Other boards have their own rules: ask the school."))}</p>
        <p><b>${esc(T("att.rule", "The rule"))}:</b> ${fact(FACTS.rule)}</p>
        <p><b>${esc(T("att.relax", "Exceptions"))}:</b> ${fact(FACTS.relax)}</p>
        <p><b>${esc(T("att.leave", "Leave"))}:</b> ${fact(FACTS.leave)}</p>
        <p><b>${esc(T("att.when", "When it is counted"))}:</b> ${fact(FACTS.calc)}</p>
        <p><b>${esc(T("att.warn", "Warning letters"))}:</b> ${fact(FACTS.warn)}</p>
        <h3>${esc(T("att.docs", "Documents for an exception"))}</h3>
        <table class="cutt"><thead><tr><th scope="col">${esc(T("att.ground", "Reason"))}</th><th scope="col">${esc(T("att.need", "Documents"))}</th></tr></thead>
        <tbody>${docs.map(([g, d]) => `<tr><td>${esc(g)}</td><td>${esc(d)}</td></tr>`).join("")}</tbody></table>
        <p class="meta">${fact({ ...FACTS.docs, v: T("att.docsrc", "Table from the circular") })}</p>
        <h3>${esc(T("att.dummy", "\"Dummy school\" offers"))}</h3>
        <p>${esc(T("att.dummy1", "If anyone offers a school seat where your child \"need not attend\", read what the CBSE circular says:"))}</p>
        <p>${fact(FACTS.dummy)}</p>
        <p class="meta">${esc(T("att.ask", "If your child is short of attendance, talk to the school now, not in January. Rules can change each year: read the current CBSE circular."))}</p></div>
        ${printBtn("parents-att-p", T("att.title", "School attendance: the CBSE 75% rule"))}`;
    },
  });

})();
