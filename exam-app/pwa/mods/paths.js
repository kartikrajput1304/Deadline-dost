/* Courses & paths (items 16, 35, 36, 40, 41, 49). MODS group "guide". Contract: design/MODULE-CONTRACT.md.
   Data: mods/paths-data.js (self.DD_PATHS), loaded on first use. Careers links come from careers.js (self.CAREERS).
   Nothing is stored: stream choice, map filter and quiz answers live in memory only. */
(() => {
  const DD = self.DD; if (!DD) return;
  const T = (k, fb, vars) => DD.t("paths." + k, fb, vars);
  const esc = DD.esc;

  /* ---------- lazy data ---------- */
  let dataSt = "idle", carSt = "idle";
  function data() {
    if (self.DD_PATHS) return self.DD_PATHS;
    if (dataSt === "idle") {
      dataSt = "loading";
      Promise.resolve(DD.load("mods/paths-data.js"))
        .then(() => { dataSt = self.DD_PATHS ? "done" : "failed"; }, () => { dataSt = "failed"; })
        .then(() => DD.render());
    }
    return null;
  }
  function careers() {
    if (self.CAREERS) return self.CAREERS;
    if (carSt === "idle") {
      carSt = "loading";
      Promise.resolve(DD.load("careers.js"))
        .then(() => { carSt = self.CAREERS ? "done" : "failed"; }, () => { carSt = "failed"; })
        .then(() => DD.render());
    }
    return null;
  }
  const waiting = st => st === "failed"
    ? `<p class="meta">${esc(T("fail", "Couldn't load this guide. Check your internet and try again."))}</p><p><button class="btn" data-dd="paths-retry">${esc(T("retry", "Try again"))}</button></p>`
    : `<p class="meta">${esc(T("loading", "Loading…"))}</p>`;
  DD.on("paths-retry", () => { if (dataSt === "failed") dataSt = "idle"; if (carSt === "failed") carSt = "idle"; DD.render(); });

  /* ---------- helpers ---------- */
  const link = (u, t) => { const url = DD.safeUrl(u); return url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(t)} ↗</a>` : ""; };
  const exam = id => (DD.byId && DD.byId[id]) || null;
  const examBtn = id => {
    const x = exam(id); if (!x) return "";
    return `<button class="chip" data-dd="paths-open" data-id="${esc(x.id)}">${esc(x.n)}</button>`;
  };
  DD.on("paths-open", el => { const id = el.dataset.id; if (exam(id)) DD.openExam(id); });
  const OFFICIAL = /(^|\.)(gov\.in|nic\.in|ac\.in)$/;
  const officialUrl = (u, x) => {
    const url = DD.safeUrl(u); if (!url) return "";
    try {
      const h = new URL(url).hostname;
      if (OFFICIAL.test(h)) return url;
      const own = x && DD.safeUrl(x.u) ? new URL(DD.safeUrl(x.u)).hostname : "";
      return own && h === own ? url : "";
    } catch { return ""; }
  };
  const coursesFor = id => { const P = self.DD_PATHS; return P ? P.courses.filter(c => c.exams.includes(id)) : []; };
  const SLABEL = { PCM: "PCM", PCB: "PCB", Commerce: "Commerce", Arts: "Arts", Any: "Any stream" };
  const sLabel = s => T("stream." + s.toLowerCase(), SLABEL[s] || s);

  /* ---------- 35. Course explorer ---------- */
  let stream = "PCM", openCourse = "";
  DD.on("paths-stream", el => { const P = self.DD_PATHS; if (P && P.streams.includes(el.dataset.s)) { stream = el.dataset.s; openCourse = ""; DD.render(); } });
  DD.on("paths-course", el => {
    const P = self.DD_PATHS, c = P && P.courses.find(o => o.id === el.dataset.id); if (!c) return;
    if (!c.streams.includes(stream) && !c.streams.includes("Any")) stream = c.streams[0];
    openCourse = c.id; DD.go("guide/paths-course");
    setTimeout(() => { const d = document.getElementById("paths-c-" + c.id); if (d) { d.open = true; d.scrollIntoView({ block: "start" }); } }, 0);
  });
  DD.section("guide", {
    id: "paths-course", group: T("group", "Choosing a path"), order: 10,
    title: T("course.title", "🗺 Courses after 12th"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      const list = P.courses.filter(c => stream === "Any" ? c.streams.includes("Any") : c.streams.includes(stream) || c.streams.includes("Any"));
      const pick = `<p class="meta">${esc(T("course.pick", "Pick your Class 12 stream:"))}</p><div class="chips2" role="group" aria-label="${esc(T("course.streams", "Streams"))}">${P.streams.map(s =>
        `<button class="chip${s === stream ? " on" : ""}" id="paths-s-${esc(s.toLowerCase())}" data-dd="paths-stream" data-s="${esc(s)}" aria-pressed="${s === stream}">${esc(sLabel(s))}</button>`).join("")}</div>`;
      const note = stream === "Any"
        ? T("course.anynote", "Courses open to students from any stream.")
        : T("course.note", "Courses usually taken after {s}, plus courses open to any stream.", { s: sLabel(stream) });
      const items = list.map(c => {
        const ex = c.exams.filter(exam);
        return `<details class="syl" id="paths-c-${esc(c.id)}"${c.id === openCourse ? " open" : ""}><summary>${esc(T("c." + c.id, c.n))}</summary>
          <p class="meta">${esc(T("course.streamsfor", "Usual streams: {s}", { s: c.streams.map(sLabel).join(", ") }))}</p>
          <p><b>${esc(T("course.exams", "Exams in this app that lead here:"))}</b></p>
          <div class="chips2">${ex.map(examBtn).join("") || `<span class="meta">${esc(T("course.noexam", "None listed yet."))}</span>`}</div>
          <p class="meta">${esc(T("course.eachel", "Each exam has its own eligibility (subjects, marks, age). Tap an exam to check it."))}</p></details>`;
      }).join("");
      return `${pick}<p class="meta">${esc(note)}</p>${items}
        <p class="meta">${esc(T("course.foot", "Course lengths and rules can differ by college. Check the college's admission page. Not a full list."))}</p>`;
    },
  });

  /* ---------- 36. Exam → course → college ---------- */
  let mapCat = "eng";
  DD.section("guide", {
    id: "paths-map", group: T("group", "Choosing a path"), order: 11,
    title: T("map.title", "🔗 Exam → course → college"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      const cats = Object.entries(DD.cats || {}).filter(([k]) => k !== "brd");
      if (!cats.some(([k]) => k === mapCat) && cats.length) mapCat = cats[0][0];
      const sel = `<label class="meta" for="paths-map-cat">${esc(T("map.cat", "Show exams for:"))}</label>
        <select id="paths-map-cat">${cats.map(([k, v]) => `<option value="${esc(k)}"${k === mapCat ? " selected" : ""}>${esc(T("cat." + k, (v && v[0]) || k))}</option>`).join("")}</select>`;
      const rows = (DD.exams || []).filter(x => x.c === mapCat).map(x => {
        const cs = coursesFor(x.id);
        return `<div class="inst"><div>${examBtn(x.id)}</div>
          <div class="kv"><span>${esc(T("map.admits", "Leads to"))}</span>${esc(x.f || T("map.nof", "Not on file yet"))}</div>
          ${cs.length ? `<div class="kv"><span>${esc(T("map.courses", "Course type"))}</span>${cs.map(c => `<button class="chip" data-dd="paths-course" data-id="${esc(c.id)}">${esc(T("c." + c.id, c.n))}</button>`).join("")}</div>` : ""}
          ${link(x.u, T("map.site", "Official site"))}</div>`;
      }).join("");
      return `<p class="meta">${esc(T("map.intro", "What each exam leads to, in the exam body's own words. Colleges are listed only as named on the exam's page; no rankings."))}</p>
        ${sel}${rows || `<p class="meta">${esc(T("map.none", "No exams in this group."))}</p>`}
        <p class="meta">${esc(T("map.foot", "Not a full list. Seats, cut-offs and courses change every year: see the counselling body's official seat matrix."))}</p>`;
    },
    after(root) {
      const s = root.querySelector("#paths-map-cat");
      if (s) s.addEventListener("change", () => { mapCat = s.value; DD.render(); });
    },
  });

  /* ---------- 40. Job outlook (official sources only, no figures copied) ---------- */
  DD.section("guide", {
    id: "paths-outlook", group: T("group", "Choosing a path"), order: 12,
    title: T("out.title", "📈 Job outlook"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      const C = self.CAREERS || (outlookOpen ? careers() : null);
      const jobCats = Object.entries(DD.cats || {}).filter(([, v]) => v && v[1] === "job").map(([k]) => k);
      let jobs;
      if (!C) jobs = outlookOpen || carSt !== "idle" ? waiting(carSt) : `<p class="meta">${esc(T("loading", "Loading…"))}</p>`;
      else jobs = "<ul>" + (DD.exams || []).filter(x => jobCats.includes(x.c)).map(x => {
        const d = C.x && C.x[x.id];
        const urls = [...new Set([DD.safeUrl(x.u), ...((d && d.src) || []).map(s => officialUrl(s && s[1], x))].filter(Boolean))];
        const host = u => { try { return new URL(u).hostname.replace(/^www./, ""); } catch { return ""; } };
        return `<li>${examBtn(x.id)} ${urls.map(u => link(u, (u === DD.safeUrl(x.u) ? T("out.site", "Official site") : T("out.notice", "Official notice")) + " (" + host(u) + ")")).join(" · ") || `<span class="meta">${esc(T("out.nolink", "No official link on file yet."))}</span>`}</li>`;
      }).join("") + "</ul>";
      return `<p>${esc(T("out.lead", "What official data says. This is not a forecast, and vacancies change every year."))}</p>
        <h3>${esc(T("out.plfs", "Jobs and employment in India (official survey)"))}</h3>
        <ul>${P.outlook.links.map((l, i) => `<li>${link(l.u, T("out.l" + i, l.t))}</li>`).join("")}</ul>
        <h3>${esc(T("out.jobs", "Government jobs after Class 12: official pages"))}</h3>
        <p class="meta">${esc(T("out.jobsnote", "Posts, vacancies and pay are in each recruitment notice. Rough pay estimates (approx.) are in the Careers tab."))}</p>
        ${jobs}
        <p class="meta">${esc(T("out.courses", "For degree courses we have no official job-outlook data on file yet. We don't use \"top jobs\" lists or forecasts."))}</p>
        <p><button class="btn" data-dd="paths-careers">${esc(T("out.careers", "See career paths"))}</button></p>`;
    },
    after: root => outlookAfter(root),
  });
  DD.on("paths-careers", () => DD.go("careers"));
  // careers.js (~100 KB) is fetched only once this section is opened.
  let outlookOpen = false;
  function outlookAfter(root) {
    const d = root && root.closest && root.closest("details"); if (!d || self.CAREERS) return;
    const go = () => { if (d.open && !self.CAREERS) { outlookOpen = true; careers(); } };
    if (d.open) go(); else d.addEventListener("toggle", go, { once: true });
  }

  /* ---------- 41. Interest quiz (gated "quiz"; answers in memory only) ---------- */
  let ans = {}, showRes = false;
  DD.on("paths-ans", el => {
    const P = self.DD_PATHS, q = el.dataset.q, a = Number(el.dataset.a);
    if (!P || !P.quiz.qs.some(o => o.id === q) || ![0, 1, 2].includes(a)) return;
    ans[q] = a; DD.render();
  });
  DD.on("paths-qres", () => { showRes = true; DD.render(); });
  DD.on("paths-qreset", () => { ans = {}; showRes = false; DD.render(); });
  // Plain sum: Yes = 2, Sometimes = 1, No = 0, added to each tag the question lists.
  function score(P) {
    const sum = {};
    for (const q of P.quiz.qs) for (const tag of Object.keys(q.tags)) sum[tag] = (sum[tag] || 0) + (ans[q.id] || 0) * q.tags[tag];
    return P.quiz.groups.map((g, i) => ({ g, i, s: sum[g.tag] || 0 })).filter(o => o.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map(o => o.g);
  }
  DD.section("guide", {
    id: "paths-quiz", group: T("group", "Choosing a path"), order: 13, gated: "quiz",
    title: T("quiz.title", "🧩 What might suit me?"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      const warn = `<p class="meta"><b>${esc(T("quiz.warn", "This is a starting point to explore, not advice. It is not a test of your ability or a career decision. Talk to a teacher, a parent or a career counsellor."))}</b></p>`;
      const A = [[2, T("quiz.yes", "Yes")], [1, T("quiz.some", "Sometimes")], [0, T("quiz.no", "No")]];
      const qs = P.quiz.qs.map((q, n) => `<div class="inst"><p>${n + 1}. ${esc(T("q." + q.id, q.t))}</p><div class="chips2" role="group">${A.map(([a, l]) =>
        `<button class="chip${ans[q.id] === a ? " on" : ""}" id="paths-${esc(q.id)}-${a}" data-dd="paths-ans" data-q="${esc(q.id)}" data-a="${a}" aria-pressed="${ans[q.id] === a}">${esc(l)}</button>`).join("")}</div></div>`).join("");
      let res = "";
      if (showRes) {
        const top = score(P);
        res = `<h3>${esc(T("quiz.res", "Paths worth exploring"))}</h3>${warn}` + (top.length
          ? top.map(g => `<div class="inst"><b>${esc(T("g." + g.tag, g.title))}</b><div class="chips2">${g.courses.map(id => {
              const c = P.courses.find(o => o.id === id);
              return c ? `<button class="chip" data-dd="paths-course" data-id="${esc(c.id)}">${esc(T("c." + c.id, c.n))}</button>` : "";
            }).join("")}</div></div>`).join("") + (top.length < 3 ? `<p class="meta">${esc(T("quiz.more", "Also browse the full course list by stream: many paths fit more than one interest."))}</p>` : "")
          : `<p>${esc(T("quiz.none", "No clear pattern from these answers, and that's fine. Browse the course list by stream to see what's out there."))}</p>`);
      }
      return `${warn}<p class="meta">${esc(T("quiz.priv", "Your answers stay on this screen only. They are not saved or sent anywhere."))}</p>${qs}
        <p><button class="btn" id="paths-qres-btn" data-dd="paths-qres">${esc(T("quiz.see", "See paths to explore"))}</button>
        <button class="btn" data-dd="paths-qreset">${esc(T("quiz.reset", "Start again"))}</button></p>${res}`;
    },
  });

  /* ---------- 16. NIOS / repeating Class 12 (gated "planb") ---------- */
  DD.section("guide", {
    id: "paths-nios", group: T("group2", "If things don't go to plan"), order: 20, gated: "planb",
    title: T("nios.title", "🔁 NIOS or repeating Class 12"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      const N = P.nios, cb = exam("cbse12");
      const boardLinks = `<p class="meta">${cb ? link(cb.u, T("nios.cbse", "CBSE official site (if you are in a CBSE school)")) + " · " : ""}${esc(T("nios.state", "State board students: check your own board's website."))}</p>`;
      const cards = P.planB.map(r => `<div class="inst"><b>${esc(T("pb." + r.id + ".t", r.title))}</b>
        <p>${esc(T("pb." + r.id + ".what", r.what))}</p>
        <div class="kv"><span>${esc(T("nios.who", "Who"))}</span>${esc(T("pb." + r.id + ".who", r.who))}</div>
        <div class="kv"><span>${esc(T("nios.when", "When"))}</span>${esc(T("pb." + r.id + ".when", r.when))}</div>
        ${r.board ? boardLinks : ""}
        ${r.nios ? `<div class="kv"><span>${esc(T("nios.toc", "Carry over passed subjects (Transfer of Credit)"))}</span>${DD.fact(N.facts.tocMax)}</div>
          <div class="kv"><span>${esc(T("nios.tocfee", "Transfer of Credit fee"))}</span>${esc(T("nios.feec", "NIOS pages give different figures. Check with NIOS."))} ${link(N.facts.tocFee.src, T("nios.src", "Source"))}</div>
          <div class="kv"><span>${esc(T("nios.valid", "Admission valid for"))}</span>${DD.fact(N.facts.validity)}</div>
          <div class="kv"><span>${esc(T("nios.ode", "On Demand Exam"))}</span>${DD.fact(N.facts.ode)}</div>
          <div class="kv"><span>${esc(T("nios.age", "Minimum age"))}</span>${DD.fact(N.facts.minAge)}</div>
          <p class="meta">${N.pages.map((p, i) => link(p.u, T("nios.p" + i, p.t))).join(" · ")}</p>` : ""}
        <p class="meta">${esc(T("nios.accept", "Check whether the exam or college you want accepts this route."))}</p></div>`).join("");
      return `<p>${esc(T("nios.lead", "There is more than one way forward. These are the official routes. Rules change every year, so check the official notice."))}</p>
        ${cards}
        <p class="meta">${esc(T("nios.switch", "Who can or can't move to NIOS, when, and with which subjects is decided by NIOS and your board. Check with NIOS before you decide."))}</p>
        <p class="meta">${esc(T("nios.exams", "We have not confirmed which entrance exams accept NIOS. Check each exam's information bulletin."))}</p>`;
    },
  });

  /* ---------- 49. Drop year (gated "planb") ---------- */
  DD.section("guide", {
    id: "paths-drop", group: T("group2", "If things don't go to plan"), order: 21, gated: "planb",
    title: T("drop.title", "⏸ Thinking of a drop year?"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      const D = P.drop;
      const att = D.attempts.map(a => {
        const x = exam(a.id); if (!x) return "";
        return `<div class="inst"><div>${examBtn(x.id)}</div>
          <div class="kv"><span>${esc(T("drop.att", "Attempts"))}</span>${a.rule && a.rule.v != null ? DD.fact(a.rule) : esc(T("drop.attnone", "Attempt limit not confirmed. Check the information bulletin."))}</div>
          ${a.age ? `<div class="kv"><span>${esc(T("drop.age", "Age"))}</span>${DD.fact(a.age)}</div>` : ""}
          ${a.rule && a.rule.v != null ? "" : `<p class="meta">${link(x.u, T("drop.site", "Official site"))}</p>`}</div>`;
      }).join("");
      return `<p>${esc(T("drop.lead", "A drop year is a personal decision. Talk to your parents and teachers. We only list the official rules."))}</p>
        <h3>${esc(T("drop.ask", "Questions to ask yourself"))}</h3>
        <ul>${D.weigh.map(([k, t]) => `<li>${esc(T("drop.w." + k, t))}</li>`).join("")}</ul>
        <h3>${esc(T("drop.pros", "What can help"))}</h3><ul>${D.pros.map((t, i) => `<li>${esc(T("drop.pro" + i, t))}</li>`).join("")}</ul>
        <h3>${esc(T("drop.cons", "What can be hard"))}</h3><ul>${D.cons.map((t, i) => `<li>${esc(T("drop.con" + i, t))}</li>`).join("")}</ul>
        <h3>${esc(T("drop.limits", "Attempts and age: official rules"))}</h3>${att}
        <p class="meta">${esc(T("drop.other", "For other exams, open the exam and check its information bulletin for attempts and age limits."))}</p>`;
    },
  });

  /* ================= Phase 9 (FEATURE-PLAN-2): 188, 186, 187, 191 =================
     Facts are in mods/paths-data.js (creative, apprentice, intern, niosAdd), read on the official pages on 2026-12-11.
     186, 187 and 191 need review (design/REVIEW-LOG.md) and stay hidden behind f186, f187 and f191. Nothing is stored. */
  const P9_CK = "2026-12-11";
  const checked9 = () => `<p class="meta">${esc(T("p9.checked", "Read on the official pages on {d}. Rules change: check the official page before you act.", { d: DD.fmt ? DD.fmt(P9_CK) : P9_CK }))}</p>`;
  const portals = list => `<ul>${list.map((l, i) => `<li>${link(l.u, l.t)}</li>`).join("")}</ul>`;

  /* ---------- 188. Creative and sports paths ---------- */
  DD.section("guide", {
    id: "paths-creative", group: T("group", "Choosing a path"), order: 14,
    title: T("cr.title", "🎨 Creative and sports paths"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      if (!Array.isArray(P.creative)) return "";
      const rows = P.creative.map(g => {
        const ex = (g.exams || []).filter(exam);
        const cs = (g.courses || []).map(id => P.courses.find(c => c.id === id)).filter(Boolean);
        return `<div class="inst"><b>${esc(T("cr." + g.id, g.t))}</b>
          ${ex.length ? `<p class="meta">${esc(T("cr.exams", "Entrance exams in this app:"))}</p><div class="chips2">${ex.map(examBtn).join("")}</div>` : ""}
          ${cs.length ? `<div class="kv"><span>${esc(T("cr.courses", "Course type"))}</span>${cs.map(c => `<button class="chip" data-dd="paths-course" data-id="${esc(c.id)}">${esc(T("c." + c.id, c.n))}</button>`).join("")}</div>` : ""}
          ${(g.places || []).map(pl => `<div class="kv"><span>${link(pl.u, pl.n)}</span>${DD.fact(pl.f)}</div>`).join("")}
        </div>`;
      }).join("");
      return `<p>${esc(T("cr.lead", "Arts, music, design and sports are real paths too. These are some official places and exams to start with. Not a full list."))}</p>
        ${rows}
        <p class="meta">${esc(T("cr.foot", "Seats, eligibility, dates and any entrance or practical test are on each official site. Check before you apply."))}</p>${checked9()}`;
    },
  });

  /* ---------- 186. Apprenticeships (gated f186) ---------- */
  DD.section("guide", {
    id: "paths-apprentice", group: T("group3", "Earn while you learn"), order: 30, gated: "f186",
    title: T("ap.title", "🛠 Apprenticeships: earn while you learn"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      const A = P.apprentice; if (!A) return "";
      const F = A.facts;
      return `<p>${esc(T("ap.lead", "An apprenticeship is training at a real workplace, with a stipend (a monthly payment) while you learn. There are two official portals. Register only on them."))}</p>
        ${portals(A.portals)}
        <h3>${esc(T("ap.nats", "NATS (for graduates, diploma and vocational students)"))}</h3>
        <ul><li>${DD.fact(F.natsWho)}</li><li>${DD.fact(F.natsPay)}</li><li>${DD.fact(F.natsCert)}</li><li><b>${DD.fact(F.natsNoJob)}</b></li></ul>
        <div class="kv"><span>${esc(T("ap.stipend", "Stipend amount"))}</span>${DD.fact(F.stipend)}</div>
        <h3>${esc(T("ap.after12", "Straight after Class 12?"))}</h3>
        <p>${esc(T("ap.after12t", "Look for openings on the Apprenticeship Training Portal, and check each opening's qualification and age rules there. ITI and polytechnic routes are in \"ITI, polytechnic and skill courses\" in this Guide."))}</p>
        <p class="meta">${esc(T("ap.warn", "Use only the official portals. Never pay an agent to \"get\" you an apprenticeship."))}</p>${checked9()}`;
    },
  });

  /* ---------- 187. Government internships (gated f187) ---------- */
  DD.section("guide", {
    id: "paths-intern", group: T("group3", "Earn while you learn"), order: 31, gated: "f187",
    title: T("in.title", "🏢 Government internship schemes"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      const I = P.intern; if (!I) return "";
      const F = I.facts, rupee = v => esc("₹" + Number(v).toLocaleString("en-IN"));
      return `<p>${esc(T("in.lead", "Paid internships run by the government. Good to know they exist for later."))}</p>
        ${portals(I.portals)}
        <h3>${esc(T("in.pmis", "PM Internship Scheme (Ministry of Corporate Affairs)"))}</h3>
        <div class="kv"><span>${esc(T("in.age", "Age"))}</span>${DD.fact(F.pmisAge)}</div>
        <div class="kv"><span>${esc(T("in.students", "Students"))}</span>${DD.fact(F.pmisStudents)}</div>
        <div class="kv"><span>${esc(T("in.pay", "Money each month (at least)"))}</span>${DD.fact(F.pmisPay, rupee)}</div>
        <div class="kv"><span>${esc(T("in.round", "When it opens"))}</span>${DD.fact(F.pmisRound)}</div>
        <p class="meta">${esc(T("in.more", "Other rules (education, family income, who cannot apply) are in the scheme's guidelines on its portal. Read them there."))}</p>
        <h3>${esc(T("in.aicte", "National Internship Portal (AICTE)"))}</h3>
        <p>${esc(T("in.aictet", "AICTE's portal lists internships for college students. Check each listing's rules on the portal."))}</p>
        <p class="meta">${esc(T("in.warn", "A real government internship does not ask you to pay a fee to an agent."))}</p>${checked9()}`;
    },
  });

  /* ---------- 191. Add a subject through NIOS (gated f191) ---------- */
  DD.section("guide", {
    id: "paths-niosadd", group: T("group2", "If things don't go to plan"), order: 22, gated: "f191",
    title: T("na.title", "➕ Add a subject through NIOS"),
    html() {
      const P = data(); if (!P) return waiting(dataSt);
      const N = P.niosAdd; if (!N) return "";
      const F = N.facts;
      return `<p>${esc(T("na.lead", "Some courses need a subject you did not take in Class 12, for example Mathematics. NIOS, the national open school, lets you study and pass a single subject."))}</p>
        <ul><li>${DD.fact(F.partCredit)}</li><li>${DD.fact(F.odeSubjects)}</li><li>${DD.fact(F.odeMonths)}</li></ul>
        <p><b>${esc(T("na.accept", "Before you start: ask the college or the exam body, in writing if you can, whether they accept a subject passed through NIOS for their eligibility. This differs from place to place."))}</b></p>
        <p class="meta">${N.pages.map(p => link(p.u, p.t)).join(" · ")}</p>
        <p class="meta">${esc(T("na.fees", "NIOS fees are on the NIOS pages. We don't show them because the pages give different figures."))}</p>${checked9()}`;
    },
  });
})();
