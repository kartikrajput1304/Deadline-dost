/* Counselling and admission tools (FEATURE-PLAN-2 Phase 2). Guide tab, group "Counselling & admission". MODS group: "guide".
   Sections:
     adm-track    144 Counselling status tracker (F2, opt-in)                  gate f144
     adm-choices  145 Choice-list builder (opt-in; copy as plain text)         gate f145
     adm-ffs      146 Freeze, float or slide: step by step                     not gated
     adm-pack     147 Reporting-day pack (F1 ticks + F4 print)                 not gated
     adm-rounds   152 Spot, special and stray rounds (F5 reminder)             not gated
     adm-refund   124 Admission-cancellation refund card (F5 reminder)         gate f124
     adm-leave    148 Leaving one seat for another                             gate f148
   ⚠ REVIEW BEFORE ANY FLAG IS TURNED ON (design/REVIEW-LOG.md). The refund card and seat-leaving card need a lawyer or CA;
   the tracker and choice list store admission data on the phone and need a privacy review as well.
   No legal or financial advice: every card says what the official rules say and points to the official body.
   Storage (all opt-in, only on this phone, never sent; every key is a kit key, so DD_KIT.clearAll() reaches it):
     ea-adm-track-josaa / -mcc / -other  K.mine: deadline and "done on" dates per step
     ea-adm-choices                      K.mine: up to 100 choices (c1..c100) and notes (n1..n100)
     ea-adm-pack-nit / -iit / -mcc       K.ticks: reporting-day ticks
   Reminders (.ics) are built on the phone from dates the student types; nothing is stored for them.
   Facts: read on 2026-12-11 in the documents named in SRC. All are LAST cycle's documents (JoSAA 2026, MCC 2026, UGC's
   2024-25 policy kept in force by its letter of 27 Oct 2025), so every fact is st "r" (Reported) and is shown with its year.
   Left out (could not verify on an official page): AICTE's refund rules and dates, any 2027 round date, photocopy counts. */
