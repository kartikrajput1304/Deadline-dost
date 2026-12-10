/* Money data for Deadline Dost: scholarships, PM-Vidyalaxmi, seat fees, fee waivers, management-quota checks.
   Contract: design/MODULE-CONTRACT.md. Every figure or rule that can change is a fact { v, st, src, ck, note? }.
   - st "o" only where the figure was read on the official page or PDF named in src, on the date in ck.
   - Every document here is for a PAST cycle (CSSS FAQ 2025-26, INSPIRE-SHE call 2025, JoSAA 2026). Each card prints
     its cycle. Re-check every fact when the 2027 documents come out.
   - The key "st" is reserved for facts (check_facts.mjs treats any object with st + v/src/ck as a fact).
   Also holds the pure functions (match, cost, num) so tools/test_money.mjs can test them without a browser.
   ⚠ Review-gated ("money"): a human must re-read every fact against its source before the flag is switched on. */
(() => {
  const CK = "2026-12-09";
  const F = (v, src, note) => note ? { v, st: "o", src, ck: CK, note } : { v, st: "o", src, ck: CK };
  const NA = (src, note) => ({ v: null, st: "r", src, ck: CK, note });

  // Official documents opened on 2026-12-09
  const CSSS_G = "https://scholarships.gov.in/public/schemeGuidelines/CSSS_GUIDLINES_06022024.pdf"; // MoE guidelines, applicable from 2022-23
  const CSSS_FAQ = "https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf";          // MoE DoHE FAQs 2025-26
  const SHE_FAQ = "https://online-inspire.gov.in/Content/SHEFAQs2025.pdf";                         // DST INSPIRE-SHE FAQs 2025
  const SHE_HOME = "https://online-inspire.gov.in";
  const PMV_PIB = "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jul/doc2026729936401.pdf"; // PIB, 29 Jul 2026
  const PMV_GUIDE = ""; // official PDF link removed: it no longer answers (404, Dec 2026)
  const JOSAA_BR = "https://cdnbbsr.s3waas.gov.in/s313111c20aee51aeb480ecbd988cd8cc9/uploads/2026/06/20260601632081678.pdf"; // JoSAA Business Rules 2026
  const JOSAA_PAGE = "https://josaa.nic.in/document/business-rule-3/";
  const IITG = "https://iitg.ac.in/acad/admission/imp_info/meb_oeb.php";
  const IITK = "https://iitk.ac.in/dosa/fees-matters";

  /* ---------- pure functions ---------- */
  // One rule: {q, ok:[answers that pass], maybe:[answers that mean "check"]} or {any:[rule, rule…]}.
  // Returns "pass" | "fail" | "unknown". Unanswered or "dk" is unknown.
  function rule1(r, a) {
    if (r.any) {
      const rs = r.any.map(x => rule1(x, a));
      return rs.includes("pass") ? "pass" : rs.every(x => x === "fail") ? "fail" : "unknown";
    }
    const v = a[r.q];
    if (v == null || v === "dk") return "unknown";
    if ((r.ok || []).includes(v)) return "pass";
    if ((r.maybe || []).includes(v)) return "unknown";
    return "fail";
  }
  // Scheme result: "may" (may be eligible) | "check" (not sure) | "no" (probably not), with the rules that failed / are unknown.
  function match(scheme, answers) {
    const a = answers || {}, failed = [], unknown = [];
    for (const r of scheme.rules || []) {
      const res = rule1(r, a);
      if (res === "fail") failed.push(r); else if (res === "unknown") unknown.push(r);
    }
    return { id: scheme.id, result: failed.length ? "no" : unknown.length ? "check" : "may", failed, unknown };
  }
  // Money input: "" -> 0; "1,00,000" -> 100000; negative, non-numeric or absurd -> null (rejected).
  function num(s) {
    if (s == null) return 0;
    const t = String(s).replace(/[,\s₹]/g, "");
    if (t === "") return 0;
    if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
    const n = Number(t);
    return n <= 1e10 ? n : null;
  }
  // The student's own estimate. perYear: {key: string|number}, years, oneTime, scholarshipPerYear, loan.
  // The loan is NOT a saving: it is shown as money still to be repaid.
  function cost(inp) {
    const i = inp || {}, bad = [];
    const take = (k, v) => { const n = num(v); if (n === null) { bad.push(k); return 0; } return n; };
    let perYear = 0;
    for (const [k, v] of Object.entries(i.perYear || {})) perYear += take(k, v);
    const yrsRaw = num(i.years);
    let years = yrsRaw === null ? (bad.push("years"), 0) : yrsRaw;
    if (years > 10 || years !== Math.floor(years)) { bad.push("years"); years = 0; }
    const oneTime = take("oneTime", i.oneTime);
    const sch = take("scholarship", i.scholarshipPerYear);
    const loan = take("loan", i.loan);
    const total = perYear * years + oneTime;
    const afterScholarship = Math.max(0, total - sch * years);
    return { ok: bad.length === 0, bad, perYear, years, oneTime, total, scholarshipTotal: sch * years, afterScholarship, loan,
             fromFamily: Math.max(0, afterScholarship - loan) };
  }
  // Indian digit grouping: 520000 -> "5,20,000".
  function inr(n) {
    const s = String(Math.round(Number(n) || 0)), neg = s.startsWith("-"), d = neg ? s.slice(1) : s;
    const out = d.length <= 3 ? d : d.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + d.slice(-3);
    return (neg ? "-" : "") + "₹" + out;
  }

  /* ---------- finder questions (only what a rule uses; no marks, income figure, category, Aadhaar or bank details) ---------- */
  const questions = [
    { q: "now", text: "Where are you now?", opts: [["in12", "In Class 12 now"], ["passed", "Passed Class 12 this year"], ["gap", "Passed Class 12 in an earlier year (gap / drop year)"]] },
    { q: "pct", text: "Where is your Class 12 result in your board and stream?", help: "Don't work it out yourself. Boards and the scholarship portals publish who is in the top 1% or above the 80th percentile.",
      opts: [["top1", "In the top 1% of my board"], ["top20", "Above the 80th percentile (top 20%), not top 1%"], ["below", "Below the 80th percentile"]] },
    { q: "rank", text: "Do you have any of these: a JEE Main / JEE Advanced or NEET rank within the top 10,000; NTSE or JBNSTS scholar; an International Olympiad medal?",
      opts: [["yes", "Yes"], ["no", "No"]] },
    { q: "course", text: "Which course do you plan to join?", opts: [
      ["sci", "B.Sc / B.S. / Integrated M.Sc in a basic or natural science (e.g. Physics, Chemistry, Maths, Biology)"],
      ["eng", "B.Tech / B.E."], ["med", "MBBS or another medical / professional degree"], ["otherdeg", "Another regular (full-time) degree"],
      ["diploma", "A diploma"], ["distance", "A distance / correspondence course"]] },
    { q: "income", text: "Is your family's yearly income up to the CSSS limit shown below?", help: "We never ask for the figure itself. Your answer stays in this page only.",
      fact: ["csss", "income"], opts: [["yes", "Yes, up to the limit"], ["no", "No, above it"]] },
  ];

  /* ---------- schemes ---------- */
  const schemes = [{
    id: "csss",
    name: "Central Sector Scheme of Scholarships for College and University Students (PM-USP CSSS)",
    by: F("Department of Higher Education, Ministry of Education, Government of India", CSSS_FAQ),
    cycle: "Guidelines applicable from academic year 2022-23; FAQs for 2025-26",
    apply: F("https://scholarships.gov.in", CSSS_G, "Apply online on the National Scholarship Portal only; applications sent to the Ministry are not accepted (guidelines 4.ix)."),
    rules: [
      { q: "pct", ok: ["top1", "top20"], why: F("Above the 80th percentile of successful candidates in the relevant stream of your board, Class 12", CSSS_G, "Guidelines 4.i") },
      { q: "now", ok: ["in12", "passed"], why: F("Students who took a drop after Class 12 are not eligible", CSSS_FAQ, "FAQ 2025-26, Q1") },
      { q: "course", ok: ["sci", "eng", "med", "otherdeg"], why: F("Regular degree courses only: not correspondence, distance or diploma", CSSS_G, "Guidelines 4.ii; FAQ Q1") },
      { q: "income", ok: ["yes"], why: F("Gross parental / family income up to ₹4.5 lakh a year", CSSS_G, "Guidelines 4.v; same in FAQ 2025-26 Q1") },
    ],
    facts: {
      income: F(450000, CSSS_G, "Guidelines 4.v (up to Rs. 4.5 lakh per annum); same figure in FAQ 2025-26 Q1"),
      amountUG: F(12000, CSSS_G, "Per year, graduation level, first three years (guidelines 7)"),
      amountPG: F(20000, CSSS_G, "Per year at post-graduation; also the 4th year of B.Tech/B.E. and the 4th-5th year of 5-year/integrated courses (guidelines 7)"),
      slots: F(82000, CSSS_G, "Maximum fresh scholarships a year (guidelines 2)"),
      noOther: F("Not available together with any other scholarship, including state schemes, or a fee waiver / reimbursement", CSSS_G, "Guidelines 4.iv; FAQ Q1"),
      renewal: F("To renew each year: at least 50% marks and at least 75% attendance", CSSS_G, "Guidelines 4.viii"),
      list: F("Fresh applicants must be in the board's top-20-percentile list sent by the board; students not on that list cannot get it", CSSS_FAQ, "FAQ 2025-26, Q10(a)"),
    },
  }, {
    id: "inspire-she",
    name: "INSPIRE Scholarship for Higher Education (SHE)",
    by: F("Department of Science and Technology (DST), Ministry of Science and Technology, Government of India", SHE_FAQ),
    cycle: "FAQs and call for applications 2025 (for 2025 Class 12 pass-outs)",
    apply: F("https://online-inspire.gov.in", SHE_FAQ, "Online only, on the INSPIRE portal (FAQ Q7)."),
    rules: [
      { q: "now", ok: ["in12", "passed"], why: F("Only students who passed Class 12 and joined the course in the same year can apply", SHE_FAQ, "FAQ 2025, Q6") },
      { any: [
        { q: "pct", ok: ["top1"], why: F("Top 1% of your Class 12 board", SHE_FAQ, "FAQ 2025, Q2(a)") },
        { q: "rank", ok: ["yes"], why: F("JEE Main / Advanced or NEET rank within the top 10,000, or NTSE / JBNSTS scholar, or International Olympiad medallist", SHE_FAQ, "FAQ 2025, Q2(b), Q2(c)") },
      ], why: F("Top 1% of your Class 12 board, or a JEE / NEET rank within the top 10,000, or NTSE / JBNSTS scholar, or International Olympiad medallist", SHE_FAQ, "FAQ 2025, Q2") },
      { q: "course", ok: ["sci"], why: F("B.Sc / B.S. / B.Sc with Research / Integrated M.Sc or M.S. in basic and natural sciences only; engineering, medicine and distance courses are not covered", SHE_FAQ, "FAQ 2025, Q3") },
    ],
    facts: {
      amount: F(60000, SHE_FAQ, "Per year (Rs. 5,000 a month), FAQ Q4"),
      mentorship: F(20000, SHE_FAQ, "Mentorship grant per year, in the 3rd and 4th year of the scholarship only (FAQ Q4, Q24)"),
      slots: F(12000, SHE_FAQ, "Scholarships announced each year (FAQ Q1)"),
      age: F("17 to 22 years", SHE_FAQ, "FAQ Q26"),
      keep: F("To keep it: pass every subject at the first attempt with at least 60% or 7.0 CGPA each year", SHE_FAQ, "FAQ Q20"),
      window: F("The 2025 call (for 2025 Class 12 pass-outs) was extended to 14 Dec 2026. Your batch's call will be announced on the INSPIRE portal.", SHE_HOME, "Home page notice; not your batch's window"),
    },
  }];

  const nsp = { name: "National Scholarship Portal (NSP)", url: "https://scholarships.gov.in",
    what: F("Online portal for applying to central scholarship schemes, including PM-USP CSSS, for fresh and renewal applications", CSSS_G, "Guidelines 4.ix, 6") };

  /* ---------- PM-Vidyalaxmi (src: PIB document of 29 Jul 2026, read in full) ---------- */
  const loan = {
    name: "PM-Vidyalaxmi education loan scheme",
    by: F("Ministry of Education (approved by the Union Cabinet on 6 Nov 2024)", PMV_PIB),
    what: F("Collateral-free and guarantor-free education loans for students admitted on their own merit to a listed Quality Higher Educational Institution (QHEI)", PMV_PIB),
    institutes: F("1,425 institutes listed (July 2026): top 100 in NIRF (overall, category or domain), top 200 state/UT-government institutes in NIRF, and all other central-government institutes. The list follows the latest NIRF.", PMV_PIB),
    courses: F("All degree and diploma courses at a listed institute", PMV_PIB),
    noQuota: F("Management quota, NRI quota and similar admissions do not get this benefit", PMV_PIB),
    noCap: F("No upper limit on the loan amount; it depends on the institute's fees and other course costs", PMV_PIB),
    guarantee: F("75% credit guarantee by the Government for loans up to ₹7.5 lakh (this supports the bank; it is not money for the student)", PMV_PIB),
    subvention: F("3% interest subvention during the moratorium (course period + 1 year) on loans up to ₹10 lakh, for family income up to ₹8 lakh a year; at most 1 lakh students a year", PMV_PIB,
      "The PIB document says 'up to 8,00,000' in one paragraph and 'less than 8,00,000' in another: reviewer to confirm the exact rule in the guidelines PDF"),
    csis: F("Separately, PM-USP CSIS gives full interest subvention during the moratorium on loans up to ₹10 lakh for technical / professional courses, for family income up to ₹4.5 lakh a year", PMV_PIB),
    noOther: F("Interest subvention is not available if you take any other central / state scholarship, interest subvention or fee reimbursement", PMV_PIB),
    once: F("Interest subvention and credit guarantee can be used only once: for one UG, PG or integrated course", PMV_PIB),
    repay: F("Repayment period up to 15 years, after the moratorium (course period + 1 year)", PMV_PIB),
    portal: F("https://pmvidyalaxmi.co.in", PMV_PIB, "Listed under Ministry of Education references in the PIB document; the portal says it is run by Canara Bank on behalf of the Department of Higher Education. Domain is .co.in, not .gov.in: reviewer to confirm."),
    guidelines: { url: PMV_GUIDE, note: "Official guidelines PDF on education.gov.in. It returned 403 to our fetch, so nothing here was read from it." },
    cycle: "PIB document of 29 Jul 2026",
  };

  /* ---------- Seat acceptance fees and refunds ---------- */
  const seatFees = [{
    id: "josaa", body: "JoSAA (IITs, NITs, IIITs, GFTIs)", year: 2026, url: JOSAA_PAGE,
    facts: {
      fee: F("₹15,000 for SC, ST and all PwD category tags; ₹30,000 for all others. Includes ₹5,000 JoSAA processing charges; the rest is adjusted against the admission fee.", JOSAA_BR, "Business Rules 2026, 'Seat Acceptance Fee'"),
      prepay: F("Optional pre-payment during choice filling is refunded in full if no seat is allotted", JOSAA_BR, "Business Rules 2026"),
      withdraw: F("If you validly withdraw, the seat acceptance fee is refunded minus ₹7,000 withdrawal processing charges, and you leave JoSAA 2026 for good", JOSAA_BR, "Clauses 58, 64"),
      cancelled: F("If your seat is cancelled for not meeting eligibility or for document problems, the fee is refunded minus ₹5,000", JOSAA_BR, "Clause 58"),
      when: F("IIT / IISc seats: withdraw from round 2 until before the last round. NIT+ seats: up to the final round.", JOSAA_BR, "Clauses 63, 65"),
      paf: F("NIT+ seats: Partial Admission Fee after round 5, ₹20,000 (SC, ST, PwD tags) or ₹45,000 (others). Not refundable; not paying it cancels the seat.", JOSAA_BR, "Clauses 59-62"),
      waiver: F("JoSAA says to check each institute's own website for its fee and fee-waiver rules", JOSAA_BR),
    },
  }, {
    id: "csab", body: "CSAB (special rounds for NIT+ seats)", year: null, url: "https://csab.nic.in",
    facts: { fee: NA("https://csab.nic.in", "CSAB rules not opened by us; check the current CSAB business rules") },
  }, {
    id: "mcc", body: "MCC (All India Quota medical / dental counselling)", year: null, url: "https://mcc.nic.in",
    facts: { fee: NA("https://mcc.nic.in", "mcc.nic.in returned 403 to our fetch; no figure taken. Read the current MCC Information Bulletin for security deposit and refund rules.") },
  }];

  /* ---------- Fee waivers by family income (only institutes whose official page we opened) ---------- */
  const waivers = [{
    id: "iitg", inst: "IIT Guwahati", url: IITG,
    facts: {
      rule: F("Family income below ₹1 lakh: tuition fee fully waived. ₹1 lakh to ₹5 lakh: two-thirds of tuition fee waived. For General, General-EWS and OBC-NCL UG students.", IITG),
      docs: F("Family income certificate from a District Magistrate, Revenue Officer or Tehsildar, plus an income affidavit, uploaded on the admission portal", IITG),
    },
  }, {
    id: "iitk", inst: "IIT Kanpur", url: IITK,
    facts: {
      rule: F("Family income below ₹1 lakh: 100% tuition waiver. ₹1 lakh to ₹5 lakh: pay one-third of tuition. SC / ST / PwD: tuition fully exempt on the category certificate. An EWS certificate is not valid for fee waiver.", IITK, "The page shows no effective date"),
    },
  }];

  /* ---------- Management quota / capitation: checks only, no legal claims ---------- */
  const mgmt = {
    checks: [
      ["UGC list of fake universities", "https://www.ugc.gov.in/universitydetails/HEIs_Violating_Regulations?tab=fakeuni"],
      ["NMC: list of colleges teaching MBBS", "https://nmc.org.in/page/information-desk-for-students-to-study-in-india-list-of-college-teaching-mbbs"],
      ["AICTE dashboard of approved institutes", "https://facilities.aicte-india.org/dashboard/pages/angulardashboard.php#!/approved"],
    ],
    pmv: loan.noQuota,
  };

  /* ======================================================================
     Phase 5 (FEATURE-PLAN-2): 118 fees by month, 125 coaching checklist, 127 bank readiness, 128 money diary.
     Facts below were read on 2026-12-11 (CK2) in the official documents named in src.
     ====================================================================== */
  const CK2 = "2026-12-11";
  const F2 = (v, src, note) => note ? { v, st: "o", src, ck: CK2, note } : { v, st: "o", src, ck: CK2 };
  const NCH = "https://consumerhelpline.gov.in/";

  /* ---------- 127. Bank account for scholarships (facts only; no bank is suggested) ---------- */
  const bank = {
    own: F2("PM-USP CSSS: students must have a bank account opened in their own name. The scholarship is paid straight into the savings bank account by Direct Benefit Transfer (DBT).", CSSS_G, "Guidelines, para 8 'Payment of Scholarship'"),
    seeded: F2("PM-USP CSSS: the money is paid into the Aadhaar-seeded bank account. Students must seed (link) Aadhaar with the bank account they give in the application form.", CSSS_FAQ, "FAQ 2025-26, Q6"),
    how: F2("Seeding is done at the branch where you hold the account: you hand in a filled consent form, the bank checks it and gives an acknowledgement, then links your Aadhaar to the account and in the NPCI mapper.", CSSS_FAQ, "FAQ 2025-26, Q8"),
    check: F2("You can check your Aadhaar seeding status on NPCI's Bharat Aadhaar Seeding Enabler (BASE).", CSSS_FAQ, "FAQ 2025-26, Q9"),
    track: F2("Track the payment with 'Know Your Payment' on the PFMS portal (using Aadhaar number, bank account number or NSP application ID), or on NSP after you log in.", CSSS_G, "Guidelines para 8; FAQ 2025-26, Q6"),
    names: F2("Your name, father's name and roll number must match your Class 12 marksheet exactly. If the marksheet and Aadhaar differ, the FAQ advises getting the name in Aadhaar made the same as in the marksheet.", CSSS_FAQ, "FAQ 2025-26, Q15"),
    she: F2("INSPIRE-SHE (its own rule): a savings account in the scholar's name only, at a State Bank of India branch only; joint accounts are not accepted; the account must be linked with the scholar's Aadhaar; upload the signed first page of the passbook.", SHE_FAQ, "SHE FAQs 2025, Q13"),
    pfms: "https://pfms.nic.in/Users/LoginDetails/Login.aspx", // link as printed in the CSSS guidelines, para 8
    cycle: "PM-USP CSSS guidelines and FAQ 2025-26; INSPIRE-SHE FAQs 2025",
  };

  /* ---------- 125. Coaching: where to complain about a refund (the checklist itself is questions, not rules) ---------- */
  const coach = {
    nch: F2("National Consumer Helpline (Department of Consumer Affairs, Government of India): toll-free 1915, 8 am to 8 pm, or online.", NCH),
    nchUrl: NCH,
  };

  /* ---------- 118. Fees month by month (pure) ---------- */
  const isDay = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  // Official fee for one category: a finite number >= 0 in INR (or no currency stated). Else null.
  function feeOf(facts, id, cat) {
    const fee = facts && facts[id] && facts[id].fee;
    const f = fee && typeof fee === "object" ? fee[cat] : null;
    if (!f || typeof f !== "object" || f.st !== "o" || typeof f.v !== "number" || !isFinite(f.v) || f.v < 0) return null;
    const c = fee.cur, cur = String(c && typeof c === "object" ? (c.st === "o" ? c.v : "") : (c || "")).trim().toUpperCase();
    return cur && cur !== "INR" ? null : f.v;
  }
  // inp: { ids, events: id -> [{k, a, b, s}], facts (DD_FACTS shape), cat, today, skip(id) }.
  // Every form window still open (or ahead) is one row, due in the month its form closes.
  // Only Official / Reported dates get a month; Expected windows go to `expected`. Only Official fees are added up;
  // a row without one goes to `noFee` (never counted as ₹0). Exams with no form window ahead go to `none`.
  function feesByMonth(inp) {
    const i = inp || {}, today = isDay(i.today) ? i.today : "0000-00-00";
    const by = new Map(), noFee = [], expected = [], none = [];
    for (const id of Array.isArray(i.ids) ? i.ids : []) {
      if (typeof id !== "string" || (i.skip && i.skip(id))) continue;
      let any = false;
      for (const e of (i.events && i.events[id]) || []) {
        if (!e || !String(e.k || "").startsWith("form") || !isDay(e.a)) continue;
        const due = isDay(e.b) && e.b >= e.a ? e.b : e.a;
        if (due < today) continue;
        any = true;
        if (e.s !== "o" && e.s !== "r") { expected.push({ id, k: e.k, a: e.a, b: due }); continue; }
        const fee = feeOf(i.facts, id, i.cat), row = { id, k: e.k, due, s: e.s, fee };
        if (fee === null) { noFee.push(row); continue; }
        const m = due.slice(0, 7);
        if (!by.has(m)) by.set(m, { m, sum: 0, rows: [] });
        const g = by.get(m); g.sum += fee; g.rows.push(row);
      }
      if (!any) none.push(id);
    }
    const months = [...by.values()].sort((a, b) => a.m.localeCompare(b.m));
    for (const g of months) g.rows.sort((a, b) => a.due.localeCompare(b.due));
    return { months, total: months.reduce((s, g) => s + g.sum, 0), noFee: noFee.sort((a, b) => a.due.localeCompare(b.due)), expected, none };
  }

  /* ---------- 128. First-year money diary (pure) ---------- */
  const DIARY_CATS = [["rent", "Rent or hostel"], ["mess", "Mess and food"], ["travel", "Travel"], ["books", "Books and stationery"], ["phone", "Phone and internet"], ["other", "Other"]];
  // Months the diary can hold: Jan 2026 to Dec 2031 (fixed, so saved months never drop out of the store).
  const DIARY_MONTHS = (() => { const out = []; for (let y = 2026; y <= 2031; y++) for (let m = 1; m <= 12; m++) out.push(`${y}-${String(m).padStart(2, "0")}`); return out; })();
  const diaryField = (ym, cat) => `m${ym}-${cat}`;
  // values: { "m2027-08-rent": "5000", … } → { rows: [[cat, amount]], total } for one month. Bad values count as 0.
  function diaryMonth(values, ym) {
    const v = values || {}, rows = DIARY_CATS.map(([c]) => { const n = num(v[diaryField(ym, c)]); return [c, n === null ? 0 : n]; });
    return { ym, rows, total: rows.reduce((s, [, n]) => s + n, 0) };
  }

  self.DD_MONEY = { v: 1, checked: CK, questions, schemes, nsp, loan, seatFees, waivers, mgmt, match, rule1, cost, num, inr,
    bank, coach, feeOf, feesByMonth, DIARY_CATS, DIARY_MONTHS, diaryField, diaryMonth };
})();
