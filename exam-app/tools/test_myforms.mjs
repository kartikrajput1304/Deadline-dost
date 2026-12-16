// Tests for FEATURE-PLAN-2 Phase 5 (forms and money): mods/myforms.js (114, 115, 116, 117), the Phase 5 parts of
// mods/money.js + money-data.js (118, 125, 127, 128) and mods/docs.js (126). Uses the real kit (mods/kit.js).
// Node built-ins only; nothing is written. Usage: node exam-app/tools/test_myforms.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const MODS = path.join(PWA, "mods");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 400) : "")); } };

/* ---------- sandbox: stub DD close to index.html, real kit ---------- */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = d => { const [y, m, dd] = String(d).split("-").map(Number); return `${dd} ${MON[m - 1]} ${y}`; };
function sandbox(o = {}) {
  const store = new Map(), secs = [], on = {}, flags = new Set(o.flags || []), follows = o.follows || [];
  let fetches = 0;
  const ctx = { console: { log() {}, warn() {}, error: (...a) => ctx.__err.push(a.join(" ")) }, __err: [], setTimeout, Promise, Date, Math, JSON,
    fetch: () => { fetches++; return Promise.reject(new Error("no network in tests")); }, XMLHttpRequest: function () { fetches++; } };
  ctx.self = ctx; vm.createContext(ctx);
  const run = f => vm.runInContext(fs.readFileSync(path.join(PWA, f), "utf8"), ctx, { filename: f });
  run("data.js");
  const E = ctx.EXAMS, byId = Object.fromEntries(E.map(x => [x.id, x]));
  ctx.DD = {
    esc, safeUrl: u => typeof u === "string" && u.startsWith("https://") ? u : "", fmt, short: fmt, TODAY: o.today || "2026-12-10",
    isDate: v => /^\d{4}-\d{2}-\d{2}$/.test(v), t: (k, fb, v) => { const s = fb ?? k; return v ? s.replace(/\{(\w+)\}/g, (m, x) => x in v ? String(v[x]) : m) : s; },
    fact: (f, show) => !f || f.v == null || f.v === "" ? "Not on file yet." : f.st !== "o" ? "Not confirmed yet." : (show ? show(f.v) : esc(f.v)) + " [Official]",
    section: (w, d) => secs.push({ where: w, ...d }), on: (a, fn) => { on[a] = fn; }, render() {}, toast() {}, go() {}, openExam() {}, view: () => "guide",
    load: src => { try { run(src); return Promise.resolve(); } catch (e) { return Promise.reject(e); } },
    get: (k, d) => store.has(k) ? JSON.parse(store.get(k)) : d, set: (k, v) => { if (/^ea-[a-z0-9-]{1,30}$/.test(k)) store.set(k, JSON.stringify(v)); },
    flag: f => flags.has(f), follows: () => [...follows], isFollowed: id => follows.includes(id),
    events: x => x.ev.map(e => ({ k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] })), exams: E, byId, cats: {},
  };
  for (const f of ["mods/kit.js", "mods/facts-data.js", "mods/money-data.js", "mods/money.js", "mods/docs.js", "mods/myforms.js"]) run(f);
  return { ctx, store, secs, on, sec: id => secs.find(s => s.id === id), K: ctx.DD_KIT, M: ctx.DD_MONEY, F: ctx.DD_MYFORMS, D: ctx.DD_DOCS, fetches: () => fetches };
}
const htmlBad = h => /\bundefined\b|\bNaN\b|\[object Object\]/.test(h.replace(/<[^>]+>/g, " ")) || /<script|\son[a-z]+\s*=/i.test(h);
// A fake section root: collects listeners; querySelector finds the warning span by data-mf-warn.
const fakeRoot = () => { const L = {}, warns = {}; return { L, warns, addEventListener: (t, fn) => { (L[t] ||= []).push(fn); },
  querySelector: sel => { const m = sel.match(/data-mf-warn="([^"]+)"/); return m ? (warns[m[1]] ||= { textContent: "" }) : null; }, closest: () => null }; };
const typeInto = (root, sid, field, value, type = "input") => root.L[type].forEach(fn => fn({ target: { id: `myforms-${sid}-${field}`, value, tagName: "INPUT", getAttribute: a => ({ "data-mf-store": sid, "data-mf-field": field })[a] } }));
const btn = attrs => ({ getAttribute: a => attrs[a] ?? null, dataset: {}, closest: () => null });

const S = sandbox({ flags: ["f115", "f116", "f117", "f118", "f125", "f126", "f127", "f128"], follows: ["jeemain", "neet", "cbse12"] });
ok("all files load without console errors", S.ctx.__err.length === 0, S.ctx.__err);

/* ---------- 1. gating ---------- */
const want = { "myforms-practice": undefined, "myforms-apps": "f116", "myforms-same": "f115", "myforms-pay": "f117",
  "money-feemonth": "f118", "money-coach": "f125", "money-bank": "f127", "money-diary": "f128", "doc-renew": "f126" };
for (const [id, g] of Object.entries(want)) ok(`section ${id} is in the Guide, gated ${g || "none"}`, S.sec(id) && S.sec(id).where === "guide" && S.sec(id).gated === g, S.sec(id) && S.sec(id).gated);
ok("every Phase 5 gate is a kit gate", Object.values(want).filter(Boolean).every(g => S.K.gateOk(g)));
const idx = fs.readFileSync(path.join(PWA, "index.html"), "utf8"), mods = idx.match(/const MODS = \{[\s\S]*?\};/)[0];
ok("myforms.js is in MODS.guide (not boot)", /guide: \[[^\]]*"mods\/myforms\.js"/.test(mods) && !/boot: \[[^\]]*myforms/.test(mods));
const log = fs.readFileSync(path.join(PWA, "..", "..", "design", "REVIEW-LOG.md"), "utf8");
for (const n of [116, 115, 117, 118, 126, 127, 128, 125]) ok(`REVIEW-LOG row ${n} says "built, not reviewed"`, new RegExp(`^\\| ${n} \\|[^\\n]*\\| built, not reviewed \\|`, "m").test(log));

/* ---------- 2. refusal of passwords, cards and UPI IDs ---------- */
const sc = v => S.F.screen(v);
for (const v of ["password123", "my pwd is x", "OTP 482913", "PIN 1234", "upi pin 4321", "CVV 123", "4111 1111 1111 1111", "5500-0000-0000-0004", "4111111111111111", "378282246310005"])
  ok(`screen refuses ${JSON.stringify(v)}`, !sc(v).ok, sc(v));
for (const v of ["rahul@okaxis", "9876543210@ybl", "me@gmail.com"]) ok(`screen refuses UPI-like ${v}`, sc(v).ok === false && sc(v).why === "upi");
ok("Luhn: 4111111111111111 passes, 4111111111111112 fails", S.F.luhn("4111111111111111") && !S.F.luhn("4111111111111112"));
for (const v of ["250310123456", "UTR 412345678901", "TXN-2027-000123", "JEE/2027/12345", "4111111111111112", "", "1,500"]) ok(`screen accepts ${JSON.stringify(v)}`, sc(v).ok, sc(v));
ok("kit refuses a store field named like a password (K.mine returns null)", S.K.mine({ id: "x", key: "ea-x", fields: [{ id: "pass", label: "Password" }] }) === null);
ok("kit refuses a 'password' field type", S.K.mine({ id: "x", key: "ea-x", fields: [{ id: "a", label: "A", type: "password" }] }) === null);

/* ---------- 3. opt-in storage, screening on save, delete ---------- */
{
  const apps = S.sec("myforms-apps");
  let h = apps.html({ where: "guide" });
  ok("116 off by default: opt-in button, nothing stored", /Save on this phone/.test(h) && !S.store.has("ea-myforms-apps"));
  ok("116 shows the 'never save your password here' line", /Never save your password here/.test(h));
  S.on["kit-mine-on"](btn({ "data-kit-store": "myforms-apps" }));
  ok("116 opt-in stores { on: true }", S.store.get("ea-myforms-apps") === JSON.stringify({ on: true, v: {} }));
  const r = fakeRoot(); apps.after(r);
  typeInto(r, "apps", "a1-exam", "jeemain", "change");
  typeInto(r, "apps", "a1-no", "250310123456");
  ok("116 saves exam and application number", JSON.parse(S.store.get("ea-myforms-apps")).v["a1-no"] === "250310123456" && JSON.parse(S.store.get("ea-myforms-apps")).v["a1-exam"] === "jeemain");
  typeInto(r, "apps", "a1-no", "mypassword1");
  ok("116 a password-like value is refused, warned, and the field is erased", !("a1-no" in JSON.parse(S.store.get("ea-myforms-apps")).v) && /password/.test(r.warns["a1-no"].textContent));
  // Keystroke by keystroke, as a browser fires input events, then one backspace: nothing of a card or UPI ID stays.
  for (const [f, bad] of [["a2-no", "4111 1111 1111 1111"], ["a3-no", "rahul@okaxis"], ["a4-no", "otp 123456"]]) {
    for (let i = 1; i <= bad.length; i++) typeInto(r, "apps", f, bad.slice(0, i));
    typeInto(r, "apps", f, bad.slice(0, -1));
    ok(`116 typing ${JSON.stringify(bad)} key by key (and one backspace) leaves nothing saved`, !(f in JSON.parse(S.store.get("ea-myforms-apps")).v), JSON.parse(S.store.get("ea-myforms-apps")).v[f]);
  }
  typeInto(r, "apps", "a2-no", ""); typeInto(r, "apps", "a2-no", "250310999999");
  ok("116 after emptying a refused box, a real number saves again", JSON.parse(S.store.get("ea-myforms-apps")).v["a2-no"] === "250310999999");
  // A new number typed over a selected refused value (the box never becomes empty) saves; pieces of the refused text don't.
  { const v = () => JSON.parse(S.store.get("ea-myforms-apps")).v["a5-no"];
    for (let i = 1; i <= 10; i++) typeInto(r, "apps", "a5-no", "OTP 482913".slice(0, i));
    typeInto(r, "apps", "a5-no", "482913");
    ok("116 deleting the word OTP from a refused value still saves nothing", !v() && /password/.test(r.warns["a5-no"].textContent), v());
    typeInto(r, "apps", "a5-no", "OP 482913");
    ok("116 deleting one letter inside a refused value still saves nothing", !v(), v());
    typeInto(r, "apps", "a6-no", "4111 1111 1111 1111"); typeInto(r, "apps", "a6-no", "4111 1111 111 1111");
    ok("116 deleting one digit inside a refused card number still saves nothing", !JSON.parse(S.store.get("ea-myforms-apps")).v["a6-no"], JSON.parse(S.store.get("ea-myforms-apps")).v["a6-no"]);
    for (let i = 1; i <= 12; i++) typeInto(r, "apps", "a5-no", "250310654321".slice(0, i));
    ok("116 a real number typed over a refused value saves and the warning clears", v() === "250310654321" && r.warns["a5-no"].textContent === "", [v(), r.warns["a5-no"].textContent]); }
  typeInto(r, "apps", "a1-no", ""); typeInto(r, "apps", "a1-no", "250310123456");
  typeInto(r, "apps", "a1-exam", "notanexam", "change");
  ok("116 an unknown exam id is refused", JSON.parse(S.store.get("ea-myforms-apps")).v["a1-exam"] === "jeemain");
  h = apps.html({ where: "guide" });
  ok("116 renders the saved number and a second empty row", h.includes('value="250310123456"') && /myforms-apps-a2-no/.test(h) && !htmlBad(h));
  ok("116 inputs never use the kit's autosave attribute", !/data-kit-field/.test(h));
  ok("kit index lists the store key (so Clear my data reaches it)", JSON.parse(S.store.get("ea-kit-keys")).includes("ea-myforms-apps"));
  S.on["kit-mine-clear"](btn({ "data-kit-store": "myforms-apps" }));
  ok("116 delete removes the saved data", S.store.get("ea-myforms-apps") === "null" || !S.store.has("ea-myforms-apps"));

  const pay = S.sec("myforms-pay");
  ok("117 warns not to type card or UPI details", /Never type your card number, UPI ID, UPI PIN, OTP, CVV or bank account number/.test(pay.html({})));
  S.on["kit-mine-on"](btn({ "data-kit-store": "myforms-pay" }));
  const pr = fakeRoot(); pay.after(pr);
  typeInto(pr, "pay", "p1-exam", "neet", "change");
  typeInto(pr, "pay", "p1-date", "2026-12-09");
  typeInto(pr, "pay", "p1-amt", "1,700");
  typeInto(pr, "pay", "p1-ref", "UTR 412345678901");
  typeInto(pr, "pay", "p2-ref", "4111 1111 1111 1111");
  ok("117 card number refused with the card warning", /card number/.test(pr.warns["p2-ref"].textContent));
  typeInto(pr, "pay", "p2-ref", "");
  typeInto(pr, "pay", "p2-ref", "student@okhdfcbank");
  typeInto(pr, "pay", "p2-amt", "-500");
  const pv = JSON.parse(S.store.get("ea-myforms-pay")).v;
  ok("117 stores only date, amount (normalised), exam and reference", JSON.stringify(pv) === JSON.stringify({ "p1-exam": "neet", "p1-date": "2026-12-09", "p1-amt": "1700", "p1-ref": "UTR 412345678901" }), pv);
  ok("117 card number, UPI ID and negative amount were refused", !pv["p2-ref"] && !pv["p2-amt"] && /UPI ID/.test(pr.warns["p2-ref"].textContent) && /numbers only/.test(pr.warns["p2-amt"].textContent));
  ok("117 store has no field for card, UPI or bank account", S.K.mine && !Object.keys(pv).some(k => /card|upi|acc|bank|ifsc/.test(k)));
  let got = null; S.K.ics.download = (evs, name) => { got = { evs, name }; return true; };
  S.on["myforms-pay-ics"](btn({ "data-mf-slot": "1" }));
  ok("117 reminder: one event tomorrow, names the exam", got && got.evs.length === 1 && got.evs[0].day === "2026-12-11" && /NEET/.test(got.evs[0].sum), got && got.evs);

  const same = S.sec("myforms-same");
  ok("115 off by default, with the password line", /Save on this phone/.test(same.html({})) && /Never save your password here/.test(same.html({})));
  S.on["kit-mine-on"](btn({ "data-kit-store": "myforms-same" }));
  const sr = fakeRoot(); same.after(sr);
  typeInto(sr, "same", "name", "ASHA KUMARI");
  typeInto(sr, "same", "dob", "2008-05-14");
  typeInto(sr, "same", "note", "otp 1234");
  const svals = JSON.parse(S.store.get("ea-myforms-same")).v;
  ok("115 saves name and date, refuses an OTP in the note", svals.name === "ASHA KUMARI" && svals.dob === "2008-05-14" && !svals.note, svals);
  ok("115 renders without problems", !htmlBad(same.html({})));
  S.K.clearAll();
  ok("K.clearAll removes every Phase 5 key", ["ea-myforms-pay", "ea-myforms-same", "ea-myforms-apps"].every(k => !S.store.has(k) || S.store.get(k) === "null"));
}

/* ---------- 4. practice form saves and sends nothing ---------- */
{
  const src = fs.readFileSync(path.join(MODS, "myforms.js"), "utf8");
  const block = src.slice(src.indexOf("PRACTICE START"), src.indexOf("PRACTICE END"));
  ok("practice block found", block.length > 1000);
  ok("practice code has no storage, network or kit store calls", !/DD\.set|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|store\(|\.mine\(|put\(|data-kit-field|data-mf-store/.test(block));
  ok("practice form has no <form>, no name=, no password input", !/<form|\sname=|type="password"/.test(block));
  const P = sandbox({});
  const before = [...P.store.keys()].join();
  const h = P.sec("myforms-practice").html({ where: "guide" });
  ok("practice form renders without flags and says nothing is saved or sent", /nothing you type here is saved or sent anywhere/.test(h) && !htmlBad(h));
  const inputs = { name: { value: "Mr  Ravi 2" }, mobile: { value: "123" } }, out = { innerHTML: "" };
  const box = { querySelector: sel => sel === "#myforms-pr-out" ? out : inputs[(sel.match(/data-mfp="(\w+)"/) || [])[1]] || null, querySelectorAll: () => [] };
  P.on["myforms-pr-check"]({ closest: () => box });
  ok("practice check gives tips on screen", /number in it/.test(out.innerHTML) && /extra spaces/.test(out.innerHTML) && /10 digits/.test(out.innerHTML));
  ok("practice check stored nothing and made no network call", [...P.store.keys()].join() === before && P.fetches() === 0);
}

/* ---------- 5. 126 renewal reminders: dates only from typed dates or an Official fact ---------- */
{
  const plan = S.D.renewPlan, F = S.D.facts, I = S.K.ics;
  ok("no notice date and no Official next-cycle fact: no 'issued on or after' reminder", plan({ kind: "obc", issued: "2026-06-01" }, "2026-12-10", F.josaa27CatFrom).length === 0);
  ok("the next-cycle JoSAA fact is still null (not guessed)", F.josaa27CatFrom.v === null && F.josaa27CatFrom.st !== "o");
  // The 2026 Official fact, as if today were early 2026: reminder on exactly the fact's date.
  const p26 = plan({ kind: "ews", issued: "2025-11-20" }, "2026-01-10", F.josaa26CatFrom);
  const f26 = I.file(p26.map(p => I.reminder({ id: p.id, day: p.day, title: "t" })), { stamp: "20260110T000000Z" });
  ok("JoSAA 2026 fact (Official): reminder DTSTART equals the fact date", F.josaa26CatFrom.st === "o" && p26.length === 1 && f26.includes(`DTSTART;VALUE=DATE:${F.josaa26CatFrom.v.replace(/-/g, "")}\r\n`), f26);
  const fake = { v: "2027-04-01", st: "o", src: "https://josaa.nic.in/", ck: "2026-12-10" };
  ok("an Official next-cycle fact gives a reminder on its date", plan({ kind: "obc", issued: "2026-06-01" }, "2026-12-10", fake)[0].day === "2027-04-01");
  ok("an Expected fact gives no date", plan({ kind: "obc", issued: "2026-06-01" }, "2026-12-10", { ...fake, st: "e" }).length === 0);
  ok("income certificates never use the JoSAA rule", plan({ kind: "inc", issued: "2026-06-01" }, "2026-12-10", fake).length === 0);
  ok("issued on or after the notice date: no renewal reminder", plan({ kind: "obc", issued: "2027-04-02", notice: "2027-04-01" }, "2026-12-10", null).length === 0);
  ok("a typed notice date wins over the fact", plan({ kind: "ews", issued: "2026-06-01", notice: "2027-03-15" }, "2026-12-10", fake)[0].day === "2027-03-15");
  const till = plan({ kind: "inc", till: "2027-06-30" }, "2026-12-10", null);
  ok(`'valid till' 30 Jun 2027 → reminder ${S.D.RENEW_LEAD} days before (31 May 2027)`, till.length === 1 && till[0].day === "2027-05-31" && S.D.RENEW_LEAD === 30, till);
  const ft = I.file(till.map(p => I.reminder({ id: p.id, day: p.day, title: "t", alarms: ["PT9H", "-P7D"] })), { stamp: "20261210T000000Z" });
  ok(".ics for the 'valid till' reminder: DTSTART 20270531, alarms at 9 am and a week before", ft.includes("DTSTART;VALUE=DATE:20270531\r\n") && ft.includes("TRIGGER:PT9H") && ft.includes("TRIGGER:-P7D"));
  ok("an expired or near 'valid till' date reminds tomorrow", plan({ kind: "inc", till: "2026-12-20" }, "2026-12-10", null)[0].day === "2026-12-11" && plan({ kind: "inc", till: "2026-01-01" }, "2026-12-10", null)[0].expired === true);
  ok("bad dates give nothing", plan({ kind: "obc", issued: "2026-13-01", till: "x", notice: "2027-02-30" }, "2026-12-10", null).length === 0);
  // The section: typed dates stay in memory; the handler downloads what the plan shows.
  const sec = S.sec("doc-renew"), r = { L: {}, addEventListener(t, fn) { (this.L[t] ||= []).push(fn); } };
  const keysBefore = [...S.store.keys()].join();
  sec.after(r);
  const chg = (f, v) => r.L.change.forEach(fn => fn({ target: { value: v, getAttribute: () => f } }));
  chg("kind", "ews"); chg("issued", "2026-05-01"); chg("notice", "2027-04-01"); chg("till", "2027-03-31");
  const h = sec.html({});
  ok("126 section lists both reminders, no problems", /Apply for a new EWS certificate/.test(h) && /valid till 31 Mar 2027/.test(h) && !htmlBad(h));
  let got = null; S.K.ics.download = (evs, name) => { got = { evs, name }; return true; };
  S.on["docs-renew-ics"](btn({}));
  ok("126 calendar file: the two typed-date reminders", got && got.evs.map(e => e.day).sort().join() === "2027-03-01,2027-04-01" && got.name === "certificate-reminders.ics", got && got.evs.map(e => e.day));
  ok("126 stores nothing on the phone", [...S.store.keys()].join() === keysBefore);
  ok("126 facts: JoSAA 2026 dates and the EWS income-year rule are Official with gov.in sources", ["josaa26CatFrom", "josaa26OnlineTill", "ewsIncomeYear", "ewsValidLine"].every(k => F[k].st === "o" && /^https:\/\/[^/]*gov\.in\//.test(F[k].src)));
}

/* ---------- 6. 118 fees month by month ---------- */
{
  const M = S.M, fx = (v, st = "o") => ({ v, st, src: "https://x.nic.in/a.pdf", ck: "2026-12-01" });
  const facts = { a: { fee: { gen: fx(1000) } }, b: { fee: { gen: fx(500) } }, c: { fee: { gen: fx(700, "r") } }, u: { fee: { gen: fx(90), cur: "USD" } }, e: { fee: { gen: fx(300) } } };
  const events = {
    a: [{ k: "form1", a: "2026-12-01", b: "2027-01-15", s: "o" }, { k: "form2", a: "2027-02-01", b: "2027-02-20", s: "r" }, { k: "exam1", a: "2027-03-01", b: "", s: "o" }],
    b: [{ k: "form", a: "2026-12-05", b: "2027-01-31", s: "o" }],
    c: [{ k: "form", a: "2027-01-01", b: "2027-01-10", s: "o" }],
    u: [{ k: "form", a: "2027-01-01", b: "2027-01-10", s: "o" }],
    d: [{ k: "form", a: "2027-03-01", b: "2027-03-31", s: "e" }],
    e: [{ k: "form", a: "2026-10-01", b: "2026-11-30", s: "o" }],
    brd: [{ k: "form", a: "2027-01-01", b: "2027-01-02", s: "o" }],
  };
  const r = M.feesByMonth({ ids: ["a", "b", "c", "u", "d", "e", "brd"], events, facts, cat: "gen", today: "2026-12-10", skip: id => id === "brd" });
  ok("118 months: Jan 2027 = ₹1,500 (A 1,000 + B 500), Feb 2027 = ₹1,000", r.months.length === 2 && r.months[0].m === "2027-01" && r.months[0].sum === 1500 && r.months[1].m === "2027-02" && r.months[1].sum === 1000, r.months);
  ok("118 total of months = ₹2,500", r.total === 2500);
  ok("118 Reported fee and other-currency fee are not added (listed as not on file)", r.noFee.map(x => x.id).sort().join() === "c,u");
  ok("118 Expected window is listed apart, not given a month", r.expected.length === 1 && r.expected[0].id === "d");
  ok("118 closed window → 'no form ahead'; board exam skipped", r.none.join() === "e" && !JSON.stringify(r).includes('"brd"'));
  ok("118 non-form events are ignored", !r.months.some(g => g.rows.some(x => x.k === "exam1")));
  const r2 = M.feesByMonth({ ids: ["a"], events, facts, cat: "obc", today: "2026-12-10" });
  ok("118 no fee for the category → nothing added, both windows listed as not on file", r2.total === 0 && r2.noFee.length === 2);
  // With the real JEE Main data (General fee is Official ₹1,000 in facts-data.js).
  const jm = S.ctx.DD_FACTS.jeemain.fee.gen;
  const r3 = M.feesByMonth({ ids: ["jeemain"], events: { jeemain: S.ctx.DD.events(S.ctx.DD.byId.jeemain) }, facts: S.ctx.DD_FACTS, cat: "gen", today: "2026-12-10" });
  ok("118 real data: JEE Main session 2 (form closes 3 Feb 2027, Reported date) → Feb 2027, Official fee", jm.st === "o" && r3.months.length === 1 && r3.months[0].m === "2027-02" && r3.months[0].sum === jm.v, r3);
  S.ctx.DD.set("ea-cat", "gen");
  const h = S.sec("money-feemonth").html({ where: "guide" });
  ok("118 section renders with followed exams and shows ₹ amounts", /₹1,000/.test(h) && !htmlBad(h), h.replace(/<[^>]+>/g, " ").slice(0, 300));
  ok("118 section never writes ea-cat", S.store.get("ea-cat") === JSON.stringify("gen"));
  S.store.delete("ea-cat");
  ok("118 without a category asks for one, with chips in the section", /Pick your category/.test(S.sec("money-feemonth").html({})) && /data-dd="money-fmcat"/.test(S.sec("money-feemonth").html({})));
  S.on["money-fmcat"](btn({ "data-cat": "sc" }));
  const hs = S.sec("money-feemonth").html({});
  ok("118 a category picked in the section is used (SC: JEE Main ₹500) and never saved", /Category: SC/.test(hs) && /₹500/.test(hs) && !S.store.has("ea-cat"));
}

/* ---------- 7. 128 diary, 125 and 127 tick lists ---------- */
{
  const M = S.M;
  const vals = { "m2027-08-rent": "6000", "m2027-08-mess": "3,500", "m2027-08-travel": "x", "m2027-09-rent": "6000" };
  const d = M.diaryMonth(vals, "2027-08");
  ok("128 month total: 6,000 + 3,500 = 9,500 (bad value counts 0)", d.total === 9500 && M.inr(d.total) === "₹9,500");
  ok("128 months 2026-01..2031-12, field ids fit the kit", M.DIARY_MONTHS.length === 72 && M.DIARY_MONTHS.every(ym => M.DIARY_CATS.every(([c]) => S.K.fieldOk({ id: M.diaryField(ym, c), label: "x", type: "number" }))));
  const dy = S.sec("money-diary");
  ok("128 off by default", /Save on this phone/.test(dy.html({})) && !S.store.has("ea-money-diary"));
  S.on["kit-mine-on"](btn({ "data-kit-store": "money-diary" }));
  const out = { textContent: "" }, warn = { textContent: "" }, L = {};
  const root = { addEventListener: (t, fn) => { L[t] = fn; }, querySelector: s => s === "#money-d-total" ? out : s === "#money-d-warn" ? warn : null };
  dy.after(root);
  L.input({ target: { value: "4,000", dataset: { mdc: "rent" } } });
  L.input({ target: { value: "1500", dataset: { mdc: "books" } } });
  L.input({ target: { value: "-20", dataset: { mdc: "travel" } } });
  const dv = JSON.parse(S.store.get("ea-money-diary")).v;
  ok("128 saves this month's amounts; total ₹5,500; negative refused", dv["m2026-12-rent"] === "4000" && dv["m2026-12-books"] === "1500" && !dv["m2026-12-travel"] && out.textContent === "₹5,500" && /numbers only/.test(warn.textContent), { dv, t: out.textContent });
  ok("128 renders without problems", !htmlBad(dy.html({})));
  for (const id of ["money-bank", "money-coach"]) {
    const h = S.sec(id).html({});
    ok(`${id} renders a tick list with print`, /kit-list/.test(h) && /Print \/ save as PDF/.test(h) && !htmlBad(h));
  }
  S.on["kit-tick"]({ getAttribute: a => ({ "data-kit-list": "money-bank", "data-kit-item": "seed" })[a], checked: true });
  ok("127 tick saved under ea-money-bank", JSON.parse(S.store.get("ea-money-bank")).seed === "2026-12-10");
  const bank = S.sec("money-bank").html({});
  ok("127 shows the Aadhaar-seeding and own-name facts as Official", /Aadhaar-seeded/.test(bank) && /in their own name/.test(bank) && (bank.match(/\[Official\]/g) || []).length >= 7);
  ok("127 doesn't suggest a bank", /We don(&#39;|')t suggest any bank/.test(bank));
  const coach = S.sec("money-coach").html({});
  ok("125 gives the National Consumer Helpline (Official) and makes no legal claim", /1915/.test(coach) && /\[Official\]/.test(coach) && /have not quoted any law/.test(coach));
}

/* ---------- 8. everything renders, links safe, no advice wording ---------- */
{
  const all = Object.keys(want).map(id => S.sec(id).html({ where: "guide" })).join("\n");
  ok("no undefined / NaN / inline handlers in any Phase 5 section", !htmlBad(all));
  const links = [...all.matchAll(/<a [^>]*>/g)].map(m => m[0]);
  ok("every link is https, new tab, noopener", links.length > 3 && links.every(a => /href="https:\/\//.test(a) && /target="_blank"/.test(a) && /rel="noopener"/.test(a)), links.filter(a => !/href="https/.test(a)));
  // Only the Phase 5 code (money.js, money-data.js and docs.js also hold older text with "never say 'you qualify'" notes).
  const from = (f, mark) => { const s = fs.readFileSync(path.join(MODS, f), "utf8"); return s.slice(s.indexOf(mark)); };
  const text = [fs.readFileSync(path.join(MODS, "myforms.js"), "utf8"), from("money.js", "Phase 5 shared helpers"), from("money-data.js", "Phase 5 (FEATURE-PLAN-2): 118"),
    from("docs.js", "126. Certificate renewal reminders (pure)")].join("\n");
  ok("Phase 5 code found for the wording scan", text.length > 20000);
  ok("no advice wording",!/you qualify|we recommend|best (bank|loan|scheme)|you should (open|choose|invest|borrow)|guaranteed? (refund|seat|rank)/i.test(text));
}

console.log(`test_myforms: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
