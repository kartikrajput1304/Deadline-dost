// Tests for the Phase 0 building blocks in exam-app/pwa/mods/kit.js (self.DD_KIT), the exam-day facts in
// mods/exam-info-data.js, the calendar feeds exam/<id>/dates.ics (run make_pages.mjs first) and design/REVIEW-LOG.md.
// Node built-ins only; nothing is written. Usage: node exam-app/tools/test_kit.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const DESIGN = path.resolve(PWA, "..", "..", "design");
const SRC = fs.readFileSync(path.join(PWA, "mods", "kit.js"), "utf8");
let passes = 0, fails = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("  ✗ " + msg); } };
const utf8 = s => Buffer.byteLength(s, "utf8");

/* ---------- 1. pure part, no DD ---------- */
const pure = { self: {} }; vm.createContext(pure);
vm.runInContext(SRC, pure, { filename: "kit.js" });
const K = pure.self.DD_KIT;
ok(K && K.v === 1, "kit loads without DD and sets self.DD_KIT");
ok(!("ticks" in K) && !("mine" in K), "without DD only the pure part is defined");
const I = K.ics;

// alarms
for (const t of ["-P3D", "-P1D", "-PT15H", "PT7H", "PT9H", "-PT30M", "PT0M", "-P1DT6H", "-P2W"]) ok(I.alarmOk(t), `alarm ${t} accepted`);
for (const t of ["", "P", "-PT", "-P3", "3D", "-P1DT", "-PT1H2", "TRIGGER:-P1D", "-P1D\r\nX:1", null, 5]) ok(!I.alarmOk(t), `alarm ${JSON.stringify(t)} refused`);

// one event, several alarms, deduped and capped
{
  const e = I.event({ uid: "t1", day: "2027-01-21", sum: "JEE Main: exam", alarms: ["-PT15H", "PT6H", "-PT15H", "bad", "-P1D", "-P2D", "-P3D", "-P7D", "-P14D"] });
  ok(e.alarms.length === I.ALARMS_MAX && e.alarms[0] === "-PT15H" && e.alarms[1] === "PT6H" && !e.alarms.includes("bad"), "alarms deduped, invalid dropped, capped at " + I.ALARMS_MAX);
  ok(e.end === "2027-01-22", "all-day event ends the next day");
  const f = I.file([e], { stamp: "20261205T000000Z" });
  ok((f.match(/BEGIN:VALARM/g) || []).length === 5 && f.includes("TRIGGER:-PT15H\r\n") && f.includes("TRIGGER:PT6H\r\n"), "file has one VALARM per trigger");
  ok(f.includes("DTSTAMP:20261205T000000Z") && f === I.file([e], { stamp: "20261205T000000Z" }), "fixed stamp gives the same file twice");
  ok(/\r\n$/.test(f) && !/[^\r]\n/.test(f), "every line ends in CRLF");
}
ok(I.event({ uid: "x", day: "2027-02-30", sum: "s" }) === null && I.event({ day: "2027-01-01", sum: "s" }) === null, "bad date or no uid gives no event");
ok(I.event({ uid: "x", day: "2027-01-01", end: "2027-01-05", sum: "s" }).end === "2027-01-06", "window ends the day after its last day");
ok(I.event({ uid: "x", day: "2027-12-31", sum: "s" }).end === "2028-01-01", "year rollover");

