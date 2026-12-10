/* Deadline Dost module: board-exam guides (needs-doc Part 3 items 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15).
   MODS group: "guide". Contract: design/MODULE-CONTRACT.md.
   Sections (Guide tab, group "Board exams & results"): gb-papers, gb-practicals, gb-internal, gb-examday,
   gb-results, and, behind the "planb" review flag, gb-recheck, gb-supp, gb-improve.
   Storage: "ea-gb-day" = ids of exam-day checklist items the student ticked. Only on this phone; no personal data.
   Every source below was opened on 2026-12-09 and its content read, except umang.gov.in (named in CBSE's 2026
   result notice; the site is a JavaScript app, so only reachability was checked). Rules change every year, so each guide tells the
   student to check the current official notice. Nothing here is a guarantee. */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const CK = "2026-12-09";
  const CB = "https://www.cbse.gov.in/cbsenew/";
  const CBD = CB + "documents/";

  /* ---------- official sources (all opened and read on CK) ---------- */
  const SRC = {
    // CBSE Academic (cbseacademic.nic.in)
    sqp27: "https://cbseacademic.nic.in/SQP_CLASSXII_2026-27.html",      // Class XII SQP + marking scheme, exam 2026-27
    sqp26: "https://cbseacademic.nic.in/SQP_CLASSXII_2025-26.html",      // previous session
    sqpArc: "https://cbseacademic.nic.in/sqp_archive.html",              // older SQPs
    qb12: "https://cbseacademic.nic.in/qbclass12.html",                  // Class XII question bank
    curr27: "https://cbseacademic.nic.in/curriculum_2027.html",          // 2026-27 curriculum, subject-wise (practical lists)
    // CBSE main site (cbse.gov.in)
    cbse: "https://www.cbse.gov.in/cbsenew/cbse.html",                   // home: circulars and notices
    pastQp: CB + "question-paper.html",                                  // previous years' question papers
    ms: CB + "marking-scheme.html",                                      // marking schemes of past exams
    rchk: CB + "rchk/rchk.html",                                         // post-result: photocopy / verification / re-evaluation
    marks27: CBD + "Circular_Marks_Bifurcation_06112026%20-.pdf",        // theory / practical / project / IA split, exam 2026-27
    sop27: CBD + "Guidelines_SOP_Conduct_Practical_Examinations_07122026.pdf", // practicals / project / IA SOP for 2027
    result26: CBD + "PRESS_RELAESE_CLASS_XII_2026_MAIN_13052026.pdf",    // 2026 result: where to see it
    prdf26: CBD + "Notice_Post_Result_Declaration_XII_2026_17052026.pdf",// 2026 post-result fees and windows
    guide26: CBD + "GUIDANCE_STUDENTS_PARENTS_21062026.pdf",             // 2026 verification / re-evaluation FAQ
    suppLoc26: CBD + "Online_Submission_List_Candidates_XII_Supplementary_2026_30062026.pdf", // who could sit the 2026 supplementary exam
    suppAdmit26: CBD + "Issuance_Admit_card_Supplementary_2026_21072026.pdf", // how admit cards were issued (2026 supplementary)
    suppRes26: CBD + "Press_Release_Supplementary_2026_12082026.pdf",    // 2026 supplementary result
    qpAdmit26: CBD + "Ensuring_distribution_question_Admit_Cards_2026_14022026.pdf", // question paper must match subject on admit card
    // Results and documents
    dlResults: "https://results.digilocker.gov.in/",
    digilocker: "https://www.digilocker.gov.in/",
    apaar: "https://apaar.education.gov.in/",
    apaarFaq: "https://apaar.education.gov.in/faqs",
    umang: "https://umang.gov.in/",                                      // named in CBSE's 2026 result notice; JS app, content not readable
    // CISCE (ISC, Class 12)
    cisce: "https://cisce.org/",
    iscSpec: "https://cisce.org/isc-specimen-question-papers/",
    iscRegs: "https://cisce.org/regulations-and-syllabuses-isc/",
    cisceNotif: "https://cisce.org/notifications-archive/",
    isc27: "https://cisce.org/wp-content/uploads/2026/11/ISC-Year-2027-Examination_Timetable-and-Instructions-to-Candidates.pdf",
  };

  /* ---------- facts (checked by tools/check_facts.mjs) ---------- */
  // Marks split, Class XII, exam 2026-27: [theory, practical, project, internal assessment]; 0 = not in that subject.
  const SPLIT = [
    ["301", "English Core", 80, 0, 0, 20],
    ["041", "Mathematics", 80, 0, 0, 20],
    ["042", "Physics", 70, 30, 0, 0],
    ["043", "Chemistry", 70, 30, 0, 0],
    ["044", "Biology", 70, 30, 0, 0],
    ["055", "Accountancy", 80, 0, 20, 0],
    ["054", "Business Studies", 80, 0, 20, 0],
    ["030", "Economics", 80, 0, 20, 0],
    ["027", "History", 80, 0, 20, 0],
    ["029", "Geography", 70, 30, 0, 0],
    ["028", "Political Science", 80, 0, 20, 0],
  ];
  const FACTS = {
    // CBSE SOP dated 07 Dec 2026: practicals, project work and IA for 2026-27 run 1 Jan 2027 to 13 Feb 2027
    // in all CBSE schools in India and abroad, except winter-bound schools.
    pracWindow: { v: ["2027-01-01", "2027-02-13"], st: "o", src: SRC.sop27, ck: CK },
    marksSplit: { v: SPLIT, st: "o", src: SRC.marks27, ck: CK },
    // CISCE ISC 2027 instructions: "results will be declared in the month of April/May 2027".
    iscResult: { v: "April/May 2027", st: "o", src: SRC.isc27, ck: CK },
    // CISCE ISC 2027 directions to candidates.
    iscSeated: { v: 30, st: "o", src: SRC.isc27, ck: CK },   // minutes before the start: be seated
    iscReading: { v: 15, st: "o", src: SRC.isc27, ck: CK },  // minutes of reading time, on top of writing time
    // Post-result fees and windows for the 2027 exam: not published yet. 2026 values are in the notice linked
    // as "last year" in the text, but the 2026 fees were a one-off cut, so they are not shown as figures.
    rchkFee27: { v: null, st: "e", src: SRC.rchk, ck: CK },
    rchkWindow27: { v: null, st: "e", src: SRC.rchk, ck: CK },
    // How many subjects a student may take in the 2027 supplementary exam: not published yet.
    suppRule27: { v: null, st: "e", src: SRC.cbse, ck: CK },
    // CBSE 2026 supplementary notice (30 Jun 2026): improvement of performance "in 01 subject" for students
    // who passed the 2026 main exam. Shown with its year; next year's rule may differ.
    improve26: { v: 1, st: "o", src: SRC.suppLoc26, ck: CK },
  };
  self.DD_GB = { src: SRC, facts: FACTS };

  /* ---------- helpers ---------- */
  const T = (k, fb, vars) => DD.t("gb." + k, fb, vars);
  const esc = s => DD.esc(String(s));
  const P = (k, fb, vars) => `<p>${esc(T(k, fb, vars))}</p>`;
  const UL = items => `<ul>${items.map(([k, fb]) => `<li>${esc(T(k, fb))}</li>`).join("")}</ul>`;
  const OL = items => `<ol>${items.map(([k, fb]) => `<li>${esc(T(k, fb))}</li>`).join("")}</ol>`;
  const H = (k, fb) => `<h3>${esc(T(k, fb))}</h3>`;
  const link = (url, label) => {
    const u = DD.safeUrl(url);
    return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label)} ↗</a>` : "";
  };
  // "Official source" line that ends every guide. list = [[srcKey, labelKey, English label], ...]
  const sources = list => `<p class="meta"><b>${esc(T("src", "Official source"))}:</b> ${
    list.map(([s, k, fb]) => link(SRC[s], T(k, fb))).filter(Boolean).join(" · ")}</p>
    <p class="meta">${esc(T("checked", "Checked on {d}. Rules change every year: check your board's current notice before you act.", { d: DD.fmt(CK) }))}</p>`;
  const fact = (f, show) => DD.fact(f, show);
  const n = v => esc(v);

  const G = T("group", "Board exams & results");

  /* ---------- 1. Sample papers, marking schemes, past papers (items 4, 5) ---------- */
  DD.section("guide", {
    id: "gb-papers", group: G, order: 10,
    title: T("papers.title", "Sample papers and past papers"),
    html: () =>
      P("papers.p1", "Practise with the board's own papers. They show the pattern, the type of questions and how marks are given.") +
      H("papers.cbse", "CBSE") +
      `<ul>
        <li>${link(SRC.sqp27, T("papers.l.sqp27", "Sample papers and marking schemes, exam 2026-27"))} <span class="meta">${esc(T("papers.sqpnote", "Use these first: they match this year's pattern."))}</span></li>
        <li>${link(SRC.sqp26, T("papers.l.sqp26", "Sample papers 2025-26"))} · ${link(SRC.sqpArc, T("papers.l.arc", "Older sample papers"))}</li>
        <li>${link(SRC.pastQp, T("papers.l.past", "Previous years' question papers"))}</li>
        <li>${link(SRC.ms, T("papers.l.ms", "Marking schemes of past exams"))}</li>
        <li>${link(SRC.qb12, T("papers.l.qb", "Class XII question bank"))}</li>
      </ul>` +
      H("papers.isc", "ISC (CISCE)") +
      `<ul><li>${link(SRC.iscSpec, T("papers.l.isc", "ISC specimen question papers"))}</li></ul>` +
      H("papers.state", "State boards") +
      P("papers.state.p", "Your state board's website may have model or past papers. Use only the board's own site, not copies on other sites.") +
      H("papers.how", "How to use them") +
      UL([
        ["papers.h1", "Do one full paper in the real time limit, without notes."],
        ["papers.h2", "Check it against the marking scheme: see which steps and key words earn marks."],
        ["papers.h3", "Note the questions you lost marks on, and revise those topics."],
        ["papers.h4", "Pattern changes can happen. If a sample paper and an old paper differ, follow this year's sample paper."],
      ]) +
      `<p class="meta">${esc(T("papers.boards", "The Study tab also has official paper links for each subject."))}</p>` +
      sources([["sqp27", "s.sqp27", "CBSE Academic: sample papers 2026-27"], ["pastQp", "s.past", "CBSE: question papers"], ["ms", "s.ms", "CBSE: marking schemes"], ["iscSpec", "s.iscspec", "CISCE: specimen papers"]]),
  });

  /* ---------- 2. Practicals, file and viva (item 7) ---------- */
  DD.section("guide", {
    id: "gb-practicals", group: G, order: 20,
    title: T("prac.title", "Practicals, project and viva"),
    html: () =>
      P("prac.p1", "Practical and project marks are earned in school, before the theory exam. They are easy marks to lose if you leave things to the last week.") +
      H("prac.file", "Your practical file") +
      UL([
        ["prac.f1", "Write each experiment soon after you do it: aim, materials, procedure, observations, result."],
        ["prac.f2", "Record the readings you actually got. Don't copy someone else's."],
        ["prac.f3", "Keep the index up to date and get each entry checked or signed as your teacher asks."],
        ["prac.f4", "Draw neat, labelled diagrams in pencil."],
      ]) +
      H("prac.viva", "Viva") +
      UL([
        ["prac.v1", "Know the aim and the idea behind each experiment in your file."],
        ["prac.v2", "Be ready to explain your own project: why you chose it, what you did, what you found."],
        ["prac.v3", "If you don't know an answer, say so calmly. Don't guess wildly."],
      ]) +
      H("prac.lab", "On the day") +
      UL([
        ["prac.d1", "Carry your file, project and anything your teacher asked for."],
        ["prac.d2", "Follow lab safety rules and the examiner's instructions."],
        ["prac.d3", "If you are ill or can't come on your date, tell your school at once. Ask them what can be done."],
      ]) +
      P("prac.list", "The list of experiments and the project rules for each subject are in the CBSE curriculum for this year. Ask your teacher which ones your school will use.") +
      `<p class="meta">${esc(T("prac.see", "Dates and marks: see \"Internal assessment and practical marks\"."))} <button class="btn" data-dd="gb-go" data-gb-to="gb-internal">${esc(T("prac.go", "Open"))}</button></p>` +
      sources([["curr27", "s.curr", "CBSE Academic: curriculum 2026-27 (by subject)"], ["sop27", "s.sop", "CBSE: practicals, project and IA guidelines 2027"], ["iscRegs", "s.iscregs", "CISCE: ISC regulations and syllabuses"]]),
  });

  /* ---------- 3. Internal assessment and practical marks (item 8) ---------- */
  const splitTable = rows => {
    const dash = v => v ? n(v) : "–";
    return `<table class="cutt"><thead><tr><th scope="col">${esc(T("int.th.sub", "Subject"))}</th><th scope="col">${esc(T("int.th.th", "Theory"))}</th><th scope="col">${esc(T("int.th.pr", "Practical"))}</th><th scope="col">${esc(T("int.th.pj", "Project"))}</th><th scope="col">${esc(T("int.th.ia", "Internal assessment"))}</th></tr></thead><tbody>${
      rows.map(r => `<tr><th scope="row">${esc(r[1])} <span class="meta">(${esc(r[0])})</span></th><td class="n">${dash(r[2])}</td><td class="n">${dash(r[3])}</td><td class="n">${dash(r[4])}</td><td class="n">${dash(r[5])}</td></tr>`).join("")}</tbody></table>`;
  };
  DD.section("guide", {
    id: "gb-internal", group: G, order: 30,
    title: T("int.title", "Internal assessment and practical marks"),
    html: () =>
      P("int.p1", "In most subjects, part of your marks comes from school: practicals, a project, or internal assessment. The rest comes from the theory exam.") +
      H("int.cbse", "CBSE: marks split, Class 12, exam 2026-27") +
      `<div class="cutw">${fact(FACTS.marksSplit, splitTable)}</div>` +
      `<p class="meta">${esc(T("int.note", "Maximum marks out of 100. Other subjects are in the same CBSE circular."))}</p>` +
      H("int.when", "When CBSE practicals, project and IA happen") +
      `<p>${esc(T("int.when.p", "For 2026-27, in schools that are not winter-bound:"))} ${fact(FACTS.pracWindow, v => esc(DD.fmt(v[0]) + " – " + DD.fmt(v[1])))}</p>` +
      UL([
        ["int.r1", "Your school sets your exact dates within this period. Ask your teacher."],
        ["int.r2", "CBSE told schools: if you can't attend on your date but can come on another date, the practical can be rescheduled. You are marked absent only if you don't appear at all."],
        ["int.r3", "Once your school uploads the marks, CBSE says they are final and can't be corrected. If something looks wrong, ask your teacher before upload."],
      ]) +
      H("int.isc", "ISC (CISCE) and state boards") +
      P("int.isc.p", "The split differs by subject and board. Check your board's notice for this year. For ISC, see the regulations and syllabuses for your subject.") +
      sources([["marks27", "s.marks", "CBSE: marks split circular 2026-27"], ["sop27", "s.sop", "CBSE: practicals, project and IA guidelines 2027"], ["iscRegs", "s.iscregs", "CISCE: ISC regulations and syllabuses"]]),
  });

  /* ---------- 4. Exam day checklist (items 9, 10) ---------- */
  const DAY = [
    ["admit", "Admit card, checked: name, photo, subjects and subject codes are right"],
    ["read", "Read the instructions printed on the admit card"],
    ["route", "Know the way to the exam centre and how long it takes"],
    ["time", "Plan to reach by the reporting time printed on the admit card"],
    ["pens", "Pens and stationery your board allows"],
    ["nophone", "Phone, smartwatch and earbuds left at home, or as your centre says"],
    ["water", "Sleep, food and water sorted the night before"],
  ];
  const dayGet = () => { const v = DD.get("ea-gb-day", []); return Array.isArray(v) ? v.filter(x => DAY.some(d => d[0] === x)) : []; };
  DD.section("guide", {
    id: "gb-examday", group: G, order: 40,
    title: T("day.title", "Exam day checklist"),
    html: () => {
      const on = new Set(dayGet());
      return H("day.admit", "Admit card") +
        UL([
          ["day.a1", "Regular students: ask your school when you will get your admit card. For the 2026 supplementary exam, CBSE asked schools to download admit cards and give them to students, signed and stamped by the principal."],
          ["day.a2", "Private candidates: CBSE puts the admit card link in its notice. Check this year's notice."],
          ["day.a3", "Check every subject and subject code on it. Some subjects, such as some languages, have two codes with different syllabi. CBSE says you get only the question paper of the subject on your admit card, and sitting a different paper can get you marked absent in that subject. Check the paper you are handed matches your admit card."],
          ["day.a4", "If anything is wrong, tell your school straight away, well before the exam."],
        ]) +
        H("day.list", "Tick off before you leave") +
        `<div class="gb-day">${DAY.map(([id, fb]) => `<label class="step"><input type="checkbox" id="gb-day-${id}" data-gb-day="${id}"${on.has(id) ? " checked" : ""}> ${esc(T("day.i." + id, fb))}</label>`).join("")}</div>` +
        `<p><button class="btn" data-dd="gb-day-reset">${esc(T("day.reset", "Clear ticks"))}</button> <span class="meta">${esc(T("day.saved", "Ticks are saved only on this phone."))}</span></p>` +
        H("day.cbse", "CBSE") +
        P("day.cbse.p", "Follow the instructions printed on your CBSE admit card and the ones your centre gives. They tell you the reporting time and what you may carry.") +
        H("day.isc", "ISC (CISCE): what CISCE lists for 2027") +
        `<ul>
          <li>${esc(T("day.isc.seat", "Be seated this many minutes before the paper starts:"))} ${fact(FACTS.iscSeated)}</li>
          <li>${esc(T("day.isc.read", "Reading time for the question paper, in minutes, on top of the writing time:"))} ${fact(FACTS.iscReading)}</li>
          <li>${esc(T("day.isc.carry", "Allowed: the Admission Card issued by CISCE; blue or black pens, pencils, scale, eraser, sharpener, coloured pencils, drawing instruments; a calculator only of the kind CISCE allows."))}</li>
          <li>${esc(T("day.isc.no", "Not allowed: books, notes or chits; mobiles, smartwatches, earbuds, smart glasses or any device that can connect; wallets, cash and handbags."))}</li>
          <li>${esc(T("day.isc.dress", "Dress: school uniform if you study in a school."))}</li>
        </ul>` +
        H("day.state", "State boards") +
        P("day.state.p", "Rules differ. Follow your admit card and your board's notice for this year.") +
        sources([["suppAdmit26", "s.admit", "CBSE: admit card notice (2026 supplementary)"], ["qpAdmit26", "s.qpadmit", "CBSE: question paper must match admit card (2026)"], ["isc27", "s.isc27", "CISCE: ISC 2027 timetable and instructions"]]);
    },
    after(root) {
      root.querySelectorAll("input[data-gb-day]").forEach(inp => inp.addEventListener("change", () => {
        const set = new Set(dayGet()), id = inp.dataset.gbDay;
        if (!DAY.some(d => d[0] === id)) return;
        if (inp.checked) set.add(id); else set.delete(id);
        DD.set("ea-gb-day", [...set]);
      }));
    },
  });
  DD.on("gb-day-reset", () => { DD.set("ea-gb-day", []); DD.render(); });
  // In-app jumps between guides: only these ids.
  const GO = new Set(["gb-internal", "doc-digilocker"]);
  DD.on("gb-go", el => { const to = el && el.dataset && el.dataset.gbTo; if (GO.has(to)) DD.go("guide/" + to); });

  /* ---------- 5. Results, marksheet, DigiLocker and APAAR (items 11, 12) ---------- */
  DD.section("guide", {
    id: "gb-results", group: G, order: 50,
    title: T("res.title", "Results, marksheet and DigiLocker"),
    html: () =>
      H("res.where", "Where results come out") +
      `<ul>
        <li>${esc(T("res.cbse", "CBSE: in 2026 CBSE listed these official places: its website, the DigiLocker results portal, and the UMANG app or website."))} ${link(SRC.dlResults, T("res.l.dlr", "DigiLocker results"))} · ${link(SRC.umang, T("res.l.umang", "UMANG"))}</li>
        <li>${esc(T("res.isc", "ISC (CISCE): results go on the CISCE website. CISCE says ISC 2027 results will be declared in:"))} ${fact(FACTS.iscResult)} ${link(SRC.cisce, T("res.l.cisce", "CISCE"))}</li>
        <li>${esc(T("res.state", "State boards: your board's own website. Many state boards also appear on the DigiLocker results portal."))}</li>
      </ul>` +
      P("res.date", "The result date is announced by the board.") +
      `<p class="note">${esc(T("res.fake", "Use only official sites. Never pay anyone to \"see\" or \"change\" your result."))}</p>` +
      H("res.ms", "Your marksheet") +
      UL([
        ["res.m1", "In 2026, CBSE said it puts marksheet-cum-certificates (and migration certificates where applicable) in DigiLocker right after the result."],
        ["res.m2", "In 2026, CBSE said printed marksheets for regular students are given through their schools."],
        ["res.m3", "Save a copy of the digital marksheet. Colleges and counselling often ask for it."],
      ]) +
      H("res.dl", "DigiLocker: how to start") +
      OL([
        ["res.d1", "Open the official DigiLocker website or app (links below)."],
        ["res.d2", "Register and verify yourself."],
        ["res.d3", "Fetch your documents from your board once they are issued."],
        ["res.d4", "Share them when a college or counselling asks. Set up your account before results, so you are not stuck on result day."],
      ]) +
      H("res.ap", "APAAR ID") +
      UL([
        ["res.p1", "APAAR is a 12-digit ID that keeps your academic records in one place."],
        ["res.p2", "Your school creates it after checking your details. A parent gives consent if you are a minor."],
        ["res.p3", "The name in your school record should match your Aadhaar. Ask your school if it doesn't."],
        ["res.p4", "Once made, the APAAR ID card appears in DigiLocker under Issued Documents."],
      ]) +
      `<p class="meta">${esc(T("res.more", "More on documents:"))} <button class="btn" data-dd="gb-go" data-gb-to="doc-digilocker">${esc(T("res.more.l", "DigiLocker and APAAR"))}</button></p>` +
      sources([["result26", "s.res26", "CBSE: 2026 result notice"], ["suppRes26", "s.suppres", "CBSE: supplementary result 2026"], ["dlResults", "s.dlr", "DigiLocker results"], ["digilocker", "s.dl", "DigiLocker"], ["apaarFaq", "s.apaar", "APAAR FAQs"], ["isc27", "s.isc27", "CISCE: ISC 2027 timetable and instructions"]]),
  });

  /* ---------- 6. Re-check: photocopy, verification, re-evaluation (item 13) [planb] ---------- */
  DD.section("guide", {
    id: "gb-recheck", group: G, order: 60, gated: "planb",
    title: T("rchk.title", "After the result: re-check your marks"),
    html: () =>
      P("rchk.p1", "If you think a paper was marked wrongly, your board lets you ask for a check. The windows are short, often just a few days, and open soon after the result. Watch the official notice.") +
      H("rchk.cbse", "CBSE: the steps (as in 2026)") +
      OL([
        ["rchk.s1", "Apply for a scanned copy (photocopy) of your evaluated answer book."],
        ["rchk.s2", "Look through it carefully, page by page, against the marking scheme."],
        ["rchk.s3", "Then you can apply for verification (for problems like missing pages, missing extra sheets, maps or graphs, blurred pages, someone else's answer book, or marking against the wrong set's scheme)."],
        ["rchk.s4", "And/or apply for re-evaluation of specific questions you think were under-marked."],
        ["rchk.s5", "Results of the check came on the DigiLocker results portal in 2026."],
      ]) +
      `<p class="note">${esc(T("rchk.warn", "CBSE says marks may go up, go down or stay the same after re-evaluation."))}</p>` +
      `<p>${esc(T("rchk.fee", "Fees for the 2027 exam:"))} ${fact(FACTS.rchkFee27)}</p>` +
      `<p>${esc(T("rchk.win", "Application windows for the 2027 exam:"))} ${fact(FACTS.rchkWindow27)}</p>` +
      `<p class="meta">${esc(T("rchk.last", "Last year's fees and dates are in CBSE's 2026 notice. They change each year, so use them only as a rough idea."))} ${link(SRC.prdf26, T("rchk.l.last", "2026 notice"))}</p>` +
      H("rchk.isc", "ISC (CISCE)") +
      P("rchk.isc.p", "CISCE runs its own recheck and re-evaluation. In 2026 it announced recheck results first, then took re-evaluation requests. Check the CISCE notifications page for this year's steps.") +
      H("rchk.state", "State boards") +
      P("rchk.state.p", "Check your board's notice for this year: the steps and fees differ by board.") +
      sources([["rchk", "s.rchk", "CBSE: post-result facilities page"], ["guide26", "s.guide26", "CBSE: verification and re-evaluation guidance 2026"], ["cisceNotif", "s.cnotif", "CISCE: notifications"]]),
  });

  /* ---------- 7. Compartment / supplementary (item 14) [planb] ---------- */
  DD.section("guide", {
    id: "gb-supp", group: G, order: 70, gated: "planb",
    title: T("supp.title", "Didn't clear a subject? The supplementary exam"),
    html: () =>
      P("supp.p1", "Not clearing a subject is not the end of the year. CBSE holds a supplementary (compartment) exam some weeks after the result, so you can try to clear it without waiting a whole year.") +
      H("supp.cbse", "CBSE: who could take it in 2026") +
      UL([
        ["supp.c1", "Students whose result was \"Compartment\" after their first attempt at Class 12."],
        ["supp.c2", "Students who passed after a subject was replaced by an additional subject, and wanted to try the main subject again."],
        ["supp.c3", "Students who passed and wanted to improve one subject (see \"Improvement exam\")."],
      ]) +
      `<p>${esc(T("supp.rule", "Rules for the 2027 supplementary exam:"))} ${fact(FACTS.suppRule27)}</p>` +
      H("supp.how", "How to apply") +
      UL([
        ["supp.h1", "Regular students: talk to your school soon after the result. In 2026, schools submitted the list of candidates to CBSE."],
        ["supp.h2", "Private candidates: CBSE publishes a separate notice for you. Check this year's notice."],
        ["supp.h3", "In 2026, CBSE results for the supplementary exam came on the DigiLocker results portal."],
      ]) +
      P("supp.adm", "If you are applying to college or an entrance exam, check its bulletin for what it accepts while a supplementary result is pending.") +
      H("supp.isc", "ISC (CISCE) and state boards") +
      P("supp.isc.p", "Rules differ by board. Check your board's notice for this year.") +
      sources([["suppLoc26", "s.supploc", "CBSE: supplementary exam 2026, who could apply"], ["suppRes26", "s.suppres", "CBSE: supplementary result 2026"], ["cbse", "s.cbse", "CBSE: latest notices"], ["cisceNotif", "s.cnotif", "CISCE: notifications"]]),
  });

  /* ---------- 8. Improvement exam (item 15) [planb] ---------- */
  DD.section("guide", {
    id: "gb-improve", group: G, order: 80, gated: "planb",
    title: T("imp.title", "Improvement exam"),
    html: () =>
      P("imp.p1", "If you passed but want better marks in a subject, some boards let you sit that subject again.") +
      H("imp.cbse", "CBSE") +
      `<p>${esc(T("imp.cbse.p", "In 2026, students who passed the main exam could take the supplementary exam to improve their performance in this many subjects:"))} ${fact(FACTS.improve26)}</p>` +
      UL([
        ["imp.c1", "CBSE's notice for that year lists which subjects are allowed."],
        ["imp.c2", "The rule for 2027 may be different. Check your board's notice for this year."],
      ]) +
      H("imp.isc", "ISC (CISCE)") +
      P("imp.isc.p", "CISCE held ISC improvement exams in 2026. For who can take them and in how many subjects, check this year's CISCE notice.") +
      H("imp.state", "State boards") +
      P("imp.state.p", "Check your board's notice for this year.") +
      H("imp.adm", "Will it help admission?") +
      P("imp.adm.p", "It depends on the college or exam. Each one's bulletin says which marks it uses and by when. Read the bulletin before you decide.") +
      sources([["suppLoc26", "s.supploc", "CBSE: supplementary exam 2026, who could apply"], ["cbse", "s.cbse", "CBSE: latest notices"], ["cisceNotif", "s.cnotif", "CISCE: notifications"]]),
  });

  /* ---------- 9. Second-chance exam calendar (FEATURE-PLAN-2 idea 154) [gate f154: board and exam rules check] ----------
     NIOS On-Demand Examination facts: read on the NIOS ODE registration page on 2026-12-11 (current page, so "o").
     CBSE's 2027 supplementary date and rules are not published yet (suppRule27 stays null). The 2026 CBSE notices are
     scanned images, so no 2026 date was taken from them. */
  const CK2 = "2026-12-11";
  const NIOS = "https://www.nios.ac.in/on-demand-examination/on-demand-examination-system-registration.aspx";
  const nf = v => ({ v, st: "o", src: NIOS, ck: CK2 });
  const ODE = {
    offMonths: nf([4, 5, 10, 11]), // "On Demand Examination will not be conducted during April-May and October-November"
    who: nf("Only for existing NIOS learners who have an enrolment number, in the subjects they took admission for."),
    fee: nf("₹600 per subject, plus ₹250 for a subject with practicals."),
    medium: nf("Question papers in English and Hindi only. Regional-medium learners may answer in their own medium."),
    lsc: nf("1800-180-9393"), // Learner Support Centre, toll free
  };
  FACTS.ode = ODE;
  // month: 1-12. true when NIOS says no ODE is held that month.
  const odeOff = month => ODE.offMonths.v.includes(month);
  self.DD_GB.odeOff = odeOff;
  DD.section("guide", {
    id: "gb-second", group: G, order: 85, gated: "f154",
    title: T("sec.title", "Second-chance exams: what is open when"),
    html() {
      const m = Number(DD.TODAY.slice(5, 7));
      const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const now = odeOff(m) ? T("sec.ode.off", "This month ({m}) is one NIOS names as a month with no on-demand exam.", { m: MON[m - 1] })
        : T("sec.ode.on", "This month ({m}) is not one of the months NIOS excludes. Check the NIOS page for registration and centres.", { m: MON[m - 1] });
      return P("sec.p1", "If a board result didn't go your way, there is often another chance this year. Each route has its own rules and dates.") +
        H("sec.cbse", "CBSE supplementary exam") +
        `<p>${esc(T("sec.cbse.when", "Date and rules for 2027:"))} ${fact(FACTS.suppRule27)}</p>` +
        `<p>${esc(T("sec.cbse.imp", "In 2026, students who passed could also use it to improve this many subjects:"))} ${fact(FACTS.improve26)}</p>` +
        P("sec.cbse.how", "CBSE holds it some weeks after the main result. Watch the official notice for who can take it and how to apply.") +
        H("sec.nios", "NIOS On-Demand Examination (ODE)") +
        `<ul><li>${fact(ODE.who)}</li><li>${esc(T("sec.nios.off", "NIOS says ODE is not held in April–May and October–November (its public exam months)."))} ${fact(ODE.offMonths, () => esc(T("sec.nios.months", "Apr, May, Oct, Nov")))}</li>
          <li>${esc(T("sec.nios.fee", "Fee:"))} ${fact(ODE.fee)}</li><li>${fact(ODE.medium)}</li>
          <li>${esc(T("sec.nios.lsc", "NIOS Learner Support Centre (toll free):"))} ${fact(ODE.lsc)}</li></ul>` +
        `<p class="note">${esc(now)}</p>` +
        H("sec.other", "ISC (CISCE) and state boards") +
        P("sec.other.p", "Each board runs its own supplementary or improvement exam. Check your board's notice for this year.") +
        P("sec.adm", "Before you choose a route, check what your target college or entrance exam accepts, and by when.") +
        `<p class="meta">${link(NIOS, T("s.nios", "NIOS: On-Demand Examination"))} · ${esc(T("sec.nios.ck", "NIOS page read on {d}.", { d: DD.fmt(CK2) }))}</p>` +
        sources([["suppLoc26", "s.supploc", "CBSE: supplementary exam 2026, who could apply"], ["cbse", "s.cbse", "CBSE: latest notices"], ["cisceNotif", "s.cnotif", "CISCE: notifications"]]);
    },
  });
})();
