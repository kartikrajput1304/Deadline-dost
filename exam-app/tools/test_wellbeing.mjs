// Phase 6 (wellbeing and rights) tests: gates, helpline facts and their official sources, Tele-MANAS 14416 on every
// section that talks about distress, the trusted-people store (opt-in, saved on the phone, deleted on clear), the
// anti-ragging calendar reminder, the safe-stay tick list, the Supreme Court card's wording, the disability facts'
// shape, and no network use. Runs the real module files in node:vm with a stub DD.
//   node exam-app/tools/test_wellbeing.mjs
// Node built-ins only. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const MODS = path.join(ROOT, "mods");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 400) : "")); } };

/* ---------- sandbox ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = d => { const [y, m, dd] = String(d).split("-").map(Number); return `${dd} ${MON[m - 1]} ${y}`; };
const TODAY = "2026-12-11";
const FLAGS = new Set(), secs = [], on = {}, store = {}, loads = [], toasts = [], downloads = [];
let net = 0, follows = [];
const DD = {
  esc, fmt, short: fmt, TODAY, isDate: v => /^\d{4}-\d{2}-\d{2}$/.test(v),
  safeUrl: u => /^https:\/\//.test(String(u || "")) ? String(u) : "",
  t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? v[x] : m) : fb,
  fact: (f, show) => !f || f.v == null ? "Not on file yet." : f.st !== "o" ? "Not confirmed yet." : (show ? show(f.v) : esc(f.v)) + " [Official]",
  section: (where, d) => secs.push({ where, ...d }), on: (a, fn) => { if (on[a]) throw new Error("duplicate action " + a); on[a] = fn; },
  get: (k, d) => k in store && store[k] !== null ? store[k] : d, set: (k, v) => { store[k] = v; },
  render() {}, toast: m => toasts.push(m), go() {}, openExam() {}, flag: f => FLAGS.has(f), kindLabel: k => k,
  days: d => Math.round((Date.parse(d) - Date.parse(TODAY)) / 864e5), events: () => [], follows: () => follows,
  load: src => { loads.push(src); vm.runInContext(fs.readFileSync(path.join(ROOT, src), "utf8"), ctx, { filename: src }); return Promise.resolve(); },
  byId: {}, exams: [], cats: {},
};
const noNet = () => { net++; throw new Error("network call"); };
const self = { DD, fetch: noNet, XMLHttpRequest: noNet, navigator: { sendBeacon: noNet } };
const ctx = vm.createContext({ self, DD, console, URL, setTimeout, document: undefined, fetch: noNet, XMLHttpRequest: noNet });
vm.runInContext(read("data.js"), ctx, { filename: "data.js" });
DD.exams = self.EXAMS; for (const x of self.EXAMS) DD.byId[x.id] = x;
const FILES = ["kit.js", "safety.js", "wellbeing.js", "rights.js", "access-support.js"];
for (const f of FILES) vm.runInContext(fs.readFileSync(path.join(MODS, f), "utf8"), ctx, { filename: f });
const K = self.DD_KIT, W = self.DD_WELL, R = self.DD_RIGHTS;
K.ics.download = (list, name) => { downloads.push({ list, name }); return true; }; // no Blob/document in node
const sec = id => secs.find(s => s.id === id);
const html = (id, flags) => { FLAGS.clear(); for (const f of flags || [sec(id).gated]) FLAGS.add(f); try { return sec(id).html({ where: "guide" }); } finally { FLAGS.clear(); } };

/* ---------- 1. registration and gates ---------- */
const GATED = { "well-talk": "f130", "well-trusted": "f131", "well-parents": "f179", "well-starters": "f137",
  "rights-ragging": "f133", "rights-coaching": "f132", "rights-stay": "f134", "rights-online": "f138", "rights-schools": "f184", "access-support": "f141" };
