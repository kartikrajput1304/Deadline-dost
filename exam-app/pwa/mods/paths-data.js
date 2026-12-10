/* Data for mods/paths.js (Courses & paths, Plan B, drop year, quiz). Loaded by paths.js with DD.load.
   Rules: exam ids must exist in data.js (checked at runtime; unknown ids are skipped).
   Facts use the contract shape { v, st, src, ck }; v stays null unless the official page was opened and read.
   Course lengths and regulators are left out on purpose: not yet read from the regulators' own sites. */
self.DD_PATHS = {
  checked: "2026-12-09",
  streams: ["PCM", "PCB", "Commerce", "Arts", "Any"],

  // Courses. "streams" = which Class 12 streams usually take this route ("Any" = open to all streams;
  // each exam's own eligibility still applies). "exams" = exam ids in data.js that admit to it.
  courses: [
    { id: "btech", n: "B.Tech / B.E. (engineering)", streams: ["PCM"],
      exams: ["jeemain", "jeeadv", "bitsat", "mhtcet", "wbjee", "kcet", "eapcet", "statecet", "comedk", "viteee", "met", "srmjeee", "privengg", "navybt", "tes"] },
    { id: "barch", n: "B.Arch / B.Planning (architecture)", streams: ["PCM"], exams: ["jeep2", "nata"] },
    { id: "marine", n: "Marine and nautical courses", streams: ["PCM"], exams: ["imucet"] },
    { id: "pilot", n: "Commercial pilot training", streams: ["PCM"], exams: ["igrua"] },
    { id: "mbbs", n: "MBBS, BDS and AYUSH (BAMS, BHMS and others)", streams: ["PCB"], exams: ["neet", "afmc"] },
    { id: "nursing", n: "B.Sc Nursing and paramedical courses", streams: ["PCB"], exams: ["neet", "aiimsnur", "statenur", "mns"] },
    { id: "pharm", n: "B.Pharm / Pharm.D (pharmacy)", streams: ["PCM", "PCB"], exams: ["pharm", "mhtcet", "kcet", "eapcet"] },
    { id: "bsms", n: "BS-MS / integrated M.Sc (science research)", streams: ["PCM", "PCB"], exams: ["iat", "nest", "jeeadv"] },
    { id: "bsc", n: "B.Sc (Hons), maths and statistics degrees", streams: ["PCM", "PCB"], exams: ["cuet", "isi", "cmi"] },
    { id: "bcom", n: "B.Com and B.Com (Hons)", streams: ["Commerce", "Any"], exams: ["cuet", "npat", "christ", "ipucet", "ugat"] },
    { id: "bba", n: "BBA / BMS / integrated management (IPM)", streams: ["Any"],
      exams: ["ipmat", "jipmat", "npat", "set", "christ", "ugat", "iimbdbe", "iimkbms", "ipucet", "mahbba"] },
    { id: "prof", n: "CA, CS, CMA, ACCA and actuarial courses", streams: ["Commerce", "Any"], exams: ["cafnd", "cseet", "cmafnd", "acca", "acet"] },
    { id: "law", n: "5-year law (BA LLB, BBA LLB)", streams: ["Any"], exams: ["clat", "ailet", "mhlaw5", "lawcet", "slat", "nlat", "klee", "jmi", "amu"] },
    { id: "ba", n: "BA (Hons) and liberal arts", streams: ["Arts", "Any"], exams: ["cuet", "jmi", "amu", "ashoka", "flamefeat", "apunet", "christ"] },
    { id: "media", n: "Mass communication and journalism", streams: ["Arts", "Any"], exams: ["xet", "sxcmc", "ipucet", "set", "christ"] },
    { id: "design", n: "B.Des and fashion design", streams: ["Any"], exams: ["uceed", "nid", "nift"] },
    { id: "bfa", n: "Fine arts (BFA)", streams: ["Arts", "Any"], exams: ["aaccet", "jmi"] },
    { id: "bca", n: "BCA (computer applications)", streams: ["Any"], exams: ["cuet", "set", "ugat", "mahbba"] },
    { id: "hotel", n: "Hotel management (B.Sc HHA, BHM)", streams: ["Any"], exams: ["nchm", "christ", "ugat"] },
    { id: "itep", n: "Teacher education (integrated B.Ed, ITEP)", streams: ["Any"], exams: ["ncet"] },
    { id: "defence", n: "Defence officer entry (training, often with a degree)", streams: ["PCM", "PCB", "Any"], exams: ["nda", "navybt", "tes", "afmc", "mns"] },
    { id: "jobs", n: "Government jobs open after Class 12", streams: ["Any"],
      exams: ["agvayu", "navyssr", "agtech", "agclerk", "aggd", "icgnav", "chsl", "steno", "sscgd", "sscmts", "sscsel", "dpcons", "ntpc", "rrbd", "rrbalp", "cisffire", "capfhc", "bsfro", "statepol", "statessc", "gds"] },
  ],

  // Job outlook: official sources only, shown as links. No figures are copied here.
  outlook: {
    links: [
      { t: "MoSPI: Periodic Labour Force Survey (PLFS) press note (PDF)", u: "https://www.mospi.gov.in/sites/default/files/press_release/Press_note_Calendar_year_2024_final.pdf" },
      { t: "MoSPI official site", u: "https://www.mospi.gov.in/" },
    ],
  },

  // Interest quiz: tags are summed (Yes = 2, Sometimes = 1, No = 0). No hidden weights.
  quiz: {
    qs: [
      { id: "q1", t: "I enjoy fixing things or working out how machines and gadgets work.", tags: { tech: 1 } },
      { id: "q2", t: "I like solving maths or logic problems.", tags: { tech: 1, science: 1, money: 1 } },
      { id: "q3", t: "I like biology and want to learn how the human body works.", tags: { health: 1, science: 1 } },
      { id: "q4", t: "I like helping people who are unwell or in trouble.", tags: { health: 1, people: 1 } },
      { id: "q5", t: "I like numbers, money, business news or running a small shop or stall.", tags: { money: 1 } },
      { id: "q6", t: "I like writing, reading or arguing a point.", tags: { law: 1, arts: 1 } },
      { id: "q7", t: "I like drawing, design, colours or making things look good.", tags: { design: 1 } },
      { id: "q8", t: "I like being outdoors, fitness and a disciplined routine.", tags: { service: 1 } },
      { id: "q9", t: "I like explaining things to others or teaching younger students.", tags: { people: 1, arts: 1 } },
      { id: "q10", t: "I like asking \"why\" and doing experiments to find out.", tags: { science: 1 } },
    ],
    groups: [
      { tag: "tech", title: "Engineering and technology", courses: ["btech", "barch", "bca"] },
      { tag: "health", title: "Health and medicine", courses: ["mbbs", "nursing", "pharm"] },
      { tag: "science", title: "Science and research", courses: ["bsms", "bsc"] },
      { tag: "money", title: "Commerce, business and finance", courses: ["bcom", "bba", "prof"] },
      { tag: "law", title: "Law", courses: ["law"] },
      { tag: "arts", title: "Humanities, media and writing", courses: ["ba", "media"] },
      { tag: "design", title: "Design and fine arts", courses: ["design", "bfa", "barch"] },
      { tag: "service", title: "Defence and uniformed services", courses: ["defence", "jobs"] },
      { tag: "people", title: "Teaching, care and working with people", courses: ["itep", "nursing", "hotel"] },
    ],
  },

  // Plan B routes after Class 12 (item 16). Board pages: we link the board's site from data.js (cbse12.u);
  // CBSE pages returned 403 to our checker, so no CBSE rule is stated as a fact here.
  planB: [
    { id: "supp", title: "Supplementary / compartment exam (your board)",
      what: "A second exam held by your board for students who did not pass one or more subjects.",
      who: "Who can take it and in how many subjects is set by your board each year.",
      when: "Check your board's circulars for this year's dates.",
      board: true },
    { id: "improve", title: "Improvement of performance (your board)",
      what: "Some boards let students take a subject again to try to improve their marks.",
      who: "Rules on who can apply, which subjects and which marks count are set by your board.",
      when: "Check your board's circulars.", board: true },
    { id: "private", title: "Repeat Class 12 as a private candidate",
      what: "Sitting the board exam again as a private candidate, where your board allows it.",
      who: "Your board decides who can register privately and for which subjects.",
      when: "Check your board's circulars for form dates.", board: true },
    { id: "nios", title: "NIOS (National Institute of Open Schooling)",
      what: "NIOS is the national open school. You can study Senior Secondary (Class 12) subjects through it, and in some cases carry over subjects you already passed at your board.",
      who: "NIOS's admission page says the Senior Secondary course is for those who have passed Class 10 or equivalent from a recognised board.",
      when: "NIOS's admission page says online admission is open through the year. Exam sessions and On Demand Exam dates are on nios.ac.in.",
      nios: true },
  ],

  nios: {
    pages: [
      { t: "NIOS: admission procedure", u: "https://nios.ac.in/student-information-section/admission-procedure.aspx" },
      { t: "NIOS: admission details for courses", u: "https://www.nios.ac.in/online-course-material/secondary-courses/admission-detail-for-various-courses.aspx" },
      { t: "NIOS: On Demand Examination", u: "https://www.nios.ac.in/on-demand-examination.aspx" },
      { t: "NIOS: prospectus (all years)", u: "https://www.nios.ac.in/student-information-section/prospectus.aspx" },
    ],
    facts: {
      // Read on the NIOS admission pages on 2026-12-09.
      tocMax: { v: "Up to 2 subjects, passed in the last 5 years (subjects with practicals: theory and practical must each be passed)", st: "o",
                src: "https://nios.ac.in/student-information-section/admission-procedure.aspx", ck: "2026-12-09" },
      validity: { v: "5 years from admission", st: "o",
                  src: "https://www.nios.ac.in/online-course-material/secondary-courses/admission-detail-for-various-courses.aspx", ck: "2026-12-09" },
      ode: { v: "For NIOS learners, and new learners can apply online for Senior Secondary ODE. No ODE in April, May, October and November.", st: "o",
             src: "https://www.nios.ac.in/on-demand-examination.aspx", ck: "2026-12-09" },
      // The same NIOS pages give different per-subject fees for Transfer of Credit, so no figure is shown.
      tocFee: { v: null, st: "c", src: "https://nios.ac.in/student-information-section/admission-procedure.aspx", ck: "2026-12-09" },
      // Minimum age was not on the pages we opened; the 2026-27 prospectus PDF was too large to open.
      minAge: { v: null, st: "e", src: "https://www.nios.ac.in/student-information-section/prospectus.aspx", ck: "2026-12-09" },
    },
  },

  // Drop year (item 49). Attempt rules only from pages we opened; others stay null and link the exam's official site.
  drop: {
    weigh: [
      ["attempts", "How many attempts do I have left for this exam? (see the list below)"],
      ["age", "Will I still be inside the age limit next year? Check the information bulletin."],
      ["gap", "Does the exam, scholarship or college I want accept students who took a gap year?"],
      ["cost", "What will a year of coaching, books and travel cost my family?"],
      ["backup", "Which course can I join this year as a back-up, so I don't lose the year if things don't work out?"],
      ["feel", "How am I feeling? Can I keep going for another year? Talk to someone you trust."],
    ],
    pros: [
      "Another full year to prepare, with Class 12 boards already done.",
      "Time to fix weak topics and take more mock tests.",
    ],
    cons: [
      "Friends move ahead; a year alone with the books can feel hard.",
      "No guarantee of a better result, and coaching costs money.",
      "Some exams limit attempts or age, and some scholarships or courses may not accept a gap year.",
    ],
    attempts: [
      { id: "jeeadv",
        rule: { v: "JEE (Advanced) 2027: at most two attempts, in two consecutive years. You must have appeared in Class 12 (or equivalent) for the first time in 2026 or 2027 (the page lists exceptions and other conditions: read it in full).", st: "o",
                src: "https://jeeadv.ac.in/eligibility.html", ck: "2026-12-09" },
        age: { v: "JEE (Advanced) 2027: born on or after 1 October 2002 (5 years' relaxation for SC, ST and PwD).", st: "o",
               src: "https://jeeadv.ac.in/eligibility.html", ck: "2026-12-09" } },
      // NTA sites returned 403 to our checker (jeemain, neet). cuet, clat, nda not yet checked. Not confirmed: check the information bulletin.
      { id: "jeemain", rule: { v: null, st: "e", src: "https://jeemain.nta.nic.in", ck: "2026-12-09" } },
      { id: "neet", rule: { v: null, st: "e", src: "https://neet.nta.nic.in", ck: "2026-12-09" } },
      { id: "cuet", rule: { v: null, st: "e", src: "https://cuet.nta.nic.in" } },
      { id: "clat", rule: { v: null, st: "e", src: "https://consortiumofnlus.ac.in" } },
      { id: "nda", rule: { v: null, st: "e", src: "https://upsc.gov.in" } },
    ],
  },

  /* ---------- Phase 9 (FEATURE-PLAN-2): ideas 188, 186, 187, 191. All read on 2026-12-11 on the page in src. ---------- */

  // 188 Creative and sports paths. "exams" = ids in data.js; "places" = institutions that are not exams in data.js,
  // each with one line read on its own official site. Left out (after-12th eligibility not read): NSD, FTII, SRFTI.
  creative: [
    { id: "fine", t: "Fine arts (drawing, painting, sculpture, applied art)", exams: ["aaccet", "jmi"], courses: ["bfa"],
      places: [{ n: "Rajkumari Indira Singh Kala Sangeet Vishwavidyalaya", u: "https://www.iksv.ac.in/",
        f: { v: "B.F.A.: 4 years, eligibility 10 + 2 or equivalent (as listed on the university's site).", st: "o", src: "https://www.iksv.ac.in/", ck: "2026-12-11" } }] },
    { id: "music", t: "Music, dance and performing arts", exams: [], courses: [],
      places: [{ n: "Rajkumari Indira Singh Kala Sangeet Vishwavidyalaya", u: "https://www.iksv.ac.in/",
        f: { v: "B.P.A. (Bachelor of Performing Arts): 4 years, eligibility 10 + 2 or equivalent (as listed on the university's site).", st: "o", src: "https://www.iksv.ac.in/", ck: "2026-12-11" } }] },
    { id: "design", t: "Design and fashion", exams: ["nid", "nift", "uceed"], courses: ["design"], places: [] },
    { id: "sports", t: "Sports, coaching and physical education", exams: [], courses: [],
      places: [
        { n: "Lakshmibai National Institute of Physical Education (LNIPE)", u: "https://www.lnipe.edu.in/",
          f: { v: "Bachelor of Physical Education (B.P.Ed.): 8 semesters (as listed on the LNIPE site).", st: "o", src: "https://www.lnipe.edu.in/", ck: "2026-12-11" } },
        { n: "National Sports University (Government of India)", u: "https://nsu.ac.in/",
          f: { v: "Undergraduate programmes listed: B.Sc. Sports Coaching and BPES.", st: "o", src: "https://nsu.ac.in/", ck: "2026-12-11" } },
      ] },
  ],

  // 186 Apprenticeships. NATS facts from the NATS "About" page. Stipend rupee figures, minimum age and NAPS rules were
  // NOT read on an official page (apprenticeshipindia.gov.in and myscheme.gov.in load only with JavaScript; the MSDE
  // NAPS page returned 403), so none are shown.
  apprentice: {
    portals: [
      { t: "Apprenticeship Training Portal (Govt. of India)", u: "https://www.apprenticeshipindia.gov.in/" },
      { t: "NATS 2.0 (Ministry of Education): apprenticeships for graduates, diploma and vocational students", u: "https://nats.education.gov.in/" },
    ],
    facts: {
      natsWho: { v: "NATS offers Graduate, Diploma students and Vocational certificate holders on-the-job training, lasting 6 months to 1 year.", st: "o", src: "https://nats.education.gov.in/about-us.php", ck: "2026-12-11" },
      natsPay: { v: "Apprentices are paid a stipend; 50% of it is reimbursed to the employer by the Government of India.", st: "o", src: "https://nats.education.gov.in/about-us.php", ck: "2026-12-11" },
      natsCert: { v: "At the end, apprentices get a Certificate of Proficiency from the Government of India.", st: "o", src: "https://nats.education.gov.in/about-us.php", ck: "2026-12-11" },
      natsNoJob: { v: "There is no guarantee of employment after completion of training as an apprentice.", st: "o", src: "https://nats.education.gov.in/about-us.php", ck: "2026-12-11" },
      stipend: { v: null, st: "e", src: "https://nats.education.gov.in/about-us.php", ck: "2026-12-11" },
    },
  },

  // 187 Government internships. PM Internship Scheme facts from the PIB release of 22 Apr 2026 (MCA). The scheme's own
  // site (pminternship.mca.gov.in) returned 404 to our checker, so round dates, duration and other rules are not shown.
  intern: {
    portals: [
      { t: "PM Internship Scheme portal (Ministry of Corporate Affairs)", u: "https://pminternship.mca.gov.in/" },
      { t: "National Internship Portal (AICTE, Ministry of Education)", u: "https://internship.aicte-india.org/" },
    ],
    facts: {
      pmisAge: { v: "18 to 25 years", st: "o", src: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2254498", ck: "2026-12-11" },
      pmisStudents: { v: "Final-year undergraduate and postgraduate students can apply, with a No Objection Certificate (NOC) from their institution saying the internship will not interfere with their studies. Applicants must also meet the scheme's other eligibility rules.", st: "o", src: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2254498", ck: "2026-12-11" },
      pmisPay: { v: 9000, st: "o", src: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2254498", ck: "2026-12-11" }, // "minimum financial assistance of ₹9,000 per month"
      pmisRound: { v: null, st: "e", src: "https://pminternship.mca.gov.in/", ck: "2026-12-11" },
    },
  },

  // 191 Add a subject through NIOS. Read on the NIOS admission-procedure and On Demand Exam registration pages.
  // NIOS fees are left out: the pages give different figures for the same item.
  niosAdd: {
    pages: [
      { t: "NIOS: admission procedure (see \"Dual Enrolment and part Credit\")", u: "https://nios.ac.in/student-information-section/admission-procedure.aspx" },
      { t: "NIOS: On Demand Examination registration", u: "https://www.nios.ac.in/on-demand-examination/on-demand-examination-system-registration.aspx" },
    ],
    facts: {
      partCredit: { v: "If you are studying in a regular school, or have already passed Secondary, Senior Secondary or a higher course from any board or university, you can take any subjects of your choice under NIOS \"Dual Enrolment and part Credit\". On passing, only a statement of grades is issued; no other certificate.", st: "o",
                    src: "https://nios.ac.in/student-information-section/admission-procedure.aspx", ck: "2026-12-11" },
      odeSubjects: { v: "You can register for an On Demand Exam only in subjects for which you have taken admission.", st: "o",
                     src: "https://www.nios.ac.in/on-demand-examination/on-demand-examination-system-registration.aspx", ck: "2026-12-11" },
      odeMonths: { v: "On Demand Exams are not held in April-May and October-November (public exam months).", st: "o",
                   src: "https://www.nios.ac.in/on-demand-examination/on-demand-examination-system-registration.aspx", ck: "2026-12-11" },
    },
  },
};
