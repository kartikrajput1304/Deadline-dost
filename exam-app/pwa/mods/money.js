/* Money guides for Deadline Dost (Guide tab, group "Money"). Items 82, 86, 87, 89, 90, 91. MODS group: "guide".
   Contract: design/MODULE-CONTRACT.md. Data and pure functions: mods/money-data.js (self.DD_MONEY).
   ⚠ Every section is gated:"money" and needs human review before the flag is switched on.
   Privacy: finder answers and calculator numbers live in this closure only. Nothing is saved (no DD.set),
   nothing goes in the URL, nothing is sent anywhere. Answers are cleared when the section closes or you leave the Guide.
   Phase 5 (FEATURE-PLAN-2) adds 118 fees by month (f118), 125 coaching checklist (f125), 127 bank readiness (f127)
   and 128 money diary (f128), each behind its own flag. 125 and 127 save ticks (ea-money-coach, ea-money-bank) and
   128 saves amounts (ea-money-diary, opt-in) through the kit (self.DD_KIT), on this phone only; nothing else is saved.
   Wording: "may be eligible", never "you qualify"; information only, not financial or legal advice. */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, vars) => DD.t("money." + k, fb, vars);
  const E = v => DD.esc(v);
  const M = () => self.DD_MONEY;
  const GATE = "money", GROUP = "Money";

  /* ---------- data loading (order of module files is not guaranteed) ---------- */
  let dataFailed = false;
  // Fetch the data only when a reviewer has turned on "money" or one of the Phase 5 flags (every section here is gated).
  const P5 = { fees: "f118", coach: "f125", bank: "f127", diary: "f128" };
  if (!self.DD_MONEY && [GATE, ...Object.values(P5)].some(f => DD.flag(f))) Promise.resolve(DD.load("mods/money-data.js")).then(() => DD.render()).catch(() => { dataFailed = true; DD.render(); });
  const loading = () => `<p class="meta">${E(dataFailed ? T("loadfail", "Couldn't load this guide. Check your internet and open the Guide tab again.") : T("loading", "Loading…"))}</p>`;

  /* ---------- small helpers ---------- */
  const link = (url, text) => DD.safeUrl(url) ? `<a href="${E(url)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : "";
  // Show a fact. Official: the value (through DD.t so it can be translated). Conflict: no number, both links. Else: not confirmed + link.
  function fact(f, key, fmt) {
    if (!f) return DD.fact(null);
    if (f.st === "c") return `<span class="meta">${E(T("conflict", "Official sources give different figures. Check the latest guidelines:"))}</span> ${link(f.src, T("src1", "Source 1"))} ${link(f.alt, T("src2", "Source 2"))}`;
    if (f.v == null || f.v === "") return `${DD.fact(f)} ${link(f.src, T("source", "Official source"))}`;
    return DD.fact(f, v => fmt ? fmt(v) : E(T("f." + key, String(v))));
  }
  const money = v => E(M().inr(v));
  const note = s => `<p class="meta">${E(s)}</p>`;
  const NOT_ADVICE = () => note(T("notadvice", "This is general information, not financial or legal advice. Rules and amounts can change: always check the official source before you apply or pay."));

  /* ======================================================================
     87. Scholarship finder
     ====================================================================== */
  const fresh = () => ({ i: 0, a: {} });
  let fd = fresh();
  const RES = { may: ["May be eligible", "may"], check: ["Not sure: check", "check"], no: ["Probably not eligible", "no"] };

  function whyText(r, sid, n) { return r && r.why ? fact(r.why, `${sid}.rule${n}`) : ""; }

  function schemeCard(s, res) {
    const f = s.facts || {};
    const amt = s.id === "csss"
      ? `<li>${E(T("csss.amtug", "Graduation, first three years, per year:"))} ${fact(f.amountUG, "", money)}</li>
         <li>${E(T("csss.amtpg", "Post-graduation, and later years of some professional courses, per year:"))} ${fact(f.amountPG, "", money)}</li>
         <li>${E(T("csss.income", "Family income limit, per year:"))} ${fact(f.income, "", money)}</li>
         <li>${fact(f.noOther, "csss.noOther")}</li><li>${fact(f.list, "csss.list")}</li><li>${fact(f.renewal, "csss.renewal")}</li>`
      : `<li>${E(T("she.amt", "Scholarship per year:"))} ${fact(f.amount, "", money)}</li>
         <li>${E(T("she.ment", "Mentorship grant, 3rd and 4th year only, per year:"))} ${fact(f.mentorship, "", money)}</li>
         <li>${E(T("she.age", "Age:"))} ${fact(f.age, "she.age")}</li><li>${fact(f.keep, "she.keep")}</li><li>${fact(f.window, "she.window")}</li>`;
    const reasons = res.result === "no" ? res.failed : res.result === "check" ? res.unknown : [];
    const rlabel = res.result === "no" ? T("why.no", "Why:") : res.result === "check" ? T("why.check", "Check this on the official portal:") : "";
    return `<div class="card money-s"><h3>${E(T("s." + s.id, s.name))}</h3>
      <p class="meta">${E(T("by", "Run by:"))} ${fact(s.by, "by." + s.id)}</p>
      ${reasons.length ? `<p><b>${E(rlabel)}</b></p><ul>${reasons.map((r, n) => `<li>${whyText(r, s.id, n)}</li>`).join("")}</ul>` : ""}
      <details><summary>${E(T("keyrules", "Key rules and amounts"))}</summary>
        <ul>${(s.rules || []).map((r, n) => `<li>${whyText(r, s.id, n)}</li>`).join("")}${amt}</ul></details>
      <p>${link(s.apply && s.apply.v, T("apply", "Official portal"))}</p>
      <p class="meta">${E(T("checkedon", "Checked on {d} against: {doc}. Rules and amounts can change: always check the official portal before applying.", { d: DD.fmt(M().checked), doc: s.cycle }))}</p></div>`;
  }

  function finderHtml() {
    const D = M(); if (!D) return loading();
    const Q = D.questions, n = Q.length;
    const intro = `<p>${E(T("fi.intro", "Answer up to {n} short questions to see central scholarships you may be eligible for.", { n }))}</p>
      <p class="meta">🔒 ${E(T("fi.privacy", "Your answers stay in this page only. They are not saved, not put in the link and not sent anywhere. They are cleared when you close this section."))}</p>`;
    if (fd.i < n) {
      const q = Q[fd.i], cur = fd.a[q.q];
      const lim = q.fact ? (() => { const s = D.schemes.find(x => x.id === q.fact[0]); return s ? `<p class="meta">${E(T("fi.limit", "CSSS limit:"))} ${fact(s.facts[q.fact[1]], "", money)}</p>` : ""; })() : "";
      const btn = (v, label) => `<button class="chip" data-dd="money-ans" data-q="${E(q.q)}" data-v="${E(v)}" aria-pressed="${cur === v}">${E(label)}</button>`;
      return intro + `<p class="meta">${E(T("fi.step", "Question {i} of {n}", { i: fd.i + 1, n }))}</p>
        <h3 id="money-fq" tabindex="-1">${E(T("q." + q.q, q.text))}</h3>
        ${q.help ? note(T("qh." + q.q, q.help)) : ""}${lim}
        <div class="chips2" role="group" aria-labelledby="money-fq">${q.opts.map(([v, l]) => btn(v, T(`q.${q.q}.${v}`, l))).join("")}${btn("dk", T("dk", "Don't know"))}</div>
        <p><button class="btn" id="money-fback" data-dd="money-back"${fd.i === 0 ? " disabled" : ""}>← ${E(T("back", "Back"))}</button></p>`;
    }
    const results = D.schemes.map(s => ({ s, r: D.match(s, fd.a) }));
    const group = key => {
      const list = results.filter(x => x.r.result === key); if (!list.length) return "";
      return `<h3>${E(T("res." + key, RES[key][0]))}</h3>${list.map(x => schemeCard(x.s, x.r)).join("")}`;
    };
    return intro + `<h3 id="money-fq" tabindex="-1">${E(T("fi.results", "Your results"))}</h3>
      ${note(T("fi.may", "\"May be eligible\" means your answers match the main rules we have on file. It is not a decision: confirm on the official portal."))}
      ${group("may")}${group("check")}${group("no")}
      <div class="card"><h3>${E(T("nsp.name", D.nsp.name))}</h3><p>${fact(D.nsp.what, "nsp.what")}</p><p>${link(D.nsp.url, T("nsp.open", "Open the National Scholarship Portal"))}</p>
        ${note(T("nsp.state", "State and minority scholarships are not in this finder yet. Look for your state's schemes on the portal."))}</div>
      ${note(T("fi.agent", "Apply only on the official portal. Don't pay an agent to apply for you."))}
      ${note(T("fi.nodata", "We never ask for your marks, income figure, Aadhaar or bank details."))}
      ${NOT_ADVICE()}
      <p><button class="btn" data-dd="money-back">← ${E(T("back", "Back"))}</button> <button class="btn" id="money-frestart" data-dd="money-restart">${E(T("restart", "Start again (clears answers)"))}</button></p>`;
  }

  DD.on("money-ans", el => {
    const D = M(); if (!D) return;
    const q = el.dataset.q, v = el.dataset.v, Q = D.questions[fd.i];
    if (!Q || Q.q !== q || !(v === "dk" || Q.opts.some(o => o[0] === v))) return; // only accept known answers
    fd.a[q] = v; fd.i = Math.min(fd.i + 1, D.questions.length);
    DD.render("#money-fq");
  });
  DD.on("money-back", () => { if (fd.i > 0) fd.i--; DD.render("#money-fq"); });
  DD.on("money-restart", () => { fd = fresh(); DD.render("#money-fq"); });

  // Clear answers when the section is closed or the student leaves the Guide.
  let hashHooked = false;
  function finderAfter(root) {
    const d = root.closest && root.closest("details");
    if (d && !d._moneyT) { d._moneyT = 1; d.addEventListener("toggle", () => { if (!d.open) { fd = fresh(); DD.render(); } }); /* closed: answers gone, page shows Q1 again */ }
    if (!hashHooked && self.addEventListener) {
      hashHooked = true;
      self.addEventListener("hashchange", () => { if (!String(self.location && self.location.hash).startsWith("#guide")) fd = fresh(); });
    }
  }

  DD.section("guide", { id: "money-finder", title: T("t.finder", "Scholarship finder"), group: GROUP, order: 10, gated: GATE, html: finderHtml, after: finderAfter });

  /* ======================================================================
     89. PM-Vidyalaxmi loan explainer
     ====================================================================== */
  DD.section("guide", { id: "money-loan", title: T("t.loan", "Education loan: PM-Vidyalaxmi"), group: GROUP, order: 20, gated: GATE, html() {
    const D = M(); if (!D) return loading();
    const L = D.loan;
    const li = (f, k) => `<li>${fact(f, "loan." + k)}</li>`;
    const portal = L.portal && L.portal.st === "o" && DD.safeUrl(L.portal.v) ? `<p>${link(L.portal.v, T("loan.portal", "PM-Vidyalaxmi portal"))}</p>${note(T("loan.portalnote", "The PIB note of July 2026 lists this as the scheme portal."))}` : "";
    return `${NOT_ADVICE()}
      <p><b>${E(T("loan.what", "What it is"))}</b></p><ul>${li(L.what, "what")}${li(L.institutes, "institutes")}${li(L.courses, "courses")}${li(L.noCap, "noCap")}${li(L.noQuota, "noQuota")}</ul>
      <p><b>${E(T("loan.help", "Help with interest"))}</b></p><ul>${li(L.subvention, "subvention")}${li(L.csis, "csis")}${li(L.noOther, "noOther")}${li(L.once, "once")}</ul>
      <p><b>${E(T("loan.other", "Other points"))}</b></p><ul>${li(L.guarantee, "guarantee")}${li(L.repay, "repay")}</ul>
      <p><b>${E(T("loan.how", "How to apply"))}</b></p>
      <ol><li>${E(T("loan.s1", "Check that your institute is on the scheme's list (on the portal)."))}</li>
        <li>${E(T("loan.s2", "Register on the portal and fill the common education loan form."))}</li>
        <li>${E(T("loan.s3", "Choose banks, then track your application on the portal."))}</li>
        <li>${E(T("loan.s4", "After the loan is sanctioned and paid out, apply for interest subvention if your family income is within the limit."))}</li></ol>
      ${portal}<p>${link(L.guidelines.url, T("loan.guide", "Official guidelines (Ministry of Education)"))}</p>
      <p><b>${E(T("loan.ask", "Questions to ask the bank"))}</b></p>
      <ul><li>${E(T("loan.q1", "What interest rate will I pay, and is it fixed or floating?"))}</li>
        <li>${E(T("loan.q2", "How long is the moratorium, and does interest add up during it?"))}</li>
        <li>${E(T("loan.q3", "What is the total amount I will repay, and over how many years?"))}</li>
        <li>${E(T("loan.q4", "Are there processing fees or other charges?"))}</li>
        <li>${E(T("loan.q5", "Is my course and institute covered under PM-Vidyalaxmi?"))}</li></ul>
      ${note(T("loan.read", "Loan terms are set by the bank. Read the official guidelines and the bank's sanction letter before you sign."))}
      ${note(T("cycle", "Source checked {d}: {doc}.", { d: DD.fmt(D.checked), doc: L.cycle }))}`;
  } });

  /* ======================================================================
     90. Total cost calculator (the student's own estimate)
     ====================================================================== */
  const COST_FIELDS = [["tuition", "Tuition and college fees, per year"], ["hostel", "Hostel and mess, per year"], ["coaching", "Coaching, per year"],
    ["travel", "Books and travel, per year"], ["other", "Other costs, per year"]];
  const freshCost = () => ({ tuition: "", hostel: "", coaching: "", travel: "", other: "", years: "", oneTime: "", sch: "", loan: "", added: [] });
  let cs = freshCost();
  let factsTried = false;
  const costInput = () => ({ perYear: Object.fromEntries(COST_FIELDS.map(([k]) => [k, cs[k]])), years: cs.years, oneTime: cs.oneTime, scholarshipPerYear: cs.sch, loan: cs.loan });

  function costOut() {
    const D = M(), r = D.cost(costInput());
    const bad = r.bad.length ? `<p role="alert"><b>${E(T("c.bad", "Please check these boxes: use numbers only, no minus signs. Years must be a whole number up to 10."))}</b> ${E(r.bad.map(k => T("c.k." + k, k)).join(", "))}</p>` : "";
    return `${bad}<ul>
      <li>${E(T("c.py", "Per year:"))} <b>${money(r.perYear)}</b></li>
      <li>${E(T("c.tot", "Whole course ({y} years), plus one-time costs:", { y: r.years }))} <b>${money(r.total)}</b></li>
      <li>${E(T("c.after", "After the scholarship you entered:"))} <b>${money(r.afterScholarship)}</b></li>
      ${r.loan ? `<li>${E(T("c.loan", "Loan you entered:"))} <b>${money(r.loan)}</b>. ${E(T("c.repay", "You will still need to repay the loan, with interest; it is not money saved."))}</li>
      <li>${E(T("c.family", "Left to arrange after the loan:"))} <b>${money(r.fromFamily)}</b></li>` : ""}</ul>`;
  }

  // Exam application fees: only Official facts from self.DD_FACTS (another module; may be missing).
  const CAT = { gen: "General", obc: "OBC", ews: "EWS", sc: "SC", st: "ST", pwd: "PwD", female: "Female" };
  function feeOptions() {
    const FX = self.DD_FACTS; if (!FX || typeof FX !== "object") return [];
    const out = [];
    const okFact = f => f && f.st === "o" && typeof f.v === "number" && f.v >= 0 && isFinite(f.v) && DD.safeUrl(f.src);
    for (const [id, o] of Object.entries(FX)) {
      const fee = o && o.fee; if (!fee || typeof fee !== "object") continue;
      const name = (DD.byId && DD.byId[id] && DD.byId[id].n) || id;
      // A single fact has a string st. In the category shape, fee.st is the Scheduled Tribe fact.
      if (typeof fee.st === "string") { if (okFact(fee)) out.push({ key: id, label: name, v: fee.v, f: fee }); continue; }
      // facts-data.js shape: fee = { gen: fact, obc: fact, …, note: fact }
      for (const [k, f] of Object.entries(fee)) if (k !== "note" && okFact(f)) out.push({ key: id + ":" + k, label: `${name} (${T("c.cat." + k, CAT[k] || k)})`, v: f.v, f });
    }
    return out;
  }

  function costHtml() {
    const D = M(); if (!D) return loading();
    if (!self.DD_FACTS && !factsTried) { factsTried = true; Promise.resolve(DD.load("mods/facts-data.js")).then(() => DD.render()).catch(() => {}); }
    const inp = (k, label, hint) => `<p><label for="money-c-${k}">${E(label)}</label><br><input id="money-c-${k}" data-mk="${k}" type="text" inputmode="numeric" autocomplete="off" value="${E(cs[k])}" placeholder="${E(hint || "0")}"></p>`;
    const opts = feeOptions();
    const prefill = opts.length
      ? `<p><label for="money-c-exam">${E(T("c.exam", "Add an exam's application fee (official figures only)"))}</label><br>
          <select id="money-c-exam">${opts.map(o => `<option value="${E(o.key)}">${E(o.label)}: ${money(o.v)}</option>`).join("")}</select>
          <button class="btn" data-dd="money-feeadd">${E(T("c.add", "Add"))}</button></p>
          ${note(T("c.feenote", "Each fee is as the official notice states it (usually for one paper or session). Pick your own category, and check the notice."))}
          ${cs.added.length ? `<ul>${cs.added.map(a => `<li>${E(a.label)}: ${fact(a.f, "", () => money(a.v))}</li>`).join("")}</ul>` : ""}`
      : note(T("c.nofees", "Official exam fees aren't on file here yet. Type them yourself from each exam's official notice."));
    return `<p><b>${E(T("c.head", "Estimate only, from the numbers you enter. Real fees change: check the college's official fee notice."))}</b></p>
      ${note(T("c.private", "Nothing you type is saved or sent anywhere. Reloading the page clears it."))}
      <div class="money-cost">
      ${COST_FIELDS.map(([k, l]) => inp(k, T("c.k." + k, l))).join("")}
      ${inp("years", T("c.k.years", "Number of years of the course"), T("c.yh", "e.g. 4"))}
      ${inp("oneTime", T("c.k.oneTime", "One-time costs (application fees, deposits, laptop…)"))}
      ${prefill}
      ${inp("sch", T("c.k.scholarship", "Scholarship you expect, per year (only if you know it)"))}
      ${inp("loan", T("c.k.loan", "Loan amount you already know (total)"))}
      <div id="money-c-out" aria-live="polite">${costOut()}</div>
      <p><button class="btn" data-dd="money-cclear">${E(T("c.clear", "Clear"))}</button></p></div>
      ${NOT_ADVICE()}`;
  }

  function costAfter(root) {
    if (root._moneyC) return; root._moneyC = 1;
    root.addEventListener("input", ev => {
      const k = ev.target && ev.target.dataset && ev.target.dataset.mk;
      if (!k || !(k in cs) || k === "added") return;
      cs[k] = String(ev.target.value).slice(0, 20);
      const out = root.querySelector("#money-c-out"); if (out) out.innerHTML = costOut();
    });
  }
  DD.on("money-feeadd", el => {
    const sel = el.closest(".money-cost") && el.closest(".money-cost").querySelector("#money-c-exam");
    const o = sel && feeOptions().find(x => x.key === sel.value); if (!o) return;
    const cur = M().num(cs.oneTime);
    cs.oneTime = String((cur === null ? 0 : cur) + o.v);
    cs.added.push({ label: o.label, v: o.v, f: o.f });
    DD.render("#money-c-exam");
  });
  DD.on("money-cclear", () => { cs = freshCost(); DD.render("#money-c-tuition"); });

  DD.section("guide", { id: "money-cost", title: T("t.cost", "Rough cost of a course"), group: GROUP, order: 30, gated: GATE, html: costHtml, after: costAfter });

  /* ======================================================================
     82. Seat acceptance fee and refunds
     ====================================================================== */
  DD.section("guide", { id: "money-seatfee", title: T("t.seat", "Seat acceptance fees and refunds"), group: GROUP, order: 40, gated: GATE, html() {
    const D = M(); if (!D) return loading();
    return note(T("seat.intro", "Counselling bodies ask for a fee to accept a seat. What comes back if you withdraw depends on their rules for that year.")) +
      D.seatFees.map(b => {
        const fs = Object.entries(b.facts || {});
        const head = b.year
          ? note(T("seat.year", "From the {y} official rules. {b} can change them each year: read the current business rules before you pay.", { y: b.year, b: b.body }))
          : note(T("seat.noyear", "We have not confirmed this year's rules. Read the current official rules before you pay."));
        return `<div class="card"><h3>${E(T("seat.b." + b.id, b.body))}</h3>${head}
          <ul>${fs.map(([k, f]) => `<li>${fact(f, `seat.${b.id}.${k}`)}</li>`).join("")}</ul>
          <p>${link(b.url, T("seat.rules", "Official site / business rules"))}</p></div>`;
      }).join("") +
      note(T("seat.never", "A refund is never automatic: follow the official withdrawal steps and deadlines, and keep every payment receipt.")) + NOT_ADVICE();
  } });

  /* ======================================================================
     91. Fee waivers by family income
     ====================================================================== */
  DD.section("guide", { id: "money-waiver", title: T("t.waiver", "Fee waivers by family income"), group: GROUP, order: 50, gated: GATE, html() {
    const D = M(); if (!D) return loading();
    return `<p>${E(T("w.intro", "Some institutes reduce tuition for students from low-income families. Rules differ by institute and year. Ask the institute's admission or fee office, or read its official fee page, before you count on it."))}</p>` +
      D.waivers.map(w => `<div class="card"><h3>${E(T("w." + w.id, w.inst))}</h3>
        <ul>${Object.entries(w.facts).map(([k, f]) => `<li>${fact(f, `w.${w.id}.${k}`)}</li>`).join("")}</ul>
        <p>${link(w.url, T("w.page", "Official fee page"))}</p></div>`).join("") +
      note(T("w.only", "We only list institutes whose official fee page we have read. Other IITs, NITs and colleges have their own rules: check each one's site.")) +
      note(T("w.income", "You will usually need an income certificate from a government officer. Start getting it early.")) + NOT_ADVICE();
  } });

  /* ======================================================================
     86. Management quota and capitation: warning signs
     ====================================================================== */
  DD.section("guide", { id: "money-mgmt", title: T("t.mgmt", "Management quota and 'donation' seats: be careful"), group: GROUP, order: 60, gated: GATE, html() {
    const D = M(); if (!D) return loading();
    const G = D.mgmt;
    return `<p>${E(T("m.what", "Some private colleges offer seats outside the main counselling, often called management or NRI quota. Which seats exist and what fee is allowed depends on official rules for your state and course. Read your state counselling authority's official notice."))}</p>
      <p>${fact(G.pmv, "m.pmv")}</p>
      <p><b>${E(T("m.watch", "Warning signs to watch for"))}</b></p>
      <ul><li>${E(T("m.w1", "Someone promises a \"guaranteed seat\"."))}</li>
        <li>${E(T("m.w2", "You are asked to pay in cash, or with no official receipt."))}</li>
        <li>${E(T("m.w3", "You are asked to pay before any official seat allotment."))}</li>
        <li>${E(T("m.w4", "The amount is more than the fee on the college's official fee notice or prospectus."))}</li>
        <li>${E(T("m.w5", "An agent, not the college or counselling body, wants the money."))}</li></ul>
      <p><b>${E(T("m.pay", "Pay only through the college's or counselling body's official channel, and keep the receipt."))}</b></p>
      <p><b>${E(T("m.check", "Check that the college is approved"))}</b></p>
      <ul>${G.checks.map(([t, u], n) => `<li>${link(u, T("m.c" + n, t))}</li>`).join("")}</ul>
      ${note(T("m.ask", "Not sure? Ask the college's admission office in writing, and check with your state's counselling authority."))}
      ${NOT_ADVICE()}`;
  } });

  /* ======================================================================
     Phase 5 shared helpers. The kit (self.DD_KIT) is read only inside html() and handlers.
     ====================================================================== */
  const KIT = () => self.DD_KIT && typeof self.DD_KIT.ticks === "function" ? self.DD_KIT : null;
  const examName = id => (DD.byId && DD.byId[id] && DD.byId[id].n) || id;
  const factLi = (f, key) => `<li>${fact(f, key)}${f && f.note ? ` <span class="meta">(${E(f.note)})</span>` : ""}</li>`;

  /* ======================================================================
     118. Fees month by month (f118). Reads ea-cat (set on the Exams tab); writes nothing.
     ====================================================================== */
  const FEE_CATS = ["gen", "obc", "ews", "sc", "st", "pwd", "female"];
  let feeCat = ""; // picked in this section; never saved
  const winLabel = k => { const n = String(k).replace(/^form/, ""); return n ? T("fm.win", "form window {n}", { n }) : T("fm.form", "form"); };
  const monthName = ym => { const s = DD.fmt(ym + "-01"); return s.replace(/^\d{1,2}\s+/, ""); };
  function feeMonthHtml() {
    const D = M(); if (!D) return loading();
    if (!self.DD_FACTS && !factsTried) { factsTried = true; Promise.resolve(DD.load("mods/facts-data.js")).then(() => DD.render()).catch(() => {}); }
    const ids = typeof DD.follows === "function" ? DD.follows() : [];
    const head = `<p>${E(T("fm.intro", "Application fees of the exams you follow, grouped by the month each form closes, so you can plan cash month by month."))}</p>`;
    if (!ids.length) return head + note(T("fm.nofollow", "Follow some exams on the Exams tab to see their fees here."));
    // Category: picked here (kept in this page only) or, by default, the one saved on the Exams tab (ea-cat, read only).
    const saved = DD.get("ea-cat", ""), cat = FEE_CATS.includes(feeCat) ? feeCat : FEE_CATS.includes(saved) ? saved : "";
    const chips = `<p class="meta">${E(T("fm.pick", "Your category, for fees:"))}</p><div class="chips2">${FEE_CATS.map(k =>
      `<button class="chip" data-dd="money-fmcat" data-cat="${k}" aria-pressed="${k === cat}">${E(T("c.cat." + k, CAT[k] || k))}</button>`).join("")}</div>`;
    if (!cat) return head + chips + note(T("fm.nocat", "Pick your category above. Fees depend on it."));
    const r = D.feesByMonth({ ids, cat, today: DD.TODAY, facts: self.DD_FACTS || {},
      events: Object.fromEntries(ids.map(id => [id, DD.byId[id] && typeof DD.events === "function" ? DD.events(DD.byId[id]) : []])),
      skip: id => !DD.byId[id] || DD.byId[id].c === "brd" });
    const row = x => `<li>${E(examName(x.id))} · ${E(winLabel(x.k))} · ${E(T("fm.closes", "closes {d}", { d: DD.fmt(x.due) }))}${x.s === "r" ? ` <span class="meta">(${E(T("fm.rep", "reported date"))})</span>` : ""}: ${x.fee === null ? E(T("fm.nofee", "fee not on file")) : `<b>${money(x.fee)}</b>`}</li>`;
    const months = r.months.map(g => `<h3>${E(monthName(g.m))}: ${money(g.sum)}</h3><ul>${g.rows.map(row).join("")}</ul>`).join("");
    return head + chips + `<p class="meta">${E(T("fm.cat", "Category: {c}. Official fees only.", { c: T("c.cat." + cat, CAT[cat] || cat) }))}</p>
      ${months || note(T("fm.none", "No official fee falls due in a known month yet."))}
      ${r.months.length ? `<p><b>${E(T("fm.total", "Total of the months above:"))} ${money(r.total)}</b></p>` : ""}
      ${r.noFee.length ? `<p><b>${E(T("fm.nofeeh", "Fee not on file yet (not added above):"))}</b></p><ul>${r.noFee.map(row).join("")}</ul>` : ""}
      ${r.expected.length ? `<p><b>${E(T("fm.exph", "Dates not announced yet (expected only, not added):"))}</b></p><ul>${r.expected.map(x => `<li>${E(examName(x.id))} · ${E(winLabel(x.k))} · ${E(T("fm.around", "around {d}", { d: monthName(x.b.slice(0, 7)) }))}</li>`).join("")}</ul>` : ""}
      ${r.none.length ? note(T("fm.past", "No form window ahead for: {list}.", { list: r.none.map(examName).join(", ") })) : ""}
      ${note(T("fm.each", "Each line is one form window. If an exam has two sessions and you will apply only once, count only that line. Fees are as the official notice states them (usually for one paper); bank charges are extra."))}
      ${NOT_ADVICE()}`;
  }
  DD.on("money-fmcat", el => { const c = el.getAttribute("data-cat"); if (FEE_CATS.includes(c)) feeCat = c; DD.render(`[data-dd="money-fmcat"][data-cat="${feeCat}"]`); });
  DD.section("guide", { id: "money-feemonth", title: T("t.feemonth", "Exam fees month by month"), group: GROUP, order: 35, gated: P5.fees, html: feeMonthHtml });

  /* ======================================================================
     127. Bank account ready for scholarships (f127). Tick list (ea-money-bank). No bank is suggested.
     ====================================================================== */
  DD.section("guide", { id: "money-bank", title: T("t.bank", "Bank account ready for scholarships"), group: GROUP, order: 70, gated: P5.bank, html() {
    const D = M(), K = KIT(); if (!D || !K) return loading();
    const B = D.bank;
    const list = K.ticks({ id: "money-bank", key: "ea-money-bank", title: T("bk.h", "Before you apply"), print: true, items: [
      { id: "own", label: T("bk.own", "I have a savings bank account in my own name.") },
      { id: "match", label: T("bk.match", "The name on the account matches my Class 12 marksheet and my Aadhaar.") },
      { id: "seed", label: T("bk.seed", "My Aadhaar is seeded (linked) with this account for DBT, and I have checked the status.") },
      { id: "active", label: T("bk.active", "The account still works: I asked the branch if I have not used it for a long time.") },
      { id: "proof", label: T("bk.proof", "I have the passbook's first page or a cancelled cheque ready, in case a form asks for it.") },
      { id: "rule", label: T("bk.rule", "I have read my own scheme's bank rule. Some schemes have their own rules about the bank or joint accounts.") },
      { id: "otp", label: T("bk.otp", "I will never share an OTP, PIN or password with anyone who says they can 'release' my scholarship.") },
    ] });
    return `<p>${E(T("bk.intro", "A scholarship can only reach you if your bank account is ready. Here is what the official scheme documents say, and a checklist."))}</p>
      ${list ? list.html() : ""}
      <h3>${E(T("bk.say", "What the official documents say"))}</h3>
      <ul>${factLi(B.own, "bk.f.own")}${factLi(B.seeded, "bk.f.seeded")}${factLi(B.how, "bk.f.how")}${factLi(B.check, "bk.f.check")}${factLi(B.track, "bk.f.track")}${factLi(B.names, "bk.f.names")}</ul>
      <p><b>${E(T("bk.other", "Another scheme's rule, as an example:"))}</b></p><ul>${factLi(B.she, "bk.f.she")}</ul>
      <p>${link(D.nsp.url, T("nsp.open", "Open the National Scholarship Portal"))} · ${link(B.pfms, T("bk.pfms", "PFMS: Know Your Payment"))}</p>
      ${note(T("bk.cycle", "Checked on {d} against: {doc}. Each scheme sets its own rules: read your scheme's current guidelines.", { d: DD.fmt(B.own.ck), doc: B.cycle }))}
      ${note(T("bk.nobank", "We don't suggest any bank. Ask your bank branch about seeding and account status."))}
      ${NOT_ADVICE()}`;
  } });

  /* ======================================================================
     128. First-year money diary (f128). Opt-in, on this phone only (ea-money-diary). Amounts only; no advice.
     ====================================================================== */
  let diaryStore = null, diaryYm = "";
  function diary() {
    const D = M(), K = KIT(); if (!D || !K) return null;
    if (!diaryStore) diaryStore = K.mine({ id: "money-diary", key: "ea-money-diary", title: T("dy.h", "My money diary"),
      why: T("dy.why", "Write what you spend each month on rent, food, travel and books, and see the month's total. Off until you turn it on."),
      fields: D.DIARY_MONTHS.flatMap(ym => D.DIARY_CATS.map(([c, l]) => ({ id: D.diaryField(ym, c), label: `${ym} ${l}`, type: "number", max: 12 }))) });
    return diaryStore;
  }
  const ymNow = () => { const D = M(), t = String(DD.TODAY).slice(0, 7); return D && D.DIARY_MONTHS.includes(t) ? t : (D ? D.DIARY_MONTHS[0] : t); };
  function diaryHtml() {
    const D = M(), S = diary(); if (!D || !S) return loading();
    if (!S.on()) return S.html() + NOT_ADVICE();
    if (!D.DIARY_MONTHS.includes(diaryYm)) diaryYm = ymNow();
    const vals = S.values(), cur = D.diaryMonth(vals, diaryYm), i = D.DIARY_MONTHS.indexOf(diaryYm);
    const recent = D.DIARY_MONTHS.slice(Math.max(0, i - 5), i + 1).map(ym => D.diaryMonth(vals, ym)).filter(x => x.total > 0);
    return `<p class="meta">🔒 ${E(T("dy.private", "On this phone only. Not sent anywhere. Amounts only: never type card numbers, UPI IDs, PINs or OTPs."))}</p>
      <p><button class="btn" id="money-d-prev" data-dd="money-dprev"${i <= 0 ? " disabled" : ""}>← ${E(T("dy.prev", "Previous month"))}</button>
        <b id="money-d-month" tabindex="-1">${E(monthName(diaryYm))}</b>
        <button class="btn" id="money-d-next" data-dd="money-dnext"${i >= D.DIARY_MONTHS.length - 1 ? " disabled" : ""}>${E(T("dy.next", "Next month"))} →</button></p>
      <div class="money-diary">${D.DIARY_CATS.map(([c, l]) => { const v = vals[D.diaryField(diaryYm, c)] || "";
        return `<p><label for="money-d-${c}">${E(T("dy.c." + c, l))} (₹)</label><br><input id="money-d-${c}" data-mdc="${c}" type="text" inputmode="numeric" autocomplete="off" maxlength="12" value="${E(v)}"></p>`; }).join("")}</div>
      <p id="money-d-warn" role="alert"></p>
      <p><b>${E(T("dy.total", "Total for {m}:", { m: monthName(diaryYm) }))} <span id="money-d-total">${money(cur.total)}</span></b></p>
      ${recent.length > 1 ? `<details class="syl"><summary>${E(T("dy.recent", "Recent months"))}</summary><ul>${recent.map(x => `<li>${E(monthName(x.ym))}: ${money(x.total)}</li>`).join("")}</ul></details>` : ""}
      <p class="noprint"><button class="btn" data-dd="kit-mine-clear" data-kit-store="money-diary">${E(T("dy.clear", "Delete my diary from this phone"))}</button></p>
      ${note(T("dy.only", "This is a record for you, not a budget plan."))}
      ${NOT_ADVICE()}`;
  }
  function diaryAfter(root) {
    if (root._moneyD) return; root._moneyD = 1;
    root.addEventListener("input", ev => {
      const c = ev.target && ev.target.dataset && ev.target.dataset.mdc, D = M(), S = diary();
      if (!c || !D || !S || !S.on() || !D.DIARY_CATS.some(([k]) => k === c)) return;
      if (!D.DIARY_MONTHS.includes(diaryYm)) diaryYm = ymNow();
      const raw = String(ev.target.value), n = D.num(raw), warn = root.querySelector("#money-d-warn");
      if (n === null) { if (warn) warn.textContent = T("dy.bad", "Use numbers only, like 2500 or 2,500. Not saved."); return; }
      if (warn) warn.textContent = "";
      S.set(D.diaryField(diaryYm, c), raw.trim() === "" ? "" : String(n));
      const out = root.querySelector("#money-d-total"); if (out) out.textContent = D.inr(D.diaryMonth(S.values(), diaryYm).total);
    });
  }
  DD.on("money-dprev", () => { const D = M(); if (!D) return; const i = D.DIARY_MONTHS.indexOf(diaryYm); if (i > 0) diaryYm = D.DIARY_MONTHS[i - 1]; DD.render("#money-d-prev"); });
  DD.on("money-dnext", () => { const D = M(); if (!D) return; const i = D.DIARY_MONTHS.indexOf(diaryYm); if (i >= 0 && i < D.DIARY_MONTHS.length - 1) diaryYm = D.DIARY_MONTHS[i + 1]; DD.render("#money-d-next"); });
  DD.section("guide", { id: "money-diary", title: T("t.diary", "First-year money diary"), group: GROUP, order: 80, gated: P5.diary, html: diaryHtml, after: diaryAfter });

  /* ======================================================================
     125. Coaching: before you pay (f125). Questions to ask; no claims about what any law requires.
     ====================================================================== */
  DD.section("guide", { id: "money-coach", title: T("t.coach", "Coaching: before you pay"), group: GROUP, order: 90, gated: P5.coach, html() {
    const D = M(), K = KIT(); if (!D || !K) return loading();
    const list = K.ticks({ id: "money-coach", key: "ea-money-coach", title: T("co.h", "Ask these before you pay"), print: true, items: [
      { id: "reg", label: T("co.reg", "Is the centre registered where your state asks for it? Ask to see the proof.") },
      { id: "refund", label: T("co.refund", "Is the refund rule written down: how much comes back, and by when, if you leave?") },
      { id: "rank", label: T("co.rank", "Does it promise a rank, a seat or sure marks? Be careful: nobody can promise an exam result.") },
      { id: "counsel", label: T("co.counsel", "Is there a counsellor, or someone students can talk to when stressed?") },
      { id: "parts", label: T("co.parts", "Can the fee be paid in parts (instalments)? Get the schedule in writing.") },
      { id: "list", label: T("co.list", "Have you seen the full fee list: tuition, material, tests, hostel and any extra charges?") },
      { id: "receipt", label: T("co.receipt", "Will you get a proper receipt in the centre's name for every payment?") },
    ] });
    return `<p>${E(T("co.intro", "Coaching is a big expense. Get clear answers to these questions, in writing, before you pay anything."))}</p>
      ${list ? list.html() : ""}
      ${note(T("co.state", "Rules for coaching centres differ by state, and we have not quoted any law here. Ask your state's education department what applies where you live."))}
      <p><b>${E(T("co.help", "If a refund or a promise is not honoured:"))}</b> ${fact(D.coach.nch, "co.nch")} ${link(D.coach.nchUrl, T("co.nchl", "National Consumer Helpline"))}</p>
      ${NOT_ADVICE()}`;
  } });
})();