// timed event (single dated reminder)
{
  const r = I.reminder({ id: "fee-proof", day: "2027-03-01", at: "18:30", mins: 30, title: "Download the confirmation page" });
  ok(r && r.start === "20270301T183000" && r.endT === "20270301T190000" && r.alarms.join() === "PT0M", "timed reminder: floating local start/end, alarm at the time");
  const f = I.file([r]);
  ok(f.includes("DTSTART:20270301T183000\r\n") && !f.includes("VALUE=DATE"), "timed reminder uses DTSTART with a time");
  const d = I.reminder({ id: "renew", day: "2027-04-01", title: "Renew income certificate" });
  ok(d && d.end === "2027-04-02" && d.alarms.join() === "PT9H", "all-day reminder rings at 9 am that day");
  ok(I.reminder({ id: "renew", day: "2027-04-01", at: "25:00", title: "x" }).end === "2027-04-02", "bad time falls back to all-day");
  ok(I.reminder({ id: "Bad Id", day: "2027-04-01", title: "x" }) === null && I.reminder({ id: "a", day: "2027-04-01", title: "  " }) === null, "reminder needs a clean id and a title");
  ok(I.reminder({ id: "a", day: "2027-04-01", title: "x", alarms: ["-P1D", "-PT2H"] }).alarms.join() === "-P1D,-PT2H", "reminder takes several alarms");
}

// escaping and folding (Hindi text is 3 bytes a character)
{
  const long = "परीक्षा की तारीख; शुल्क, और नियम\nदूसरी पंक्ति ".repeat(6);
  const f = I.file([I.event({ uid: "h", day: "2027-01-01", sum: long, desc: long })]);
  const lines = f.split("\r\n");
  ok(lines.every(l => utf8(l) <= 75), "no line over 75 bytes after folding");
  ok(f.includes("\\;") && f.includes("\\,") && f.includes("\\n") && !lines.some(l => /^[^ ].*[^\\]\n/.test(l)), "; , and newlines escaped");
  const unfolded = f.replace(/\r\n /g, "");
  ok(unfolded.includes("SUMMARY:" + I.text(long.slice(0, 200))), "unfolding gives back the escaped text with no character split");
}

// exam events: Official and Reported only, past windows dropped when today is given
{
  const x = { id: "demo", n: "Demo Exam", u: "https://example.nic.in" };
  const evs = [
    { k: "form1", a: "2026-11-01", b: "2026-12-20", t: "Form", s: "o" },
    { k: "exam1", a: "2027-01-10", b: "2027-01-12", t: "Exam", s: "r" },
    { k: "result1", a: "2027-02-10", t: "Result", s: "e" },
    { k: "admit1", a: "2026-10-01", t: "Old admit card", s: "o" },
    { k: "akey1", a: "bad", t: "?", s: "o" },
  ];
  const now = I.examEvents(x, evs, { today: "2026-12-11" });
  ok(now.length === 2 && now.every(e => !/Expected/.test(e.sum)), "today: form closes + exam only (no Expected, no past, no form-opens in the past)");
  ok(now.find(e => /form closes/.test(e.sum)).alarms.join() === "-P3D,-P1D", "deadline alarms default to 3 days and 1 day before");
  ok(now.find(e => /exam/.test(e.sum)).end === "2027-01-13", "exam window end is inclusive");
  const all = I.examEvents(x, evs);
  ok(all.length === 4 && all.some(e => /form opens/.test(e.sum)) && all.some(e => /admit card/.test(e.sum)), "feed (no today): keeps past Official/Reported dates");
  ok(all.find(e => /form opens/.test(e.sum)).alarms.length === 0, "form opens has no alarm");
  ok(I.examEvents(x, evs, { alarms: ["-PT15H", "PT6H"] }).find(e => /exam/.test(e.sum)).alarms.join() === "-PT15H,PT6H", "custom alarms per exam (evening before + morning)");
}