for (const [id, g] of Object.entries(GATED)) {
  const s = sec(id);
  ok(`${id} is a Guide section behind gate ${g}`, s && s.where === "guide" && s.gated === g, s && [s.where, s.gated]);
  ok(`${id}: ${g} is a known kit gate`, K.gateOk(g));
}
ok("the four wellbeing sections sit in the Calm space's group, \"Wellbeing\"", ["well-talk", "well-trusted", "well-parents", "well-starters"].every(id => sec(id).group === "Wellbeing"));
ok("the rights sections share one group", new Set(Object.keys(GATED).filter(id => id.startsWith("rights-")).map(id => sec(id).group)).size === 1);
const visible = flags => secs.filter(d => !d.gated || flags.has(d.gated)).map(d => d.id); // same rule as ddVisible in index.html
ok("with no flags, none of the 10 Phase 6 sections show", Object.keys(GATED).every(id => !visible(new Set()).includes(id)));
for (const [id, g] of Object.entries(GATED)) ok(`?flags=${g} shows only ${id} of the ten`, Object.keys(GATED).filter(x => visible(new Set([g])).includes(x)).join() === id);
ok("the other phases' flags don't show any of them", Object.keys(GATED).every(id => !visible(new Set(["calm", "f129", "f140", "f120"])).includes(id)));
const log = fs.readFileSync(path.join(ROOT, "..", "..", "design", "REVIEW-LOG.md"), "utf8");
for (const g of Object.values(GATED)) ok(`REVIEW-LOG: ${g} is "built, not reviewed"`, new RegExp("`" + g + "` \\|[^|]*\\| built, not reviewed \\|").test(log));
const HTML = read("index.html");
const MODSOBJ = vm.runInNewContext("(" + HTML.match(/const MODS = (\{[\s\S]*?\});/)[1] + ")");
for (const f of ["mods/wellbeing.js", "mods/rights.js", "mods/access-support.js"]) ok(`${f} is in the lazy Guide group, not boot`, MODSOBJ.guide.includes(f) && !MODSOBJ.boot.includes(f));
ok("rights.js is listed after safety.js (it reuses safety's cyber crime facts)", MODSOBJ.guide.indexOf("mods/rights.js") > MODSOBJ.guide.indexOf("mods/safety.js"));
ok("access-data.js is not in MODS: it loads only when the section is drawn", ![...MODSOBJ.boot, ...MODSOBJ.guide, ...MODSOBJ.study].includes("mods/access-data.js"));
const SHELL = vm.runInNewContext(read("sw.js").match(/const SHELL = (\[[\s\S]*?\]);/)[1]);
ok("none of the new files are precached", !SHELL.some(f => /wellbeing|rights|access-/.test(f)));

