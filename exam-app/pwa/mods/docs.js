/* Deadline Dost module: documents checklist, document guides and counselling/admission guides.
   MODS group: "guide". Contract: design/MODULE-CONTRACT.md.
   Storage: "ea-docs" (doc id -> true), only on this phone, never sent anywhere.
   Rules quoted below were read on official pages on 2026-12-09 (see self.DD_DOCS.src); guides with no source link
   (TC, migration, gap, photos, Aadhaar) are general guidance only. Nothing here is a guarantee; rules change every year, so each guide asks the student to check the current official notice. */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const CK = "2026-12-09";

  /* ---------- sources (all opened on CK) ---------- */
  const SRC = {
    josaaBr: "https://cdnbbsr.s3waas.gov.in/s313111c20aee51aeb480ecbd988cd8cc9/uploads/2026/06/20260601632081678.pdf", // JoSAA Business Rules 2026 (read in full)
    josaaBrPage: "https://josaa.nic.in/document/business-rule-3/",
    josaaFaq: "https://josaa.nic.in/faq/",
    josaa: "https://josaa.nic.in/",
    csab: "https://csab.nic.in/",
    mcc: "https://mcc.nic.in/", // could not be read (site refused automated access); linked only as the official site
    digilocker: "https://www.digilocker.gov.in/",
    apaar: "https://apaar.education.gov.in/",
    udid: "https://www.swavlambancard.gov.in/",
    nsp: "https://scholarships.gov.in/",
    ugcFake: "https://www.ugc.gov.in/universitydetails/HEIs_Violating_Regulations?tab=fakeuni",
    aicte: "https://facilities.aicte-india.org/dashboard/pages/angulardashboard.php",
    nmc: "https://nmc.org.in/information-desk-college-and-course-search",
    stMh: "https://aaplesarkar.mahaonline.gov.in/",
    stBr: "https://serviceonline.bihar.gov.in/",
    stHr: "https://saralharyana.gov.in/",
    stGj: "https://www.digitalgujarat.gov.in/",
    stKa: "https://nadakacheri.karnataka.gov.in/",
    stUp: "https://edistrict.up.gov.in/",
    stMp: "https://mpedistrict.gov.in/",
    // Puducherry Revenue Department memo on EWS Income & Asset certificates (quotes MSJE OM 20013/01/2018-BC-II of
    // 17.01.2019 and has the certificate format). Opened and read 2026-12-11.
    pyEws: "https://revenue.py.gov.in/downloads/EWS%20certificate%20-%20Instructions.pdf",
  };

  /* ---------- facts (checked by tools/check_facts.mjs) ---------- */
  const FACTS = {
    // JoSAA 2026 Business Rules, Annexure: OBC-NCL / GEN-EWS certificate "issued on or after April 01, 2026"
    // (or an online-verifiable government certificate valid till the date the rules give).
    josaa26CatFrom: { v: "2026-04-01", st: "o", src: SRC.josaaBr, ck: CK },
    // Next cycle's cut-off date: not published when checked.
    josaa27CatFrom: { v: null, st: "e", src: SRC.josaaBrPage, ck: CK },
    // JoSAA 2026 Business Rules, IIT/IISc document list: the other option is an online-verifiable government
    // certificate valid at least till July 21, 2026 (NIT+ list: till August 31, 2026 or the day of physical reporting).
    josaa26OnlineTill: { v: "2026-07-21", st: "o", src: SRC.josaaBr, ck: "2026-12-11" },
    // Puducherry memo quoting the MSJE OM of 17.01.2019: EWS income counts "for the financial year prior to the year of the application".
    ewsIncomeYear: { v: "Income from all sources for the financial year before the year you apply", st: "o", src: SRC.pyEws, ck: "2026-12-11" },
    // The Income & Asset certificate format in the same memo has a "Valid for the year" line.
    ewsValidLine: { v: "Puducherry's EWS Income & Asset certificate format has a 'Valid for the year' line", st: "o", src: SRC.pyEws, ck: "2026-12-11" },
  };

  /* ---------- 126. Certificate renewal reminders (pure) ---------- */
  // Dates come only from (a) what the student types from their own certificate or counselling notice, or (b) an
  // Official "issued on or after" fact for the NEXT cycle (FACTS.josaa27CatFrom, null until JoSAA publishes it).
  // Nothing is guessed: no "issue date + 1 year", no assumed 1 April. LEAD days before a "valid till" date is our
  // suggestion for office time, not an official rule.
  const RENEW_LEAD = 30;
  const isDay = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z"));
  const plusDays = (s, n) => { const t = new Date(Date.parse(s + "T00:00:00Z") + n * 864e5); return t.toISOString().slice(0, 10); };
  const RENEW_KINDS = { obc: "OBC-NCL certificate", ews: "EWS certificate", inc: "Income certificate", oth: "Certificate" };
  // o: { kind, issued, till, notice }. today: "YYYY-MM-DD". next: the next cycle's Official fact (or null).
  // → [{ id, day, why: "notice" | "till", kind, from?, fromFact?, till?, expired? }]; the UI turns each into words.
  function renewPlan(o, today, next) {
    const out = [], k = RENEW_KINDS[o && o.kind] ? o.kind : "oth";
    if (!isDay(today)) return out;
    const tomorrow = plusDays(today, 1);
    const fromFact = (k === "obc" || k === "ews") && next && next.st === "o" && isDay(next.v) ? next.v : null;
    const from = isDay(o && o.notice) ? o.notice : fromFact;
    if (from && isDay(o && o.issued) && o.issued < from)
      out.push({ id: `docs-renew-${k}-from`, day: from > today ? from : tomorrow, why: "notice", kind: k, from, fromFact: !isDay(o && o.notice), issued: o.issued });
    if (isDay(o && o.till)) {
      const lead = plusDays(o.till, -RENEW_LEAD);
      out.push({ id: `docs-renew-${k}-till`, day: lead > today ? lead : tomorrow, why: "till", kind: k, till: o.till, expired: o.till < today });
    }
    return out;
  }
  self.DD_DOCS = { src: SRC, facts: FACTS, renewPlan, RENEW_LEAD, RENEW_KINDS };

  const T = (k, fb, vars) => DD.t("docs." + k, fb, vars);
  const esc = s => DD.esc(String(s));
  const link = (url, label) => {
    const u = DD.safeUrl(url);
    return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label)} ↗</a>` : "";
  };
  const checked = () => `<p class="meta">${esc(T("checked", "Checked on {d}. Rules change every year: check the current official notice before you act.", { d: DD.fmt(CK) }))}</p>`;
  const START_EARLY = ["early", "Start early: these can take weeks."];

  /* ---------- documents checklist ---------- */
  // Each: id, name, who needs it, where to get it (text + official links).
  const DOCS = [
    { id: "c10", n: ["d.c10", "Class 10 marksheet and pass certificate"],
      who: ["d.c10.who", "Everyone. JoSAA 2026 accepted the Class 10 marksheet or certificate (or Aadhaar, or birth certificate) as date-of-birth proof."],
      where: ["d.c10.where", "Your school or board. Check whether your board issues them in DigiLocker."], links: [["digilocker", "l.dl", "DigiLocker"]] },
    { id: "c12", n: ["d.c12", "Class 12 marksheet and pass certificate"],
      who: ["d.c12.who", "Everyone, for admission and counselling."],
      where: ["d.c12.where", "Your school or board after the result. Check DigiLocker too."], links: [["digilocker", "l.dl", "DigiLocker"]] },
    { id: "tc", early: true, n: ["d.tc", "Transfer certificate (TC) or school leaving certificate"],
      who: ["d.tc.who", "Usually asked when you join a college. Check your college's list."],
      where: ["d.tc.where", "The last school you studied in."], links: [] },
    { id: "mig", early: true, n: ["d.mig", "Migration certificate"],
      who: ["d.mig.who", "Often asked when your college is under a different board or university from your Class 12 board. Ask your college if it needs one."],
      where: ["d.mig.where", "Your Class 12 board (ask your school how to apply)."], links: [] },
    { id: "cat", early: true, n: ["d.cat", "Category certificate (SC / ST / OBC-NCL / EWS)"],
      who: ["d.cat.who", "Only if you claim a category seat. It must be in the format the counselling body asks for, and OBC-NCL / EWS certificates must be recent enough (see the validity guide)."],
      where: ["d.cat.where", "The competent authority in your state, usually through your state's e-district or service portal."], links: [], guide: "doc-validity" },
    { id: "catval", early: true, n: ["d.catval", "Caste validity certificate (some states)"],
      who: ["d.catval.who", "Only in some states. Example: JoSAA 2026 said SC/ST/OBC-NCL certificates issued by Maharashtra must be validated, and asked for the caste validity certificate."],
      where: ["d.catval.where", "Your state's process. In Maharashtra, the rules name the Social Welfare department (SC, OBC-NCL) and Tribal Welfare department (ST)."], links: [["josaaBr", "l.josaaBr", "JoSAA Business Rules 2026 (PDF)"]] },
    { id: "dom", early: true, n: ["d.dom", "Domicile or residence certificate"],
      who: ["d.dom.who", "Mostly for state-quota seats in state counselling. Rules differ by state."],
      where: ["d.dom.where", "Your state's e-district or service portal."], links: [], guide: "doc-domicile" },
    { id: "inc", early: true, n: ["d.inc", "Income certificate"],
      who: ["d.inc.who", "For scholarships and fee waivers. Check what each scheme asks for."],
      where: ["d.inc.where", "Your state's e-district or service portal."], links: [], guide: "doc-income" },
    { id: "gap", early: true, n: ["d.gap", "Gap certificate"],
      who: ["d.gap.who", "Only if you took a gap after Class 12 and your college asks for it."],
      where: ["d.gap.where", "Follow the exact format your college or counselling body gives."], links: [], guide: "doc-gap" },
    { id: "udid", early: true, n: ["d.udid", "Disability certificate / UDID card"],
      who: ["d.udid.who", "Only if you claim a PwD seat or exam help. Use the format your exam or counselling body asks for."],
      where: ["d.udid.where", "The UDID portal of the Government of India."], links: [["udid", "l.udid", "UDID portal (swavlambancard.gov.in)"]], guide: "doc-udid" },
    { id: "photo", n: ["d.photo", "Passport-size photos"],
      who: ["d.photo.who", "Everyone. Keep a few copies of the same photo you used in your exam form."],
      where: ["d.photo.where", "Any photo studio. Keep the digital file too."], links: [] },
    { id: "admit", n: ["d.admit", "Admit card and scorecard of your entrance exam"],
      who: ["d.admit.who", "Everyone who goes to counselling. JoSAA 2026 asked NIT+ candidates for the JEE (Main) admit card."],
      where: ["d.admit.where", "The exam's official website. Download and save copies as soon as they are out."], links: [] },
    { id: "aadhaar", n: ["d.aadhaar", "Aadhaar card"],
      who: ["d.aadhaar.who", "Used as ID in many forms. Check that your name and date of birth match across all your documents."],
      where: ["d.aadhaar.where", "Your own copy. Fix any mismatch early."], links: [] },
    { id: "bank", n: ["d.bank", "Bank details (passbook or cancelled cheque)"],
      who: ["d.bank.who", "For refunds and scholarships. JoSAA 2026 asked for a crossed cheque copy or passbook image."],
      where: ["d.bank.where", "Your bank branch."], links: [["josaaBr", "l.josaaBr", "JoSAA Business Rules 2026 (PDF)"]] },
  ];
  const IDS = new Set(DOCS.map(d => d.id));

  /* ---------- reporting checklist (same storage key, "rep-" ids, not counted in the documents progress) ---------- */
  const REP = [
    { id: "rep-slip", n: ["r.slip", "Seat allotment letter / slip downloaded and printed"] },
    { id: "rep-orig", n: ["r.orig", "All original certificates in one folder"] },
    { id: "rep-copy", n: ["r.copy", "Photocopies of each certificate"] },
    { id: "rep-cat", n: ["r.cat", "Category / PwD certificate in the format the counselling body asked for (if you claim one)"] },
    { id: "rep-fee", n: ["r.fee", "Proof of seat acceptance fee or other payments"] },
    { id: "rep-med", n: ["r.med", "Medical certificate, if your counselling body or college asks for one, in its format"] },
    { id: "rep-photo", n: ["r.photo", "Passport-size photos (the same photo you used in the form)"] },
    { id: "rep-date", n: ["r.date", "Reporting date, place and mode checked on the official website"] },
  ];
  const REPIDS = new Set(REP.map(r => r.id));

  const getTicks = () => {
    const v = DD.get("ea-docs", {});
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const out = {};
    for (const k of Object.keys(v)) if ((IDS.has(k) || REPIDS.has(k)) && v[k] === true) out[k] = true;
    return out;
  };
  const setTick = (id, on) => {
    if (!IDS.has(id) && !REPIDS.has(id)) return;
    const t = getTicks();
    if (on) t[id] = true; else delete t[id];
    DD.set("ea-docs", t);
  };

  const box = (id, label, on) =>
    `<label class="step"><input type="checkbox" id="docs-c-${esc(id)}" data-dd="docs-tick" data-docs-id="${esc(id)}"${on ? " checked" : ""}> ${esc(label)}</label>`;

  DD.on("docs-tick", el => {
    const id = el.getAttribute("data-docs-id") || "";
    setTick(id, !!el.checked);
    DD.render();
  });
  DD.on("docs-reset", () => {
    if (typeof confirm === "function" && !confirm(T("reset.ask", "Clear all the ticks in the documents checklist?"))) return;
    const t = getTicks();
    for (const k of Object.keys(t)) if (IDS.has(k)) delete t[k];
    DD.set("ea-docs", t);
    DD.toast(T("reset.done", "Documents checklist cleared."));
    DD.render();
  });
  DD.on("docs-rep-reset", () => {
    if (typeof confirm === "function" && !confirm(T("rreset.ask", "Clear all the ticks in the reporting checklist?"))) return;
    const t = getTicks();
    for (const k of Object.keys(t)) if (REPIDS.has(k)) delete t[k];
    DD.set("ea-docs", t);
    DD.toast(T("rreset.done", "Reporting checklist cleared."));
    DD.render();
  });

  const pbar = (n, total, label) =>
    `<div class="pbar" role="img" aria-label="${esc(label)}"><span style="width:${total ? Math.round(n / total * 100) : 0}%"></span></div>`;

  DD.section("guide", {
    id: "docs-checklist",
    title: T("title.checklist", "Documents checklist"),
    group: T("grp.docs", "Documents"),
    order: 10,
    html() {
      const t = getTicks();
      const n = DOCS.filter(d => t[d.id]).length;
      const prog = T("progress", "{n} of {y} ready", { n, y: DOCS.length });
      const rows = DOCS.map(d => {
        const links = d.links.map(([s, k, fb]) => link(SRC[s], T(k, fb))).filter(Boolean).join(" · ");
        const g = d.guide ? ` <a href="#guide/${esc(d.guide)}">${esc(T("more", "More"))}</a>` : "";
        return `${box(d.id, T(d.n[0], d.n[1]), !!t[d.id])}
          <p class="meta" style="margin:0 0 4px 32px"><b>${esc(T("who", "Who needs it:"))}</b> ${esc(T(d.who[0], d.who[1]))}<br>
          <b>${esc(T("where", "Where to get it:"))}</b> ${esc(T(d.where[0], d.where[1]))}${links ? " " + links : ""}${g}${d.early ? `<br><b>${esc(T(START_EARLY[0], START_EARLY[1]))}</b>` : ""}</p>`;
      }).join("");
      return `<p>${esc(T("cl.intro", "Collect these before counselling starts. Not everyone needs every item: read who needs it."))}</p>
        <p class="meta"><b>${esc(T(START_EARLY[0], START_EARLY[1]))}</b> ${esc(T("early2", "Certificates from government offices can take time. Apply as soon as you know you need one."))}</p>
        <div class="steps"><h3>${esc(T("cl.h", "My documents"))} <span class="meta">· ${esc(prog)}</span></h3>
        ${pbar(n, DOCS.length, prog)}
        ${rows}
        <p class="meta">${esc(T("cl.local", "Your ticks are saved only on this phone. They are never sent anywhere."))}</p>
        <p><button class="btn" type="button" data-dd="docs-reset">${esc(T("reset", "Reset"))}</button></p></div>
        <p class="meta">${esc(T("cl.src", "Each counselling body publishes its own list. Example:"))} ${link(SRC.josaaBr, T("l.josaaBr", "JoSAA Business Rules 2026 (PDF)"))}</p>
        ${checked()}`;
    },
  });

  /* ---------- short guides ---------- */
  // p: paragraphs; li: bullet points; links: [srcKey, labelKey, fallback]; extra(): optional extra HTML.
  const GUIDES = [
    { id: "doc-validity", group: "docs", order: 20, t: ["g.val", "Category and EWS certificate: validity"],
      p: [["g.val.p1", "A category certificate must be in the format and date range your counselling body asks for. These rules change every year, so read them in the current notice."],
          ["g.val.p2", "For OBC-NCL and EWS, counselling bodies also set how recent the certificate must be. Get yours issued for the financial year the notice says."]],
      li: [["g.val.l1", "Use the format the counselling body gives. JoSAA 2026 put its formats on the JoSAA website."],
           ["g.val.l2", "If your certificate is from Maharashtra and you are SC/ST/OBC-NCL, JoSAA 2026 also asked for a caste validity certificate."],
           ["g.val.l3", "If the certificate is not valid at verification, your category can be changed (JoSAA 2026 rules show how)."]],
      extra: () => `<p><b>${esc(T("g.val.ex", "Example, JoSAA 2026: OBC-NCL / EWS certificate issued on or after"))}</b> ${DD.fact(FACTS.josaa26CatFrom, v => esc(DD.fmt(v)))}
        <br><span class="meta">${esc(T("g.val.ex2", "JoSAA 2026 also accepted an online-verifiable government certificate valid till the date the rules gave."))}</span></p>
        <p><b>${esc(T("g.val.next", "Next cycle's date:"))}</b> ${DD.fact(FACTS.josaa27CatFrom)}</p>`,
      links: [["josaaBr", "l.josaaBr", "JoSAA Business Rules 2026 (PDF)"], ["josaa", "l.josaa", "JoSAA official site"]] },
    { id: "doc-domicile", group: "docs", order: 21, t: ["g.dom", "Domicile certificate"],
      p: [["g.dom.p1", "A domicile (or residence) certificate shows which state you belong to. State counselling often uses it for state-quota seats. Each state has its own rules, so read your state counselling brochure."],
          ["g.dom.p2", "JoSAA is different. For NIT+ seats it uses your \"state code of eligibility\": the state where you first appeared for Class 12. It does not depend on where you live."]],
      li: [["g.dom.l1", "Apply on your state's e-district or service portal (see \"State certificate portals\")."],
           ["g.dom.l2", "Check the name and date of birth match your Class 10 certificate."]],
      links: [["josaaBr", "l.josaaBr", "JoSAA Business Rules 2026 (PDF)"]], portals: true },
    { id: "doc-income", group: "docs", order: 22, t: ["g.inc", "Income certificate"],
      p: [["g.inc.p1", "An income certificate shows your family's income. Many scholarships and fee waivers ask for one."],
          ["g.inc.p2", "Each scheme sets its own income limit and its own format. Read the scheme's official page; we don't list limits here."]],
      li: [["g.inc.l1", "Apply on your state's e-district or service portal."],
           ["g.inc.l2", "Scholarships from the central government are on the National Scholarship Portal."]],
      links: [["nsp", "l.nsp", "National Scholarship Portal"]], portals: true },
    { id: "doc-migration", group: "docs", order: 23, t: ["g.mig", "Migration and transfer certificates"],
      p: [["g.mig.p1", "Transfer certificate (TC): from your last school. It shows you have left that school."],
          ["g.mig.p2", "Migration certificate: from your Class 12 board. Colleges often ask for it when they are under a different board or university."]],
      li: [["g.mig.l1", "Ask your school how to apply for both. Some boards take requests through the school."],
           ["g.mig.l2", "Check your college's document list to see which one it wants."]],
      links: [] },
    { id: "doc-gap", group: "docs", order: 24, t: ["g.gap", "Gap certificate"],
      p: [["g.gap.p1", "If you took a gap after Class 12, some colleges ask for a gap certificate. It explains what you did in the gap."],
          ["g.gap.p2", "It is often an affidavit, which is a legal document. Follow the exact format your college or counselling body gives. We don't give a template."]],
      li: [["g.gap.l1", "Ask the college early whether it needs one and in what format."]],
      links: [] },
    { id: "doc-udid", group: "docs", order: 25, t: ["g.udid", "Disability certificate (UDID)"],
      p: [["g.udid.p1", "You can apply for the UDID (Unique Disability ID) card on the Government of India UDID portal."],
          ["g.udid.p2", "Exams and counselling bodies may ask for their own format too. JoSAA 2026 named the PwD certificate formats (on the JoSAA website for NIT+ seats, and in the JEE (Advanced) brochure for IITs/IISc), and IITs/IISc did physical verification for some PwD candidates."]],
      li: [["g.udid.l1", "Apply on the UDID portal. Follow the steps shown there."],
           ["g.udid.l2", "Read your exam's brochure for the exact format and who can sign it."]],
      links: [["udid", "l.udid", "UDID portal (swavlambancard.gov.in)"], ["josaaBr", "l.josaaBr", "JoSAA Business Rules 2026 (PDF)"]] },
    { id: "doc-digilocker", group: "docs", order: 26, t: ["g.dl", "DigiLocker and APAAR"],
      p: [["g.dl.p1", "DigiLocker is a Government of India platform (Ministry of Electronics and IT) to store, share and verify documents and certificates. You register, verify, fetch your documents from issuers, and share them."],
          ["g.dl.p2", "APAAR ID is a 12-digit ID that keeps your academic records in one place. Your school creates it after checking your details (a parent gives consent if you are under 18), and it is added to your DigiLocker."]],
      li: [["g.dl.l1", "Make your DigiLocker account before results, and check if your board's marksheet shows up there."],
           ["g.dl.l2", "For APAAR, the name in your school record should match your Aadhaar. Ask your school."]],
      links: [["digilocker", "l.dl", "DigiLocker"], ["apaar", "l.apaar", "APAAR"]] },

    { id: "adm-choice", group: "adm", order: 30, t: ["g.ch", "Choice filling: order, float, slide, freeze"],
      p: [["g.ch.p1", "In counselling you list the colleges and courses you want, in order. You get the highest choice your rank, category and the seats allow. Below is how JoSAA 2026 worked; other bodies have their own rules."]],
      li: [["g.ch.l1", "Order matters. Put the one you want most at the top."],
           ["g.ch.l2", "Add every option you would really join. JoSAA does not consider anything that is not on your list."],
           ["g.ch.l3", "Save often. JoSAA locks your last saved list at the deadline. You can unlock with an OTP before the deadline, but not after."],
           ["g.ch.l4", "Use the mock seat allocation to check your list."]],
      extra: () => `<h3>${esc(T("g.ch.h2", "JoSAA terms (Business Rules 2026)"))}</h3>
        <ul><li><b>${esc(T("g.ch.fr", "Freeze"))}:</b> ${esc(T("g.ch.fr2", "you accept this seat and stop. You are not in later rounds. You cannot change Freeze later."))}</li>
        <li><b>${esc(T("g.ch.fl", "Float"))}:</b> ${esc(T("g.ch.fl2", "you accept this seat, but will take a higher choice in any institute in later rounds."))}</li>
        <li><b>${esc(T("g.ch.sl", "Slide"))}:</b> ${esc(T("g.ch.sl2", "you accept this seat, but will take a higher choice in the same institute in later rounds."))}</li></ul>
        <p class="meta">${esc(T("g.ch.n1", "If you get your first choice, only Freeze is offered. Float and Slide are not offered in the last round. With Float or Slide, a higher seat replaces your old one automatically. If you then reject it, you lose your seat and leave JoSAA."))}</p>
        <p class="meta">${esc(T("g.ch.mcc", "MCC (medical counselling) and state bodies use their own rules and words. Read their current scheme and bulletin; don't assume the JoSAA terms apply."))}</p>`,
      links: [["josaaBr", "l.josaaBr", "JoSAA Business Rules 2026 (PDF)"], ["josaaFaq", "l.josaaFaq", "JoSAA FAQs"], ["csab", "l.csab", "CSAB"], ["mcc", "l.mcc", "MCC official site"]] },
    { id: "adm-report", group: "adm", order: 31, t: ["g.rep", "Reporting to the college"],
      p: [["g.rep.p1", "After you get a seat there are usually two steps: online reporting (accept the seat, upload documents, pay the fee) and then reporting at the college. In JoSAA 2026, documents were checked online and checked again at the college, and admission could be cancelled if they did not meet the rules."],
          ["g.rep.p2", "Missing a step or a deadline can cost you the seat. Check the dates for your round on the official site."]],
      li: [], checklist: true,
      links: [["josaaBr", "l.josaaBr", "JoSAA Business Rules 2026 (PDF)"], ["csab", "l.csab", "CSAB"]] },
    { id: "adm-fake", group: "adm", order: 32, t: ["g.fake", "Check a college is approved"],
      p: [["g.fake.p1", "Before you pay any fee, check the college on its regulator's official list. We never name colleges ourselves; we only link the official lists."]],
      li: [["g.fake.l1", "Universities: UGC publishes a list of fake universities."],
           ["g.fake.l2", "Engineering, management and other technical courses: check AICTE's list of approved institutes."],
           ["g.fake.l3", "Medical (MBBS etc.): use NMC's college and course search."],
           ["g.fake.l4", "Be careful of anyone who promises a seat for money. JoSAA 2026 rules say its seat allocation is fully online and computer operated, and ask candidates not to share their login."]],
      links: [["ugcFake", "l.ugc", "UGC: list of fake universities"], ["aicte", "l.aicte", "AICTE: approved institutes"], ["nmc", "l.nmc", "NMC: college and course search"]] },
    { id: "adm-portals", group: "adm", order: 33, t: ["g.port", "State certificate portals"],
      p: [["g.port.p1", "Income, caste and domicile certificates are issued by your state. Most states let you apply online. Below are official portals we opened; if your state is not here, search for your state's e-district or service portal and use only a .gov.in or .nic.in site."]],
      li: [], portals: true, links: [] },
  ];

  const PORTALS = [
    ["stMh", "p.mh", "Maharashtra: Aaple Sarkar (lists income, caste, age-nationality-domicile)"],
    ["stBr", "p.br", "Bihar: RTPS service portal (lists residential, caste, income)"],
    ["stHr", "p.hr", "Haryana: SARAL (lists caste, income, residence)"],
    ["stGj", "p.gj", "Gujarat: Digital Gujarat (lists income, domicile)"],
    ["stKa", "p.ka", "Karnataka: Nadakacheri (income certificate)"],
    ["stUp", "p.up", "Uttar Pradesh: e-District"],
    ["stMp", "p.mp", "Madhya Pradesh: e-District"],
  ];
  const portalsHtml = () => `<ul>${PORTALS.map(([s, k, fb]) => `<li>${link(SRC[s], T(k, fb))}</li>`).join("")}</ul>
    <p class="meta">${esc(T("p.note", "Services and names change. Check the portal's own service list."))}</p>`;

  const repHtml = () => {
    const t = getTicks();
    const n = REP.filter(r => t[r.id]).length;
    const prog = T("rprog", "{n} of {y} done", { n, y: REP.length });
    return `<div class="steps"><h3>${esc(T("r.h", "Before you report"))} <span class="meta">· ${esc(prog)}</span></h3>
      ${pbar(n, REP.length, prog)}
      ${REP.map(r => box(r.id, T(r.n[0], r.n[1]), !!t[r.id])).join("")}
      <p class="meta">${esc(T("cl.local", "Your ticks are saved only on this phone. They are never sent anywhere."))}</p>
      <p><button class="btn" type="button" data-dd="docs-rep-reset">${esc(T("reset", "Reset"))}</button></p></div>`;
  };

  for (const g of GUIDES) {
    DD.section("guide", {
      id: g.id,
      title: T(g.t[0], g.t[1]),
      group: g.group === "docs" ? T("grp.docs", "Documents") : T("grp.adm", "Counselling & admission"),
      order: g.order,
      html() {
        const links = g.links.map(([s, k, fb]) => link(SRC[s], T(k, fb))).filter(Boolean);
        return g.p.map(([k, fb]) => `<p>${esc(T(k, fb))}</p>`).join("")
          + (g.li.length ? `<ul>${g.li.map(([k, fb]) => `<li>${esc(T(k, fb))}</li>`).join("")}</ul>` : "")
          + (g.extra ? g.extra() : "")
          + (g.checklist ? repHtml() : "")
          + (g.portals ? `<h3>${esc(T("p.h", "State portals"))}</h3>` + portalsHtml() : "")
          + (/^doc-/.test(g.id) && g.id !== "doc-digilocker" ? `<p class="meta"><b>${esc(T(START_EARLY[0], START_EARLY[1]))}</b></p>` : "")
          + (links.length ? `<p class="meta">${esc(T("official", "Official sources:"))} ${links.join(" · ")}</p>` : "")
          + (links.length ? checked() : `<p class="meta">${esc(T("nosrc", "We have not checked an official page for this guide. Ask your school, board or college, and follow what they say."))}</p>`);
      },
    });
  }

  /* ---------- 126. Certificate renewal reminders (gated f126) ----------
     The dates typed here stay in this page only (not saved, not sent). The only thing that leaves the page is the
     calendar file the student chooses to download, which goes to their own calendar app. */
  let rn = { kind: "obc", issued: "", till: "", notice: "" };
  const RN_FIELDS = ["issued", "till", "notice"];
  const kindName = k => T("rn.k." + k, RENEW_KINDS[k] || RENEW_KINDS.oth);
  const planText = p => {
    const n = kindName(p.kind);
    if (p.why === "notice") return { title: T("rn.t.new", "Apply for a new {c}", { c: n }),
      note: T("rn.n.new", "Your {c} was issued on {i}. The counselling notice asks for one issued on or after {f}. Check the current notice first.", { c: n, i: DD.fmt(p.issued), f: DD.fmt(p.from) }) + (p.fromFact ? " " + T("rn.n.josaa", "(Date from JoSAA's official rules.)") : "") };
    return { title: p.expired ? T("rn.t.exp", "Your {c} has expired: apply for a new one", { c: n }) : T("rn.t.till", "Renew your {c} (valid till {d})", { c: n, d: DD.fmt(p.till) }),
      note: T("rn.n.till", "Your {c} says it is valid till {d}. Offices can take weeks, so start early.", { c: n, d: DD.fmt(p.till) }) };
  };
  const rnPlan = () => renewPlan(rn, DD.TODAY, FACTS.josaa27CatFrom);
  DD.section("guide", {
    id: "doc-renew",
    title: T("rn.title", "Certificate renewal reminders"),
    group: T("grp.docs", "Documents"),
    order: 27,
    gated: "f126",
    html() {
      const inp = (f, label, hint) => `<p><label for="docs-rn-${f}">${esc(label)}</label><br><input id="docs-rn-${f}" data-docs-rn="${f}" type="date" autocomplete="off" value="${esc(rn[f])}">${hint ? `<br><span class="meta">${esc(hint)}</span>` : ""}</p>`;
      const plan = rnPlan();
      const next = FACTS.josaa27CatFrom;
      return `<p>${esc(T("rn.intro", "An old OBC-NCL, EWS or income certificate can cost you a category seat or a scholarship. Type the dates from your own certificate and notice, and add a reminder to your calendar."))}</p>
        <p class="meta">🔒 ${esc(T("rn.private", "The dates you type stay in this page only. They are not saved or sent anywhere. Only the calendar file you choose to download leaves the page, to your own calendar."))}</p>
        <p><label for="docs-rn-kind">${esc(T("rn.kind", "Which certificate?"))}</label><br><select id="docs-rn-kind" data-docs-rn="kind">${Object.keys(RENEW_KINDS).map(k => `<option value="${k}"${rn.kind === k ? " selected" : ""}>${esc(kindName(k))}</option>`).join("")}</select></p>
        ${inp("issued", T("rn.issued", "Date of issue (printed on the certificate)"))}
        ${inp("till", T("rn.till", "Valid till (only if your certificate shows one)"))}
        ${inp("notice", T("rn.notice", "Counselling notice says 'issued on or after' (only if you have read it in the current notice)"))}
        <h3>${esc(T("rn.h", "Your reminders"))}</h3>
        ${plan.length ? `<ul>${plan.map(p => { const t = planText(p); return `<li><b>${esc(DD.fmt(p.day))}</b>: ${esc(t.title)}<br><span class="meta">${esc(t.note)}</span></li>`; }).join("")}</ul>
          <p><button class="btn" type="button" data-dd="docs-renew-ics">📅 ${esc(T("rn.ics", "Add to my calendar"))}</button></p>`
          : `<p class="meta">${esc(T("rn.none", "No reminder yet. Type the 'valid till' date, or the issue date and the notice's 'issued on or after' date."))}</p>`}
        <p class="meta">${esc(T("rn.lead", "For a 'valid till' date we remind you {n} days before. That lead time is our suggestion, not an official rule.", { n: RENEW_LEAD }))}</p>
        <h3>${esc(T("rn.rules", "What official pages say"))}</h3>
        <ul><li>${esc(T("rn.j26", "JoSAA 2026: OBC-NCL / EWS certificate issued on or after"))} ${DD.fact(FACTS.josaa26CatFrom, v => esc(DD.fmt(v)))}</li>
          <li>${esc(T("rn.j26b", "Or (JoSAA 2026, IIT/IISc seats) an online-verifiable government certificate valid at least till"))} ${DD.fact(FACTS.josaa26OnlineTill, v => esc(DD.fmt(v)))}</li>
          <li>${esc(T("rn.j27", "JoSAA next cycle's date:"))} ${DD.fact(next)}</li>
          <li>${esc(T("rn.ews", "EWS income:"))} ${DD.fact(FACTS.ewsIncomeYear, v => esc(T("rn.ewsv", v)))}</li>
          <li>${esc(T("rn.ewsf", "EWS certificate, one state's example:"))} ${DD.fact(FACTS.ewsValidLine, v => esc(T("rn.ewsfv", v)))}</li></ul>
        <p class="meta">${esc(T("rn.state", "How long an income or caste certificate stays valid is set by your state and by each scheme or counselling body. We don't list a validity period: read your certificate and the current notice."))}</p>
        <p class="meta">${esc(T("official", "Official sources:"))} ${[link(SRC.josaaBr, T("l.josaaBr", "JoSAA Business Rules 2026 (PDF)")), link(SRC.pyEws, T("l.pyEws", "Puducherry Revenue Dept: EWS certificate instructions (PDF)"))].join(" · ")}</p>
        <p class="meta">${esc(T("rn.checked", "Checked on {d}. Rules change every year: check the current official notice before you act.", { d: DD.fmt(FACTS.ewsIncomeYear.ck) }))}</p>`;
    },
    after(root) {
      if (root._docsRn) return; root._docsRn = 1;
      root.addEventListener("change", ev => {
        const f = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-docs-rn"); if (!f) return;
        const v = String(ev.target.value || "");
        if (f === "kind") rn.kind = RENEW_KINDS[v] ? v : "oth";
        else if (RN_FIELDS.includes(f)) rn[f] = isDay(v) ? v : "";
        else return;
        DD.render("#docs-rn-" + f);
      });
    },
  });
  DD.on("docs-renew-ics", () => {
    const K = self.DD_KIT; if (!K || !K.ics || typeof K.ics.download !== "function") return DD.toast(T("rn.nokit", "Calendar export isn't ready yet. Try again in a moment."));
    const evs = rnPlan().map(p => { const t = planText(p); return K.ics.reminder({ id: p.id, day: p.day, title: t.title, note: t.note, alarms: ["PT9H", "-P7D"] }); }).filter(Boolean);
    K.ics.download(evs, "certificate-reminders.ics");
  });
})();