(() => {
  const CK = "2026-12-11";
  const SRC = {
    // JoSAA Business Rules for 2026-27, dated 1 June 2026 (read in full; clause numbers in the comments below).
    josaaBr: "https://cdnbbsr.s3waas.gov.in/s313111c20aee51aeb480ecbd988cd8cc9/uploads/2026/06/20260601632081678.pdf",
    josaa: "https://josaa.nic.in/",
    csab: "https://csab.nic.in/",
    // MCC NEET-UG Counselling 2026 Information Bulletin and Counselling Scheme (revised bulletin, linked from mcc.nic.in).
    mccBul: "https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/20260820667831297.pdf",
    mcc: "https://mcc.nic.in/ug-medical-counselling/",
    // UGC letter D.O.No.F.12-5/2024(FNT/NET)-FeeNivaran(Notice), 27 Oct 2025, with the 2024-25 policy (12 Jun 2024) and the
    // October 2018 notification extract attached.
    ugc: "https://www.ugc.gov.in/pdfnews/1857727_Fee-Refund-Policy-2025-26.pdf",
  };
  const r = (v, src) => ({ v, st: "r", src, ck: CK });
  const J = v => r(v, SRC.josaaBr), M = v => r(v, SRC.mccBul), U = v => r(v, SRC.ugc);
  const FACTS = {
    josaa: {
      freeze: J("Freeze: you accept the seat and are content with it. You are not considered in later rounds, and the seat stays yours once the remaining steps are done."), // 48 (A)
      float: J("Float: you accept the seat. If a higher choice in any institute is offered in a later round, you will take it; if not, you keep this seat."), // 48 (B)
      slide: J("Slide: you accept the seat. If a higher choice in the same institute is offered in a later round, you will take it."), // 48 (C)
      first: J("If the seat is your first choice, only Freeze is offered. Not choosing Freeze then counts as rejecting the seat, and you are out of later rounds."), // 48
      must: J("If the seat is not your first choice and you want a higher choice later, you must accept this seat with Float or Slide. Choosing nothing counts as rejecting the seat, and you are out of later rounds."), // 48
      last: J("Float and Slide are not offered in the last round."), // 50
      change: J("You can change Float to Slide or Freeze, and Slide to Freeze, in every round except the last. Freeze can never be changed."), // 51, 52
      replace: J("With Float or Slide, a higher seat replaces your old one automatically. If you then reject or cancel that higher seat, you lose any seat and leave JoSAA."), // 48
      steps: J(["Accept the seat and choose Freeze, Float or Slide.", "Upload the documents asked for.", "Pay the seat acceptance fee (only once, in the first round you get a seat).", "Answer any query from the verifying officer in time."]), // 42, 57
      miss: J("If you don't finish every online reporting step within your round's time, the seat is cancelled and you can't take part in later rounds."), // 41, 42
      withdraw: J("You can withdraw an accepted seat online: IIT and IISc seats from round 2 up to the round before the last; NIT+ seats up to the final round. Withdrawing cancels the seat and takes you out of JoSAA; the seat acceptance fee comes back minus ₹7,000."), // 63, 64
      exit: J("If you have no seat yet, you can exit from round 2 up to the round before the last. Exiting takes you out of JoSAA."), // 68, 69
      round5: J("IITs and IISc: if you had no seat till round 4, did not exit, and get a seat in round 5, you are taken to have accepted it. Such candidates can't sit JEE (Advanced) the next year."), // 70
      iitNext: J("A candidate who accepted a seat in an IIT or IISc through JoSAA can't sit JEE (Advanced) the next year, even without reporting or attending classes."), // 54
      noSpot: J("There is no spot or special round for IITs and IISc. Special rounds for vacant NIT+ seats are not run by JoSAA; CSAB runs them after JoSAA ends, on csab.nic.in."), // 65, 67
      agent: J("JoSAA says anyone taking help from an agency or agent other than CSAB for the special rounds does so at their own risk and cost."), // 67
      reportIit: J("IITs and IISc: after seat acceptance ends, go to the institute, finish its admission steps and pay its fees. Certificates are checked again there, and biometric checks are done; admission is cancelled if they fail."), // 54, 55
      reportNit: J("NIT+ institutes: physical reporting is after the CSAB special rounds. Certificates are checked again there. See csab.nic.in for the reporting dates."), // 54
      docsNit: J(["Class 10 marksheet or certificate, or Aadhaar, or birth certificate (date of birth)", "Class 12 marksheet and certificate", "JEE (Main) admit card", "Category certificate (SC, ST, OBC-NCL or GEN-EWS), if it applies, in the Government of India format", "PwD certificate, if it applies", "Certificate for less than 40% disability with difficulty in writing, if it applies", "Crossed cheque copy or passbook image with bank details", "Medical certificate in JoSAA's format", "OCI or PIO card, if it applies", "Passport or citizenship certificate, if it applies"]), // Annexure 3, NIT+ list
      docsIit: J(["Class 10 marksheet or certificate, or Aadhaar, or birth certificate (date of birth)", "Class 12 marksheet", "Category certificate (SC, ST, OBC-NCL or GEN-EWS), if it applies", "PwD certificate, if it applies", "Certificate for less than 40% disability with difficulty in writing, if it applies", "Crossed cheque copy or passbook image with bank details", "Medical certificate in JoSAA's format", "OCI or PIO card, if it applies", "Passport or citizenship certificate, if it applies"]), // Annexure 3, IIT/IISc list
      letter: J("Once your documents are verified, a Provisional Seat Allotment Letter can be downloaded from the JoSAA portal."), // 43
      translate: J("Certificates not in English or Hindi need an English or Hindi translation certified by the issuing authority."), // Annexure 3 note
    },
    mcc: {
      freeze: M("Freeze: you are happy with the seat and don't want an upgrade in the next round. You go to the college in person to join."), // Ch 2
      float: M("Float: you want an upgrade in the next round. You give your willingness online and upload your documents; the college checks them online, and you don't need to go there."), // Ch 2
      upload: M("Freeze and Float candidates both must upload clear scans of their documents on the MCC portal within the reporting time. It is a one-time upload for all rounds."), // Ch 2 step 4
      upgrade: M("Upgrades are offered up to Round 3. If you are upgraded, you are relieved from the earlier seat automatically and have no claim on it."), // Intro 5; Round 2 (i), (k)
      r1: M("Round 1 has a free exit: if you don't want to join the seat, you can leave it without losing the security deposit."), // FAQ Q8
      r2: M("Round 2: if you are allotted a seat and don't join it, or join and then resign, the security deposit is forfeited."), // Round 2 (j); FAQ Q13
      r3: M("Round 3 seats can't be resigned. If you are allotted a Round 3 seat and don't report, you lose the security deposit and are out of further rounds."), // Ch 2; Round 3 (g); FAQ Q16
      stray: M("Stray vacancy round: fresh registration and choice filling. You can't take part if you hold or have joined a seat, or were allotted a Round 3 seat and did not report. If you get a seat, you must join it; if you don't, the security deposit is forfeited and you can't take part in later rounds."), // Final stray round; FAQ Q29, Q30
      steps: M(["Register and pay the fees (a registration fee and a security deposit).", "Fill your choices and lock them.", "Seat allotment.", "Choose Freeze or Float.", "Upload your documents on the MCC portal.", "Freeze: join the college in person. Float: wait for the next round."]), // Ch 2
      online: M("All admissions and resignations are online only. Download your allotment letter from the MCC website."), // Intro 18
      time: M("Join within the time in the schedule; MCC can't extend it. Some colleges take 2 to 3 days for the formalities, so contact the college soon after the result."), // FAQ Q31
      docs: M(["Allotment letter issued by MCC", "NEET admit card issued by NTA", "Result or rank letter issued by NTA", "Date of birth certificate (if the Class 10 certificate doesn't show it)", "Class 10 certificate", "Class 12 certificate", "Class 12 marksheet", "Proof of identity (Aadhaar, PAN, driving licence or passport)", "SC, ST, OBC-NCL or EWS certificate, if it applies, in the set format", "PwD eligibility certificate from MCC's Medical Assessment Board, if it applies"]), // FAQ Q32
      photos: M(8), // FAQ Q32: "Eight (8) Passport size photograph same as affixed on the application form"
      copies: M("Bring the originals along with attested photocopies. MCC does not give a number of photocopies."), // FAQ Q32
      originals: M("Without the original certificates you can't take admission. A letter saying your originals are kept by another college is not accepted."), // FAQ Q32, Q35
      deposit: M("The security deposit is refunded only after all rounds end, to the same account or card it was paid from. MCC publishes the list of candidates due a refund, and the refund is to be completed within 30 days of that list."), // Refund policy Q1, Q4
      fees: M("AIQ, central universities, AIIMS, JIPMER, B.Sc. Nursing: non-refundable registration fee ₹1,000 (UR/EWS) or ₹500 (SC/ST/OBC/PwD), plus a refundable security deposit of ₹10,000 or ₹5,000. Deemed universities: ₹5,000 plus ₹2,00,000."), // Ch 16 Q2
    },
    ugc: {
      inForce: U("UGC's letter of 27 October 2025 says its 2024-25 fee refund policy stays in force for later sessions until UGC issues a new one, with a cut-off date of 31 October 2025."),
      full: U("The 2024-25 policy: a full refund of fees for every cancellation or migration up to 30 September 2024, and up to 31 October 2024 with a deduction of not more than ₹1,000 as a processing fee."), // 3 (a)
      who: U("It applies to every university and college under UGC, including deemed universities and affiliated colleges, and also to bodies that run counselling and collect fees for colleges."), // 3 (b), (c)
      later: U([["100%", "15 days or more before the notified last date of admission"], ["90%", "less than 15 days before the notified last date of admission"], ["80%", "15 days or less after the notified last date of admission"], ["50%", "more than 15 and up to 30 days after the notified last date of admission"], ["0%", "more than 30 days after the notified last date of admission"]]), // 3 (d), 2018 table
      laterWhen: U("Where admissions run beyond 31 October, UGC's October 2018 notification applies instead. It sets the refund by when the college gets your withdrawal notice:"), // 3 (d)
      cut: U("In the first case (100%), the college may keep up to 5% of the fees, at most ₹5,000, as processing charges."), // 4.1.4
      deposit: U("Caution money and security deposit are not part of the fees and are refunded in full."), // note under the 2018 table
      days: U("Fees are to be refunded within 15 days of the college getting your written application."), // 4.1.5
      originals: U("A college may not keep your original certificates. It checks the originals in front of you and returns them at once, keeping self-attested copies."), // 4.2.1 to 4.2.4
      grievance: U("Delay in, or denial of, a refund due to a student is listed as a grievance under UGC's Redressal of Grievances of Students Regulations, 2023."), // 4
    },
  };

  /* ---------- pure helpers (also used by tools/test_admission.mjs) ---------- */
  const MAX = 100;
  const isD = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  // Plain text for the official portal: one choice per line, numbered, notes in brackets.
  function choicesText(list) {
    return (Array.isArray(list) ? list : []).filter(c => c && String(c.c || "").trim())
      .map((c, i) => `${i + 1}. ${String(c.c).trim()}${String(c.n || "").trim() ? ` (${String(c.n).trim()})` : ""}`).join("\n");
  }
  // values() of the choice store → ordered list [{c, n}] (gaps skipped).
  function listOf(values) {
    const out = [];
    for (let i = 1; i <= MAX; i++) { const c = values && values["c" + i]; if (c && String(c).trim()) out.push({ c: String(c), n: String((values["n" + i]) || "") }); }
    return out;
  }
  const move = (list, i, d) => { const a = list.slice(), j = i + d; if (i < 0 || i >= a.length || j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; };
  // Counselling bodies and their steps (labels are ours; the steps follow each body's own rules in FACTS).
  const BODIES = {
    josaa: { name: "JoSAA (IITs, NITs, IIITs, GFTIs)", exams: ["jeemain", "jeeadv", "jeep2"], url: SRC.josaa, steps: [
      ["reg", "Registered and filled choices"], ["lock", "Choices locked"], ["allot", "Seat allotted"], ["accept", "Seat accepted (Freeze, Float or Slide)"],
      ["docs", "Documents uploaded"], ["fee", "Seat acceptance fee paid"], ["query", "Queries answered (if any)"], ["report", "Reported at the institute"]] },
    mcc: { name: "MCC (NEET UG, All India Quota)", exams: ["neet"], url: SRC.mcc, steps: [
      ["reg", "Registered and paid the fees"], ["lock", "Choices locked"], ["allot", "Seat allotted"], ["choose", "Chose Freeze or Float"],
      ["docs", "Documents uploaded on the MCC portal"], ["join", "Joined the college in person"]] },
    other: { name: "Other counselling (state or university)", exams: [], url: "", steps: [
      ["reg", "Registered"], ["fee", "Fee paid"], ["lock", "Choices locked"], ["allot", "Seat allotted"], ["report", "Reported at the college"]] },
  };
  const trackFields = body => BODIES[body].steps.flatMap(([id, label]) => [
    { id: id + "-by", label: "Deadline: " + label, type: "date" }, { id: id + "-on", label: "Done on: " + label, type: "date" }]);
  // Which bodies to show: those linked to followed exams, then "other". With nothing followed, all of them.
  function bodiesFor(follows) {
    const f = new Set(follows || []);
    const hit = Object.keys(BODIES).filter(b => BODIES[b].exams.some(id => f.has(id)));
    return hit.length ? [...hit, "other"] : Object.keys(BODIES);
  }
  // Next step not done, with its deadline. values: the body's K.mine values.
  function nextStep(body, values, today) {
    for (const [id, label] of BODIES[body].steps) if (!isD(values[id + "-on"])) {
      const by = isD(values[id + "-by"]) ? values[id + "-by"] : "";
      return { id, label, by, late: !!by && by < today };
    }
    return null;
  }
  // Reminders for every deadline from today on, not yet done.
  function trackReminders(K, body, values, today) {
    return BODIES[body].steps.filter(([id]) => isD(values[id + "-by"]) && values[id + "-by"] >= today && !isD(values[id + "-on"]))
      .map(([id, label]) => K.ics.reminder({ id: `adm-${body}-${id}`, day: values[id + "-by"], title: `${BODIES[body].name.split(" (")[0]}: ${label} (deadline)`,
        note: "Deadline you typed in Deadline Dost. Check the official schedule.", alarms: ["-PT3H", "PT9H"] })).filter(Boolean);
  }
  const REFUND_ALARMS = ["-P6DT15H", "-P1DT15H", "PT9H"], ROUND_ALARMS = ["-PT3H", "PT9H"];
  // Freeze / float / slide flow (146). a: answers. Returns { ask: question key } or { end: [fact keys] }.
  function ffsStep(a) {
    if (a.body === "josaa") {
      if (!a.last) return { ask: "last" };
      if (a.last === "yes") return { end: ["josaa.last", "josaa.freeze"] };
      if (!a.first) return { ask: "first" };
      if (a.first === "yes") return { end: ["josaa.first", "josaa.freeze"] };
      if (!a.want) return { ask: "want" };
      return { end: [{ stay: "josaa.freeze", any: "josaa.float", same: "josaa.slide" }[a.want] || "josaa.must", "josaa.must", "josaa.replace", "josaa.change"] };
    }
    if (a.body === "mcc") {
      if (!a.round) return { ask: "round" };
      if (a.round === "3") return { end: ["mcc.r3", "mcc.upgrade"] };
      if (a.round === "stray") return { end: ["mcc.stray"] };
      if (!a.up) return { ask: "up" };
      return { end: [a.up === "yes" ? "mcc.float" : "mcc.freeze", "mcc.upload", a.round === "1" ? "mcc.r1" : "mcc.r2", "mcc.upgrade"] };
    }
    return { ask: "body" };
  }
  const factAt = path => path.split(".").reduce((o, k) => o && o[k], FACTS);

  const pub = { facts: FACTS, src: SRC, MAX, choicesText, listOf, move, BODIES, trackFields, bodiesFor, nextStep, trackReminders, ffsStep, factAt, REFUND_ALARMS, ROUND_ALARMS };
  self.DD_ADMISSION = pub;

  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("adm." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const K = () => self.DD_KIT;
  const GROUP = T("group", "Counselling & admission");
  const YEAR = { josaa: T("y.josaa", "JoSAA 2026 rules"), mcc: T("y.mcc", "MCC 2026 bulletin"), ugc: T("y.ugc", "UGC policy in force from 2024-25") };
  const ext = (url, text) => { const u = DD.safeUrl(url); return u ? `<a href="${E(u)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : E(text); };
  // A Reported fact: the value, then "Reported · <whose rules> · Source". DD.fact would hide it, as it shows Official only.
  function R(f, who, show) {
    if (!f || f.v == null) return DD.fact(null);
    if (f.st === "o") return DD.fact(f, show);
    const v = show ? show(f.v) : E(f.v);
    return `${v} <span class="meta">${DD.stTag(f.st)} ${E(who)} · ${ext(f.src, T("source", "Source"))}</span>`;
  }
  const RF = path => { const [b] = path.split("."); return R(factAt(path), YEAR[b]); };
  const p = s => `<p>${s}</p>`;
  const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
  const checked = () => `<p class="meta">${E(T("checked", "Read in the official documents on {d}. These are last year's rules: check this year's notice before you act. This is not legal or financial advice.", { d: DD.fmt(CK) }))}</p>`;
  const gate = f => { const k = K(); return !!(k && k.gate && k.gate(f)); };
  const guideLink = (id, text, flag) => (!flag || gate(flag)) ? ` <a href="#guide/${E(id)}">${E(text)}</a>` : "";
  const bodyName = b => T("body." + b, BODIES[b].name);

  /* ---------- 144 counselling status tracker ---------- */
  const tracks = {};
  const track = b => { const k = K(); if (!k || !k.mine) return null; if (!tracks[b]) tracks[b] = k.mine({ id: "adm-track-" + b, key: "ea-adm-track-" + b, fields: trackFields(b) }); return tracks[b]; };
  DD.section("guide", {
    id: "adm-track", group: GROUP, order: 40, gated: "f144",
    title: "🗂️ " + T("tr.title", "My counselling steps"),
    html() {
      const k = K(); if (!k) return `<p class="meta">${E(T("loading", "Loading…"))}</p>`;
      const intro = p(E(T("tr.intro", "Tick off each counselling step as you finish it, with the deadline beside it. Copy each deadline from the official schedule for your round.")))
        + `<p class="meta">🔒 ${E(T("tr.private", "Off until you turn it on. Saved on this phone only, never sent. Never type passwords or OTPs here."))}</p>`;
      return intro + bodiesFor(DD.follows()).map(b => {
        const S = track(b); if (!S) return "";
        const head = `<h3>${E(bodyName(b))}</h3>${BODIES[b].url ? `<p class="meta">${ext(BODIES[b].url, T("tr.site", "Official site"))}</p>` : ""}`;
        if (!S.on()) return head + `<p><button class="btn" id="adm-on-${E(b)}" data-dd="kit-mine-on" data-kit-store="adm-track-${E(b)}">${E(T("tr.on", "Track my steps on this phone"))}</button></p>`;
        const v = S.values(), nx = nextStep(b, v, DD.TODAY);
        const next = !nx ? `<p><b>✓ ${E(T("tr.alldone", "All steps marked done."))}</b></p>`
          : `<p><b>${E(T("tr.next", "Next step:"))}</b> ${E(T("st." + b + "." + nx.id, nx.label))}${nx.by ? ` · ${E(nx.late ? T("tr.late", "deadline passed ({d})", { d: DD.fmt(nx.by) }) : T("tr.by", "by {d} ({n} days left)", { d: DD.fmt(nx.by), n: DD.days(nx.by) }))}` : ""}</p>`;
        const rows = BODIES[b].steps.map(([id, label]) => {
          const done = isD(v[id + "-on"]), pre = `kit-f-adm-track-${b}-`;
          const inp = (f, l) => `<label class="meta" for="${E(pre + f)}">${E(l)}</label> <input type="date" id="${E(pre + f)}" data-kit-store="adm-track-${E(b)}" data-kit-field="${E(f)}" data-adm-redraw="1" value="${E(v[f] || "")}">`;
          return `<li>${done ? "✓ " : ""}<b>${E(T("st." + b + "." + id, label))}</b><br>${inp(id + "-by", T("tr.dl", "Deadline"))} ${inp(id + "-on", T("tr.done", "Done on"))}</li>`;
        }).join("");
        return head + next + `<ol>${rows}</ol>
          <p class="noprint"><button class="btn" data-dd="adm-track-ics" data-b="${E(b)}">📅 ${E(T("tr.ics", "Add my deadlines to my calendar"))}</button>
          <button class="btn" data-dd="kit-mine-clear" data-kit-store="adm-track-${E(b)}">${E(T("tr.clear", "Delete and stop saving"))}</button></p>`;
      }).join("") + `<p class="meta">${E(T("tr.how", "Deadlines matter. For example, in JoSAA:"))} ${RF("josaa.miss")}</p>` + checked();
    },
    after(root) { redrawOnChange(root); },
  });
  // The kit saves dated fields as you type (a document listener). Redraw after it, so the "next step" line updates.
  function redrawOnChange(root) {
    root.querySelectorAll("[data-adm-redraw]").forEach(el => el.addEventListener("change", () => setTimeout(() => DD.render("#" + (el.id || "")), 0)));
  }
  DD.on("adm-track-ics", el => {
    const b = el.getAttribute("data-b"), S = BODIES[b] && track(b), k = K(); if (!S || !k) return;
    const list = trackReminders(k, b, S.values(), DD.TODAY);
    if (!list.length) { DD.toast(T("tr.none", "Type at least one deadline from today on first.")); return; }
    k.ics.download(list, "counselling-" + b + ".ics");
  });

  /* ---------- 145 choice-list builder ---------- */
  let mem = []; // used until the student turns saving on (memory only, lost when the app closes)
  let showText = false;
  const choiceFields = () => { const f = []; for (let i = 1; i <= MAX; i++) f.push({ id: "c" + i, label: "Choice " + i, max: 160 }, { id: "n" + i, label: "Note for choice " + i, max: 120 }); return f; };
  let choiceStore = null;
  const CS = () => { const k = K(); if (!k || !k.mine) return null; if (!choiceStore) choiceStore = k.mine({ id: "adm-choices", key: "ea-adm-choices", fields: choiceFields() }); return choiceStore; };
  const getList = () => { const S = CS(); return S && S.on() ? listOf(S.values()) : mem.slice(); };
  // Writes only the slots that changed (each K.mine set is one small write).
  function putList(list) {
    const S = CS();
    if (!S || !S.on()) { mem = list.slice(0, MAX); return; }
    const old = listOf(S.values());
    for (let i = 0; i < Math.max(old.length, list.length) && i < MAX; i++) {
      const a = old[i] || { c: "", n: "" }, b = list[i] || { c: "", n: "" };
      if (a.c !== b.c) S.set("c" + (i + 1), b.c); if (a.n !== b.n) S.set("n" + (i + 1), b.n);
    }
  }
  // Called by the predictor (Study tab): adds one line. Never saves unless the student has turned saving on.
  function addChoice(text) {
    const c = String(text == null ? "" : text).replace(/[\r\n]+/g, " ").trim().slice(0, 160);
    if (!c) return "empty";
    const list = getList();
    if (list.length >= MAX) return "full";
    if (list.some(x => x.c === c)) return "dup";
    putList([...list, { c, n: "" }]);
    const S = CS(); return S && S.on() ? "saved" : "memory";
  }
  pub.addChoice = addChoice;
  DD.section("guide", {
    id: "adm-choices", group: GROUP, order: 41, gated: "f145",
    title: "📝 " + T("ch.title", "My choice list (draft)"),
    html() {
      const S = CS(); if (!S) return `<p class="meta">${E(T("loading", "Loading…"))}</p>`;
      const on = S.on(), list = getList();
      const rows = list.map((x, i) => `<li><input id="adm-ch-c-${i}" data-i="${i}" data-adm-ch="c" maxlength="160" value="${E(x.c)}" aria-label="${E(T("ch.name", "Choice {n}", { n: i + 1 }))}">
        <input id="adm-ch-n-${i}" data-i="${i}" data-adm-ch="n" maxlength="120" value="${E(x.n)}" placeholder="${E(T("ch.noteph", "Note (optional)"))}" aria-label="${E(T("ch.note", "Note for choice {n}", { n: i + 1 }))}">
        <button class="btn" data-dd="adm-ch-up" data-i="${i}" aria-label="${E(T("ch.up", "Move choice {n} up", { n: i + 1 }))}"${i ? "" : " disabled"}>↑</button>
        <button class="btn" data-dd="adm-ch-down" data-i="${i}" aria-label="${E(T("ch.down", "Move choice {n} down", { n: i + 1 }))}"${i < list.length - 1 ? "" : " disabled"}>↓</button>
        <button class="btn" data-dd="adm-ch-del" data-i="${i}" aria-label="${E(T("ch.del", "Remove choice {n}", { n: i + 1 }))}">✕</button></li>`).join("");
      return p(E(T("ch.intro", "Draft your choice order here, then type it into the official portal yourself. This list is never sent to any portal.")))
        + `<p class="meta">🔒 ${on ? E(T("ch.on", "Saved on this phone only. Never sent anywhere.")) : E(T("ch.off", "Not saved: the list is lost when you close the app, unless you turn saving on."))}</p>`
        + `<p><label for="adm-ch-new">${E(T("ch.add", "College and course"))}</label><br><input id="adm-ch-new" maxlength="160" autocomplete="off" placeholder="${E(T("ch.addph", "e.g. NIT Trichy, Computer Science"))}">
          <button class="btn pri" data-dd="adm-ch-add">${E(T("ch.addbtn", "Add"))}</button></p>`
        + (list.length ? `<ol>${rows}</ol>` : `<p class="meta">${E(T("ch.empty", "No choices yet. Add them here, or from the college predictor in the Study tab."))}</p>`)
        + `<p class="meta">${E(T("ch.max", "Up to {n} choices.", { n: MAX }))}</p>`
        + `<p class="noprint"><button class="btn" data-dd="adm-ch-copy"${list.length ? "" : " disabled"}>📋 ${E(T("ch.copy", "Copy as text"))}</button>
          <button class="btn" data-dd="adm-ch-show"${list.length ? "" : " disabled"}>${E(showText ? T("ch.hide", "Hide text") : T("ch.show", "Show as text"))}</button>
          ${on ? `<button class="btn" data-dd="adm-ch-stop">${E(T("ch.stop", "Delete and stop saving"))}</button>` : `<button class="btn" id="adm-ch-save" data-dd="adm-ch-save">${E(T("ch.save", "Save on this phone"))}</button>`}</p>`
        + (showText && list.length ? `<p><textarea id="adm-ch-text" rows="8" readonly aria-label="${E(T("ch.textlabel", "Your choice list as text"))}">${E(choicesText(list))}</textarea></p>` : "")
        + `<p class="meta">${E(T("ch.josaa", "Before you lock, check every line against the official list on the portal."))} ${RF("josaa.replace")}</p>` + checked();
    },
    after(root) {
      root.querySelectorAll("[data-adm-ch]").forEach(el => el.addEventListener("change", () => {
        const i = Number(el.getAttribute("data-i")), list = getList(); if (!list[i]) return;
        const f = el.getAttribute("data-adm-ch"), v = el.value.replace(/[\r\n]+/g, " ").slice(0, f === "c" ? 160 : 120);
        if (f === "c" && !v.trim()) { list.splice(i, 1); putList(list); DD.render(); return; }
        list[i] = Object.assign({}, list[i], { [f]: v }); putList(list);
      }));
      const nw = root.querySelector("#adm-ch-new");
      if (nw) nw.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); addFromBox(); } });
    },
  });
  function addFromBox() {
    const el = typeof document !== "undefined" && document.getElementById("adm-ch-new"); if (!el) return;
    const r = addChoice(el.value);
    if (r === "full") DD.toast(T("ch.full", "The list is full."));
    else if (r === "dup") DD.toast(T("ch.dup", "That choice is already in the list."));
    else if (r !== "empty") { el.value = ""; DD.render("#adm-ch-new"); }
  }
  DD.on("adm-ch-add", addFromBox);
  const shift = d => el => { const i = Number(el.getAttribute("data-i")); putList(move(getList(), i, d)); DD.render(); };
  DD.on("adm-ch-up", shift(-1));
  DD.on("adm-ch-down", shift(1));
  DD.on("adm-ch-del", el => { const i = Number(el.getAttribute("data-i")), list = getList(); if (!list[i]) return; list.splice(i, 1); putList(list); DD.render(); });
  DD.on("adm-ch-show", () => { showText = !showText; DD.render(); });
  DD.on("adm-ch-copy", () => {
    const txt = choicesText(getList()); if (!txt) return;
    const done = () => DD.toast(T("ch.copied", "Copied. Paste it into your notes, then type it into the official portal."));
    const fail = () => { showText = true; DD.render(); DD.toast(T("ch.nocopy", "Couldn't copy here. Select the text below and copy it.")); };
    try { if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fail); else fail(); } catch (e) { fail(); }
  });
  DD.on("adm-ch-save", () => { const S = CS(); if (!S) return; const list = mem.slice(); S.start(); putList(list); mem = []; DD.toast(T("ch.saved", "Saved on this phone only.")); DD.render(); });
  DD.on("adm-ch-stop", () => {
    const S = CS(); if (!S) return;
    if (typeof confirm === "function" && !confirm(T("ch.ask", "Delete your saved choice list from this phone? This can't be undone."))) return;
    S.clear(); mem = []; showText = false; DD.toast(T("ch.deleted", "Deleted from this phone.")); DD.render();
  });

  /* ---------- 146 freeze, float or slide: step by step ---------- */
  let ffs = {};
  const Q = {
    body: [T("q.body", "Which counselling is your seat from?"), [["josaa", T("a.josaa", "JoSAA (IITs, NITs, IIITs, GFTIs)")], ["mcc", T("a.mcc", "MCC (NEET UG, All India Quota)")]]],
    last: [T("q.last", "Is this the last round of JoSAA?"), [["yes", T("a.yes", "Yes")], ["no", T("a.no", "No")]]],
    first: [T("q.first", "Is the seat you got your first choice?"), [["yes", T("a.yes", "Yes")], ["no", T("a.no", "No")]]],
    want: [T("q.want", "If a seat higher on your list opened in a later round, what would you want?"), [["stay", T("a.stay", "Keep this seat and stop here")], ["any", T("a.any", "A higher choice at any institute")], ["same", T("a.same", "A higher choice only at this same institute")]]],
    round: [T("q.round", "Which MCC round is the seat from?"), [["1", T("a.r1", "Round 1")], ["2", T("a.r2", "Round 2")], ["3", T("a.r3", "Round 3")], ["stray", T("a.stray", "Stray vacancy round")]]],
    up: [T("q.up", "Do you want to try for an upgrade in the next round?"), [["no", T("a.upno", "No, I'm happy with this seat")], ["yes", T("a.upyes", "Yes")]]],
  };
  DD.section("guide", {
    id: "adm-ffs", group: GROUP, order: 42,
    title: "🔁 " + T("ffs.title", "Freeze, float or slide: step by step"),
    html() {
      const s = ffs.body ? ffsStep(ffs) : { ask: "body" };
      const done = Object.keys(ffs).filter(k => Q[k]).map(k => `<li>${E(Q[k][0])} <b>${E((Q[k][1].find(o => o[0] === ffs[k]) || [0, ""])[1])}</b></li>`).join("");
      let body;
      if (s.ask) body = `<fieldset style="border:0;padding:0"><legend><b>${E(Q[s.ask][0])}</b></legend>${Q[s.ask][1].map(([v, l]) => `<button class="btn" data-dd="adm-ffs" data-q="${E(s.ask)}" data-v="${E(v)}">${E(l)}</button>`).join(" ")}</fieldset>`;
      else body = `<h3>${E(T("ffs.means", "What this option means"))}</h3>${ul(s.end.map(RF))}
        <p class="meta">${E(T("ffs.yours", "This explains the rules; the choice is yours. Read your round's rules on the official site before you decide."))}</p>`;
      const steps = ffs.body ? `<p class="meta">${E(T("ffs.steps", "Whatever you choose, finish every step of your round in time:"))}</p>${ffs.body === "josaa" ? R(FACTS.josaa.steps, YEAR.josaa, v => ul(v.map(E))) + p(RF("josaa.miss")) : R(FACTS.mcc.steps, YEAR.mcc, v => ul(v.map(E)))}` : "";
      return p(E(T("ffs.intro", "Answer a few questions about your seat. At the end you'll see what each option means under that body's rules. Nothing is saved.")))
        + (done ? `<ul class="meta">${done}</ul>` : "") + body
        + (Object.keys(ffs).length ? `<p><button class="btn" data-dd="adm-ffs-reset">${E(T("ffs.reset", "Start again"))}</button></p>` : "")
        + steps + `<p class="meta">${ext(SRC.josaaBr, T("l.josaa", "JoSAA Business Rules 2026 (PDF)"))} · ${ext(SRC.mccBul, T("l.mcc", "MCC NEET-UG Counselling 2026 bulletin (PDF)"))}</p>` + checked();
    },
  });
  DD.on("adm-ffs", el => { const q = el.getAttribute("data-q"), v = el.getAttribute("data-v"); if (Q[q] && Q[q][1].some(o => o[0] === v)) { ffs = q === "body" ? { body: v } : Object.assign({}, ffs, { [q]: v }); DD.render(); } });
  DD.on("adm-ffs-reset", () => { ffs = {}; DD.render(); });

  /* ---------- 147 reporting-day pack ---------- */
  let packBody = "nit";
  const PACKS = {
    nit: [T("pk.nit", "JoSAA: NITs, IIITs and GFTIs"), "docsNit", "josaa"],
    iit: [T("pk.iit", "JoSAA: IITs and IISc"), "docsIit", "josaa"],
    mcc: [T("pk.mcc", "MCC (NEET UG)"), "docs", "mcc"],
  };
  const packList = b => {
    const k = K(); if (!k || !k.ticks) return null;
    const [title, field, body] = PACKS[b], items = FACTS[body][field].v.map((label, i) => ({ id: "d" + (i + 1), label }));
    if (b === "mcc") items.push({ id: "photos", label: T("pk.photos", "{n} passport-size photos, the same as on your application form", { n: FACTS.mcc.photos.v }) });
    return k.ticks({ id: "adm-pack-" + b, key: "ea-adm-pack-" + b, title, items, print: true });
  };
  DD.section("guide", {
    id: "adm-pack", group: GROUP, order: 43,
    title: "🎒 " + T("pk.title", "Reporting-day pack"),
    html() {
      const L = packList(packBody); if (!L) return `<p class="meta">${E(T("loading", "Loading…"))}</p>`;
      const [, field, body] = PACKS[packBody];
      const pick = Object.entries(PACKS).map(([k, v]) => `<button class="btn${k === packBody ? " on" : ""}" data-dd="adm-pack" data-b="${E(k)}" aria-pressed="${k === packBody}">${E(v[0])}</button>`).join(" ");
      const extra = packBody === "mcc"
        ? p(RF("mcc.copies")) + p(RF("mcc.originals")) + p(RF("mcc.time"))
        : p(`${E(T("pk.copies", "Number of photocopies: the JoSAA rules don't give one. Follow your institute's own reporting letter."))}`) + p(RF("josaa.translate")) + p(RF("josaa.letter")) + p(RF(packBody === "iit" ? "josaa.reportIit" : "josaa.reportNit"));
      return p(E(T("pk.intro", "Originals to carry when you report, from the counselling body's own list. Tick them as you pack, and print the list if you like.")))
        + `<p>${pick}</p>`
        + `<p class="meta">${DD.stTag("r")} ${E(YEAR[body])} · ${ext(FACTS[body][field].src, T("source", "Source"))}</p>`
        + L.html() + extra
        + `<p class="meta">${E(T("pk.own", "Also worth keeping with you (our suggestion, not on the official list): your fee payment receipts and a copy of every page you submitted online."))}</p>` + checked();
    },
  });
  DD.on("adm-pack", el => { const b = el.getAttribute("data-b"); if (PACKS[b]) { packBody = b; DD.render(); } });

  /* ---------- 152 spot, special and stray rounds ---------- */
  const reminderForm = (pre, title) => `<p><label for="${pre}-day">${E(T("rem.day", "Date (from the official schedule)"))}</label><br><input type="date" id="${pre}-day" min="${E(DD.TODAY)}">
    <br><label for="${pre}-what">${E(T("rem.what", "What it is for"))}</label><br><input id="${pre}-what" maxlength="80" value="${E(title)}"></p>
    <p class="noprint"><button class="btn" data-dd="adm-rem" data-pre="${pre}">📅 ${E(T("rem.add", "Add a reminder to my calendar"))}</button></p>
    <p class="meta">${E(T("rem.note", "The reminder file is made on this phone. Nothing is saved or sent."))}</p>`;
  DD.section("guide", {
    id: "adm-rounds", group: GROUP, order: 44,
    title: "⏰ " + T("rd.title", "Spot, special and stray rounds"),
    html() {
      return p(E(T("rd.intro", "Late rounds fill seats left empty after the main rounds. They are short and easy to miss, and their rules are strict.")))
        + `<h3>${E(T("rd.josaa", "JoSAA and CSAB"))}</h3>` + p(RF("josaa.noSpot")) + p(RF("josaa.agent")) + `<p>${ext(SRC.csab, T("rd.csab", "CSAB official site"))}</p>`
        + `<h3>${E(T("rd.mcc", "MCC (NEET UG)"))}</h3>` + p(RF("mcc.stray")) + `<p>${ext(SRC.mcc, T("rd.mccsite", "MCC UG counselling page"))}</p>`
        + `<h3>${E(T("rd.other", "State and university counselling"))}</h3>` + p(E(T("rd.other.p", "Each state and university announces its own extra rounds. Check its official site.")))
        + `<h3>${E(T("rd.rem", "Set a reminder"))}</h3>` + p(E(T("rd.rem.p", "When the official site gives the date for a round's registration or choice filling, add it here. You get an alarm at 9 pm the evening before and 9 am on the day.")))
        + reminderForm("adm-rd", T("rd.default", "Counselling round: registration")) + checked();
    },
  });
  DD.on("adm-rem", el => {
    const pre = el.getAttribute("data-pre"), k = K(); if (!k || (pre !== "adm-rd" && pre !== "adm-ref") || typeof document === "undefined") return;
    const day = (document.getElementById(pre + "-day") || {}).value, what = String((document.getElementById(pre + "-what") || {}).value || "").trim();
    if (!isD(day) || day < DD.TODAY) { DD.toast(T("rem.bad", "Choose a date from today on.")); return; }
    const ev = k.ics.reminder({ id: pre + "-rem", day, title: what || T("rem.title", "Counselling deadline"), note: "Date you typed in Deadline Dost. Check the official notice.", alarms: pre === "adm-ref" ? REFUND_ALARMS : ROUND_ALARMS });
    if (ev) k.ics.download([ev], pre === "adm-ref" ? "refund-deadline.ics" : "counselling-round.ics");
  });

  /* ---------- 124 cancellation refund card ---------- */
  DD.section("guide", {
    id: "adm-refund", group: GROUP, order: 45, gated: "f124",
    title: "💸 " + T("rf.title", "Leaving a college: getting your fees back"),
    html() {
      const table = R(FACTS.ugc.later, YEAR.ugc, v => `<table class="cutt"><thead><tr><th scope="col">${E(T("rf.pct", "Refund"))}</th><th scope="col">${E(T("rf.when", "When the college gets your withdrawal notice"))}</th></tr></thead><tbody>${v.map(([a, b]) => `<tr><td>${E(a)}</td><td>${E(b)}</td></tr>`).join("")}</tbody></table>`);
      return p(E(T("rf.intro", "If you take a seat and pay fees, then leave for another college, UGC has rules on giving the fees back. Your college's prospectus and the current UGC notice decide your case.")))
        + `<h3>${E(T("rf.ugc", "UGC's fee refund rules"))}</h3>` + ul([RF("ugc.inForce"), RF("ugc.full"), RF("ugc.who")])
        + p(RF("ugc.laterWhen")) + table + ul([RF("ugc.cut"), RF("ugc.deposit"), RF("ugc.days"), RF("ugc.originals"), RF("ugc.grievance")])
        + p(E(T("rf.none", "We found no UGC refund notice for 2026-27 yet, and AICTE's own refund dates are not on file. Ask your college for its refund deadline in writing.")))
        + `<h3>${E(T("rf.counsel", "Counselling fees are separate"))}</h3>` + ul([RF("josaa.withdraw"), RF("mcc.deposit")])
        + `<h3>${E(T("rf.steps", "What to do"))}</h3>` + `<ol>${[
          T("rf.s1", "Find your college's refund deadline in its prospectus or on its website."),
          T("rf.s2", "Apply for the refund in writing, before that deadline. Keep a copy and the date you sent it."),
          T("rf.s3", "Ask for your original certificates back if the college has them."),
          T("rf.s4", "If the refund doesn't come, use the college's grievance process, and then UGC's."),
        ].map(s => `<li>${E(s)}</li>`).join("")}</ol>`
        + `<h3>${E(T("rf.rem", "Remind me of my refund deadline"))}</h3>` + p(E(T("rf.rem.p", "Alarms at 9 am 7 days before, 2 days before, and on the day.")))
        + reminderForm("adm-ref", T("rf.default", "Last day to apply for a fee refund"))
        + guideLink("adm-leave", T("rf.leave", "Leaving one seat for another: the steps"), "f148")
        + checked();
    },
  });

  /* ---------- 148 leaving one seat for another ---------- */
  DD.section("guide", {
    id: "adm-leave", group: GROUP, order: 46, gated: "f148",
    title: "↪️ " + T("lv.title", "Leaving one seat for another"),
    html() {
      return p(E(T("lv.intro", "Moving to a better seat is common. Doing the steps in the wrong order can cost you both seats or your fees. These are the rules each body states; your own case depends on your exact dates.")))
        + `<h3>${E(T("lv.same", "Upgrades inside the same counselling"))}</h3>` + p(E(T("lv.same.p", "Within JoSAA or MCC, a better seat from a later round replaces your old one by itself. You don't cancel the old seat yourself.")))
        + ul([RF("josaa.replace"), RF("mcc.upgrade")])
        + `<h3>${E(T("lv.order", "Moving between counselling bodies or colleges: a careful order"))}</h3>` + `<ol>${[
          T("lv.s1", "Check the exact rules of both the seat you hold and the seat you want, for your round, on the official sites."),
          T("lv.s2", "Note every deadline: joining the new seat, withdrawing from the old one, and the old college's refund."),
          T("lv.s3", "Before you give anything up, check in writing that the new seat is really yours and when you must join."),
          T("lv.s4", "Withdraw or resign the old seat only through its official route and within its window."),
          T("lv.s5", "Ask the old college for your fees back in writing, and get your original certificates back."),
        ].map(s => `<li>${E(s)}</li>`).join("")}</ol>`
        + `<h3>${E(T("lv.josaa", "JoSAA rules to know"))}</h3>` + ul([RF("josaa.withdraw"), RF("josaa.exit"), RF("josaa.round5"), RF("josaa.iitNext")])
        + `<h3>${E(T("lv.mcc", "MCC rules to know"))}</h3>` + ul([RF("mcc.r1"), RF("mcc.r2"), RF("mcc.r3"), RF("mcc.originals")])
        + `<h3>${E(T("lv.ugc", "Fees and certificates at the old college"))}</h3>` + ul([RF("ugc.originals"), RF("ugc.days")])
        + guideLink("adm-refund", T("lv.refund", "Fee refund rules and reminder"), "f124")
        + p(E(T("lv.help", "Unsure? Ask the counselling body's helpdesk on its official site before you act.")))
        + checked();
    },
  });
})();
