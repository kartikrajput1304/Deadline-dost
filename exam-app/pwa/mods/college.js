/* College and life after 12th (FEATURE-PLAN-2 Phase 9). Guide tab. MODS group: "guide". Uses self.DD_KIT (mods/kit.js).
   Sections (group "College and life after 12th" unless noted):
     college-apaar   192 APAAR and credits explained                     gate f192
     college-sem1    193 First-semester survival list (F1 ticks)         not gated
     college-email   197 Email-ready checklist (F1 ticks)                not gated
     college-digital 196 Digital skills mini-lessons                     not gated
     college-move    199 Moving-city first week (F1 ticks)               gate f199
     college-18      194 Turning-18 admin list (F1 ticks)                gate f194
     college-year    198 Year in review (reads on-phone data only)       gate f198   group "My year"
     college-months  200 Class 12 month by month (from the app's dates)  not gated   group "My year"
   The plan puts 192 and 197 in docs.js (Phase 5's file) and 198 in Alerts (no module hook), so they live here.
   ⚠ REVIEW BEFORE ANY FLAG IS TURNED ON (design/REVIEW-LOG.md). No legal or financial advice: each card points to the
   official body.
   Storage (this phone only, never sent; kit keys, so DD_KIT.clearAll() reaches them): ea-col-sem1, ea-col-email,
   ea-col-move, ea-col-18 (ticks). 198 writes nothing: it only reads keys in YEAR_KEYS below and DD.follows().
   Facts: read on 2026-12-11 on the official page or PDF in src; checked by tools/check_facts.mjs (self.DD_COLLEGE).
   Left out (not read on an official page): PAN rules, bank rules for turning 18, any college's attendance rule. */
