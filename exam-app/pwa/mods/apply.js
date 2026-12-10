/* Applying for exams (items 59, 60, 61, 62, 63, 64, 67).
   Sheet section "Before you apply" on every non-board exam, plus six guides in "Applying for exams".
   No figures of our own: fees, sizes, marking and mock links come only from self.DD_FACTS (mods/facts-data.js),
   shown through DD.fact. Contract: design/MODULE-CONTRACT.md. MODS group: "boot". */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const t = (k, en, v) => DD.t("ap." + k, en, v);
  const esc = s => DD.esc(String(s == null ? "" : s));
  const CK = "2026-12-09"; // date the links below were opened
  // Official pages opened by hand on CK. Nothing else is linked from the guides.
  const LINK = {
    nta: "https://nta.ac.in",
    ntaMock: "https://nta.ac.in/Quiz",
    aadhaar: "https://uidai.gov.in/en/updating-data-on-aadhaar",
  };
  const link = (u, label) => { const s = DD.safeUrl(u); return s ? `<a href="${esc(s)}" target="_blank" rel="noopener">${esc(label)} ↗</a>` : ""; };
  const ul = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
  const li = list => ul(list.map(([k, en]) => esc(t(k, en))));
  const guideLink = (id, label) => `<a href="#guide/${esc(id)}">${esc(label)} →</a>`;
  const checked = () => `<p class="meta">${esc(t("checked", "Links checked on"))} ${esc(DD.fmt(CK))}. ${esc(t("rules", "Rules change every year. The official notice for your exam always wins."))}</p>`;
  const isNTA = x => /^NTA\b/.test(String(x.by || ""));
  const officialHost = (u, x) => {
    try {
      const bare = s => s.replace(/^www\./, ""), h = bare(new URL(u).hostname), own = DD.safeUrl(x.u) ? bare(new URL(x.u).hostname) : "";
      return /(\.gov\.in|\.nic\.in|\.ac\.in)$/.test(h) || h === "nta.ac.in" || (own && h === own);
    } catch { return false; }
  };

  // ---- Per-exam facts (from the facts agent), each leaf {v, st, src, ck} ----
  const LABEL = {
    gen: ["f.gen", "General"], obc: ["f.obc", "OBC-NCL"], ews: ["f.ews", "EWS"], sc: ["f.sc", "SC"], st: ["f.st", "ST"],
    pwd: ["f.pwd", "PwD"], female: ["f.female", "Female"], note: ["f.note", "Note"],
    kbMin: ["f.kbMin", "Photo size, at least (KB)"], kbMax: ["f.kbMax", "Photo size, at most (KB)"],
    w: ["f.w", "Photo width"], h: ["f.h", "Photo height"], fmt: ["f.fmt", "File type"], bg: ["f.bg", "Background"],
    sigKbMin: ["f.sigKbMin", "Signature size, at least (KB)"], sigKbMax: ["f.sigKbMax", "Signature size, at most (KB)"],
    sigW: ["f.sigW", "Signature width"], sigH: ["f.sigH", "Signature height"],
    correct: ["f.correct", "Correct answer"], wrong: ["f.wrong", "Wrong answer"], unanswered: ["f.unanswered", "Not answered"],
    text: ["f.text", "Details"], stream: ["f.stream", "Subjects"], minPct: ["f.minPct", "Minimum marks (%)"],
    ageMin: ["f.ageMin", "Minimum age"], ageMax: ["f.ageMax", "Maximum age"], attempts: ["f.attempts", "Attempts allowed"],
  };
  // A fact has a string status and a "v" key. (A fee group also has an "st" key: Scheduled Tribe.)
  const isFact = o => !!o && typeof o === "object" && !Array.isArray(o) && typeof o.st === "string" && "v" in o;
  const show = v => esc(typeof v === "number" ? v.toLocaleString("en-IN") : v);
  const money = v => esc(typeof v === "number" ? "₹" + v.toLocaleString("en-IN") : v);
  // Rows for one group (fee, photo, marking, elig): only facts that have a value.
  function rows(group, fmtFn) {
    if (!group || typeof group !== "object") return [];
    const out = [];
    if (isFact(group)) { if (group.v != null && group.v !== "") out.push(DD.fact(group, show)); return out; }
    for (const [k, f] of Object.entries(group)) {
      if (!isFact(f) || f.v == null || f.v === "") continue;
      const lab = LABEL[k] ? t(LABEL[k][0], LABEL[k][1]) : k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]/g, " ").replace(/^./, c => c.toUpperCase());
      out.push(`<b>${esc(lab)}:</b> ${DD.fact(f, k === "note" ? show : fmtFn)}`);
    }
    return out;
  }
  function factsHtml(x) {
    try {
      const F = (self.DD_FACTS || {})[x.id];
      if (!F || typeof F !== "object") return `<p class="meta">${esc(t("nofacts", "Fee, upload sizes and marking for this exam are not on file yet. Check the official notice."))}</p>`;
      const parts = [
        ["fee", t("h.fee", "Application fee"), money],
        ["photo", t("h.photo", "Photo and signature"), show],
        ["marking", t("h.marking", "Marking"), show],
        ["elig", t("h.elig", "Eligibility details"), show],
      ].map(([k, h, fn]) => { const r = rows(F[k], fn); return r.length ? `<h4>${esc(h)}</h4>${ul(r)}` : ""; }).join("");
      return parts || `<p class="meta">${esc(t("nofacts", "Fee, upload sizes and marking for this exam are not on file yet. Check the official notice."))}</p>`;
    } catch (e) { return ""; }
  }
  function mockHtml(x) {
    try {
      const m = ((self.DD_FACTS || {})[x.id] || {}).mock;
      if (isFact(m) && m.st === "o" && DD.safeUrl(m.v) && officialHost(m.v, x))
        return `<p>🧪 ${link(m.v, t("mock", "Official mock test"))}</p>`;
    } catch (e) { /* fall through */ }
    if (isNTA(x)) return `<p>🧪 ${link(LINK.ntaMock, t("mock.nta", "NTA practice tests"))} <span class="meta">${esc(t("mock.nta2", "(choose your exam if it is listed)"))}</span></p>`;
    return "";
  }

  // ---- 1. Exam sheet: Before you apply ----
  DD.section("sheet", {
    id: "apply-before",
    title: t("title", "📝 Before you apply"),
    order: 10,
    html(ctx) {
      const x = ctx && ctx.x;
      if (!x || x.c === "brd") return "";
      const site = DD.safeUrl(x.u);
      return `
        <p>${site ? `${esc(t("apply.on", "Apply only on the official website:"))} ${link(site, site.replace("https://", ""))}` : esc(t("apply.nosite", "Apply only on the official website named in the notice. Never pay an agent to fill the form."))}</p>
        <h4>${esc(t("ready.h", "Have ready"))}</h4>
        ${li([
          ["ready.photo", "A recent photo (size and format as the notice says)"],
          ["ready.sign", "Your signature on white paper, scanned"],
          ["ready.id", "A photo ID (the notice lists which ones count)"],
          ["ready.c10", "Class 10 certificate, for your name and date of birth"],
          ["ready.cat", "Category certificate, only if you claim a category"],
        ])}
        <h4>${esc(t("mist.h", "Common mistakes"))}</h4>
        ${li([
          ["mist.name", "Name and date of birth not exactly as on the Class 10 certificate. Keep Aadhaar and other IDs the same; fix any mismatch before you apply."],
          ["mist.cat", "Wrong category certificate format: central (Government of India) and state formats are different. Use the one the notice asks for."],
          ["mist.city", "Exam cities picked in a hurry. Choose cities you can really reach on the day."],
          ["mist.preview", "Paying before checking the preview. Read every field before you pay."],
          ["mist.proof", "Not saving proof. Download and keep the confirmation page and fee receipt."],
          ["mist.corr", "Missing the correction window. Watch for it if you need to fix something."],
        ])}
        ${factsHtml(x)}
        ${mockHtml(x)}
        <p class="meta">${guideLink("ap-mistakes", t("more", "Full guide: form mistakes"))} · ${guideLink("ap-namematch", t("more.name", "Name and date of birth"))} · ${guideLink("ap-category", t("more.cat", "Category certificates"))}</p>`;
    },
  });

  // ---- 2. Guides: Applying for exams ----
  const G = "Applying for exams";
  const guide = (id, title, order, body) => DD.section("guide", { id, title, group: G, order, html: () => body() + checked() });

  guide("ap-mistakes", t("g.mistakes", "Form mistakes to avoid"), 30, () => `
    <p>${esc(t("g.mistakes.p", "Most problems come from small slips. Go slowly and check each step."))}</p>
    ${li([
      ["g.m1", "Use only the official website. Check the address before you type anything."],
      ["g.m2", "Use your own phone number and email. Results and admit cards are sent there."],
      ["g.m3", "Write your name and date of birth exactly as on your Class 10 certificate."],
      ["g.m4", "Claim a category only if you have the certificate in the format the notice asks for."],
      ["g.m5", "Upload a clear photo and signature in the size and format the notice gives."],
      ["g.m6", "Read the preview page fully before you pay."],
      ["g.m7", "Do not pay twice. If payment fails, check the payment status on the site first."],
      ["g.m8", "Save the confirmation page and fee receipt."],
      ["g.m9", "If you find a mistake later, use the correction window. It is short, so watch for it."],
    ])}
    <p>${link(LINK.nta, t("src.nta", "National Testing Agency"))} <span class="meta">${esc(t("src.nta2", "(read your exam's Information Bulletin)"))}</span></p>`);

  guide("ap-namematch", t("g.name", "Name and date of birth must match"), 31, () => `
    <p>${esc(t("g.name.p", "Many exam bodies ask for your name and date of birth as on your Class 10 certificate. Your notice says which document counts. A mismatch can cause trouble at the exam centre, in counselling or at admission."))}</p>
    ${li([
      ["g.n1", "Copy the spelling from the Class 10 certificate, letter by letter."],
      ["g.n2", "Check the order of first name and surname, and any initials."],
      ["g.n3", "Check the date of birth: day, month and year."],
      ["g.n4", "Check Aadhaar and your photo ID show the same name and date of birth."],
      ["g.n5", "If something differs, fix it before you apply. Aadhaar changes are made through UIDAI."],
    ])}
    <p>${link(LINK.aadhaar, t("src.uidai", "UIDAI: updating Aadhaar details"))}</p>`);

  guide("ap-category", t("g.cat", "Category certificates (SC, ST, OBC-NCL, EWS, PwD)"), 32, () => `
    <p>${esc(t("g.cat.p", "If you claim a category, you need a certificate in the right format. This is checked again at counselling and admission."))}</p>
    ${li([
      ["g.c1", "Central exams usually ask for the Government of India (central) format. State exams usually ask for the state format. Read the notice."],
      ["g.c2", "OBC: the central list and your state's list can differ. Check which list your exam's notice uses."],
      ["g.c3", "OBC-NCL and EWS certificates have rules on when they must be issued. Check the notice for the exact dates."],
      ["g.c4", "Get the certificate early. It can take weeks to issue."],
      ["g.c5", "If you are not sure, apply in the category you can prove with a valid certificate."],
    ])}
    <p class="meta">${esc(t("g.cat.rv", "Rules differ by exam and state. Your exam's notice always wins."))}</p>
    <p>${link(LINK.nta, t("src.nta", "National Testing Agency"))} <span class="meta">${esc(t("src.nta2", "(read your exam's Information Bulletin)"))}</span></p>`);

  guide("ap-city", t("g.city", "Choosing your exam city"), 33, () => `
    ${li([
      ["g.ci1", "Pick cities you can actually reach on the exam day, early in the morning."],
      ["g.ci2", "Think about travel time, cost and where you can stay if needed."],
      ["g.ci3", "You may not get your first choice. Make every choice one you can manage."],
      ["g.ci4", "Your exact centre comes on the city slip or admit card. Check it as soon as it is out."],
    ])}
    <p>${link(LINK.nta, t("src.nta", "National Testing Agency"))} <span class="meta">${esc(t("src.nta2", "(read your exam's Information Bulletin)"))}</span></p>`);

  guide("ap-proof", t("g.proof", "Save your proof"), 34, () => `
    <p>${esc(t("g.proof.p", "After you pay, save proof that your form went through."))}</p>
    ${li([
      ["g.p1", "Download the confirmation page as a PDF."],
      ["g.p2", "Save the fee receipt or payment reference."],
      ["g.p3", "Write down your application number and keep your password safe."],
      ["g.p4", "Keep a copy on your phone and one more place, like email or DigiLocker."],
      ["g.p5", "Keep a printout too, for counselling and admission."],
    ])}`);

  guide("ap-mocks", t("g.mocks", "Official mock tests"), 35, () => `
    <p>${esc(t("g.mocks.p", "Exam bodies often give free practice tests that show how the computer test works. Use those first."))}</p>
    ${ul([
      `${link(LINK.ntaMock, t("mock.nta", "NTA practice tests"))} <span class="meta">${esc(t("mock.nta2", "(choose your exam if it is listed)"))}</span>`,
      esc(t("g.mo2", "For other exams, look for a mock test link on the official website (in each exam's details).")),
    ])}
    <p class="meta">${esc(t("g.mo3", "Mock tests are for practice only. They do not predict your score."))}</p>`);
})();