/* ---------- 2. helpline facts: official sources ---------- */
const official = u => { try { const h = new URL(u).hostname; return /(\.gov\.in|\.nic\.in|\.ac\.in)$/.test(h) || h === "antiragging.in"; } catch { return false; } };
const allFacts = { ...Object.fromEntries(Object.entries(W.facts).map(([k, f]) => ["well." + k, f])), ...Object.fromEntries(Object.entries(R.facts).map(([k, f]) => ["rights." + k, f])) };
for (const [k, f] of Object.entries(allFacts)) ok(`fact ${k}: Official, official-domain https src, checked 2026-12-11`, f.st === "o" && f.v != null && /^https:\/\//.test(f.src) && official(f.src) && f.ck === "2026-12-11", f);
ok("Tele-MANAS 14416 and 1800-89-14416 from the DGHS (MoHFW) page", W.facts.tmShort.v === "14416" && W.facts.tmTollFree.v === "1800-89-14416" && /dghs\.mohfw\.gov\.in/.test(W.facts.tmShort.src));
ok("rights.js has the same Tele-MANAS and Manodarpan facts as wellbeing.js", ["tmShort", "tmTollFree", "mdNumber", "mdWho"].every(k => JSON.stringify(R.facts[k]) === JSON.stringify(W.facts[k])));
ok("Manodarpan 8448440632 from NCERT (ncert.nic.in)", W.facts.mdNumber.v === "8448440632" && /ncert\.nic\.in/.test(W.facts.mdNumber.src));
ok("Manodarpan export for the chat: number, who, by, site, all Official", ["number", "who", "by", "site"].every(k => W.manodarpan[k] && W.manodarpan[k].st === "o") && W.manodarpan.number.v === "8448440632" && W.manodarpan.site.v === "https://manodarpan.education.gov.in/");
ok("no hours are claimed for Manodarpan (none on the official page)", !/24\s*x\s*7|24×7|hours/i.test(JSON.stringify(W.manodarpan)));
ok("anti-ragging helpline 1800-180-5522 and email from UGC's own site", R.facts.arHelpline.v === "1800-180-5522" && R.facts.arEmail.v === "helpline@antiragging.in" && /ugc\.gov\.in/.test(R.facts.arHelpline.src));
ok("Supreme Court facts come from sci.gov.in and are dated 25 July 2025", ["scCase", "scDate", "scApplies", "scStudent", "scStaff", "scStates", "scDistrict", "scUntil"].every(k => /\.sci\.gov\.in\//.test(R.facts[k].src)) && R.facts.scDate.v === "2025-07-25");
ok("every Supreme Court point has a plain summary and the judgment's own words", [...R.facts.scStudent.v, ...R.facts.scStaff.v].every(x => x.t && x.q && x.q.length < 160));

/* ---------- 3. rendering, links, 14416 where distress is discussed ---------- */
const DISTRESS = ["well-talk", "well-trusted", "well-parents", "well-starters", "rights-ragging", "rights-coaching", "rights-stay", "rights-online", "rights-schools"];
for (const id of Object.keys(GATED)) {
  let h = ""; try { h = html(id); } catch (e) { h = "THREW " + e.message; }
  ok(`${id} renders`, h && !/THREW|undefined|NaN|\[object Object\]/.test(h), h.slice(0, 120));
  const links = [...h.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)];
  ok(`${id}: links are https (new tab, noopener), tel: digits, or #guide/`, links.every(m => (/^https:\/\//.test(m[1]) && /target="_blank"/.test(m[0]) && /rel="noopener"/.test(m[0])) || /^tel:\+?\d+$/.test(m[1]) || /^#guide\/[a-z0-9-]+$/.test(m[1])), links.map(m => m[1]));
  ok(`${id}: every https link is an official domain`, links.filter(m => /^https/.test(m[1])).every(m => official(m[1])), links.map(m => m[1]).filter(u => /^https/.test(u) && !official(u)));
  ok(`${id}: no script or inline handlers`, !/<script|\son[a-z]+\s*=/i.test(h));
  ok(`${id}: no diagnosis or medicine wording`, !/diagnos|prescri|medicat|therap(y|ist)|cure\b/i.test(h.replace(/<[^>]+>/g, " ")));
}
for (const id of DISTRESS) ok(`${id}: Tele-MANAS 14416 shown and tap-to-call, with only its own flag on`, /href="tel:14416"/.test(html(id)) && /14416/.test(html(id).replace(/<[^>]+>/g, " ")));
// The same with safety.js's facts missing (Guide scripts load in parallel): the 14416 line must not depend on them.
{ const keep = self.DD_SAFETY; self.DD_SAFETY = undefined; const h = html("rights-online"); self.DD_SAFETY = keep;
  ok("rights-online still shows 14416 when safety.js hasn't loaded yet", /href="tel:14416"/.test(h)); }
const talk = html("well-talk");
ok("130: shows Manodarpan's number as tap-to-call, the ministry and the website", /href="tel:8448440632"/.test(talk) && /Ministry of Education/.test(talk) && /href="https:\/\/manodarpan\.education\.gov\.in\/"/.test(talk));
ok("130: says parents and teachers can call Manodarpan", /Parents and teachers can call Manodarpan/.test(talk));
ok("179: parent card has both helplines and a print button", /tel:14416/.test(html("well-parents")) && /tel:8448440632/.test(html("well-parents")) && /data-dd="kit-print"/.test(html("well-parents")));
const rag = html("rights-ragging");
ok("133: anti-ragging helpline tap-to-call, email, 24x7 and the portal", /href="tel:18001805522"/.test(rag) && /helpline@antiragging\.in/.test(rag) && /24x7/.test(rag) && /href="https:\/\/antiragging\.in\/"/.test(rag));
const co = html("rights-coaching"), coText = co.replace(/<[^>]+>/g, " ");
ok("132: dated 25 Jul 2025 and names the case", /25 Jul 2025/.test(co) && /Sukdeb Saha/.test(co));
ok("132: batch-segregation rule is worded 'as far as possible', never as a flat ban", /as far as possible/.test(coText) && !/\b(banned|is illegal|not allowed)\b/i.test(coText));
ok("132: no case facts or self-harm method details (ceiling fans, rooftops)", !/ceiling|rooftop|balcon|fan\b|CBI|Visakhapatnam|death/i.test(coText));
ok("132: says it is not legal advice and that the district committee is not confirmed", /not legal advice/.test(coText) && /could not confirm whether your state/.test(coText));
ok("184: numbers for staff, and the staff duties (training twice a year, referral)", /tel:14416/.test(html("rights-schools")) && /tel:8448440632/.test(html("rights-schools")) && /twice a year/.test(html("rights-schools")) && /referring a student/.test(html("rights-schools")));
ok("184 and 132 never print a guideline numeral, only para 35", !/guideline (I|V|X)+\b|\((i|v|x)+\)/i.test(html("rights-schools") + co));
const onl = html("rights-online");
ok("138: uses safety.js's 1930 and cybercrime.gov.in facts", /href="tel:1930"/.test(onl) && /href="https:\/\/cybercrime\.gov\.in\/"/.test(onl));
ok("138: says not to post the admit card or scorecard", /admit card, scorecard/.test(onl));
ok("an escaped title never carries HTML", Object.keys(GATED).every(id => !/[<>]/.test(sec(id).title)));

/* ---------- 4. 131 trusted people: opt-in, on the phone, deleted on clear ---------- */
const L = sec("well-trusted").logic;
ok("telOf keeps digits and a leading +", L.telOf("+91 98765-43210") === "+919876543210" && L.telOf(" 011 2345 6789 ") === "01123456789");
ok("telOf refuses letters, scripts and odd lengths", ["javascript:alert(1)", "abc", "12", "1".repeat(16), "+", "9876<b>", ""].every(s => L.telOf(s) === ""));
const before = Object.keys(store).length;
let tr = html("well-trusted");
ok("off by default: nothing stored, a 'Save on this phone' button, no saved numbers", !("ea-trusted" in store) && /data-dd="kit-mine-on"/.test(tr) && /Save on this phone/.test(tr) && !/<input/.test(tr));
ok("says it is on this phone only and never sent", /On this phone only\. Not sent anywhere/.test(tr));
ok("rendering wrote nothing to storage", Object.keys(store).length === before);
const el = attrs => ({ getAttribute: a => attrs[a] ?? null, checked: attrs.checked });
on["kit-mine-on"](el({ "data-kit-store": "well-trusted" }));
ok("tapping 'Save on this phone' turns the store on under ea-trusted", store["ea-trusted"] && store["ea-trusted"].on === true);
ok("ea-trusted is registered for 'Clear my data'", K.keys().includes("ea-trusted"));
tr = html("well-trusted");
ok("when on: three name and three phone fields, and the delete button", (tr.match(/data-kit-field="p\d-(name|phone)"/g) || []).length === 6 && /data-dd="kit-mine-clear"/.test(tr));
// Save values through the kit's own store logic (same key and fields), as typing would.
const api = K.mine({ id: "well-trusted-t", key: "ea-trusted", fields: W.logic.FIELDS });
api.set("p1-name", "Amma"); api.set("p1-phone", "+91 98765 43210");
api.set("p2-name", "<img src=x onerror=alert(1)>"); api.set("p2-phone", "011-2345-6789");
api.set("p3-name", "Bad"); api.set("p3-phone", "javascript:alert(1)");
tr = html("well-trusted");
ok("saved people show as tap-to-call buttons", /href="tel:\+919876543210">📞 Amma</.test(tr) && /href="tel:01123456789"/.test(tr));
ok("a name is escaped", !/<img src=x/.test(tr) && /&lt;img/.test(tr));
ok("a non-number never becomes a link", !/tel:javascript|href="javascript/.test(tr) && !/📞 Bad</.test(tr));
ok("values are stored only on the phone key", JSON.stringify(store["ea-trusted"]).includes("Amma"));
ok("callsHtml: no people, no buttons", L.callsHtml([]) === "");
ok("callsHtml re-checks every number before it becomes a link", !/href="tel:/.test(L.callsHtml([{ name: "X", tel: "javascript:alert(1)", shown: "x" }])));
{ // after(): leaving a field refills only the call buttons, in place (no redraw that would move focus)
  let renders = 0; const keepRender = DD.render; DD.render = () => { renders++; };
  const handlers = [], out = { innerHTML: "" };
  const fld = (f, v) => ({ value: v, getAttribute: a => a === "data-kit-field" ? f : "well-trusted", addEventListener: (ev, fn) => handlers.push([ev, fn]) });
  const root = { querySelectorAll: () => [fld("p1-name", "Didi"), fld("p1-phone", "98765 00000"), fld("p2-name", "X"), fld("p2-phone", "not a number")], querySelector: s => s === "#well-tr-calls" ? out : null };
  sec("well-trusted").after(root);
  handlers.filter(([ev]) => ev === "change")[0][1]();
  ok("after(): a change refills the call buttons from the fields, without a redraw", /href="tel:9876500000">📞 Didi</.test(out.innerHTML) && !/📞 X</.test(out.innerHTML) && renders === 0, out.innerHTML);
  DD.render = keepRender;
}
on["kit-mine-clear"](el({ "data-kit-store": "well-trusted" }));
ok("'Delete and stop saving' removes the saved names and numbers", store["ea-trusted"] == null && !/Amma/.test(html("well-trusted")));
ok("after deleting, it is off again", /data-dd="kit-mine-on"/.test(html("well-trusted")));

/* ---------- 5. 133 reminder and 134 tick list ---------- */
const reminders = sec("rights-ragging").logic.ragReminders;
const rem = reminders("2027-07-20", K);
ok("133: two reminders, on the start day and two weeks later", rem.length === 2 && rem[0].day === "2027-07-20" && rem[1].day === "2027-08-03", rem.map(r => r.day));
ok("133: the reminder carries the helpline number and email", rem.every(r => /1800-180-5522/.test(r.sum) && /helpline@antiragging\.in/.test(r.desc)));
ok("133: the calendar file is valid and holds the number", /BEGIN:VCALENDAR[\s\S]*1800-180-5522[\s\S]*END:VCALENDAR/.test(K.ics.file(rem)));
ok("133: no date, no reminder", reminders("", K).length === 0 && reminders("2027-02-30", K).length === 0);
on["rights-rag-ics"]();
ok("133: the button with no date asks for one and downloads nothing", downloads.length === 0 && /Pick the day college starts/.test(toasts.at(-1)));
ok("133: the start date is not stored", !Object.keys(store).some(k => /rag|college/.test(k)));
const stay = html("rights-stay");
ok("134: ten questions as a tick list with print", (stay.match(/data-dd="kit-tick"/g) || []).length === 10 && /data-dd="kit-print"/.test(stay));
ok("134: girls' warden, deposit in writing, night rules, emergency contact", /woman warden/.test(stay) && /deposit, the refund rules/.test(stay) && /entry times at night/.test(stay) && /owner(&#39;|')s or warden(&#39;|')s phone number/.test(stay));
on["kit-tick"](el({ "data-kit-list": "rights-stay", "data-kit-item": "cctv", checked: true }));
ok("134: a tick is saved on the phone under ea-safestay", store["ea-safestay"] && store["ea-safestay"].cctv === TODAY && /1 of 10 done/.test(html("rights-stay")));
on["kit-reset"](el({ "data-kit-list": "rights-stay" }));
ok("134: clearing ticks removes the key", store["ea-safestay"] == null);
ok("storage keys used by Phase 6 are only ea-trusted, ea-safestay and the kit's index", Object.keys(store).every(k => ["ea-trusted", "ea-safestay", "ea-kit-keys"].includes(k)), Object.keys(store));

/* ---------- 6. 141 disability support facts ---------- */
const acc = sec("access-support");
ok("141: before its data loads, shows Loading and asks for access-data.js", /Loading/.test(html("access-support")) && (acc.after({ querySelector: () => null, isConnected: false }), loads.includes("mods/access-data.js")));
{ // a failed load shows a line with DEPwD's link instead of "Loading…" for ever
  const keepLoad = DD.load, keepA = self.DD_ACCESS; self.DD_ACCESS = undefined;
  DD.load = () => Promise.reject(new Error("offline"));
  const root = { isConnected: true, innerHTML: "", querySelector: () => null };
  acc.after(root); await new Promise(r => setTimeout(r, 0));
  ok("141: if its data can't load, says so and links depwd.gov.in", /Couldn(&#39;|')t load/.test(root.innerHTML) && /href="https:\/\/depwd\.gov\.in\//.test(root.innerHTML), root.innerHTML);
  DD.load = keepLoad; self.DD_ACCESS = keepA;
}
const A = self.DD_ACCESS;
ok("141: DD_ACCESS has general rules and per-exam rows", A && A.general && A.exams && Object.keys(A.exams).length >= 1);
const gov = u => { try { return /(\.gov\.in|\.nic\.in)$/.test(new URL(u).hostname); } catch { return false; } };
for (const [k, f] of Object.entries(A.general)) ok(`141 general.${k}: Official, gov.in src, checked 2026-12-11`, f.st === "o" && f.v && gov(f.src) && f.ck === "2026-12-11", f);
ok("141: the rules are dated: in force until 31 Dec 2026 (DEPwD order of 1 July 2026)", A.general.rulesUntil.v === "2026-12-31" && /\/uploads\/2026\/07\//.test(A.general.rulesUntil.src));
ok("141: 20 minutes per hour (2022 guidelines)", /20 minutes per hour/.test(A.general.below40Time.v));
const FIELDS141 = new Set(["form", "cert", "time", "scribe"]);
for (const [id, r] of Object.entries(A.exams)) {
  ok(`141 ${id}: is an exam in data.js`, !!DD.byId[id]);
  ok(`141 ${id}: has a bulletin year`, /^20\d\d$/.test(String(r.cycle)));
  const fs_ = Object.entries(r).filter(([k]) => k !== "cycle");
  ok(`141 ${id}: only known fields`, fs_.every(([k]) => FIELDS141.has(k)), fs_.map(([k]) => k));
  ok(`141 ${id}: every field is a fact {v, st o|r, gov.in src, ck}`, fs_.every(([, f]) => f && typeof f.v === "string" && f.v.length > 10 && ["o", "r"].includes(f.st) && gov(f.src) && f.ck === "2026-12-11"));
  ok(`141 ${id}: one bulletin per exam`, new Set(fs_.map(([, f]) => f.src)).size === 1);
}
ok("141: JEE Main 2027 rows are Official (current bulletin); NEET and CUET 2026 rows are Reported", Object.entries(A.exams.jeemain).filter(([k]) => k !== "cycle").every(([, f]) => f.st === "o") && ["neet", "cuet"].every(id => Object.entries(A.exams[id]).filter(([k]) => k !== "cycle").every(([, f]) => f.st === "r")));
ok("141: JEE Main shows 4 hours for Paper 1", /4 hours instead of 3/.test(A.exams.jeemain.time.v));
const ah = html("access-support");
ok("141: section shows the exam picker with the exams that have rows", /<select id="access-exam">/.test(ah) && /value="jeemain"/.test(ah) && /value="neet"/.test(ah));
ok("141: shows the 'may change after 31 Dec 2026' line", /in force until 31 Dec 2026, or until further orders/.test(ah));
ok("141: says it is not legal or medical advice", /not legal or medical advice/.test(ah));
const rowN = acc.logic.row(A, "neet");
ok("141: last year's rows are not shown as confirmed", /Not confirmed yet/.test(rowN) && /2026 bulletin/.test(rowN) && !/one hour of compensatory/.test(rowN));
ok("141: an exam with no row says it hasn't been read yet and links its site", /haven(&#39;|')t read this exam(&#39;|')s bulletin/.test(acc.logic.row(A, "bitsat")));
follows = ["cuet"];
ok("141: picks a followed exam with a row first", /value="cuet" selected/.test(html("access-support")));
follows = [];

/* ---------- 7. no network, no direct storage ---------- */
ok("no network call was made", net === 0);
for (const f of ["wellbeing.js", "rights.js", "access-support.js", "access-data.js"]) {
  const src = fs.readFileSync(path.join(MODS, f), "utf8");
  ok(`${f}: no fetch, XHR, beacon, WebSocket or direct storage`, !/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|DD\.set\(/.test(src));
  ok(`${f}: LF line endings`, !/\r\n/.test(src));
}

console.log(`test_wellbeing: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
