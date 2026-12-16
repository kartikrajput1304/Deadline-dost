/* Careers extras (FEATURE-PLAN-2 Phase 9). Guide tab, group "Careers extras". MODS group: "guide".
   The plan puts these in the Careers tab, but that tab has no module hook (viewCareers in index.html never calls
   ddArea), so they are Guide sections. Career paths come from careers.js (self.CAREERS), loaded on first use.
   Sections:
     careers-courses  189 Free official courses linked to each career     not gated
     careers-jobline  190 Job difficulty line on each career (PLFS only)   gate f190
   ⚠ 190 needs review before f190 is turned on (design/REVIEW-LOG.md): official figures only, careful wording.
   Storage: none. Facts: read on 2026-12-11 on the page in src; checked by tools/check_facts.mjs (self.DD_CAREERX). */
(() => {
  const CK = "2026-12-11";
  // Annual Report, PLFS 2025 (January-December 2025), MoSPI, March 2026 (revised file of 29 May 2026).
  // Appendix A, Table (24), page A-151: unemployment rate (%) by usual status (ps+ss), persons aged 15+, rural+urban,
  // all-India, by highest level of education successfully completed. Statement 18: youth (15-29) rate.
  const PLFS = "https://www.mospi.gov.in/uploads/publications_reports/publications_reports1780040415321_0624fb13-fb47-40bc-b470-7c7e9635c3ef_PLFS_2025_F_REV_29052026.pdf";
  const o = (v, src) => ({ v, st: "o", src, ck: CK });
  const UR = {
    hsec: o(4.7, PLFS),   // higher secondary
    dip: o(6.9, PLFS),    // diploma / certificate course
    grad: o(11.2, PLFS),  // graduate
    pg: o(10.0, PLFS),    // post graduate & above
    youth: o(9.9, PLFS),  // Statement 18: persons aged 15-29, rural+urban
  };
  const LEVEL = { hsec: "higher secondary (Class 12)", dip: "a diploma or certificate course", grad: "a graduate degree", pg: "a postgraduate degree or above" };
  // Career path (careers.js paths, matched by its exam ids) -> education level. Only where the level is clear;
  // the rest show no number (Agniveer, police, defence officer, CA, pilot, management).
  const PATH_LEVEL = [
    [["jeeadv", "jeemain", "bitsat"], "grad"], [["neet"], "grad"], [["clat", "ailet"], "grad"], [["ncet"], "grad"],
    [["iat", "nest", "isi", "cmi"], "pg"], [["chsl", "ntpc"], "hsec"],
  ];
  const SRC = {
    swayam: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2237471", // PIB, 10 Mar 2026 (PM e-Vidya)
    nptel: "https://nptel.ac.in/",
  };
  const FACTS = {
    swayamFree: o("All courses on SWAYAM are free for learners. An official SWAYAM certificate needs a proctored exam, which has a fee.", SRC.swayam),
    nptelFree: o("Learning on NPTEL is free. You pay only if you want the certificate (an optional proctored exam).", SRC.nptel),
  };
  const PLAT = {
    swayam: { n: "SWAYAM", u: "https://swayam.gov.in/" },
    nptel: { n: "NPTEL (IITs and IISc)", u: "https://nptel.ac.in/" },
    sid: { n: "Skill India Digital", u: "https://www.skillindiadigital.gov.in/home" },
  };
  // Per career path (matched by exam ids): which official platforms to search, and a search word to try.
  const PATH_COURSES = [
    [["nda", "navybt", "tes"], ["swayam"], "physics, mathematics"],
    [["aggd", "agtech", "agclerk", "agvayu", "navyssr"], ["swayam", "sid"], "communication skills, computer basics"],
    [["chsl", "ntpc"], ["swayam", "sid"], "computer basics, English"],
    [["sscgd", "statepol", "dpcons"], ["swayam", "sid"], "first aid, computer basics"],
    [["jeeadv", "jeemain", "bitsat"], ["nptel", "swayam"], "programming, engineering mathematics"],
    [["neet"], ["swayam"], "biology, human physiology"],
    [["clat", "ailet"], ["swayam"], "law, constitution"],
    [["ipmat", "jipmat"], ["swayam"], "management, economics"],
    [["cafnd"], ["swayam"], "accounting, economics"],
    [["igrua"], ["nptel", "swayam"], "physics, aerospace"],
    [["iat", "nest", "isi", "cmi"], ["nptel", "swayam"], "mathematics, statistics"],
    [["ncet"], ["swayam"], "education, child development"],
  ];
  self.DD_CAREERX = { facts: FACTS, ur: UR, level: LEVEL, pathLevel: PATH_LEVEL, pathCourses: PATH_COURSES, plat: PLAT, src: { plfs: PLFS, ...SRC } };

  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("carx." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const GROUP = T("group", "Careers extras");
  const ext = (url, text) => { const u = DD.safeUrl(url); return u ? `<a href="${E(u)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : E(text); };
  const match = (list, ids) => { const s = new Set(ids || []); const r = list.find(([k]) => k.some(id => s.has(id))); return r || null; };

  let carSt = "idle";
  function careers() {
    if (self.CAREERS) return self.CAREERS;
    if (carSt === "idle") {
      carSt = "loading";
      Promise.resolve(DD.load("careers.js")).then(() => { carSt = self.CAREERS ? "done" : "failed"; }, () => { carSt = "failed"; }).then(() => DD.render());
    }
    return null;
  }
  const waiting = () => carSt === "failed"
    ? `<p class="meta">${E(T("fail", "Couldn't load the career paths. Check your internet and try again."))}</p><p><button class="btn" data-dd="carx-retry">${E(T("retry", "Try again"))}</button></p>`
    : `<p class="meta">${E(T("loading", "Loading…"))}</p>`;
  DD.on("carx-retry", () => { if (carSt === "failed") carSt = "idle"; DD.render(); });
  // careers.js (~100 KB) is fetched only when one of these sections is opened.
  const opened = {};
  function lazyAfter(id) {
    return root => {
      const d = root && root.closest && root.closest("details"); if (!d || self.CAREERS) return;
      const go = () => { if (d.open && !self.CAREERS) { opened[id] = true; careers(); } };
      if (d.open) go(); else d.addEventListener("toggle", go, { once: true });
    };
  }
  const paths = id => { const C = self.CAREERS || (opened[id] ? careers() : null); return C && Array.isArray(C.paths) ? C.paths : null; };

  /* ---------- 189 free official courses per career ---------- */
  DD.section("guide", {
    id: "careers-courses", group: GROUP, order: 10,
    title: T("co.title", "🎓 Try a career first: free official courses"),
    html() {
      const head = `<p>${E(T("co.lead", "Want to see if a field suits you before you choose it? Try a course on these official platforms. Search for the words shown."))}</p>
        <ul><li><b>${ext(PLAT.swayam.u, PLAT.swayam.n)}</b>: ${DD.fact(FACTS.swayamFree)}</li>
        <li><b>${ext(PLAT.nptel.u, PLAT.nptel.n)}</b>: ${DD.fact(FACTS.nptelFree)}</li>
        <li><b>${ext(PLAT.sid.u, PLAT.sid.n)}</b>: ${E(T("co.sid", "skill courses. Check each course page for any fee."))}</li></ul>`;
      const P = paths("co");
      if (!P) return head + (opened.co || carSt !== "idle" ? waiting() : "");
      const rows = P.map(p => {
        const m = match(PATH_COURSES, p.ids); if (!m) return "";
        return `<li><b>${E(p.root)}</b> <span class="meta">${E(p.via)}</span><br>${m[1].map(k => ext(PLAT[k].u, PLAT[k].n)).join(" · ")}
          <span class="meta">${E(T("co.try", "Try searching: {w}", { w: m[2] }))}</span></li>`;
      }).join("");
      return head + `<h3>${E(T("co.by", "By career path"))}</h3><ul>${rows}</ul>
        <p class="meta">${E(T("co.foot", "A course is a way to explore. It does not replace the entrance exam or the degree a career needs."))}</p>`;
    },
    after: lazyAfter("co"),
  });

  /* ---------- 190 job difficulty line (gated f190) ---------- */
  const pct = v => E(Number(v).toFixed(1) + "%");
  DD.section("guide", {
    id: "careers-jobline", group: GROUP, order: 11, gated: "f190",
    title: T("jl.title", "📊 How hard is it to find a job? Official survey figures"),
    html() {
      const intro = `<p>${E(T("jl.lead", "The government's Periodic Labour Force Survey (PLFS) counts how many people who want work cannot find it (the unemployment rate). These are official figures for 2025, for everyone in India aged 15 and above with that level of education, in all fields."))}</p>
        <p><b>${E(T("jl.not", "They are not figures for one career, and they are not a forecast of your chances."))}</b></p>
        <ul>${Object.keys(LEVEL).map(k => `<li>${E(T("jl.lv." + k, "Highest education: " + LEVEL[k]))}: ${DD.fact(UR[k], pct)}</li>`).join("")}
        <li>${E(T("jl.youth", "All young people aged 15-29"))}: ${DD.fact(UR.youth, pct)}</li></ul>
        <p class="meta">${E(T("jl.src", "Source: Annual Report, PLFS 2025 (January-December 2025), Ministry of Statistics and Programme Implementation. Table 24 (by education, page A-151) and Statement 18 (ages 15-29). Usual status."))}</p>`;
      const P = paths("jl");
      if (!P) return intro + (opened.jl || carSt !== "idle" ? waiting() : "");
      const rows = P.map(p => {
        const m = match(PATH_LEVEL, p.ids);
        const line = m ? `${E(T("jl.at", "Unemployment rate in 2025 among people whose highest education is {l}:", { l: LEVEL[m[1]] }))} ${DD.fact(UR[m[1]], pct)}`
          : `<span class="meta">${E(T("jl.none", "No single education level fits this path, so no figure is shown."))}</span>`;
        return `<li><b>${E(p.root)}</b><br>${line}</li>`;
      }).join("");
      return intro + `<h3>${E(T("jl.by", "By career path"))}</h3><ul>${rows}</ul>
        <p class="meta">${E(T("jl.foot", "Pay is under Exams → Careers. For jobs in your state, see the full report on mospi.gov.in."))}</p>`;
    },
    after: lazyAfter("jl"),
  });
})();
