/* Safety and fraud guides (FEATURE-PLAN-2 Phase 1). Guide tab, group "Safety and fraud". MODS group: "guide".
   Sections (each behind its own review gate, design/REVIEW-LOG.md):
     safety-fakeuni  149 Fake-university search (offline, UGC list in mods/fakeuni-data.js)   gate f149
     safety-calls    139 Spam admission calls: what to do                                     gate f139
     safety-report   122 Where to report a scam                                               gate f122
     safety-money    123 Scholarship and loan scam warning                                    gate f123
     safety-parents  176 Fraud warning for parents                                            gate f176
     safety-jobs     195 Part-time work: real job or scam?                                    gate f195
   ⚠ REVIEW BEFORE ANY FLAG IS TURNED ON: someone who knows the official reporting routes must check every word.
   No legal or financial advice: each card lists warning signs and points to the official body.
   Storage: none. The fake-university search text is kept in memory only (never saved, never sent).
   Facts: every number, route and quote below was read on the official page named in src on 2026-12-11
   (see the comment on each). tel: links are fixed numbers from those facts. Checked by tools/check_facts.mjs. */
(() => {
  const CK = "2026-12-11";
  const SRC = {
    // Sanchar Saathi "Chakshu" page (DoT): what Chakshu takes, the 30-day limit, and "If you have already lost money,
    // please report at cyber crime helpline 1930 or cybercrime.gov.in." (read in the page's HTML)
    sfc: "https://sancharsaathi.gov.in/sfc/",
    // National Career Service home page (Ministry of Labour & Employment): "Beware of Misleading Communication" box.
    ncs: "https://www.ncs.gov.in/",
    // National Scholarship Portal home page: the Common Service Centre (CSC) charge notice.
    nsp: "https://scholarships.gov.in/",
    // PIB Fact Check home page: "WhatsApp +91-8799711259".
    pib: "https://factcheck.pib.gov.in/",
    // NTA public notice, 24 July 2024: impersonation of NTA and its officials; names NTA's actual websites.
    nta24: "https://nta.ac.in/Download/Notice/Notice_20240724165949.pdf",
    // NTA public notice, 15 June 2026: reporting platform for NEET (UG) 2026 and "no individual, institution, or
    // platform has access to NEET (UG)-2026 question papers prior to the conduct of the examination".
    nta26: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/06/2026061533684089.pdf",
    ugcFake: "https://www.ugc.gov.in/universitydetails/HEIs_Violating_Regulations?tab=fakeuni",
  };
  const o = (v, src) => ({ v, st: "o", src, ck: CK });
  const FACTS = {
    cyberHelpline: o("1930", SRC.sfc),
    cyberPortal: o("https://cybercrime.gov.in/", SRC.sfc),
    chakshuWhat: o("Suspected fraud calls, SMS or WhatsApp messages (for example fake KYC updates, people pretending to be government officials, sextortion), spam calls and messages, and suspicious web links.", SRC.sfc),
    chakshuDays: o(30, SRC.sfc), // "Report within 30 days for action"
    chakshuUrl: o("https://sancharsaathi.gov.in/sfc/", SRC.sfc),
    ncsNoFee: o("NCS says its services are free: it does not charge any fee at any stage of registration, job application or interview. It also says jobseekers should not pay fees to employers.", SRC.ncs),
    ncsHelpline: o("1514", SRC.ncs),
    nspCsc: o(30, SRC.nsp), // rupees, total per candidate at a CSC, including filing the complete application form
    pibWhatsApp: o("+91-8799711259", SRC.pib),
    // Point 5 of the 15 June 2026 notice: "the official NTA websites, namely https://www.nta.ac.in/ and https://neet.nta.nic.in/".
    ntaSites2026: o(["https://www.nta.ac.in/", "https://neet.nta.nic.in/"], SRC.nta26),
    // Point 6 of the same notice, word for word (read from the scanned notice).
    ntaNoAccess2026: o("NTA reiterates that no individual, institution, or platform has access to NEET (UG)-2026 question papers prior to the conduct of the examination. Any claims suggesting otherwise are false and misleading.", SRC.nta26),
  };
  self.DD_SAFETY = { facts: FACTS, src: SRC };

  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("safety." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const GROUP = T("group", "Safety and fraud");
  const gate = f => { const K = self.DD_KIT; return !!(K && K.gate && K.gate(f)); };
  const ext = (url, text) => { const u = DD.safeUrl(url); return u ? `<a href="${E(u)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : E(text); };
  const tel = v => /^\+?[0-9-]{3,16}$/.test(String(v)) ? `<a href="tel:${E(String(v).replace(/-/g, ""))}">${E(v)}</a>` : E(v);
  const F = (f, show) => DD.fact(f, show);
  const li = s => `<li>${s}</li>`;
  const p = s => `<p>${s}</p>`;
  // Links to other Guide cards only when that card can show.
  const guideLink = (id, text, flag) => (!flag || gate(flag)) ? ` <a href="#guide/${E(id)}">${E(text)}</a>` : "";

  // Shared lines.
  const lostMoney = () => p(`<b>${E(T("lost", "Already lost money?"))}</b> ${E(T("lost.call", "Call"))} ${F(FACTS.cyberHelpline, tel)} ${E(T("lost.or", "or report at"))} ${F(FACTS.cyberPortal, v => ext(v, "cybercrime.gov.in"))}`);
  const chakshu = () => p(`<b>${E(T("ch.head", "Fraud call, SMS or WhatsApp, but no money lost?"))}</b> ${E(T("ch.text", "Report it on Chakshu (Sanchar Saathi, Department of Telecommunications):"))} ${F(FACTS.chakshuUrl, v => ext(v, "sancharsaathi.gov.in/sfc"))}. ${E(T("ch.days", "Report within this many days:"))} ${F(FACTS.chakshuDays)}`);
  const checked = () => `<p class="meta">${E(T("checked", "Checked on {d}. Routes and numbers can change: check the official page.", { d: DD.fmt(CK) }))}</p>`;

  /* ---------- 149 fake-university search ---------- */
  const norm = s => String(s == null ? "" : s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9ऀ-ॿ]+/g, " ").trim();
  // rows: [[state, entry]]; q: what the student typed. Every word must match the state or the entry, in any order.
  function searchFake(rows, q) {
    const words = norm(q).split(" ").filter(Boolean);
    if (!words.length || !Array.isArray(rows)) return [];
    return rows.filter(r => Array.isArray(r) && r.length === 2).filter(([s, e]) => { const h = " " + norm(s + " " + e) + " "; return words.every(w => h.includes(w)); });
  }
  let fuQ = "";
  const FU = () => self.DD_FAKEUNI && self.DD_FAKEUNI.list && Array.isArray(self.DD_FAKEUNI.list.v) ? self.DD_FAKEUNI : null;
  function fuResults(q) {
    const D = FU();
    if (!D) return `<p class="meta">${E(T("fu.loading", "Loading the list…"))}</p>`;
    if (!norm(q)) return "";
    const hits = searchFake(D.list.v, q), asOf = D.asOf && D.asOf.v ? D.asOf.v : "";
    const approved = guideLink("adm-fake", T("fu.approved", "How to check a college is approved"));
    if (!hits.length) return `<p><b>${E(T("fu.none", "No match on UGC's fake-university list ({d}).", { d: asOf }))}</b></p>
      <p>${E(T("fu.nonemore", "That alone does not mean a college is approved or recognised. Check the spelling, and check the college with its regulator before you pay."))}${approved}</p>`;
    return `<p>⚠️ <b>${E(hits.length === 1 ? T("fu.one", "1 match on UGC's fake-university list ({d}):", { d: asOf }) : T("fu.many", "{n} matches on UGC's fake-university list ({d}):", { n: hits.length, d: asOf }))}</b></p>
      <ul>${hits.map(([s, e]) => li(`<b>${E(s)}:</b> ${E(e)}`)).join("")}</ul>
      <p class="meta">${E(T("fu.match", "Read the full entry and address: some names look like real institutions. If the college you mean is listed here, don't pay; check with UGC."))}</p>`;
  }
  DD.section("guide", {
    id: "safety-fakeuni",
    title: "🏫 " + T("fu.title", "Fake-university search (UGC list)"),
    group: GROUP, order: 15, gated: "f149",
    logic: { searchFake, norm, fuResults },
    html() {
      const D = FU();
      const head = D ? T("fu.intro", "Search UGC's list of fake universities: {n} names, as of {d}. The list is stored on this phone, so the search works without internet once this page has loaded.", { n: D.count && D.count.v != null ? D.count.v : D.list.v.length, d: D.asOf && D.asOf.v ? D.asOf.v : "" })
        : T("fu.intro0", "Search UGC's list of fake universities.");
      return `${p(E(head))}
        <p><label for="safety-fu-q">${E(T("fu.label", "College or university name, or state"))}</label><br>
        <input id="safety-fu-q" type="search" autocomplete="off" spellcheck="false" maxlength="100" value="${E(fuQ)}" style="width:100%;box-sizing:border-box"></p>
        <div id="safety-fu-out" aria-live="polite">${fuResults(fuQ)}</div>
        <p class="meta">🔒 ${E(T("fu.private", "Your search is not saved or sent."))} ${D ? F(D.list, () => E(T("fu.src", "UGC list copied {d}.", { d: DD.fmt(D.list.ck) }))) : ""} ${ext(SRC.ugcFake, T("fu.ugc", "UGC: list of fake universities"))}</p>`;
    },
    after(root) {
      const inp = root.querySelector("#safety-fu-q"), out = root.querySelector("#safety-fu-out");
      if (inp && out) inp.addEventListener("input", () => { fuQ = inp.value; out.innerHTML = fuResults(fuQ); });
      if (!FU()) DD.load("mods/fakeuni-data.js").then(() => { if (root.isConnected) DD.render(); }, () => {
        const o2 = root.isConnected && root.querySelector("#safety-fu-out");
        if (o2) o2.innerHTML = `<p class="meta">${E(T("fu.failed", "Couldn't load the list right now. Open the UGC link below."))}</p>`;
      });
    },
  });

  /* ---------- 139 spam admission calls ---------- */
  const ntaSites = () => F(FACTS.ntaSites2026, v => v.map(u => ext(u, u.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""))).join(", "));
  DD.section("guide", {
    id: "safety-calls",
    title: "📞 " + T("calls.title", "Spam admission calls: what to do"),
    group: GROUP, order: 20, gated: "f139",
    html() {
      return p(E(T("calls.intro", "After you fill exam forms, you may get calls and messages offering admission, seats or \"counselling help\". Many are sales calls. Some are scams.")))
        + `<ul>${[
          E(T("calls.l1", "Don't decide on the call. Say: \"Please send it in writing. I will check on the official website.\"")),
          E(T("calls.l2", "Never share an OTP or password, or your application number with your date of birth. No caller needs them.")),
          E(T("calls.l3", "Never pay to \"block\", \"confirm\" or \"reserve\" a seat outside official counselling. Pay seat fees only on the counselling body's own website, never to a person.")),
          E(T("calls.l4", "Ask for the college's full name and check it yourself:")) + guideLink("safety-fakeuni", T("calls.fake", "Is it on UGC's fake list?"), "f149") + guideLink("adm-fake", T("calls.approved", "Is it approved?")),
          E(T("calls.l5", "Someone says they are from NTA? NTA warned in a public notice about people pretending to be NTA officials:")) + " " + ext(SRC.nta24, T("nta24", "NTA notice, 24 July 2024 (PDF)")) + ". " + E(T("calls.sites", "Its notice of 15 June 2026 names its official websites as:")) + " " + ntaSites(),
        ].map(li).join("")}</ul>` + chakshu() + lostMoney() + checked();
    },
  });

  /* ---------- 122 where to report ---------- */
  DD.section("guide", {
    id: "safety-report",
    title: "🚨 " + T("rep.title", "Where to report a scam"),
    group: GROUP, order: 30, gated: "f122",
    html() {
      const row = (head, body) => `<dt>${E(head)}</dt><dd>${body}</dd>`;
      return `<dl class="dd-kv">${[
        row(T("rep.money", "Lost money, or any other cyber crime"), `${E(T("rep.call", "Call"))} ${F(FACTS.cyberHelpline, tel)} ${E(T("rep.or", "or report at"))} ${F(FACTS.cyberPortal, v => ext(v, "cybercrime.gov.in"))}`),
        row(T("rep.chakshu", "A fraud call, SMS or WhatsApp, spam, or a suspicious link (no money lost)"),
          `${E(T("rep.chakshu2", "Chakshu on Sanchar Saathi:"))} ${F(FACTS.chakshuUrl, v => ext(v, "sancharsaathi.gov.in/sfc"))}<br>${E(T("rep.what", "What it takes:"))} ${F(FACTS.chakshuWhat)}<br>${E(T("rep.days", "Report within this many days:"))} ${F(FACTS.chakshuDays)}`),
        row(T("rep.pib", "Fake news or a fake notice about an exam or a government body"), `${E(T("rep.pib2", "PIB Fact Check on WhatsApp:"))} ${F(FACTS.pibWhatsApp, v => E(v))}`),
        row(T("rep.exam", "A fake exam website, or someone selling a \"leaked\" paper"),
          `${E(T("rep.exam2", "Tell the exam body, using the contact details on its official website. For NEET (UG) 2026, NTA opened a reporting page for exactly this (public notice of 15 June 2026):"))} ${ext(SRC.nta26, T("rep.nta", "NTA notice (PDF)"))}`),
      ].join("")}</dl>`
        + p(E(T("rep.keep", "Before you report: keep screenshots, the phone number or link, and the date and time. Don't pay, and stop replying.")))
        + checked();
    },
  });

  /* ---------- 123 scholarship and loan scams ---------- */
  DD.section("guide", {
    id: "safety-money",
    title: "🎓 " + T("money.title", "Scholarship and loan scams"),
    group: GROUP, order: 40, gated: "f123",
    html() {
      return p(`${E(T("money.apply", "Apply for scholarships only on an official portal: the National Scholarship Portal"))} (${ext(SRC.nsp, "scholarships.gov.in")}) ${E(T("money.state", "or your state's own scholarship portal."))}`)
        + p(`${E(T("money.csc", "If you apply through a Common Service Centre (CSC), NSP says the total charge for the whole application is fixed at:"))} ${F(FACTS.nspCsc, v => E("₹" + v))}`)
        + `<h3 class="ptop">${E(T("money.signs", "Warning signs"))}</h3><ul>${[
          T("money.s1", "Someone asks you to pay a \"processing\", \"release\" or tax fee before you get the money."),
          T("money.s2", "Someone asks for an OTP, UPI PIN or bank password, or asks you to scan a QR code \"to receive\" money."),
          T("money.s3", "A forward promises a scholarship, free laptop or money for everyone, with a link from an unknown number."),
          T("money.s4", "A loan app or agent wants a fee before the loan, or access to your contacts and photos."),
        ].map(s => li(E(s))).join("")}</ul>`
        + p(E(T("money.loan", "For an education loan, talk to a bank branch directly and read the bank's own written terms. This card is not financial advice.")))
        + lostMoney() + checked();
    },
  });

  /* ---------- 176 parents ---------- */
  DD.section("guide", {
    id: "safety-parents",
    title: "👪 " + T("par.title", "Fraud warning for parents"),
    group: GROUP, order: 50, gated: "f176",
    html() {
      return p(E(T("par.intro", "Parents get these calls and messages too, often because parents pay. Three common ones:")))
        + `<ul>${[
          `<b>${E(T("par.leak", "\"Leaked paper\" sellers."))}</b> ${E(T("par.leak2", "For NEET (UG) 2026, NTA's public notice of 15 June 2026 said:"))} ${F(FACTS.ntaNoAccess2026, v => E("\"" + v + "\""))}`,
          `<b>${E(T("par.seat", "\"Management seat\" or \"direct admission\" offers for cash."))}</b> ${E(T("par.seat2", "Don't pay an agent. Check the college with its regulator, and pay only the college or the counselling body directly, against an official receipt."))}${guideLink("adm-fake", T("par.approved", "How to check a college"))}`,
          `<b>${E(T("par.fake", "People pretending to be officials."))}</b> ${E(T("par.fake2", "NTA warned in a public notice about people misusing its name and pretending to be NTA officials:"))} ${ext(SRC.nta24, T("nta24", "NTA notice, 24 July 2024 (PDF)"))}. ${E(T("calls.sites", "Its notice of 15 June 2026 names its official websites as:"))} ${ntaSites()}`,
        ].map(li).join("")}</ul>`
        + p(E(T("par.private", "Your child's application number, password and OTPs are private. No one needs them on a call.")))
        + chakshu() + lostMoney() + checked();
    },
  });

  /* ---------- 195 part-time work ---------- */
  DD.section("guide", {
    id: "safety-jobs",
    title: "💼 " + T("job.title", "Part-time work: real job or scam?"),
    group: GROUP, order: 60, gated: "f195",
    html() {
      return `<h3 class="ptop">${E(T("job.signs", "Warning signs"))}</h3><ul>${[
        T("job.s1", "You must pay first: a registration fee, security deposit, training fee or kit fee."),
        T("job.s2", "Easy money for liking videos, rating products or \"tasks\", and then you are asked to pay or \"invest\" to unlock your earnings."),
        T("job.s3", "The offer comes from an unknown number on WhatsApp or Telegram, with no interview and no company address."),
        T("job.s4", "You are asked for your bank login, OTP or UPI PIN, or to let money pass through your bank account."),
        T("job.s5", "The pay is far too high for the work."),
      ].map(s => li(E(s))).join("")}</ul>`
        + p(`${E(T("job.ncs", "The government's job portal is the National Career Service:"))} ${ext(SRC.ncs, "ncs.gov.in")}`)
        + p(F(FACTS.ncsNoFee))
        + p(`${E(T("job.help", "NCS helpline:"))} ${F(FACTS.ncsHelpline, tel)}`)
        + lostMoney() + checked();
    },
  });
})();