/* ---------- 2. gates (F6) and review log ---------- */
{
  const plan = fs.readFileSync(path.join(DESIGN, "FEATURE-PLAN-2.md"), "utf8");
  const R = [...plan.matchAll(/^\| (\d{3})(?: ★)? \|.*\| R \|$/gm)].map(m => m[1]).sort();
  const F = Object.keys(K.GATES).filter(f => /^f\d{3}$/.test(f)).map(f => f.slice(1)).sort();
  ok(R.length === 55, `plan has 55 ideas marked R (found ${R.length})`);
  ok(R.join() === F.join(), `one fNNN flag per R idea (missing: ${R.filter(n => !F.includes(n)).join(",")}; extra: ${F.filter(n => !R.includes(n)).join(",")})`);
  for (const f of ["money", "calm", "quiz", "photo", "mock", "predictor", "planb"]) ok(K.gateOk(f), `existing gate ${f} kept`);
  ok(Object.keys(K.GATES).every(f => /^[a-z0-9-]{1,30}$/.test(f)), "every flag fits the ?flags= rule in index.html");
  ok(Object.values(K.GATES).every(g => K.REVIEWERS[g.rev] && g.what), "every gate names a known reviewer kind and a feature");
  ok(!K.gateOk("toString") && !K.gateOk("f999"), "unknown names are not gates");
  const log = fs.readFileSync(path.join(DESIGN, "REVIEW-LOG.md"), "utf8");
  const logFlags = [...log.matchAll(/^\|[^|]*\|[^|]*\| `([a-z0-9-]+)` \|[^|]*\| ([a-z, ]+) \|/gm)];
  ok(logFlags.map(m => m[1]).sort().join() === Object.keys(K.GATES).sort().join(), "REVIEW-LOG.md lists exactly the kit's flags");
  ok(logFlags.every(m => ["not reviewed", "built, not reviewed", "in review", "changes asked", "approved"].includes(m[2].trim())), "every review-log status is a known value");
}

