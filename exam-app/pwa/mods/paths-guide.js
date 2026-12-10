/* Paths, resources and Plan B (items 32, 42, 45, 46, 47, 48, 50, 92, 96, 97).
   MODS group: "boot" (adds the "If not this…" section to every exam sheet; the guide sections register at the same time).
   Idea 153 (FEATURE-PLAN-2 Phase 2): sheet section "planb-open", behind review gate f153: related exams whose form window
   (Official or Reported) is open today. No storage.
   No facts, no figures, no storage. Links are official pages that were opened on the "checked" date below.
   Contract: design/MODULE-CONTRACT.md */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const t = (k, fb, v) => DD.t("pg." + k, fb, v);
  const esc = DD.esc;
  const CHECKED = "2026-12-09"; // the day every link below was opened

  /* ---------- Plan B: related exams, derived from data.js only ---------- */
  // Field words matched against "admission to" (x.f), the exam name and its search words (x.kw). Word-bounded, so "BA" never hits "BBA".
  const FIELDS = [
    ["engg", /\b(B\.?Tech|B\.?E\.|engineering|engg)\b/i],
    ["arch", /\b(B\.?Arch|architecture|B\.?Plan(ning)?)\b/i],
    ["design", /\b(B\.?Des|design|fashion|B\.?FTech)\b/i],
    ["med", /\b(MBBS|BDS|BAMS|BHMS|BVSc)\b/],
    ["nurse", /\b(nursing|paramedical|BPT|MLT|optometry)\b/i],
    ["pharm", /\b(B\.?Pharm|Pharm\.?D|pharmacy)\b/i],
    ["law", /\b(LLB|law)\b/i],
    ["mgmt", /\b(BBA|BMS|BBM|IPM|MBA)\b/],
    ["acct", /\b(accountan\w*|Chartered|Company Secretary|Cost & Management|actuarial)\b/i],
    ["com", /\bB\.?\s?Com\b/],
    ["sci", /\b(BS-MS|M\.?Sc|B\.?Stat|B\.?Math|research)\b/],
    ["media", /\b(journalism|mass comm\w*|media|BMM|BJMC)\b/i],
    ["arts", /\b(BFA|liberal|BA \(Hons\)|BA\/BSc|humanities)\b/],
    ["hotel", /\b(hospitality|hotel|BHM|BHMCT)\b/i],
    ["teach", /\b(B\.?Ed|ITEP)\b/],
    ["sea", /\b(nautical|marine)\b/i],
    ["fly", /\b(pilot|aviation)\b/i],
    ["officer", /\b(officer|commission)\b/i],
    ["defence", /\b(army|air force|defence|military|(?<!merchant )navy)\b/i],
    ["force", /\b(Agniveer\w*|Navik|constable|Head Constable|Havaldar)\b/i],
    ["clerk", /\b(clerk|assistant|stenographer|Multi-Tasking|Gramin Dak|Group C|Lekhpal)\b/i],
  ];
  // Stream tokens. "Any…" means open to every stream; otherwise PCM / PCB / Science / Diploma.
  const streamOf = x => {
    const s = String(x.st || "");
    const set = new Set();
    if (/^Any\b/i.test(s) || /^Some posts/i.test(s)) {
      if (/PCM/.test(s)) set.add("PCM"); // e.g. "Any (PCM for Navy/AF)": PCM students also fit PCM-only exams
      return { any: true, set };
    }
    if (/PCM/.test(s)) set.add("PCM");
    if (/PCB/.test(s)) set.add("PCB");
    if (/Science/i.test(s)) { set.add("PCM"); set.add("PCB"); }
    if (/Diploma|ITI/i.test(s)) set.add("DIP");
    return { any: false, set };
  };
  // Can someone who fits exam x's stream also sit exam y? (An "Any" sheet only gets "Any" exams, unless it names PCM.)
  const streamOK = (x, y) => {
    const a = streamOf(x), b = streamOf(y);
    if (b.any) return true;
    return [...a.set].some(s => b.set.has(s));
  };
  const fieldsOf = x => {
    const txt = `${x.n || ""} ${x.f || ""} ${x.kw || ""}`;
    return new Set(FIELDS.filter(([, re]) => re.test(txt)).map(([k]) => k));
  };
  let PLANB = null; // id -> [ids], built once on first use
  let RELATED = null; // id -> every related id (same course type, or same group as a fallback), best first
  function buildPlanB() {
    PLANB = {}; RELATED = {};
    const list = (DD.exams || []).filter(x => x && x.id && x.c !== "brd");
    const F = {};
    for (const x of list) F[x.id] = fieldsOf(x);
    const freq = {}; // rarer course types count more (architecture beats engineering on the B.Arch sheet)
    for (const x of list) for (const k of F[x.id]) freq[k] = (freq[k] || 0) + 1;
    const order = new Map(list.map((x, i) => [x.id, i]));
    for (const x of list) {
      const scored = [];
      for (const y of list) {
        if (y.id === x.id || !streamOK(x, y)) continue;
        let shared = 0;
        for (const k of F[x.id]) if (F[y.id].has(k)) shared += 1 + 2 / freq[k];
        const sameCat = y.c === x.c;
        if (!shared && !sameCat) continue;
        // Course type first; category is only a tie-breaker / fallback.
        scored.push({ id: y.id, s: shared * 10 + (sameCat ? 3 : 0) + (Number(y.r) || 0) / 10 });
      }
      scored.sort((p, q) => q.s - p.s || order.get(p.id) - order.get(q.id));
      // Prefer exams that share a course type; fill up to 3 with same-category ones only if needed.
      const strong = scored.filter(o => o.s >= 10).slice(0, 5);
      // "oth" mixes law, design, hotel, CA and flying, so it is never used to pad.
      const out = strong.length >= 3 || x.c === "oth" ? strong : strong.concat(scored.filter(o => o.s < 10).slice(0, 3 - strong.length));
      PLANB[x.id] = out.map(o => o.id);
      RELATED[x.id] = (scored.some(o => o.s >= 10) || x.c === "oth" ? scored.filter(o => o.s >= 10) : scored).map(o => o.id);
    }
    return PLANB;
  }
  const planB = id => (PLANB || buildPlanB())[id] || [];
  const related = id => { if (!PLANB) buildPlanB(); return RELATED[id] || []; };

  /* ---------- 153: related exams whose form is open today (app's own dates; Official or Reported only) ---------- */
  // evs: DD.events(x). Returns the open form window { k, a, b, s } or null. Expected dates never count as open.
  function openForm(evs, today) {
    for (const e of evs || []) {
      if (!e || !String(e.k).startsWith("form") || (e.s !== "o" && e.s !== "r") || !DD.isDate(e.a)) continue;
      const end = DD.isDate(e.b) && e.b >= e.a ? e.b : e.a;
      if (e.a <= today && today <= end) return { k: e.k, a: e.a, b: end, s: e.s };
    }
    return null;
  }
  const openToday = (id, today) => related(id).map(rid => DD.byId[rid]).filter(Boolean)
    .map(y => ({ id: y.id, w: openForm(DD.events(y), today) })).filter(o => o.w)
    .sort((p, q) => p.w.b.localeCompare(q.w.b)).slice(0, 8);
  self.DD_PLANB = { openForm, openToday, related };

  DD.section("sheet", {
    id: "planb-open", gated: "f153",
    title: t("open.title", "📝 Related exams with forms open today"),
    order: 61,
    html(ctx) {
      const x = ctx && ctx.x;
      if (!x || !x.id || x.c === "brd") return "";
      const list = openToday(x.id, DD.TODAY);
      const intro = `<p class="meta">${esc(t("open.intro", "From this app's dates (Official or Reported only). Forms can close early or change: check each official site before you apply."))}</p>`;
      if (!list.length) return intro + `<p>${esc(t("open.none", "None of the related exams in this app has a form open today. New forms open through the year; follow a few exams to see when they open."))}</p>`;
      return intro + `<ul class="pg-list">${list.map(o => {
        const left = DD.days(o.w.b);
        return `<li>${examBtn(o.id)} <span class="meta">${esc(left === 0 ? t("open.today", "closes today") : t("open.left", "closes {d} ({n} days left)", { d: DD.fmt(o.w.b), n: left }))} ${DD.stTag(o.w.s)}</span></li>`;
      }).join("")}</ul>`;
    },
  });

  const examBtn = (id, label) => {
    const x = DD.byId[id];
    if (!x) return "";
    return `<button type="button" class="chip" data-dd="planb-open" data-id="${esc(x.id)}">${esc(label || x.n)}</button>`;
  };
  DD.on("planb-open", el => {
    const id = el && el.dataset ? el.dataset.id : "";
    if (id && DD.byId[id]) DD.openExam(id);
  });

  DD.section("sheet", {
    id: "planb",
    title: t("planb.title", "🔀 If not this…"),
    order: 60,
    html(ctx) {
      const x = ctx && ctx.x;
      if (!x || !x.id) return "";
      const ids = planB(x.id);
      if (!ids.length) return "";
      return `<p class="meta">${esc(t("planb.intro", "Other exams you could look at. Picked from this app by stream, course type and exam group only; check each exam's eligibility on its official site."))}</p>
        <div class="chips2">${ids.map(id => examBtn(id)).join("")}</div>`;
    },
  });

  /* ---------- Guide sections ---------- */
  const GROUP = t("group", "Paths and options");
  const link = (url, label) => {
    const u = DD.safeUrl(url);
    return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label)} ↗</a>` : esc(label);
  };
  // items: [urlOrNull, labelKey, labelEn, noteKey, noteEn]
  const linkList = items => `<ul class="pg-list">${items.map(([u, lk, le, nk, ne]) =>
    `<li>${link(u, t(lk, le))}${ne ? ` — ${esc(t(nk, ne))}` : ""}</li>`).join("")}</ul>`;
  const steps = items => `<ul class="pg-list">${items.map(([k, en]) => `<li>${esc(t(k, en))}</li>`).join("")}</ul>`;
  const para = (k, en) => `<p>${esc(t(k, en))}</p>`;
  const foot = () => `<p class="meta">${esc(t("checked", "Links checked {d}. Rules and dates change every year; always read the current official notice.", { d: DD.fmt(CHECKED) }))}</p>`;

  // 1. Free official resources (item 32)
  DD.section("guide", {
    id: "pg-free", group: GROUP, order: 10,
    title: t("free.title", "Free official study resources"),
    html: () => para("free.intro", "All of these are free and run by the government or the exam body. You do not need to pay anyone to use them.") +
      linkList([
        ["https://ncert.nic.in/textbook.php", "free.ncert", "NCERT textbooks", "free.ncert.n", "read or download every NCERT book"],
        ["https://diksha.gov.in/", "free.diksha", "DIKSHA", "free.diksha.n", "lessons and practice linked to school textbooks"],
        ["https://swayam.gov.in/", "free.swayam", "SWAYAM", "free.swayam.n", "free online courses from Indian universities"],
        ["https://nta.ac.in/Quiz", "free.nta", "NTA mock tests", "free.nta.n", "practice the computer-based test screens for NTA exams"],
        ["https://sathee.iitk.ac.in/", "free.sathee", "SATHEE", "free.sathee.n", "free entrance-exam preparation portal (Ministry of Education with IIT Kanpur)"],
      ]) + foot(),
  });

  // 2. Free government coaching (item 92)
  DD.section("guide", {
    id: "pg-coaching", group: GROUP, order: 20,
    title: t("coach.title", "Free government coaching"),
    html: () => para("coach.intro", "Some government schemes pay for coaching for students from certain groups. Who can apply, the income limit and the dates change, so read the current notice before you apply.") +
      linkList([
        ["https://sathee.iitk.ac.in/", "coach.sathee", "SATHEE", "coach.sathee.n", "free online preparation, open to everyone"],
        ["https://dosje.gov.in/", "coach.dosje", "Ministry of Social Justice and Empowerment", "coach.dosje.n", "look for its free coaching scheme for SC and OBC students"],
        ["https://scholarships.gov.in/", "coach.nsp", "National Scholarship Portal", "coach.nsp.n", "central and state scholarships in one place"],
      ]) +
      steps([
        ["coach.state", "Your state's social welfare or tribal welfare department may run its own free coaching. Check its official .gov.in site."],
        ["coach.agent", "Never pay an agent to get a seat in a free scheme. Apply only on the official site."],
      ]) + foot(),
  });

  // 3. Paths you may not know (item 42) — each points to an exam already in the app
  const LESSER = [
    ["design", "Design", ["uceed", "nid", "nift"]],
    ["arch", "Architecture", ["nata", "jeep2"]],
    ["law", "Law", ["clat", "ailet", "slat"]],
    ["hotel", "Hotel management", ["nchm"]],
    ["fly", "Flying (commercial pilot)", ["igrua"]],
    ["sea", "Merchant Navy", ["imucet"]],
    ["defence", "Defence officer", ["nda", "navybt", "tes"]],
    ["actuary", "Actuarial science", ["acet"]],
    ["cs", "Company Secretary", ["cseet"]],
    ["cma", "Cost and Management Accountant", ["cmafnd"]],
    ["stat", "Statistics and maths", ["isi", "cmi"]],
    ["research", "Science research (BS-MS)", ["iat", "nest"]],
    ["teach", "Teaching (4-year ITEP)", ["ncet"]],
    ["media", "Mass communication", ["xet", "sxcmc"]],
    ["art", "Fine arts", ["aaccet"]],
    ["nurse", "Nursing", ["aiimsnur", "mns"]],
    ["liberal", "Liberal arts", ["ashoka", "flamefeat", "apunet"]],
  ];
  DD.section("guide", {
    id: "pg-lesser", group: GROUP, order: 30,
    title: t("lesser.title", "Paths you may not know"),
    html() {
      const rows = LESSER.map(([k, en, ids]) => {
        const btns = ids.map(id => examBtn(id)).join("");
        return btns ? `<p><b>${esc(t("lesser." + k, en))}</b></p><div class="chips2">${btns}</div>` : "";
      }).join("");
      return rows ? para("lesser.intro", "Good careers that many students never hear about. Tap an exam to see its dates, eligibility and official site.") + rows : "";
    },
  });

  // 4. Integrated and dual-degree courses (item 45) — derived at runtime from x.f
  const INTEGRATED = /\b(integrated|BS-MS|dual degree|5-year|five-year)\b/i, DUAL = /\bIPM\b|\bBBA-MBA\b|\bBBA \+ MBA\b/;
  const isIntegrated = x => INTEGRATED.test(`${x.f || ""}`) || DUAL.test(`${x.f || ""}`) || /\bIPM\b|\bIntegrated\b/.test(`${x.n || ""}`);
  DD.section("guide", {
    id: "pg-integrated", group: GROUP, order: 40,
    title: t("integ.title", "Integrated and dual-degree courses"),
    html() {
      const list = (DD.exams || []).filter(x => x && x.id && x.c !== "brd" && isIntegrated(x));
      if (!list.length) return "";
      return para("integ.intro", "These courses join a bachelor's and a master's (or two degrees) into one longer course, so you apply once. Leaving early may or may not give you a degree; check each course's rules.") +
        `<ul class="pg-list">${list.map(x => `<li>${examBtn(x.id)} <span class="meta">${esc(x.f || "")}</span></li>`).join("")}</ul>` +
        `<p class="meta">${esc(t("integ.note", "This list is made from the course names on this site, so it may miss some. Always check the official site."))}</p>`;
    },
  });

  // 5. Distance and online degrees (item 46)
  DD.section("guide", {
    id: "pg-distance", group: GROUP, order: 50,
    title: t("dist.title", "Distance and online degrees"),
    html: () => para("dist.intro", "You can study for a degree from home, often while working or preparing for an exam again.") +
      linkList([
        ["https://www.ignou.ac.in/", "dist.ignou", "IGNOU", "dist.ignou.n", "the national open university; many bachelor's courses"],
        ["https://swayam.gov.in/", "dist.swayam", "SWAYAM", "dist.swayam.n", "free online courses from Indian universities"],
        ["https://deb.ugc.ac.in/", "dist.deb", "UGC Distance Education Bureau", "dist.deb.n", "check here that a university and course are approved before you pay"],
      ]) +
      steps([
        ["dist.s1", "Check that the course is approved for distance or online mode in the year you join."],
        ["dist.s2", "If you plan a government job or a master's later, check that the employer or college accepts the degree."],
        ["dist.s3", "Pay fees only on the university's own website."],
      ]) + foot(),
  });

  // 6. Skill paths: ITI, polytechnic, Skill India (item 47)
  DD.section("guide", {
    id: "pg-skill", group: GROUP, order: 60,
    title: t("skill.title", "ITI, polytechnic and skill courses"),
    html: () => para("skill.intro", "Short job-focused courses can lead to work sooner. Some government jobs ask for an ITI or diploma.") +
      linkList([
        ["https://dgt.gov.in/en", "skill.dgt", "Directorate General of Training", "skill.dgt.n", "runs the ITI system"],
        ["https://www.skillindiadigital.gov.in/home", "skill.sid", "Skill India Digital", "skill.sid.n", "find skill courses and training centres"],
        ["https://www.msde.gov.in/", "skill.msde", "Ministry of Skill Development and Entrepreneurship", "", ""],
        ["https://nsdcindia.org/", "skill.nsdc", "NSDC", "skill.nsdc.n", "National Skill Development Corporation"],
        ["https://www.aicte.gov.in/", "skill.aicte", "AICTE", "skill.aicte.n", "national body for technical education, including diplomas"],
      ]) +
      steps([
        ["skill.poly", "Polytechnic diploma admission is usually run by your state's technical education board. Check its official site for dates."],
      ]) +
      (DD.byId.rrbalp ? `<p>${esc(t("skill.exam", "Exam in this app that uses the ITI / diploma route:"))}</p><div class="chips2">${examBtn("rrbalp")}</div>` : "") + foot(),
  });

  // 7. Study abroad basics (item 48)
  DD.section("guide", {
    id: "pg-abroad", group: GROUP, order: 70,
    title: t("abroad.title", "Study abroad: the basics"),
    html: () => para("abroad.intro", "Each country and university sets its own rules. Start early and read the university's own admissions page.") +
      steps([
        ["abroad.s1", "Passport: apply first, because you need it for tests and the visa."],
        ["abroad.s2", "English test: many universities ask for one. Check which test and which score that university accepts."],
        ["abroad.s3", "SAT: some universities ask for it, others do not. Check each university."],
        ["abroad.s4", "Money: add up fees, living costs, travel and insurance. Look for scholarships on official university and government sites."],
        ["abroad.s5", "Visa: apply on the official website of that country's embassy. Do not pay agents who promise a visa."],
      ]) +
      linkList([
        ["https://www.passportindia.gov.in/", "abroad.passport", "Passport Seva", "abroad.passport.n", "apply for an Indian passport"],
        ["https://www.toefl.org/", "abroad.toefl", "TOEFL (ETS)", "", ""],
        ["https://ielts.org/", "abroad.ielts", "IELTS", "", ""],
        ["https://satsuite.collegeboard.org/sat", "abroad.sat", "SAT (College Board)", "", ""],
        ["https://www.madad.gov.in/madad/", "abroad.madad", "MADAD (Ministry of External Affairs)", "abroad.madad.n", "consular help for Indians abroad"],
      ]) + foot(),
  });

  // 8. Moving to college (items 96, 97)
  DD.section("guide", {
    id: "pg-moving", group: GROUP, order: 80,
    title: t("move.title", "Moving to college: checklist"),
    html: () => para("move.intro", "Things to sort out before you leave home.") +
      steps([
        ["move.s1", "Hostel: confirm your room, the fee and the joining date on the college's own website or letter."],
        ["move.s2", "Anti-ragging: most colleges ask for an online anti-ragging undertaking. Fill it only on the official portal."],
        ["move.s3", "Travel: book early around joining dates, and keep the college address and a contact number offline."],
        ["move.s4", "Bank account: you may need one in your own name for scholarships and fee refunds."],
        ["move.s5", "Phone: keep the mobile number linked to your Aadhaar active. Forms, banks and DigiLocker send OTPs to it."],
        ["move.s6", "Documents: keep originals, a few photocopies and passport-size photos together. Save copies in DigiLocker."],
        ["move.s7", "Health: carry any regular medicines and prescriptions, and note the nearest hospital."],
        ["move.s8", "Write down emergency contacts: family, the hostel warden and the college office."],
      ]) +
      linkList([
        ["https://www.antiragging.in/", "move.ragging", "Anti-ragging portal (UGC)", "", ""],
        ["https://uidai.gov.in/en", "move.uidai", "UIDAI (Aadhaar)", "move.uidai.n", "official Aadhaar site; check there how to update your mobile number"],
        ["https://pmjdy.gov.in/", "move.pmjdy", "Pradhan Mantri Jan Dhan Yojana", "move.pmjdy.n", "basic bank accounts"],
        ["https://www.digilocker.gov.in/", "move.digi", "DigiLocker", "move.digi.n", "keep marksheets and certificates on your phone"],
      ]) + foot(),
  });
})();