(() => {
  const CK = "2026-12-11";
  const SRC = {
    apaarFaq: "https://apaar.education.gov.in/faqs",
    apaar: "https://apaar.education.gov.in/",
    // "Parental consent / refusal form for APAAR ID generation" (Annexure-1), linked from apaar.education.gov.in/resource.
    consent: "https://cdn-apaar.dl6.in/apaar/consent_form/English_APAAR_Consent_Form_V1.pdf",
    // Annexure-II: consent withdrawal (deactivation) / reactivation / modification / cancellation, same page.
    deact: "https://cdn-apaar.dl6.in/apaar/consent_form/Consent_Form_reactivation_or_deactivation_APAAR.pdf",
    abcFaq: "https://www.abc.gov.in/faq",
    sveep: "https://ecisveep.nic.in/voters/new-voter/", // ECI's voter education site: new voters
    voters: "https://voters.eci.gov.in/",
    uidai: "https://uidai.gov.in/en/enrolment-and-updates",
    sanchar: "https://www.sancharsaathi.gov.in/",
    digilocker: "https://www.digilocker.gov.in/",
    erss: "https://www.mha.gov.in/nirbhayaerss-section", // MHA: Emergency Response Support System
  };
  const o = (v, src) => ({ v, st: "o", src, ck: CK });
  const FACTS = {
    apaarId: o("A unique 12-digit ID that keeps your academic records and credits (marksheets, certificates, degrees) in one place.", SRC.apaarFaq),
    apaarLinks: o("It is linked to the Academic Bank of Credits (ABC) and DigiLocker. Once made, the APAAR ID card is in the \"Issued documents\" section of DigiLocker.", SRC.apaarFaq),
    apaarMinor: o("A parent's consent is needed if the student is a minor.", SRC.apaarFaq),
    apaarHelp: o("1800-889-3511", SRC.apaar),
    consentVoluntary: o("The official consent form calls APAAR \"a voluntary facility\". It has two options: consent, or do not consent (opt out).", SRC.consent),
    consentOptOut: o("The form says refusing an APAAR ID will not affect the student's admission, promotion, or access to government benefits.", SRC.consent),
    consentExtra: o("A separate, optional box asks whether the student's academic data may be used by scholarship portals and by talent or skill identification (recruitment) agencies. You can leave it unticked.", SRC.consent),
    consentWithdraw: o("The form says consent can be withdrawn or changed later, by a request to the school.", SRC.consent),
    deactRules: o("Withdrawing consent (deactivation) is allowed only once per APAAR ID. The request can be taken back within 45 days. A deactivated ID can be reactivated only after 90 days.", SRC.deact),
    abcWhat: o("Colleges deposit the credits you earn into your ABC account (linked to your APAAR ID). The credits can then be verified, transferred, added up and used towards a degree, diploma or certificate.", SRC.abcFaq),
    abcNeedsId: o("Without an APAAR ID, a student cannot use ABC services such as credit transfer.", SRC.abcFaq),
    abcUgc: o("Credit transfer between colleges follows the University Grants Commission's credit norms.", SRC.abcFaq),
    voteAge: o("You can register as a new voter if you are 18 on a qualifying date: 1 January, 1 April, 1 July or 1 October of the year the voter list is revised.", SRC.sveep),
    voteForm: o("New voters fill Form 6, online, or on paper (free at the Electoral Registration Officer's or Booth Level Officer's office).", SRC.sveep),
    voteHelp: o("1950", SRC.sveep),
    aadhaarMobile: o("UIDAI lists \"Mobile Number Update\" among the services in its Aadhaar app.", SRC.uidai),
    simCheck: o("Sanchar Saathi has a \"Know Mobile Connections in Your Name\" facility.", SRC.sanchar),
    emergency: o("112", SRC.erss), // "ONE INDIA ONE EMERGENCY NUMBER 112" for all kinds of emergencies
  };
  // 198 reads only these keys (other modules' opt-in stores). Each is parsed defensively: a missing or changed shape shows nothing.
  const YEAR_KEYS = ["ea-myforms-apps", "ea-adm-track-josaa", "ea-adm-track-mcc", "ea-adm-track-other", "ea-adm-choices", "ea-attempts"];
  const TICK_KEYS = ["ea-col-sem1", "ea-col-email", "ea-col-move", "ea-col-18"];

  /* ---------- pure helpers (tested in tools/test_college.mjs) ---------- */
  const isD = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const idOk = v => typeof v === "string" && /^[a-z0-9-]{1,30}$/.test(v);
  const minev = v => v && typeof v === "object" && v.on === true && v.v && typeof v.v === "object" ? v.v : null;
  // get(key) -> stored value. follows: [ids]. byId: exam id -> exam. Returns plain data, no HTML.
  function yearData(get, follows, byId) {
    const name = id => (byId[id] && byId[id].n) || "";
    const out = { followed: [], applied: [], counsel: [], choices: 0, attempts: [] };
    out.followed = [...new Set((Array.isArray(follows) ? follows : []).filter(id => idOk(id) && name(id)))].map(name);
    const apps = minev(get("ea-myforms-apps"));
    if (apps) out.applied = [...new Set(Object.keys(apps).filter(k => /^a\d{1,2}-exam$/.test(k)).map(k => apps[k]).filter(id => idOk(id) && name(id)))].map(name);
    for (const b of ["josaa", "mcc", "other"]) {
      const t = minev(get("ea-adm-track-" + b)); if (!t) continue;
      const done = Object.keys(t).filter(k => /-on$/.test(k) && isD(t[k])).length;
      out.counsel.push({ b, done });
    }
    const ch = minev(get("ea-adm-choices"));
    if (ch) out.choices = Object.keys(ch).filter(k => /^c\d{1,3}$/.test(k) && typeof ch[k] === "string" && ch[k].trim()).length;
    const at = get("ea-attempts");
    if (at && typeof at === "object" && at.on === true && Array.isArray(at.rows))
      out.attempts = at.rows.filter(r => r && idOk(r.ex) && name(r.ex) && Number.isInteger(Number(r.y))).slice(0, 50).map(r => ({ n: name(r.ex), y: Number(r.y) })).sort((a, b) => a.y - b.y);
    return out;
  }
  const PRE = ["form", "exam", "admit", "result", "counsel"];
  const KINDS_SHOWN = ["form", "close", "exam", "admit", "result", "counsel"]; // "close" = last day of a form window (e.b)
  // 12 months from `today`'s month. exams: [{id, n}], evs: id -> [{k, a, b, t, s}]. Returns [{ym, items:[{n, kind, a, s}], kinds:Set}].
  function months(today, exams, evs) {
    const [y, m] = today.split("-").map(Number), out = [];
    for (let i = 0; i < 12; i++) { const d = new Date(Date.UTC(y, m - 1 + i, 1)); out.push({ ym: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`, items: [], kinds: new Set() }); }
    const at = Object.fromEntries(out.map(r => [r.ym, r]));
    for (const x of exams) for (const e of evs(x) || []) {
      if (!e || !isD(e.a)) continue;
      const kind = PRE.find(p => String(e.k).startsWith(p)); if (!kind) continue;
      const add = (day, k) => { const r = at[day.slice(0, 7)]; if (!r || day < today) return; r.items.push({ id: x.id, n: x.n, kind: k, a: day, s: e.s }); r.kinds.add(k); };
      add(e.a, kind); // dates before today are skipped: the list is what is coming up
      if (kind === "form" && isD(e.b) && e.b > e.a) add(e.b, "close");
    }
    for (const r of out) r.items.sort((p, q) => p.a < q.a ? -1 : p.a > q.a ? 1 : p.n < q.n ? -1 : 1);
    return out;
  }
  self.DD_COLLEGE = { facts: FACTS, src: SRC, YEAR_KEYS, TICK_KEYS, yearData, months };

  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("col." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const GROUP = T("group", "College and life after 12th"), GROUP2 = T("group2", "My year");
  const K = () => self.DD_KIT || null;
  const gate = f => { const k = K(); return !!(k && k.gate && k.gate(f)); };
  const ext = (url, text) => { const u = DD.safeUrl(url); return u ? `<a href="${E(u)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : E(text); };
  const tel = v => /^[0-9-]{3,16}$/.test(String(v)) ? `<a href="tel:${E(String(v).replace(/-/g, ""))}">${E(v)}</a>` : E(v);
  const F = (f, show) => DD.fact(f, show);
  const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
  const checked = () => `<p class="meta">${E(T("checked", "Read on the official pages on {d}. Rules change: check the official page before you act. This is not legal advice.", { d: DD.fmt(CK) }))}</p>`;
  const loading = () => `<p class="meta">${E(T("loading", "Loading…"))}</p>`;
  // Guide links only to sections that show without flags (or whose flag is on).
  const guideLink = (id, text, flag) => (!flag || gate(flag)) ? `<a href="#guide/${E(id)}">${E(text)}</a>` : E(text);

  // F1 tick lists, made once each.
  const LISTS = {};
  function list(id, key, title, items, print) {
    const k = K(); if (!k || !k.ticks) return null;
    if (!LISTS[id]) LISTS[id] = k.ticks({ id, key, title, items: items(), print: !!print });
    return LISTS[id];
  }
  const it = (id, label, note) => ({ id, label: T(id, label), note: note ? T(id + ".n", note) : "" });

  /* ---------- 192 APAAR and credits (gated f192) ---------- */
  DD.section("guide", {
    id: "college-apaar", group: GROUP, order: 10, gated: "f192",
    title: T("ap.title", "🆔 APAAR ID and credits: what you agree to"),
    html() {
      return `<p>${E(T("ap.lead", "APAAR is an ID for your school and college records. The Academic Bank of Credits (ABC) uses it to keep the credits you earn in college. Here is what the official pages and forms say."))}</p>
        <h3>${E(T("ap.what", "What APAAR is"))}</h3>${li([F(FACTS.apaarId), F(FACTS.apaarLinks), F(FACTS.apaarMinor)])}
        <h3>${E(T("ap.form", "The consent form: what parents agree to"))}</h3>${li([F(FACTS.consentVoluntary), F(FACTS.consentOptOut), F(FACTS.consentExtra), F(FACTS.consentWithdraw), F(FACTS.deactRules)])}
        <p>${ext(SRC.consent, T("ap.formlink", "Consent form (PDF)"))} · ${ext(SRC.deact, T("ap.deactlink", "Form to withdraw, change or reactivate (PDF)"))}</p>
        <h3>${E(T("ap.abc", "Credits in college (ABC)"))}</h3>${li([F(FACTS.abcWhat), F(FACTS.abcNeedsId), F(FACTS.abcUgc)])}
        <p class="meta">${E(T("ap.college", "Whether your college accepts credits from another college or course is decided by that college under these norms. Ask the college before you count on it."))}</p>
        <p>${E(T("ap.help", "APAAR helpline:"))} ${F(FACTS.apaarHelp, tel)} · ${ext(SRC.apaar, "apaar.education.gov.in")} · ${ext(SRC.abcFaq, T("ap.abcfaq", "ABC questions and answers"))}</p>
        <p class="meta">${E(T("ap.dl", "How to download the ID is in"))} ${guideLink("doc-digilocker", T("ap.dllink", "DigiLocker and APAAR"))}.</p>${checked()}`;
    },
  });

  /* ---------- 193 first-semester survival list ---------- */
  const SEM1 = () => [
    it("s1-att", "Find your college's attendance rule (in the student handbook or on the notice board), and what happens if you fall short.", "Rules differ by college."),
    it("s1-cred", "Learn how many credits each course is worth and how many you need to pass the semester.", "Ask your department or read the syllabus."),
    it("s1-time", "Save your timetable, exam dates and the last date to add or drop a course (if your college allows it)."),
    it("s1-lib", "Get your library card and learn how to borrow books and use e-resources."),
    it("s1-id", "Keep your college ID card and fee receipts safe (a photo on your phone and a paper copy)."),
    it("s1-mentor", "Find your mentor or faculty adviser, and when they meet students."),
    it("s1-help", "Note where to get help: the student help desk, the counselling cell, the anti-ragging committee and the hostel warden.", "Their contacts are usually on the college website."),
    it("s1-sch", "Check scholarship renewal dates for this year, if you have one."),
    it("s1-apaar", "Check that your marks will reach your APAAR / ABC account, if your college uses it."),
  ];
  DD.section("guide", {
    id: "college-sem1", group: GROUP, order: 20,
    title: T("s1.title", "🏫 First semester: a survival list"),
    html() {
      const l = list("college-sem1", "ea-col-sem1", T("s1.head", "In your first few weeks"), SEM1, true); if (!l) return loading();
      return `<p>${E(T("s1.lead", "The first months set the tone for the whole course. Tick these off as you go."))}</p>${l.html()}`;
    },
  });

  /* ---------- 197 email-ready checklist ---------- */
  const EMAIL = () => [
    it("em-own", "The email ID is your own, not a cyber café's, a coaching centre's or a friend's."),
    it("em-pass", "You know its password and nobody else does. You can open it on your own phone."),
    it("em-recov", "Its recovery phone number is your own number (or a parent's) that you will keep for years."),
    it("em-name", "It looks sensible (your name, not a nickname). Colleges and employers will see it."),
    it("em-test", "You sent yourself a test email and it arrived (check the spam folder too)."),
    it("em-phone", "The mobile number you put on forms is in your name or a parent's, is recharged, and gets SMS."),
    it("em-same", "You use the same email and phone on every form, and wrote them down in one safe place."),
    it("em-space", "The mailbox is not full, so results and OTPs can still arrive."),
  ];
  DD.section("guide", {
    id: "college-email", group: GROUP, order: 21,
    title: T("em.title", "📧 Email and phone: ready for forms?"),
    html() {
      const l = list("college-email", "ea-col-email", T("em.head", "Before forms open"), EMAIL); if (!l) return loading();
      return `<p>${E(T("em.lead", "Login details, OTPs, admit cards and results go to this email and phone. If you lose them, it is hard to get back in."))}</p>${l.html()}
        <p class="meta">${E(T("em.never", "Never share an OTP or password with anyone, even someone who says they are from the exam body."))}</p>`;
    },
  });

  /* ---------- 196 digital skills mini-lessons ---------- */
  const LESSONS = [
    ["email", "Make an email ID", ["Open your phone's email app or a well-known email website and choose \"Create account\".", "Use your real name. Pick a password only you know and write it somewhere safe at home.", "Add your own phone number for recovery.", "Send yourself a test email."]],
    ["scan", "Scan a document to PDF", ["Put the paper on a flat, plain surface in good light.", "Use your phone's scanner (look for \"Scan\" in the camera, files or notes app).", "Crop to the page edges and check every word is readable.", "Save it as PDF with a clear name, like \"class10-marksheet.pdf\"."]],
    ["shrink", "Make a file smaller (for upload limits)", ["Check the limit on the form first (for example in KB).", "For photos, take the picture again at a lower resolution, or crop the empty space.", "For PDFs, scan in black and white or grey, at a lower quality setting.", "Check the file still reads clearly after shrinking."]],
    ["save", "Save a confirmation page", ["After you pay or submit, wait for the confirmation page to load fully.", "Use the page's own \"Print\" or \"Download\" button, or your browser's Share → Print → Save as PDF.", "If that fails, take a screenshot that shows the application number and date.", "Email the file to yourself so it is not only on one phone."]],
    ["digi", "Use DigiLocker", ["Open DigiLocker from the official site or app.", "Sign up by following the steps on the official site or app.", "Look in \"Issued documents\" for documents your board or college has issued to you.", "Never share your DigiLocker OTP or PIN with anyone."]],
  ];
  DD.section("guide", {
    id: "college-digital", group: GROUP, order: 22,
    title: T("dg.title", "📱 Phone skills for forms: 5 quick lessons"),
    html() {
      return `<p>${E(T("dg.lead", "Short how-tos for the phone tasks every form needs. Menus differ by phone, so look for the words shown."))}</p>
        ${LESSONS.map(([id, t, steps]) => `<details class="syl"><summary>${E(T("dg." + id, t))}</summary><ol>${steps.map((s, i) => `<li>${E(T("dg." + id + "." + i, s))}</li>`).join("")}</ol>
          ${id === "digi" ? `<p>${ext(SRC.digilocker, "digilocker.gov.in")}</p>` : ""}</details>`).join("")}
        <p class="meta">${E(T("dg.help", "Stuck? Ask a teacher, an older sibling or a friend you trust to sit with you. Never hand over your phone and passwords to a stranger or an agent."))}</p>`;
    },
  });

  /* ---------- 199 moving-city first week (gated f199) ---------- */
  const MOVE = () => [
    it("mv-112", "Save the emergency number 112 in your phone."),
    it("mv-help", "Save your college helpline, the hostel warden's number and your mentor's number."),
    it("mv-hosp", "Find the nearest government hospital and a pharmacy that opens late. Save their addresses."),
    it("mv-police", "Find the nearest police station and save its number."),
    it("mv-bus", "Ask the college office whether students get a local bus or metro pass, and how to apply."),
    it("mv-sim", "If you need a new SIM, buy it only from the operator's own store or an authorised shop, with your own ID."),
    it("mv-home", "Share your address, room number and college timetable with a parent or someone you trust."),
    it("mv-money", "Keep some cash and a second way to pay. Know how to block your card or UPI if your phone is lost."),
    it("mv-copies", "Keep copies of your ID and admission letter in DigiLocker or email, apart from your phone."),
  ];
  DD.section("guide", {
    id: "college-move", group: GROUP, order: 30, gated: "f199",
    title: T("mv.title", "🧭 New city: your first week"),
    html() {
      const l = list("college-move", "ea-col-move", T("mv.head", "In your first week"), MOVE, true); if (!l) return loading();
      return `<p>${E(T("mv.lead", "The first week alone in a new city can feel unsettling. These small steps help."))}</p>
        <p><b>${E(T("mv.em", "Emergency number (for all emergencies):"))}</b> ${F(FACTS.emergency, tel)}</p>
        ${l.html()}
        <p class="meta">${E(T("mv.sim", "To see which mobile numbers are in your name:"))} ${F(FACTS.simCheck)} ${ext(SRC.sanchar, "sancharsaathi.gov.in")}</p>
        <p class="meta">${E(T("mv.pack", "Packing and hostel checks are in"))} ${guideLink("pg-moving", T("mv.packlink", "Moving to college: checklist"))}.</p>${checked()}`;
    },
  });

  /* ---------- 194 turning-18 admin list (gated f194) ---------- */
  const EIGHTEEN = () => [
    it("e-vote", "Register as a voter (Form 6) once you are 18 on a qualifying date."),
    it("e-bank", "Ask your bank what changes in your account now that you are 18, and whether your scholarship account needs updating."),
    it("e-mobile", "Make sure your own mobile number is the one on your Aadhaar, bank account and DigiLocker."),
    it("e-digi", "Keep your marksheets, ID and certificates in DigiLocker, plus paper copies at home."),
    it("e-sim", "Check which SIMs are in your name, and report any you don't know."),
    it("e-sign", "Use the same name and signature on every new document, as on your Class 10 certificate."),
  ];
  DD.section("guide", {
    id: "college-18", group: GROUP, order: 31, gated: "f194",
    title: T("e.title", "🎂 Turning 18: an admin list"),
    html() {
      const l = list("college-18", "ea-col-18", T("e.head", "When you turn 18"), EIGHTEEN, true); if (!l) return loading();
      return `<p>${E(T("e.lead", "Most of these get done in a rush at the last minute. Do them calmly, one at a time, only on official sites."))}</p>${l.html()}
        <h3>${E(T("e.vote", "Voter ID (Election Commission of India)"))}</h3>${li([F(FACTS.voteAge), F(FACTS.voteForm), `${E(T("e.vhelp", "Voter helpline:"))} ${F(FACTS.voteHelp, tel)}`])}
        <p>${ext(SRC.voters, T("e.portal", "Voters' service portal (voters.eci.gov.in)"))}</p>
        <h3>${E(T("e.ids", "Mobile number and documents"))}</h3>${li([F(FACTS.aadhaarMobile), F(FACTS.simCheck)])}
        <p>${ext(SRC.uidai, "uidai.gov.in")} · ${ext(SRC.sanchar, "sancharsaathi.gov.in")} · ${ext(SRC.digilocker, "digilocker.gov.in")}</p>
        <p class="meta">${E(T("e.noadv", "For PAN, bank or tax questions, ask your bank or the official department. We don't give legal or financial advice."))}</p>${checked()}`;
    },
  });

  /* ---------- 198 year in review (gated f198): reads on-phone data only, writes nothing, sends nothing ---------- */
  const BODY = { josaa: "JoSAA", mcc: "MCC (NEET UG)", other: "Other counselling" };
  DD.section("guide", {
    id: "college-year", group: GROUP2, order: 10, gated: "f198",
    title: T("yr.title", "🗓 My year in review"),
    html() {
      const y = yearData(k => YEAR_KEYS.includes(k) ? DD.get(k, null) : null, DD.follows(), DD.byId || {});
      const none = !y.followed.length && !y.applied.length && !y.counsel.length && !y.choices && !y.attempts.length;
      const head = `<p>${E(T("yr.lead", "A summary of what you saved in this app this year, for next year or for a younger brother or sister."))}</p>
        <p class="meta">🔒 ${E(T("yr.priv", "Made on this phone from what you saved here. Nothing is sent anywhere. Application numbers and marks you saved are not shown here."))}</p>`;
      if (none) return head + `<p>${E(T("yr.empty", "Nothing saved yet. Follow exams (☆), or turn on saving in \"My forms\" or \"My counselling steps\", and your year will show here."))}</p>`;
      const sec = (t, body) => `<h3>${E(t)}</h3>${body}`;
      const names = a => li(a.map(E));
      const body = [
        y.followed.length ? sec(T("yr.fol", "Exams I followed ({n})", { n: y.followed.length }), names(y.followed)) : "",
        y.applied.length ? sec(T("yr.app", "Exams I applied for ({n})", { n: y.applied.length }), names(y.applied)) : "",
        y.counsel.length ? sec(T("yr.cou", "Counselling"), li(y.counsel.map(c => E(T("yr.coun", "{b}: {n} steps marked done", { b: T("yr.b." + c.b, BODY[c.b]), n: c.done }))))) : "",
        y.choices ? sec(T("yr.ch", "Choice list"), `<p>${E(T("yr.chn", "{n} choices in my draft list.", { n: y.choices }))}</p>`) : "",
        y.attempts.length ? sec(T("yr.att", "Attempts"), li(y.attempts.map(a => E(`${a.n} (${a.y})`)))) : "",
      ].join("");
      const K0 = K();
      return head + `<div id="college-year-box">${body}<p class="meta">${E(T("yr.made", "Made on {d}.", { d: DD.fmt(DD.TODAY) }))}</p></div>
        <p class="noprint">${K0 && K0.printButton ? K0.printButton("college-year-box", T("yr.ptitle", "My year in review")) : ""}</p>`;
    },
  });

  /* ---------- 200 Class 12 month by month (from the app's own dates and guides) ---------- */
  const KIND = { form: "Form opens", close: "Form closes", exam: "Exam", admit: "Admit card", result: "Result", counsel: "Counselling" };
  // Each kind of date links to the Guide section that helps with it (all shown without flags).
  const TIP = {
    form: ["ap-mistakes", "Form mistakes to avoid"], close: ["ap-proof", "Save your proof"], exam: ["examday-kit", "Exam-day kit"], admit: ["examday-admit", "Admit-card checker"],
    result: ["score-sheet", "Score yourself from the response sheet"], counsel: ["adm-choice", "Choice filling: order, float, slide, freeze"],
  };
  const MAX = 6;
  DD.section("guide", {
    id: "college-months", group: GROUP2, order: 20,
    title: T("mo.title", "📅 Class 12 month by month"),
    html() {
      const fol = DD.follows().filter(id => DD.byId && DD.byId[id]);
      const list = fol.length ? fol.map(id => DD.byId[id]) : (DD.exams || []).filter(x => x.c !== "brd");
      const rows = months(DD.TODAY, list, x => DD.events(x));
      const head = `<p>${E(T("mo.lead", "What is coming up, month by month, with the Guide card that helps. Dates come from this app's exam list."))}</p>
        <p class="meta">${E(fol.length ? T("mo.fol", "Showing exams you follow ({n}).", { n: fol.length }) : T("mo.all", "Showing all exams. Follow exams (☆) to see only yours."))}
        ${E(T("mo.st", "Each date shows whether it is Official, Reported or Expected. Check the official website before you act."))}</p>
        <p>${E(T("mo.start", "Not sure which exams to follow? Start with"))} ${guideLink("elig", T("mo.elig", "Which exams can I take?"))} ${E(T("mo.and", "and"))} ${guideLink("paths-course", T("mo.course", "Courses after 12th"))}.</p>`;
      return head + rows.map(r => {
        const label = DD.fmt(`${r.ym}-01`).replace(/^\d+ /, "");
        if (!r.items.length) return `<h3>${E(label)}</h3><p class="meta">${E(T("mo.none", "No dates on file for this month."))}</p>`;
        const shown = r.items.slice(0, MAX).map(i => `${E(DD.fmt(i.a))}: ${E(i.n)}, ${E(T("mo.k." + i.kind, KIND[i.kind]).toLowerCase())} ${DD.stTag(i.s)}`);
        const more = r.items.length > MAX ? `<p class="meta">${E(T("mo.more", "and {n} more", { n: r.items.length - MAX }))}</p>` : "";
        const tips = KINDS_SHOWN.filter(k => r.kinds.has(k)).map(k => guideLink(TIP[k][0], T("mo.t." + k, TIP[k][1])));
        return `<h3>${E(label)}</h3>${li(shown)}${more}${tips.length ? `<p class="meta">${E(T("mo.help", "Helps this month:"))} ${tips.join(" · ")}</p>` : ""}`;
      }).join("");
    },
  });
})();