/* ---------- 3. browser part with a stub DD and a fake localStorage ---------- */
function browser(ls = new Map()) { // pass the same Map again to simulate the next session on the same phone
  const on = {}, toasts = [];
  const localStorage = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DD = {
    TODAY: "2026-12-11", esc, fmt: s => s, t: (k, fb, v) => v ? fb.replace(/\{(\w+)\}/g, (m, x) => x in v ? String(v[x]) : m) : fb,
    get: (k, d) => { if (!/^ea-[a-z0-9-]{1,30}$/.test(k)) return d; const v = localStorage.getItem(k); try { return v ? JSON.parse(v) : d; } catch { return d; } },
    set: (k, v) => { if (/^ea-[a-z0-9-]{1,30}$/.test(k)) localStorage.setItem(k, JSON.stringify(v)); },
    on: (a, fn) => { if (!on[a]) on[a] = fn; }, render() {}, toast: m => toasts.push(m), flag: f => f === "f120",
    load: () => Promise.resolve(), fact: (f, show) => !f || f.v == null ? "Not on file yet." : `${show ? show(f.v) : esc(f.v)} [${f.st}]`,
  };
  const errors = [];
  const ctx = { self: {}, DD, localStorage, console: { error: (...a) => errors.push(a.join(" ")), log() {} }, setTimeout, confirm: () => true };
  ctx.self.DD = DD; vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: "kit.js" });
  return { K: ctx.self.DD_KIT, ls, on, toasts, errors, ctx };
}
{
  const B = browser(), K2 = B.K;
  ok(["kit-tick", "kit-reset", "kit-mine-on", "kit-mine-clear", "kit-print"].every(a => typeof B.on[a] === "function"), "actions registered: kit-tick, kit-reset, kit-mine-on, kit-mine-clear, kit-print");
  ok(K2.gate("f120") && !K2.gate("f121") && !K2.gate("nonsense"), "K.gate follows DD.flag for registered flags only");

  // F1 tick list
  const L = K2.ticks({ id: "kit-demo", key: "ea-kit-demo", title: "Exam-day bag", print: true, items: [{ id: "admit", label: "Admit card" }, { id: "id", label: "Photo ID <b>" }, { id: "Bad Id", label: "x" }] });
  ok(L && L.total === 2, "tick list keeps valid items only");
  ok(L.done() === 0 && !B.ls.has("ea-kit-demo"), "nothing saved before a tick");
  B.on["kit-tick"]({ getAttribute: a => ({ "data-kit-list": "kit-demo", "data-kit-item": "admit" }[a]), checked: true });
  ok(L.done() === 1 && JSON.parse(B.ls.get("ea-kit-demo")).admit === "2026-12-11", "tick saved with today's date");
  L.set("nope", true); ok(L.done() === 1, "unknown item ignored");
  const h = L.html();
  ok(/id="kit-c-kit-demo-admit"[^>]* checked/.test(h) && !/kit-c-kit-demo-id"[^>]* checked/.test(h), "html shows the saved tick");
  ok(h.includes("Photo ID &lt;b&gt;") && !h.includes("<b>"), "labels escaped");
  ok(h.includes('data-dd="kit-print"') && h.includes('data-kit-target="kit-l-kit-demo"') && h.includes('data-dd="kit-reset"'), "print and reset buttons present");
  ok(h.includes("1 of 2 done"), "progress line");
  B.on["kit-reset"]({ getAttribute: () => "kit-demo" });
  ok(L.done() === 0 && !B.ls.has("ea-kit-demo"), "reset removes the key from the phone");
  L.set("admit", true); L.set("admit", false); ok(!B.ls.has("ea-kit-demo"), "un-ticking the last item removes the key");
  ok(K2.ticks({ id: "kit-long", key: "ea-" + "x".repeat(31), items: [] }) === null, "key over ea- + 30 chars refused (DD.set would drop it)");
  ok(K2.ticks({ id: "kit-bad", key: "state", items: [] }) === null, "key without ea- refused");
  B.ls.set("ea-kit-demo", "null"); ok(L.done() === 0, "a stored null reads as no ticks");
  B.ls.set("ea-kit-demo", JSON.stringify({ admit: "yes", id: true })); ok(L.done() === 1, "malformed tick values ignored");

  // F2 my-data store
  const bad = [
    [{ id: "password", label: "Portal password" }], [{ id: "otp", label: "Code" }], [{ id: "login", label: "OTP received" }],
    [{ id: "pin", label: "PIN" }], [{ id: "upi", label: "UPI PIN" }], [{ id: "card", label: "CVV" }], [{ id: "pw", label: "Pass word" }],
    [{ id: "x", label: "Login", type: "password" }], [{ id: "Bad", label: "x" }], [{ id: "x", label: "" }],
  ];
  for (const f of bad) ok(K2.mine({ id: "kit-m", key: "ea-kit-m", fields: f }) === null, `field refused: ${JSON.stringify(f[0])}`);
  ok(K2.fieldOk({ id: "app-no", label: "Application number" }) && K2.fieldOk({ id: "paid-on", label: "Fee paid on", type: "date" }) && K2.fieldOk({ id: "opinion", label: "Opinion" }), "normal fields allowed (opinion is not 'pin')");
  ok(K2.fieldOk({ id: "pin-code", label: "PIN code" }) && !K2.fieldOk({ id: "atm-pin", label: "ATM PIN" }) && !K2.fieldOk({ id: "x", label: "Your PIN" }), "postal PIN code allowed; a PIN is not");
  const M = K2.mine({ id: "kit-forms", key: "ea-kit-forms", title: "My forms", fields: [{ id: "app-no", label: "Application number", max: 20 }, { id: "paid-on", label: "Fee paid on", type: "date" }, { id: "amt", label: "Amount", type: "number" }, { id: "note", label: "Note", type: "note" }] });
  ok(M && !M.on() && M.set("app-no", "123") === false && !B.ls.has("ea-kit-forms"), "off by default: nothing saved before opting in");
  ok(/Save on this phone/.test(M.html()) && /On this phone only/.test(M.html()) && !/<input/.test(M.html()), "off: shows the opt-in button and the phone-only note, no inputs");
  B.on["kit-mine-on"]({ getAttribute: () => "kit-forms" });
  ok(M.on() && /<input/.test(M.html()) && /Never type passwords or OTPs/.test(M.html()), "on: inputs and the note");
  M.set("app-no", "  2510\u0007ABCDEFGHIJKLMNOPQRSTUVWXYZ"); M.set("paid-on", "2026-02-30"); M.set("amt", "1000"); M.set("note", "line1\nline2");
  const v = M.values();
  ok(v["app-no"] === "  2510ABCDEFGHIJKLMN" && !("paid-on" in v) && v.amt === "1000" && v.note === "line1\nline2", "values cleaned: control chars, max length, bad date dropped, note keeps lines");
  M.set("amt", "12abc"); ok(!("amt" in M.values()), "bad number dropped");
  M.set("evil", "x"); ok(!("evil" in JSON.parse(B.ls.get("ea-kit-forms")).v), "unknown field not saved");
  M.set("app-no", '"><script>'); ok(!M.html().includes("<script>") && M.html().includes("&quot;&gt;&lt;script&gt;"), "saved values escaped in the html");
  ok(!/https?:\/\/|fetch|XMLHttpRequest|sendBeacon/.test(SRC.replace(/https:\/\/[^\s"'`]*/g, "").replace(/"https:\/\/"/g, "")), "kit has no network calls");
  B.on["kit-mine-clear"]({ getAttribute: () => "kit-forms" });
  ok(!B.ls.has("ea-kit-forms") && !M.on(), "Delete and stop saving removes the key");

  // registry + clearAll
  L.set("admit", true); M.start(); M.set("app-no", "1"); B.ls.set("ea-state", "{}");
  ok(K2.keys().sort().join() === "ea-kit-demo,ea-kit-forms", "every kit key is registered (refused definitions are not)");
  ok(JSON.parse(B.ls.get("ea-kit-keys")).sort().join() === "ea-kit-demo,ea-kit-forms", "keys holding data are listed in ea-kit-keys on the phone");
  K2.clearAll();
  ok(!B.ls.has("ea-kit-demo") && !B.ls.has("ea-kit-forms") && !B.ls.has("ea-kit-keys") && B.ls.has("ea-state"), "clearAll removes kit keys and its index, and nothing else");
  // Next session: a Guide module that saved data last time has not loaded yet; clearAll must still reach its key.
  L.set("admit", true); M.start(); M.set("app-no", "9");
  const B2 = browser(B.ls);
  ok(B2.K.keys().sort().join() === "ea-kit-demo,ea-kit-forms", "next session: keys known before any module defines its store");
  B2.K.clearAll();
  ok(!B.ls.has("ea-kit-demo") && !B.ls.has("ea-kit-forms") && !B.ls.has("ea-kit-keys") && B.ls.has("ea-state"), "next session: clearAll removes data saved in an earlier session");
  ok(B2.K.ticks({ id: "kit-x", key: "ea-kit-keys", items: [] }) === null, "the index key cannot be used as a store");

  // F4 print without a page: no crash, just false
  ok(K2.print("kit-l-kit-demo", "x") === false, "print returns false where there is no page");
  ok(K2.printButton("a\"b", "T").includes('data-kit-target="a&quot;b"'), "print button escapes its target");
  ok(B.errors.length > 0 && B.errors.every(e => /^kit\.(ticks|mine)/.test(e)), "refused definitions log a clear error");

  // F3 exam facts through the kit
  vm.runInContext(fs.readFileSync(path.join(PWA, "mods", "exam-info-data.js"), "utf8"), B.ctx);
  const info = B.ctx.self.DD_EXAMINFO;
  ok(info && ["jeemain", "neet", "cuet"].every(id => K2.info(id)), "exam-info data for jeemain, neet, cuet");
  ok(K2.info("nda") === null, "no data → null (field left out, not guessed)");
  ok(K2.infoShow("jeemain", "hindi").startsWith("Yes") && K2.infoShow("jeemain", "akeyFee").startsWith("₹200") && K2.infoShow("jeemain", "domains").startsWith("jeemain.nta.nic.in, nta.ac.in"), "infoShow formats booleans, fees and lists");
  ok(K2.infoShow("nda", "dress") === "Not on file yet.", "missing field shows 'not on file'");
  ok(Object.values(info).every(x => Object.keys(x).every(k => k in K.INFO_FIELDS)), "every data field is a known kit field");
  ok(Object.values(info.jeemain).every(f => f.st === "o") && Object.values(info.neet).concat(Object.values(info.cuet)).every(f => f.st === "r" && (typeof f.v !== "string" || /^2026 notice|^https:/.test(f.v))), "JEE Main 2027 facts Official; NEET/CUET from the 2026 notice marked Reported and say so");
}

/* ---------- 4. wiring and the static feeds ---------- */
{
  const html = fs.readFileSync(path.join(PWA, "index.html"), "utf8"), sw = fs.readFileSync(path.join(PWA, "sw.js"), "utf8");
  const MODS = vm.runInNewContext("(" + html.match(/const MODS = (\{[\s\S]*?\});/)[1] + ")");
  ok(MODS.boot[0] === "mods/kit.js", "kit.js is the first boot module");
  ok(![...MODS.guide, ...MODS.study].includes("mods/kit.js") && !MODS.boot.includes("mods/exam-info-data.js"), "kit only in boot; exam-info data lazy");
  ok(/"mods\/kit\.js"/.test(sw.match(/const SHELL = \[[\s\S]*?\];/)[0]), "sw.js precaches kit.js");

  const ctx = { self: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(PWA, "data.js"), "utf8"), ctx);
  const E = ctx.self.EXAMS, feed = JSON.parse(fs.readFileSync(path.join(PWA, "updates.json"), "utf8"));
  let missing = [], badLines = [], expected = [], count = 0, mismatch = [];
  for (const x of E) {
    const f = path.join(PWA, "exam", x.id, "dates.ics");
    if (!fs.existsSync(f)) { missing.push(x.id); continue; }
    const t = fs.readFileSync(f, "utf8");
    if (!t.startsWith("BEGIN:VCALENDAR\r\n") || !t.endsWith("END:VCALENDAR\r\n") || /[^\r]\n/.test(t)) badLines.push(x.id + ": not CRLF / not a calendar");
    if (t.split("\r\n").some(l => utf8(l) > 75)) badLines.push(x.id + ": line over 75 bytes");
    if (/Expected/.test(t.replace(/\r\n /g, ""))) expected.push(x.id);
    const n = (t.match(/BEGIN:VEVENT/g) || []).length; count += n;
    // Same number of events as the Official/Reported rows (data.js + updates.json) give.
    const map = new Map(x.ev.map(e => [e[0], { k: e[0], a: e[1], b: e[2], t: e[3], s: e[4] }]));
    for (const u of (feed.updates || []).filter(u => u && u.exam === x.id).sort((p, q) => (p.at || 0) - (q.at || 0))) map.set(String(u.key || "notice"), { k: String(u.key || "notice"), a: u.a, b: u.b, t: String(u.text || ""), s: u.status });
    if (K.ics.examEvents(x, [...map.values()]).length !== n) mismatch.push(x.id);
    if (/DTSTAMP:(?!\d{8}T000000Z)/.test(t)) badLines.push(x.id + ": DTSTAMP is not the data date");
    if (/ATTENDEE|ORGANIZER|ea-/.test(t)) badLines.push(x.id + ": personal fields");
  }
  ok(!missing.length, `every exam has exam/<id>/dates.ics (missing: ${missing.slice(0, 5).join(",")}) — run make_pages.mjs`);
  ok(!badLines.length, "feeds are valid CRLF calendars, folded, data-dated, no personal fields: " + badLines.slice(0, 3).join(" | "));
  ok(!expected.length, "no Expected dates in any feed: " + expected.join(","));
  ok(!mismatch.length, "each feed has exactly its Official/Reported events: " + mismatch.slice(0, 5).join(","));
  ok(count > 0, `feeds hold ${count} events`);
  const page = fs.readFileSync(path.join(PWA, "exam", "jeemain", "index.html"), "utf8");
  ok(page.includes('href="/exam/jeemain/dates.ics"'), "exam page links its calendar feed");
}

console.log(`test_kit: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
