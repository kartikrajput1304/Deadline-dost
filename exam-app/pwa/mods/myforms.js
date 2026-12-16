/* Deadline Dost: "My forms" (FEATURE-PLAN-2 Phase 5). Guide tab, group "My forms". MODS group: "guide".
   Contract: design/MODULE-CONTRACT.md. Uses the kit (self.DD_KIT), read only inside html(), after() and handlers.
   - 114 Practice form (not gated): dummy fields to learn what each one means. NOTHING is saved or sent: no DD.set,
     no storage, no network; the typed text lives only in the input boxes and is gone on the next redraw.
   - 116 Application numbers (f116), 115 Same on every form (f115), 117 Payment proof (f117): opt-in, on this phone
     only, through K.mine (keys ea-myforms-apps, ea-myforms-same, ea-myforms-pay), each with a delete button.
     Every typed value is screened first: anything that looks like a password, OTP, PIN, card number or UPI ID is
     refused and not saved. Never passwords; never bank account, card or UPI details.
   ⚠ Privacy and money review needed before f115, f116, f117 are switched on (design/REVIEW-LOG.md).
   The pure part (screen, num, luhn) runs without DD so tools/test_myforms.mjs can test it. */
(() => {
  const root = typeof self !== "undefined" ? self : globalThis;

  /* ---------- pure part ---------- */
  // Luhn check (card numbers pass it).
  const luhn = d => { let s = 0, alt = false; for (let i = d.length - 1; i >= 0; i--) { let n = d.charCodeAt(i) - 48; if (alt) { n *= 2; if (n > 9) n -= 9; } s += n; alt = !alt; } return s % 10 === 0; };
  const SECRET_WORDS = /pass\s*-?word|passwd|\bpwd\b|\botp\b|\bm?-?pin\b|\bcvv\b|\bcvc\b|net\s*-?banking|\bifsc\b/i;
  // Screen one typed value. → { ok: true } or { ok: false, why: "secret" | "card" | "upi" | "long" }.
  // 12-digit numbers are allowed on purpose: application numbers and UPI transaction references are that long.
  function screen(v) {
    const s = String(v == null ? "" : v);
    if (s.length > 200) return { ok: false, why: "long" };
    if (SECRET_WORDS.test(s)) return { ok: false, why: "secret" };
    if (/[a-z0-9._-]+@[a-z][a-z0-9.-]*/i.test(s)) return { ok: false, why: "upi" }; // UPI ID (name@bank) or e-mail
    for (const m of s.match(/\d[\d\s-]{11,30}\d/g) || []) { const d = m.replace(/[\s-]/g, ""); if (d.length >= 13 && d.length <= 19 && luhn(d)) return { ok: false, why: "card" }; }
    return { ok: true };
  }
  // Amount: "" → 0; "1,500" → 1500; negative or junk → null.
  function num(s) {
    const t = String(s == null ? "" : s).replace(/[,\s₹]/g, "");
    if (t === "") return 0;
    if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
    const n = Number(t); return n <= 1e9 ? n : null;
  }
  const SLOTS = 12;
  const CK = "2026-12-11";
  const FACTS = {
    // PM-USP CSSS FAQ 2025-26, Q15: names and roll number must match the Class 12 marksheet exactly; fix Aadhaar to match the marksheet.
    nameMatch: { v: "Your name, father's name and roll number should exactly match your marksheet. If your marksheet and Aadhaar differ, get Aadhaar corrected to match the marksheet.", st: "o", src: "https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf", ck: CK },
  };
  root.DD_MYFORMS = { v: 1, screen, num, luhn, SLOTS, facts: FACTS };

  /* ===================== browser part ===================== */
  const DD = root.DD;
  if (!DD) return;
  const T = (k, fb, vars) => DD.t("myforms." + k, fb, vars);
  const E = s => DD.esc(String(s == null ? "" : s));
  const GROUP = T("grp", "My forms");
  const KIT = () => root.DD_KIT && typeof root.DD_KIT.mine === "function" ? root.DD_KIT : null;
  const note = s => `<p class="meta">${E(s)}</p>`;
  const NOPASS = () => `<p><b>🔑 ${E(T("nopass", "Never save your password here. Never type an OTP, PIN, card number or UPI ID either."))}</b></p>`;
  const WHY = { secret: "That looks like a password, OTP or PIN. Not saved: never type those here.", card: "That looks like a card number. Not saved: never type card details here.",
    upi: "That looks like a UPI ID or e-mail. Not saved: type only the reference number.", long: "That is too long. Not saved.", amt: "Use numbers only for the amount, like 1000 or 1,000. Not saved.",
    exam: "Pick an exam from the list." };
  const why = k => T("why." + k, WHY[k] || WHY.secret);
  const loading = () => note(T("loading", "Loading…"));
  const examName = id => (DD.byId && DD.byId[id] && DD.byId[id].n) || "";
  const examOk = id => typeof id === "string" && !!(DD.byId && DD.byId[id]);
  const examSelect = (id, cur, attrs, label) => {
    const fol = (typeof DD.follows === "function" ? DD.follows() : []).filter(examOk), rest = (DD.exams || []).map(x => x.id).filter(x => !fol.includes(x));
    const opt = x => `<option value="${E(x)}"${x === cur ? " selected" : ""}>${E(examName(x))}</option>`;
    return `<label for="${E(id)}">${E(label)}</label><br><select id="${E(id)}" ${attrs}><option value="">${E(T("pick", "Choose an exam"))}</option>
      ${fol.length ? `<optgroup label="${E(T("followed", "Exams you follow"))}">${fol.map(opt).join("")}</optgroup>` : ""}<optgroup label="${E(T("all", "All exams"))}">${rest.map(opt).join("")}</optgroup></select>`;
  };

  // One store per feature, made once. Labels never contain exam names (the kit refuses labels with words like "secret").
  const STORES = {};
  function store(id) {
    const K = KIT(); if (!K) return null;
    if (STORES[id]) return STORES[id];
    const slots = (fn) => Array.from({ length: SLOTS }, (_, i) => fn(i + 1)).flat();
    const defs = {
      apps: { key: "ea-myforms-apps", title: T("apps.h", "My application numbers"), why: T("apps.why", "Keep the application number of each exam in one place. You need it for the admit card, answer key and result."),
        fields: slots(i => [{ id: `a${i}-exam`, label: `Exam ${i}`, type: "text", max: 12 }, { id: `a${i}-no`, label: `Application number ${i}`, type: "text", max: 40 }]) },
      same: { key: "ea-myforms-same", title: T("same.h", "Same on every form"), why: T("same.why", "Save the exact spelling and date you will type on every form, so they match your certificates."),
        fields: [{ id: "name", label: "Name as on the Class 10 certificate", type: "text", max: 80 }, { id: "dob", label: "Date of birth as on the Class 10 certificate", type: "date" },
          { id: "father", label: "Father's name as on the Class 10 certificate", type: "text", max: 80 }, { id: "mother", label: "Mother's name as on the Class 10 certificate", type: "text", max: 80 },
          { id: "cat", label: "Category, in the exact words of the certificate", type: "text", max: 80 }, { id: "note", label: "Other spellings to keep the same", type: "note", max: 300 }] },
      pay: { key: "ea-myforms-pay", title: T("pay.h", "My fee payments"), why: T("pay.why", "Note each exam fee you paid, with the date, amount and the reference number on the confirmation page. It helps if a payment shows as failed."),
        fields: slots(i => [{ id: `p${i}-exam`, label: `Exam ${i}`, type: "text", max: 12 }, { id: `p${i}-date`, label: `Paid on ${i}`, type: "date" },
          { id: `p${i}-amt`, label: `Amount ${i}`, type: "number", max: 12 }, { id: `p${i}-ref`, label: `Reference ${i}`, type: "text", max: 40 }]) },
    };
    const d = defs[id]; if (!d) return null;
    STORES[id] = K.mine({ id: "myforms-" + id, ...d });
    return STORES[id];
  }

  // Save one field after screening. → "" if saved, or a reason key.
  // Inputs fire on every keystroke, so a refused value would otherwise leave its harmless-looking start saved
  // (the first 15 digits of a card, "name@" of a UPI ID). On refusal the field is erased, and the box stays
  // refused while it is the refused text with characters deleted or added anywhere, so deleting one character
  // can't save the rest. Anything else, like a new number typed over a selected value, is screened afresh.
  const BLOCKED = new Map(); // field -> [refused text, reason]
  const within = (a, b) => { let i = 0; for (const c of b) if (c === a[i]) i++; return i === a.length; }; // a = b with characters deleted
  function put(sid, field, value) {
    const S = store(sid); if (!S || !S.on()) return "secret";
    const v = String(value == null ? "" : value), bk = sid + ":" + field, b = BLOCKED.get(bk);
    if (v.trim() === "") BLOCKED.delete(bk);
    else if (b && (within(v, b[0]) || within(b[0], v))) { if (v.length > b[0].length) b[0] = v; S.set(field, ""); return b[1]; }
    else BLOCKED.delete(bk);
    const sc = screen(v); if (!sc.ok) { BLOCKED.set(bk, [v, sc.why]); S.set(field, ""); return sc.why; }
    if (/-exam$/.test(field) && v !== "" && !examOk(v)) return "exam";
    if (/-amt$/.test(field)) { const n = num(v); if (n === null) return "amt"; S.set(field, v.trim() === "" ? "" : String(n)); return ""; }
    S.set(field, v.trim());
    return "";
  }
  // Inputs carry data-mf-store / data-mf-field (never data-kit-field, so the kit's autosave never sees them).
  function listen(root, sid) {
    const key = "_mf_" + sid; if (root[key]) return; root[key] = 1;
    const go = (ev, redraw) => {
      const el = ev.target; if (!el || !el.getAttribute || el.getAttribute("data-mf-store") !== sid) return;
      const f = el.getAttribute("data-mf-field"), out = root.querySelector(`[data-mf-warn="${f.replace(/[^a-z0-9-]/g, "")}"]`);
      const bad = put(sid, f, el.value);
      if (out) out.textContent = bad ? why(bad) : "";
      if (!bad && redraw) DD.render("#" + el.id);
    };
    root.addEventListener("input", ev => go(ev, false));
    root.addEventListener("change", ev => go(ev, ev.target && ev.target.tagName === "SELECT"));
  }
  const field = (sid, f, label, val, type, max) => {
    const id = `myforms-${sid}-${f}`, a = `id="${E(id)}" data-mf-store="${E(sid)}" data-mf-field="${E(f)}" autocomplete="off" autocapitalize="off" spellcheck="false"`;
    return `<p><label for="${E(id)}">${E(label)}</label><br>${type === "note" ? `<textarea ${a} rows="3" maxlength="${max || 300}">${E(val)}</textarea>`
      : `<input ${a} type="${type === "date" ? "date" : "text"}"${type === "amt" ? ` inputmode="decimal"` : ""} maxlength="${max || 40}" value="${E(val)}">`}
      <span class="meta" role="alert" data-mf-warn="${E(f)}"></span></p>`;
  };
  const delAll = sid => `<p class="noprint"><button class="btn" data-dd="kit-mine-clear" data-kit-store="myforms-${E(sid)}">${E(T("delall", "Delete all of this from my phone"))}</button></p>`;
  // Slots in use, plus the first empty one (to add the next).
  const usedSlots = (vals, p, keys) => {
    const used = [], free = [];
    for (let i = 1; i <= SLOTS; i++) (keys.some(k => vals[`${p}${i}-${k}`]) ? used : free).push(i);
    return free.length ? [...used, free[0]] : used;
  };
  DD.on("myforms-slot-del", el => {
    const sid = el.getAttribute("data-mf-store"), i = Number(el.getAttribute("data-mf-slot")), S = sid === "apps" || sid === "pay" ? store(sid) : null;
    if (!S || !S.on() || !(i >= 1 && i <= SLOTS)) return;
    if (typeof confirm === "function" && !confirm(T("delask", "Delete this row from your phone?"))) return;
    const p = sid === "apps" ? "a" : "p";
    for (const k of sid === "apps" ? ["exam", "no"] : ["exam", "date", "amt", "ref"]) S.set(`${p}${i}-${k}`, "");
    DD.toast(T("deleted", "Deleted from this phone.")); DD.render();
  });

  /* ======================================================================
     114. Practice form (not gated). PRACTICE START: nothing in this block saves, stores or sends anything.
     ====================================================================== */
  const PRACTICE = [
    ["name", "Candidate's name", "text", "Type it exactly as on your Class 10 certificate: same spelling, same order, no extra titles like Mr or Ms."],
    ["dob", "Date of birth", "date", "Use the date on your Class 10 certificate. A different date on the form can cause trouble at counselling."],
    ["father", "Father's name", "text", "Exactly as on your certificates. Don't shorten it unless your certificate does."],
    ["mother", "Mother's name", "text", "Exactly as on your certificates."],
    ["cat", "Category", "text", "Choose only the category you have a valid certificate for. You may need to show it later, in the format the notice asks for."],
    ["pwd", "Person with disability (PwD)", "text", "Answer yes only if you have a disability certificate. Exams ask for their own format."],
    ["mobile", "Mobile number", "text", "Use your own number, or a parent's, that will stay active until admission. OTPs and messages come here."],
    ["email", "E-mail address", "text", "Use one e-mail you check often, and keep it for the whole year."],
    ["city", "Exam city choices", "text", "Pick cities you can reach on exam day. You usually can't change them after the form closes."],
    ["c12", "Class 12 status and roll number", "text", "Write whether you have passed or are appearing, and the roll number exactly as on the admit card or marksheet."],
  ];
  const practiceHtml = () => `<p>${E(T("pr.intro", "A practice copy of a typical exam form. Fill it to learn what each box means before you fill the real one."))}</p>
    <p class="week" style="display:block"><b>✋ ${E(T("pr.safe", "Practice only: nothing you type here is saved or sent anywhere. It disappears when you leave this page."))}</b></p>
    <div class="myforms-practice">${PRACTICE.map(([id, label, type, help]) => `<p><label for="myforms-pr-${id}">${E(T("pr.l." + id, label))}</label><br>
      <input id="myforms-pr-${id}" data-mfp="${id}" type="${type === "date" ? "date" : "text"}" autocomplete="off" maxlength="80">
      <br><span class="meta">${E(T("pr.h." + id, help))}</span></p>`).join("")}
      <p><b>${E(T("pr.pass", "Password"))}</b><br><span class="meta">${E(T("pr.passh", "The real form asks you to make a password. There is no box for it here on purpose. Keep it to yourself and never type it into any other site or app."))}</span></p>
      <p><b>${E(T("pr.photo", "Photo and signature"))}</b><br><span class="meta">${E(T("pr.photoh", "The real form asks you to upload them in a set size and format. Read the exam's notice for the exact sizes."))}</span></p>
      <p><b>${E(T("pr.fee", "Fee payment"))}</b><br><span class="meta">${E(T("pr.feeh", "Pay only on the official website. After paying, download the confirmation page and note its reference number."))}</span></p>
      <p><button class="btn" type="button" data-dd="myforms-pr-check">${E(T("pr.check", "Check my practice form"))}</button> <button class="btn" type="button" data-dd="myforms-pr-clear">${E(T("pr.clear", "Clear"))}</button></p>
      <div id="myforms-pr-out" aria-live="polite"></div></div>
    ${note(T("pr.name", "Example rule from an official FAQ (PM-USP CSSS 2025-26):"))}<p>${DD.fact(FACTS.nameMatch, v => E(T("pr.namev", v)))}</p>
    ${note(T("pr.every", "Every exam's form is a little different. Read its official notice before you fill the real one."))}`;
  // Reads the boxes on screen only; writes only the tips under the form.
  DD.on("myforms-pr-check", el => {
    const box = el.closest && el.closest(".myforms-practice"); if (!box) return;
    const val = id => { const i = box.querySelector(`[data-mfp="${id}"]`); return i ? String(i.value || "") : ""; };
    const tips = [];
    for (const [id, label] of PRACTICE) if (!val(id).trim()) tips.push(T("pr.empty", "{f} is empty.", { f: T("pr.l." + id, label) }));
    if (/\d/.test(val("name"))) tips.push(T("pr.digits", "Your name has a number in it. Check it against your certificate."));
    if (/\s{2,}|^\s|\s$/.test(val("name"))) tips.push(T("pr.space", "Your name has extra spaces. Type it exactly as on your certificate."));
    if (/^(mr|ms|mrs|miss|kumari|shri|smt)\.?\s/i.test(val("name").trim())) tips.push(T("pr.title", "Leave out titles like Mr, Ms or Kumari unless your certificate has them."));
    if (val("mobile") && !/^\d{10}$/.test(val("mobile").replace(/[\s-]/g, "").replace(/^(\+91|0)/, ""))) tips.push(T("pr.mob", "A mobile number usually has 10 digits."));
    const out = box.querySelector("#myforms-pr-out");
    if (out) out.innerHTML = tips.length ? `<ul>${tips.map(t => `<li>${E(t)}</li>`).join("")}</ul>` : `<p>✅ ${E(T("pr.ok", "Looks complete. On the real form, check every box again before you submit."))}</p>`;
  });
  DD.on("myforms-pr-clear", el => {
    const box = el.closest && el.closest(".myforms-practice"); if (!box) return;
    box.querySelectorAll("[data-mfp]").forEach(i => { i.value = ""; });
    const out = box.querySelector("#myforms-pr-out"); if (out) out.innerHTML = "";
  });
  DD.section("guide", { id: "myforms-practice", title: T("t.practice", "Practice form"), group: GROUP, order: 10, html: practiceHtml });
  /* PRACTICE END */

  /* ======================================================================
     116. Application numbers (f116)
     ====================================================================== */
  DD.section("guide", { id: "myforms-apps", title: T("t.apps", "My application numbers"), group: GROUP, order: 20, gated: "f116", html() {
    const S = store("apps"); if (!S) return loading();
    if (!S.on()) return NOPASS() + S.html();
    const v = S.values();
    const rows = usedSlots(v, "a", ["exam", "no"]).map(i => `<div class="card myforms-row">
      <p>${examSelect(`myforms-apps-a${i}-exam`, v[`a${i}-exam`] || "", `data-mf-store="apps" data-mf-field="a${i}-exam"`, T("apps.exam", "Exam"))}<span class="meta" role="alert" data-mf-warn="a${i}-exam"></span></p>
      ${field("apps", `a${i}-no`, T("apps.no", "Application number (not the password)"), v[`a${i}-no`] || "", "text", 40)}
      ${v[`a${i}-exam`] || v[`a${i}-no`] ? `<p><button class="btn" data-dd="myforms-slot-del" data-mf-store="apps" data-mf-slot="${i}">${E(T("del", "Delete this row"))}</button></p>` : ""}</div>`).join("");
    return `${NOPASS()}<p class="meta">🔒 ${E(T("private", "Saved on this phone only. Not sent anywhere, not in the link."))}</p>${rows}
      ${note(T("apps.max", "Up to {n} exams.", { n: SLOTS }))}${note(T("apps.lost", "Lost it? Use the exam's official 'forgot application number' option, or its official helpdesk."))}${delAll("apps")}`;
  }, after: root => listen(root, "apps") });

  /* ======================================================================
     115. Same on every form (f115)
     ====================================================================== */
  DD.section("guide", { id: "myforms-same", title: T("t.same", "Same on every form"), group: GROUP, order: 30, gated: "f115", html() {
    const S = store("same"); if (!S) return loading();
    if (!S.on()) return NOPASS() + S.html();
    const v = S.values();
    return `${NOPASS()}<p class="meta">🔒 ${E(T("private", "Saved on this phone only. Not sent anywhere, not in the link."))}</p>
      <p>${E(T("same.tip", "Copy these from your Class 10 certificate, letter by letter. Then type them the same way on every form."))}</p>
      ${S.fields.map(f => field("same", f.id, T("same.l." + f.id, f.label), v[f.id] || "", f.type === "date" ? "date" : f.type === "note" ? "note" : "text", f.max)).join("")}
      <p>${DD.fact(FACTS.nameMatch, x => E(T("pr.namev", x)))}</p>
      ${note(T("same.noid", "Don't save Aadhaar, passwords or bank details here."))}${delAll("same")}`;
  }, after: root => listen(root, "same") });

  /* ======================================================================
     117. Payment proof (f117). Date, amount, exam and the reference the student chooses to type. Nothing else.
     ====================================================================== */
  DD.section("guide", { id: "myforms-pay", title: T("t.pay", "Fee payment proof"), group: GROUP, order: 40, gated: "f117", html() {
    const S = store("pay"); if (!S) return loading();
    const warn = `<p><b>⚠ ${E(T("pay.warn", "Never type your card number, UPI ID, UPI PIN, OTP, CVV or bank account number here. Only the transaction or reference number printed on the confirmation page."))}</b></p>`;
    if (!S.on()) return warn + S.html();
    const v = S.values();
    const rows = usedSlots(v, "p", ["exam", "date", "amt", "ref"]).map(i => `<div class="card myforms-row">
      <p>${examSelect(`myforms-pay-p${i}-exam`, v[`p${i}-exam`] || "", `data-mf-store="pay" data-mf-field="p${i}-exam"`, T("pay.exam", "Exam"))}<span class="meta" role="alert" data-mf-warn="p${i}-exam"></span></p>
      ${field("pay", `p${i}-date`, T("pay.date", "Date paid"), v[`p${i}-date`] || "", "date")}
      ${field("pay", `p${i}-amt`, T("pay.amt", "Amount paid (₹)"), v[`p${i}-amt`] || "", "amt", 12)}
      ${field("pay", `p${i}-ref`, T("pay.ref", "Reference / transaction number from the confirmation page"), v[`p${i}-ref`] || "", "text", 40)}
      ${v[`p${i}-exam`] ? `<p><button class="btn" data-dd="myforms-pay-ics" data-mf-slot="${i}">📅 ${E(T("pay.rem", "Remind me tomorrow to download the confirmation page"))}</button></p>` : ""}
      ${v[`p${i}-exam`] || v[`p${i}-date`] || v[`p${i}-amt`] || v[`p${i}-ref`] ? `<p><button class="btn" data-dd="myforms-slot-del" data-mf-store="pay" data-mf-slot="${i}">${E(T("del", "Delete this row"))}</button></p>` : ""}</div>`).join("");
    return `${warn}<p class="meta">🔒 ${E(T("private", "Saved on this phone only. Not sent anywhere, not in the link."))}</p>${rows}
      ${note(T("pay.keep", "Also keep the confirmation page itself (download or screenshot). If money left your account but the form shows unpaid, contact the exam's official helpdesk with the reference number."))}
      ${note(T("pay.notadvice", "This is a record for you, not financial advice."))}${delAll("pay")}`;
  }, after: root => listen(root, "pay") });
  DD.on("myforms-pay-ics", el => {
    const K = KIT(), S = store("pay"), i = Number(el.getAttribute("data-mf-slot")); if (!K || !S || !S.on() || !(i >= 1 && i <= SLOTS)) return;
    const id = S.values()[`p${i}-exam`]; if (!examOk(id)) return;
    const ev = K.ics.reminder({ id: `myforms-pay-${i}`, day: K.addDays(DD.TODAY, 1), title: T("pay.remt", "Download the {e} fee confirmation page", { e: examName(id) }),
      note: T("pay.remn", "Log in on the official website and save the confirmation page.") });
    K.ics.download([ev], "fee-confirmation-reminder.ics");
  });
})();
