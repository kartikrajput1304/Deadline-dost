/* Rights and safety guides (FEATURE-PLAN-2 Phase 6). Guide tab, group "Your rights and safety". MODS group: "guide"
   (listed after mods/safety.js, whose facts 138 reuses).
   Sections (each behind its own review gate, design/REVIEW-LOG.md):
     rights-ragging   133 Anti-ragging quick help, plus a first-weeks calendar reminder      gate f133
     rights-coaching  132 Know your rights at coaching (Supreme Court, 25 July 2025)         gate f132
     rights-stay      134 Safe-stay checklist for hostels and PGs (F1 tick list)              gate f134
     rights-online    138 Online safety basics                                                gate f138
     rights-schools   184 Help contacts for schools                                           gate f184
   ⚠ REVIEW BEFORE ANY FLAG IS TURNED ON: 132 and 184 need a lawyer; 133, 134, 138 someone who knows the official
   reporting routes; anything about distress needs a counsellor. No legal advice: cards say what the official text
   says and point to the official body.
   Storage: 134's ticks only (kit tick list, key "ea-safestay", on this phone). The college start date for 133's
   reminder is kept in memory only and goes into a calendar file the student downloads; nothing is sent.
   Facts: read on 2026-12-11 on the official page named in src (see the comment on each). Supreme Court text is from
   the Record of Proceedings of 25 July 2025 on sci.gov.in, which reproduces paragraphs 35 to 39 of the judgment.
   The guideline numerals in that PDF are not cleanly extractable, so cards cite "para 35" and never a guideline number.
   Left out on purpose: the case facts, and the guideline on ceiling fans and rooftops (safe-messaging). */
(() => {
  const CK = "2026-12-11";
  const SRC = {
    // UGC home page: "Anti-ragging Helpline:1800-180-5522", "Email: helpline@antiragging.in", logo links antiragging.in.
    ugc: "https://www.ugc.gov.in/",
    // antiragging.in: "24x7 Toll Free Number" under "National Anti-Ragging Helpline"; the undertaking "confirmed by each
    // student and his/her parents or guardians, which will then be stored electronically"; "Fill Undertaking".
    ar: "https://antiragging.in/",
    // Supreme Court of India, Record of Proceedings, SLP (Crl.) 6378/2024, Sukdeb Saha v. State of Andhra Pradesh,
    // 25-07-2025 (paras 35-39 of the judgment reproduced).
    sc: "https://api.sci.gov.in/supremecourt/2024/18489/18489_2024_3_1502_62660_Order_25-Jul-2025.pdf",
    // Same as mods/wellbeing.js (kept here too, so this file's help lines never depend on another module loading).
    dghs: "https://dghs.mohfw.gov.in/national-mental-health-programme.php",
    ncert: "https://ncert.nic.in/manodarpan.php?ln=en",
  };
  const o = (v, src) => ({ v, st: "o", src, ck: CK });
  const FACTS = {
    arHelpline: o("1800-180-5522", SRC.ugc),
    arEmail: o("helpline@antiragging.in", SRC.ugc),
    ar247: o("24x7, toll-free", SRC.ar),
    arPortal: o("https://antiragging.in/", SRC.ugc),
    arUndertaking: o("Each student and their parents or guardians confirm an anti-ragging undertaking online; it is stored electronically.", SRC.ar),
    tmShort: o("14416", SRC.dghs),
    tmTollFree: o("1800-89-14416", SRC.dghs),
    mdNumber: o("8448440632", SRC.ncert),
    mdWho: o("Tele-counselling for students in schools, colleges and universities, and for their parents and teachers.", SRC.ncert),
    scCase: o("Sukdeb Saha v. State of Andhra Pradesh", SRC.sc),
    scDate: o("2025-07-25", SRC.sc),
    // Para 35 (opening words): guidelines "shall remain in force and be binding until such time as appropriate
    // legislation or regulatory frameworks are enacted by the competent authority".
    scUntil: o("They stay in force until a law or regulatory framework on this is made by the competent authority.", SRC.sc),
    // Para 36, word for word.
    scApplies: o("all educational institutions across India, including public and private schools, colleges, universities, training centres, coaching institutes, residential academies, and hostels, irrespective of their affiliation", SRC.sc),
    // Para 35: plain-words summaries. q = the exact words in the judgment for the key part of each point.
    scStudent: o([
      { t: "A mental health policy, reviewed every year, put on the institution's website and notice boards.", q: "made publicly accessible on institutional websites and notice boards" },
      { t: "Institutions with 100 or more students must have at least one qualified counsellor, psychologist or social worker. Smaller ones must have links to outside mental health professionals.", q: "shall appoint/engage at least one qualified counsellor, psychologist, or social worker" },
      { t: "Mentors or counsellors for smaller groups of students, especially during exams.", q: "especially during examination periods and academic transitions" },
      { t: "Institutions, and coaching centres in particular, should as far as possible not split batches by marks, publicly shame students, or set targets out of proportion to a student's capacity.", q: "shall, as far as possible, refrain from engaging in batch segregation based on academic performance, public shaming" },
      { t: "Suicide helpline numbers, including Tele-MANAS, shown in large print in hostels, classrooms, common areas and on websites.", q: "shall be prominently displayed in hostels, classrooms, common areas, and on websites" },
      { t: "A confidential way to report sexual assault, harassment, ragging and bullying, an internal committee or authority to act on complaints, and no punishment for students who complain.", q: "zero tolerance for retaliatory actions against complainants or whistle-blowers" },
      { t: "Regular career counselling for students and parents, including at coaching centres.", q: "including coaching centres and training institutes, shall provide regular, structured career counselling services" },
      { t: "Residential institutions, including hostel owners, wardens and caretakers, must take steps to keep campuses free from harassment, bullying and drugs.", q: "including hostel owners, wardens and caretakers, shall take proactive steps to ensure that campuses remain free from harassment, bullying, drugs" },
    ], SRC.sc),
    // Para 35 duties on staff and institutions (for 184).
    scStaff: o([
      { t: "Written steps for referring a student at once to mental health services, local hospitals and suicide prevention helplines.", q: "written protocols for immediate referral to mental health services, local hospitals, and suicide prevention helplines" },
      { t: "Training for all teaching and non-teaching staff at least twice a year, by certified mental health professionals, on psychological first aid, warning signs, response to self-harm and referral.", q: "mandatory training at least twice a year" },
      { t: "Staff trained to support students from vulnerable and marginalised backgrounds sensitively and without discrimination.", q: "sensitive, inclusive, and non-discriminatory manner" },
      { t: "Sessions for parents on student mental health and on not putting undue academic pressure on children.", q: "to avoid placing undue academic pressure" },
      { t: "Anonymised records and a yearly report to the regulator (for example the State Education Department, UGC, AICTE or CBSE).", q: "prepare an annual report" },
    ], SRC.sc),
    // Para 37 and 38 (directions, not routes we could confirm are working in a given state or district).
    scStates: o("All States and UTs were directed to notify rules within two months, as far as practicable, for registration, student protection and grievance redressal at all private coaching centres.", SRC.sc),
    scDistrict: o("A district-level monitoring committee, chaired by the District Magistrate or Collector, to oversee this, carry out inspections and receive complaints.", SRC.sc),
  };
  self.DD_RIGHTS = Object.freeze({ facts: FACTS, src: SRC });

  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("rights." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const GROUP = T("group", "Your rights and safety");
  const ext = (url, text) => { const u = DD.safeUrl(url); return u ? `<a href="${E(u)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : E(text); };
  const tel = v => /^\+?[0-9-]{3,16}$/.test(String(v)) ? `<a href="tel:${E(String(v).replace(/-/g, ""))}">${E(v)}</a>` : E(v);
  const F = (f, show) => DD.fact(f, show);
  const p = s => `<p>${s}</p>`;
  const ul = items => `<ul>${items.map(s => `<li>${s}</li>`).join("")}</ul>`;
  const callBtn = (f, label, pri) => f && f.st === "o" && f.v ? `<a class="btn${pri ? " pri" : ""}" href="tel:${E(String(f.v).replace(/-/g, ""))}">📞 ${E(label)}</a>` : "";
  const checked = () => `<p class="meta">${E(T("checked", "Checked on {d} on the official pages linked. Numbers and rules can change: check there too.", { d: DD.fmt(CK) }))}</p>`;
  const notAdvice = () => `<p class="meta">${E(T("notadvice", "This is a plain summary, not legal advice. Read the official text, and ask a lawyer or legal aid service about your own case."))}</p>`;
  const tmLine = () => p(`${E(T("tm", "Feeling low or overwhelmed? Tele-MANAS is free:"))} ${F(FACTS.tmShort, tel)} ${E(T("or", "or"))} ${F(FACTS.tmTollFree, tel)}`);
  const scDate = () => F(FACTS.scDate, v => E(DD.fmt(v)));
  const scLink = () => ext(SRC.sc, T("sc.link", "Supreme Court record of 25 July 2025 (PDF)"));
  const points = f => f && f.st === "o" && Array.isArray(f.v)
    ? ul(f.v.map(x => `${E(x.t)} <span class="meta">(${E(T("sc.words", "the judgment's words:"))} "${E(x.q)}")</span>`))
    : F(f);
  const safetyFact = k => { const S = self.DD_SAFETY; return S && S.facts ? S.facts[k] : null; };

  /* ---------- 133 Anti-ragging quick help ---------- */
  let startDay = ""; // memory only
  const RAG_REMIND = [0, 14]; // days after the start of college
  function ragReminders(day, K) {
    if (!K || !K.ics || !K.isDate(day) || FACTS.arHelpline.st !== "o") return [];
    return RAG_REMIND.map((n, i) => K.ics.reminder({ id: `antiragging-${i + 1}`, day: K.addDays(day, n),
      title: T("rag.rem.title", "Anti-ragging helpline: {n}", { n: FACTS.arHelpline.v }),
      note: T("rag.rem.note", "National Anti-Ragging Helpline {n} ({h}), email {e}. Save the number in your phone. Ragging is never your fault.", { n: FACTS.arHelpline.v, h: FACTS.ar247.v, e: FACTS.arEmail.v }) })).filter(Boolean);
  }
  DD.section("guide", {
    id: "rights-ragging",
    title: "🛡️ " + T("rag.title", "Anti-ragging: quick help"),
    group: GROUP, order: 10, gated: "f133",
    logic: { ragReminders },
    html() {
      return p(E(T("rag.intro", "Ragging is never your fault, and you can report it. Save this number now, before you need it.")))
        + `<dl class="dd-kv"><dt>${E(T("rag.line", "National Anti-Ragging Helpline"))}</dt><dd>${F(FACTS.arHelpline, tel)} · ${F(FACTS.ar247)}</dd>`
        + `<dt>${E(T("rag.email", "Email"))}</dt><dd>${F(FACTS.arEmail)}</dd>`
        + `<dt>${E(T("rag.portal", "Website"))}</dt><dd>${F(FACTS.arPortal, v => ext(v, "antiragging.in"))}</dd></dl>`
        + `<div style="display:flex;flex-wrap:wrap;gap:8px">${callBtn(FACTS.arHelpline, T("rag.call", "Call the anti-ragging helpline"), true)}</div>`
        + `<h3>${E(T("rag.und.h", "Before college starts"))}</h3>`
        + p(F(FACTS.arUndertaking))
        + `<h3>${E(T("rag.if.h", "If it happens"))}</h3>`
        + ul([
          T("rag.if1", "Get to a safe place and tell someone you trust."),
          T("rag.if2", "Call or email the helpline. You can also tell your college's anti-ragging committee or warden."),
          T("rag.if3", "Note what happened, when, where and who was there. Keep messages or screenshots."),
        ].map(E))
        + tmLine()
        + `<h3>${E(T("rag.rem.h", "Reminder for your first weeks"))}</h3>`
        + p(E(T("rag.rem.intro", "Pick the day college starts. You get a calendar file with two reminders (that day and two weeks later) holding the helpline number. The date is not saved in the app.")))
        + `<p><label for="rights-rag-day">${E(T("rag.rem.label", "College starts on"))}</label><br><input id="rights-rag-day" type="date" value="${E(startDay)}"> `
        + `<button class="btn" id="rights-rag-ics" data-dd="rights-rag-ics">📅 ${E(T("rag.rem.btn", "Add to my calendar"))}</button></p>`
        + checked();
    },
    after(root) {
      const inp = root.querySelector("#rights-rag-day");
      if (inp) inp.addEventListener("change", () => { startDay = inp.value; });
    },
  });
  DD.on("rights-rag-ics", () => {
    const K = self.DD_KIT, inp = typeof document !== "undefined" && document.getElementById ? document.getElementById("rights-rag-day") : null;
    if (inp) startDay = inp.value;
    const list = ragReminders(startDay, K);
    if (!list.length) { DD.toast(T("rag.rem.pick", "Pick the day college starts first.")); return; }
    K.ics.download(list, "anti-ragging-reminder.ics");
  });

  /* ---------- 132 Know your rights at coaching ---------- */
  DD.section("guide", {
    id: "rights-coaching",
    title: "⚖️ " + T("co.title", "Know your rights at coaching and college"),
    group: GROUP, order: 20, gated: "f132",
    html() {
      return p(`${E(T("co.intro", "On"))} ${scDate()} ${E(T("co.intro2", "the Supreme Court of India issued guidelines on student mental health in"))} <i>${F(FACTS.scCase)}</i>. ${E(T("co.applies", "They apply to"))} ${F(FACTS.scApplies, v => E(v))}.`)
        + p(F(FACTS.scUntil))
        + `<h3>${E(T("co.what", "What institutions are told to do (para 35)"))}</h3>`
        + points(FACTS.scStudent)
        + `<h3>${E(T("co.complain", "If your institution is not doing this"))}</h3>`
        + ul([
          E(T("co.c1", "Start with the institution: ask for its mental health policy, its counsellor, and its committee for complaints. The guidelines say complainants must not be punished.")),
          `${E(T("co.c2", "Ragging: the National Anti-Ragging Helpline"))} ${F(FACTS.arHelpline, tel)}.`,
          `${E(T("co.c3", "The court also directed:"))} ${F(FACTS.scStates)} ${F(FACTS.scDistrict)} ${E(T("co.c3b", "We could not confirm whether your state has made these rules or your district has set up this committee. Your District Collector's office can tell you."))}`,
        ])
        + tmLine()
        + p(`${E(T("co.read", "Read the court's own words:"))} ${scLink()}. ${E(T("co.since", "We could not confirm what has changed since that date."))}`)
        + notAdvice() + checked();
    },
  });

  /* ---------- 134 Safe-stay checklist ---------- */
  const STAY = [
    ["warden", "Is there a warden or caretaker on site, day and night? For girls, is there a woman warden?"],
    ["visit", "Have you or a family member seen the room and the building yourselves before paying?"],
    ["cctv", "Are there CCTV cameras at the entrance and in common areas, and a register for visitors?"],
    ["locks", "Do the room door and windows lock properly? Is there a fire extinguisher and a clear way out?"],
    ["deposit", "Are the deposit, the refund rules and the notice period written down? Do you get a receipt for every payment?"],
    ["rent", "Is it written down what the rent covers (food, electricity, water, Wi-Fi) and what costs extra?"],
    ["night", "What are the entry times at night, and who do you call if you are late?"],
    ["contact", "Do you have the owner's or warden's phone number, and does your family have it too?"],
    ["ask", "Have you talked to students who live there now?"],
    ["share", "Does your family have the full address?"],
  ];
  let stayList = null;
  const getStay = () => {
    const K = self.DD_KIT;
    if (!stayList && K && K.ticks) stayList = K.ticks({ id: "rights-stay", key: "ea-safestay", print: true,
      title: T("stay.list", "Questions to ask before you pay"),
      items: STAY.map(([id, fb]) => ({ id, label: T("stay." + id, fb) })) });
    return stayList;
  };
  DD.section("guide", {
    id: "rights-stay",
    title: "🏠 " + T("stay.title", "Safe-stay checklist for hostels and PGs"),
    group: GROUP, order: 30, gated: "f134",
    html() {
      const L = getStay();
      return p(E(T("stay.intro", "Many students pick a PG or hostel in a hurry. Ask these questions first, and walk away from any place that won't answer them.")))
        + (L ? L.html() : `<p class="meta">${E(T("stay.loading", "Loading…"))}</p>`)
        + p(`${E(T("stay.sc", "The Supreme Court's guidelines of"))} ${scDate()} ${E(T("stay.sc2", "say residential institutions, including hostel owners, wardens and caretakers, must take steps to keep campuses free from harassment, bullying and drugs."))} ${scLink()}`)
        + p(`${E(T("stay.rag", "Ragging in a college hostel? National Anti-Ragging Helpline:"))} ${F(FACTS.arHelpline, tel)}`)
        + tmLine() + checked();
    },
  });

  /* ---------- 138 Online safety basics ---------- */
  DD.section("guide", {
    id: "rights-online",
    title: "🔐 " + T("on.title", "Online safety basics"),
    group: GROUP, order: 40, gated: "f138",
    html() {
      const cyber = safetyFact("cyberHelpline"), portal = safetyFact("cyberPortal"), chUrl = safetyFact("chakshuUrl"), chWhat = safetyFact("chakshuWhat");
      return `<h3>${E(T("on.set.h", "Settings to check today"))}</h3>`
        + ul([
          T("on.s1", "Make your social media accounts private, and choose who can message you and add you to groups."),
          T("on.s2", "Turn off location sharing in apps that don't need it, and don't tag your home, hostel or coaching centre."),
          T("on.s3", "Use a different, strong password for your email, and turn on two-step verification."),
        ].map(E))
        + `<h3>${E(T("on.post.h", "Don't post these publicly"))}</h3>`
        + ul([
          T("on.p1", "Your admit card, scorecard or application form: they show your roll or application number, date of birth and photo."),
          T("on.p2", "Your OTPs, passwords, or a photo of your Aadhaar or bank details."),
          T("on.p3", "Private photos. Once sent, you can't control where they go."),
        ].map(E))
        + `<h3>${E(T("on.bad.h", "If someone threatens, blackmails or harasses you online"))}</h3>`
        + ul([
          E(T("on.b1", "It is not your fault. Don't pay, and don't send more photos or money: it rarely stops there.")),
          E(T("on.b2", "Don't delete the chat. Take screenshots of messages, profile names and links, with dates.")),
          E(T("on.b3", "Block and report the account in the app itself.")),
          E(T("on.b4", "Tell an adult you trust.")),
          `${E(T("on.b6", "Report the messages on Chakshu (Department of Telecommunications). It takes reports of:"))} ${F(chWhat)} ${F(chUrl, v => ext(v, "sancharsaathi.gov.in/sfc"))}`,
          `${E(T("on.b5", "Already lost money? Call the cyber crime helpline"))} ${F(cyber, tel)} ${E(T("on.b5b", "or report at"))} ${F(portal, v => ext(v, "cybercrime.gov.in"))}`,
        ])
        + tmLine() + checked();
    },
    after(root) {
      if (!self.DD_SAFETY) DD.load("mods/safety.js").then(() => { if (root.isConnected) DD.render(); }, () => {});
    },
  });

  /* ---------- 184 Help contacts for schools ---------- */
  DD.section("guide", {
    id: "rights-schools",
    title: "🏫 " + T("sch.title", "Help contacts for schools and teachers"),
    group: GROUP, order: 50, gated: "f184",
    html() {
      return p(E(T("sch.intro", "Teachers are often the first to notice that a student is struggling. Keep these numbers where every staff member can find them.")))
        + `<dl class="dd-kv">`
        + `<dt>${E(T("sch.tm", "Tele-MANAS (Ministry of Health and Family Welfare)"))}</dt><dd>${F(FACTS.tmShort, tel)} ${E(T("or", "or"))} ${F(FACTS.tmTollFree, tel)}</dd>`
        + `<dt>${E(T("sch.md", "Manodarpan (Ministry of Education)"))}</dt><dd>${F(FACTS.mdNumber, tel)}. ${F(FACTS.mdWho)}</dd>`
        + `<dt>${E(T("sch.ar", "National Anti-Ragging Helpline (colleges)"))}</dt><dd>${F(FACTS.arHelpline, tel)} · ${F(FACTS.arEmail)}</dd>`
        + `</dl>`
        + p(E(T("sch.worry", "If a student talks about not wanting to live, stay with them, don't promise to keep it secret, and get help the same day.")))
        + `<h3>${E(T("sch.sc.h", "What the Supreme Court's guidelines expect of institutions"))}</h3>`
        + p(`${E(T("sch.sc", "Guidelines of"))} ${scDate()} (${E(T("sch.sc2", "para 35; they apply to"))} ${F(FACTS.scApplies, v => E(v))}):`)
        + points(FACTS.scStaff)
        + p(E(T("sch.also", "They also cover a counsellor for institutions with 100 or more students, displaying helpline numbers in large print, and a confidential complaints committee.")) + " " + scLink())
        + notAdvice() + checked();
    },
  });
})();
