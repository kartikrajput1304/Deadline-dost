// Phase 1 (safety and fraud) tests: gates, the "Is this message real?" rules (never says safe), the official-link checker
// on official and look-alike addresses, the offline fake-university search, the search-box help reply (idea 140) and the
// rumour-week line (idea 136). Runs the real module files in node:vm with a stub DD.
//   node exam-app/tools/test_safety.mjs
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

// Words that would be a "this is fine" verdict. The checks must never say them (FEATURE-PLAN-2 Risks).
const VERDICT = /\b(safe|safely|genuine|legit\w*|trusted|authentic|verified)\b|\b(message|link|it|this) (is|looks) (real|fine|ok|okay|official|true)\b/i;

/* ---------- sandbox ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = d => { const [y, m, dd] = String(d).split("-").map(Number); return `${dd} ${MON[m - 1]} ${y}`; };
const TODAY = "2026-12-11";
const FLAGS = new Set(), secs = [], on = {}, store = {}, loads = [];
let feed = null;
const DD = {
  esc, fmt, short: fmt, TODAY, isDate: v => /^\d{4}-\d{2}-\d{2}$/.test(v), ST: { o: "Official", r: "Reported", e: "Expected" },
  safeUrl: u => /^https:\/\//.test(String(u || "")) ? String(u) : "",
  t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? v[x] : m) : fb,
  fact: (f, show) => !f || f.v == null ? "Not on file yet." : f.st !== "o" ? "Not confirmed yet." : (show ? show(f.v) : esc(f.v)) + " [Official]",
  section: (where, d) => secs.push({ where, ...d }), on: (a, fn) => { on[a] = fn; },
  get: (k, d) => k in store ? store[k] : d, set: (k, v) => { store[k] = v; },
  render() {}, toast() {}, go() {}, openExam() {}, flag: f => FLAGS.has(f), kindLabel: k => k, days: () => 0, events: () => [], follows: () => [],
  load: src => { loads.push(src); return Promise.resolve(); }, byId: {}, exams: [], cats: {},
};
const self = { DD, fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve(feed) }) };
const ctx = vm.createContext({ self, DD, console, URL, setTimeout, document: undefined });
vm.runInContext(read("data.js"), ctx, { filename: "data.js" });
DD.exams = self.EXAMS; for (const x of self.EXAMS) DD.byId[x.id] = x;
for (const f of ["kit.js", "exam-info-data.js", "scamcheck.js", "fakeuni-data.js", "safety.js", "exam-tools.js"]) vm.runInContext(fs.readFileSync(path.join(MODS, f), "utf8"), ctx, { filename: f });
const K = self.DD_KIT;
const sec = id => secs.find(s => s.id === id);

/* ---------- 1. registration and gates ---------- */
const GATED = { "scam-check": "f120", "scam-link": "f121", "safety-fakeuni": "f149", "safety-calls": "f139", "safety-report": "f122", "safety-money": "f123", "safety-parents": "f176", "safety-jobs": "f195" };
for (const [id, g] of Object.entries(GATED)) {
  const s = sec(id);
  ok(`${id} is a Guide section behind gate ${g}`, s && s.where === "guide" && s.gated === g, s && [s.where, s.gated]);
  ok(`${id}: gate ${g} is a known kit gate`, K.gateOk(g));
  ok(`${id}: grouped under "Safety and fraud"`, s && s.group === "Safety and fraud", s && s.group);
}
ok("f140 (search help reply) is a known kit gate", K.gateOk("f140"));
const visible = flags => secs.filter(d => !d.gated || flags.has(d.gated)).map(d => d.id); // same rule as ddVisible in index.html
ok("with no flags, none of the 8 safety sections show", Object.keys(GATED).every(id => !visible(new Set()).includes(id)));
ok("?flags=f120 shows only the message check", Object.keys(GATED).filter(id => visible(new Set(["f120"])).includes(id)).join() === "scam-check");
ok("rumour line (136) is in the exam sheet and not gated", sec("tools-rumour") && sec("tools-rumour").where === "sheet" && !sec("tools-rumour").gated);
const log = fs.readFileSync(path.join(ROOT, "..", "..", "design", "REVIEW-LOG.md"), "utf8");
for (const g of [...Object.values(GATED), "f140"]) ok(`REVIEW-LOG: ${g} is "built, not reviewed"`, new RegExp("`" + g + "` \\|[^|]*\\| built, not reviewed \\|").test(log));
const HTML = read("index.html");
const MODSOBJ = vm.runInNewContext("(" + HTML.match(/const MODS = (\{[\s\S]*?\});/)[1] + ")");
for (const f of ["mods/scamcheck.js", "mods/fakeuni-data.js", "mods/safety.js"]) ok(`${f} is in the lazy Guide group, not boot`, MODSOBJ.guide.includes(f) && !MODSOBJ.boot.includes(f));
ok("fakeuni-data.js loads before safety.js", MODSOBJ.guide.indexOf("mods/fakeuni-data.js") < MODSOBJ.guide.indexOf("mods/safety.js"));
const SHELL = vm.runInNewContext(read("sw.js").match(/const SHELL = (\[[\s\S]*?\]);/)[1]);
ok("the new lazy modules are not precached", !SHELL.some(f => /scamcheck|safety|fakeuni/.test(f)));

/* ---------- 2. "Is this message real?" (120) ---------- */
const S = sec("scam-check").logic;
const lists = S.buildLists(DD.exams, self.DD_EXAMINFO);
const SAMPLES = {
  leak: "NEET 2027 leaked paper available, join our Telegram channel",
  seat: "MBBS seat guarantee in a top college, just pay 10 lakh",
  result: "We can increase your marks in the result for a small fee",
  otp: "Please share the OTP you just received to complete verification",
  release: "Your scholarship is approved. Pay Rs 499 processing fee to release it",
  job: "Part-time job, earn 3000 per day. Pay registration fee of 500 to join",
  upi: "Scan this QR to receive your money, pay 1 rupee via PhonePe first",
  urgent: "Act now! Offer valid within 2 hours only",
  pressure: "This is the cyber police. A legal action is pending against you, don't tell your parents",
  remote: "Install AnyDesk so our officer can fix your form",
  prize: "Congratulations, you won a free laptop under a student scheme",
  link: "Download your admit card from https://jeemain-nta-admit.in/login",
};
for (const [id, text] of Object.entries(SAMPLES)) {
  const r = S.scan(text, lists);
  ok(`rule "${id}" fires on its sample`, r.flags.includes(id), r.flags);
}
ok("every rule has a sample", S.RULE_IDS.every(id => id in SAMPLES), S.RULE_IDS.filter(id => !(id in SAMPLES)));
ok("every flag has wording", [...S.RULE_IDS, "link"].every(id => typeof S.FLAG_TEXT[id] === "function"));
const plain = S.scan("JEE Main 2027 session 1 city slip is out. See jeemain.nta.nic.in for details.", lists);
const otpSms = S.scan("Your OTP for NSP login is 482913. Do not share it with anyone.", lists);
ok("a genuine OTP SMS only gets the OTP sign, worded as 'mentions' (not 'asks')", otpSms.flags.join() === "otp" && /It mentions an OTP/.test(S.scanHtml(otpSms)), otpSms.flags);
ok("a genuine fee reminder with the official site gets no signs", S.scan("Reminder: last date to pay the application fee for JEE Main 2027 is 20 Nov 2026. Visit jeemain.nta.nic.in", lists).flags.length === 0);
ok("a credited-scholarship SMS gets no signs", S.scan("Your scholarship amount of Rs 12000 has been credited to your bank account.", lists).flags.length === 0);
ok("an ordinary notice with an official link gets no warning signs", !plain.empty && plain.flags.length === 0, plain.flags);
ok("...and its link is reported as on the official list", plain.links.length === 1 && plain.links[0].r.verdict === "listed");
const noneOut = S.scanHtml(plain);
ok("no warning signs: says none found, never a verdict", /none of the warning signs/.test(noneOut) && !VERDICT.test(noneOut), noneOut);
ok("no warning signs: still tells the student to confirm on the official website", /official website/.test(noneOut));
ok("empty message asks for text", /Paste or type/.test(S.scanHtml(S.scan("   ", lists))));
const outs = [noneOut, S.scanHtml(S.scan("", lists)), ...Object.values(SAMPLES).map(t => S.scanHtml(S.scan(t, lists))),
  S.scanHtml(S.scan(Object.values(SAMPLES).join(". "), lists)), S.scanHtml(S.scan("hello", lists)), S.scanHtml(S.scan("see https://www.nta.ac.in/ and bit.ly/x", lists))];
ok("no output of the message check ever says safe / genuine / real", outs.every(o => !VERDICT.test(o)), outs.find(o => VERDICT.test(o)));
const all = S.scanHtml(S.scan(Object.values(SAMPLES).join(". "), lists));
ok("all signs together: counts them", /\d+ warning signs found/.test(all));
for (const [id, fn] of Object.entries(S.FLAG_TEXT)) ok(`flag text "${id}" has no verdict words`, !VERDICT.test(fn()), fn());
ok("message section html has no verdict words", !VERDICT.test(sec("scam-check").html().replace(/Is this message real\?/, "")));
ok("message section says nothing is saved or sent", /not saved and not sent/.test(sec("scam-check").html()));
const scamSrc = fs.readFileSync(path.join(MODS, "scamcheck.js"), "utf8");
ok("scamcheck.js never stores or sends: no DD.set, storage, fetch, beacon or XHR", !/DD\.set\(|localStorage|sessionStorage|indexedDB|fetch\(|sendBeacon|XMLHttpRequest|DD\.load\(/.test(scamSrc));
ok("an XSS-looking message is escaped in the result", !/<script>/i.test(S.scanHtml(S.scan("<script>alert(1)</script> pay fee to release https://<b>x</b>.com", lists))));
ok("nothing was written to storage by the checks", Object.keys(store).length === 0, Object.keys(store));

/* ---------- 3. official-link checker (121) ---------- */
const L = raw => S.checkLink(raw, lists);
const LISTED = ["https://jeemain.nta.nic.in/", "jeemain.nta.nic.in", "HTTPS://JEEMAIN.NTA.NIC.IN./information-bulletin", "https://www.nta.ac.in/", "https://exams.nta.ac.in/NEET/", "neet.nta.nic.in/admit-card", "https://www.cbse.gov.in/cbsenew/cbse.html", "https://upsc.gov.in"];
for (const u of LISTED) { const r = L(u); ok(`official: ${u} → on the list`, r.ok && r.verdict === "listed" && r.flags.length === 0, r); }
const jm = L("https://jeemain.nta.nic.in/");
ok("JEE Main's site is reported with the exam's name", jm.matches.some(m => m.ids.includes("jeemain")));
const nta = L("https://www.nta.ac.in/");
ok("nta.ac.in comes from the F3 domains facts, with the source kept per exam (JEE Main current notice; NEET, CUET last year's)", nta.matches.some(m => m.host === "nta.ac.in" && m.by.jeemain === "o" && m.by.neet === "r" && m.by.cuet === "r"));
{ const h = S.linkHtml(nta);
  ok("listed output never shows NEET/CUET as 'current notice'", /JEE Main[^<]*<span class="meta">\(nta\.ac\.in: named in the current official notice\)/.test(h) && /NEET-UG, CUET-UG <span class="meta">\(nta\.ac\.in: named in last year/.test(h), h); }
const LOOK = [
  ["https://nta.ac.in.verify-candidate.com/login", "like"], ["https://nta-ac-in.com", "like"], ["https://nestexams.in", "like"], ["https://evilnta.ac.in", "like"],
  ["https://jeemain-nta.in/admit", "like"], ["https://jeemain.nta.nic.co/", "like"], ["https://neet.nta.nic.in.example.org", "like"], ["https://cbse-results.in", "like"],
  ["https://nta.ac.in@evil.example.com/", "at"], ["http://jeemain.nta.nic.in/", "http"], ["https://xn--jeemin-6ta.nta-exam.in", "puny"],
  ["https://192.168.1.10/form", "ip"], ["bit.ly/neet-result", "short"], ["https://t.me/neetleaks", "short"],
];
for (const [u, why] of LOOK) {
  const r = L(u);
  const flagged = why === "like" ? r.like.length > 0 : r.flags.includes(why);
  ok(`look-alike/risky: ${u} → ${why === "http" ? "flagged http" : "not on the list"} and flagged ${why}`, r.ok && flagged && (why === "http" ? true : r.verdict === "not-listed"), r);
}
for (const u of ["https://iitb.ac.in", "https://iimb.ac.in", "https://cisf.gov.in", "https://nmims.edu", "https://ssp.karnataka.gov.in", "https://nta.nic.in", "https://ntaa.ac.in"]) {
  const r = L(u);
  ok(`genuine-looking neighbour ${u}: not on the list, but not called a look-alike trick`, r.ok && r.verdict === "not-listed" && r.like.length === 0 && !/common trick/.test(S.linkHtml(r)), r.like);
}
ok("http version of an official site is still flagged (not a clean pass)", L("http://jeemain.nta.nic.in/").flags.includes("http"));
ok("'@' trick: the real host is the one after '@'", L("https://nta.ac.in@evil.example.com/").host === "evil.example.com");
ok("dot boundary: 'xnta.ac.in' is not treated as nta.ac.in", L("https://xnta.ac.in").verdict === "not-listed");
ok("a .gov.in host not on our list is not-listed, with the government-domain note", (r => r.verdict === "not-listed" && r.govLike)(L("https://some-scheme.gov.in")));
for (const [u, why] of [["", "empty"], ["javascript:alert(1)", "scheme"], ["data:text/html,hi", "scheme"], ["not a link", "bad"], ["localhost", "bad"]]) ok(`bad input "${u}" → ${why}`, (r => !r.ok && r.why === why)(L(u)), L(u));
const linkOuts = [...LISTED, ...LOOK.map(x => x[0]), "", "javascript:x", "https://some-scheme.gov.in"].map(u => S.linkHtml(L(u)));
ok("no output of the link checker ever says safe / genuine / real", linkOuts.every(o => !VERDICT.test(o)), linkOuts.find(o => VERDICT.test(o)));
ok("listed output says 'on our list', never more", /on our list of official websites/.test(S.linkHtml(jm)) && /never share an OTP/.test(S.linkHtml(jm)));
ok("not-listed output says 'Not on our official list.'", /Not on our official list\./.test(S.linkHtml(L("https://nta-ac-in.com"))));
ok("a hostile link is escaped in the output", !/<b>hi|<script/.test(S.linkHtml(L("https://x.com/<b>hi</b><script>"))));
ok("links found in a message include e-mail domains", S.findLinks("mail jeemain@nta.ac.in or see www.nta.ac.in.").join() === "nta.ac.in,www.nta.ac.in");
ok("link section html has no verdict words", !VERDICT.test(sec("scam-link").html()));

/* ---------- 4. fake-university search (149) ---------- */
const FU = self.DD_FAKEUNI, FL = sec("safety-fakeuni").logic;
ok("UGC list: 32 entries, as of February 2026, checked 2026-12-11", FU.list.v.length === 32 && FU.count.v === 32 && FU.asOf.v === "February 2026" && FU.list.ck === "2026-12-11");
ok("UGC list facts are Official with the UGC source", [FU.list, FU.asOf, FU.count].every(f => f.st === "o" && /^https:\/\/www\.ugc\.gov\.in\//.test(f.src)));
ok("every row is [state, entry]", FU.list.v.every(r => Array.isArray(r) && r.length === 2 && r.every(s => typeof s === "string" && s.trim())));
const byState = s => FU.list.v.filter(r => r[0] === s).length;
ok("UGC row counts by state: Delhi 12, Uttar Pradesh 4, Andhra Pradesh 2, West Bengal 2", byState("Delhi") === 12 && byState("Uttar Pradesh") === 4 && byState("Andhra Pradesh") === 2 && byState("West Bengal") === 2);
const q = s => FL.searchFake(FU.list.v, s);
ok("search 'bible open' finds the Andhra Pradesh entry", q("bible open").length === 1 && q("bible open")[0][0] === "Andhra Pradesh");
ok("search is case-insensitive and ignores punctuation: 'ST JOHNS' finds St. John’s University", q("ST JOHNS").length === 1 && /St\. John/.test(q("ST JOHNS")[0][1]));
ok("search by state: 'delhi' gives the 12 Delhi rows", q("delhi").length === 12, q("delhi").length);
ok("words in any order: 'kerala islamic'", q("kerala islamic").length === 1);
ok("no match for a real IIT name", q("IIT Bombay").length === 0);
ok("empty search gives nothing", q("").length === 0 && q("   ").length === 0 && FL.fuResults("") === "");
const none = FL.fuResults("IIT Bombay");
ok("no match: says it does not mean approved", /No match on UGC('|&#39;)s fake-university list \(February 2026\)/.test(none) && /does not mean a college is approved/.test(none), none);
const hit = FL.fuResults("magic art");
ok("a hit shows UGC's full entry with the address", /1 match/.test(hit) && /308A, Dashmesh Plaza/.test(hit) && /Haryana/.test(hit));
ok("search output is escaped", !/<script>/.test(FL.fuResults("<script>")));
ok("fake-university outputs have no verdict words", ![none, hit].some(o => VERDICT.test(o)));

/* ---------- 5. safety guides: facts, links, wording ---------- */
const SF = self.DD_SAFETY.facts;
const official = u => { try { return /(\.gov\.in|\.nic\.in|\.ac\.in)$/.test(new URL(u).hostname) || new URL(u).hostname === "cdnbbsr.s3waas.gov.in"; } catch { return false; } };
for (const [k, f] of Object.entries(SF)) ok(`fact ${k}: Official, official-domain src, checked 2026-12-11`, f.st === "o" && official(f.src) && f.ck === "2026-12-11" && f.v != null, f);
ok("cyber crime helpline is 1930 (Sanchar Saathi Chakshu page)", SF.cyberHelpline.v === "1930" && /sancharsaathi\.gov\.in/.test(SF.cyberHelpline.src));
ok("NCS helpline 1514 from ncs.gov.in", SF.ncsHelpline.v === "1514" && /ncs\.gov\.in/.test(SF.ncsHelpline.src));
for (const id of Object.keys(GATED).filter(id => id.startsWith("safety-"))) {
  let h = ""; try { h = sec(id).html(); } catch (e) { h = "THREW " + e.message; }
  ok(`${id} renders`, h && !/THREW/.test(h), h.slice(0, 80));
  const links = [...h.matchAll(/<a href="([^"]+)"([^>]*)>/g)];
  ok(`${id}: links are https (new tab, noopener), tel: or #guide/`, links.every(m => (/^https:\/\//.test(m[1]) && /target="_blank"/.test(m[2]) && /rel="noopener"/.test(m[2])) || /^tel:\d+$/.test(m[1]) || /^#guide\/[a-z0-9-]+$/.test(m[1])), links.map(m => m[1]));
  ok(`${id}: every https link is an official domain`, links.filter(m => /^https/.test(m[1])).every(m => official(m[1])), links.map(m => m[1]).filter(u => /^https/.test(u) && !official(u)));
}
const rep = sec("safety-report").html();
ok("report card: 1930, cybercrime.gov.in, Chakshu, PIB Fact Check", /tel:1930/.test(rep) && /cybercrime\.gov\.in/.test(rep) && /sancharsaathi\.gov\.in\/sfc/.test(rep) && /8799711259/.test(rep));
ok("report card: NTA platform is presented with its date (15 June 2026)", /15 June 2026/.test(rep));
ok("NTA official sites are the 2026 notice's pair (nta.ac.in, neet.nta.nic.in)", /href="https:\/\/neet\.nta\.nic\.in\/"/.test(sec("safety-calls").html()) && !/exams\.nta\.ac\.in/.test(sec("safety-calls").html()));
ok("scholarship card: NSP CSC charge ₹30, and says it is not financial advice", /₹30 \[Official\]/.test(sec("safety-money").html()) && /not financial advice/.test(sec("safety-money").html()));
ok("jobs card shows the NCS no-fee statement", /does not charge any fee/.test(sec("safety-jobs").html()));
ok("parents card quotes NTA's 2026 notice on papers", /no individual, institution, or platform has access to NEET \(UG\)-2026 question papers/.test(sec("safety-parents").html()));
ok("links to gated cards hide when that card's flag is off", !/#guide\/safety-fakeuni/.test(sec("safety-calls").html()));
FLAGS.add("f149");
ok("...and show when it is on", /#guide\/safety-fakeuni/.test(sec("safety-calls").html()));
FLAGS.delete("f149");
const safetySrc = fs.readFileSync(path.join(MODS, "safety.js"), "utf8");
ok("safety.js never stores or sends: no DD.set, storage, fetch", !/DD\.set\(|localStorage|sessionStorage|fetch\(|sendBeacon|XMLHttpRequest/.test(safetySrc));

/* ---------- 6. search-box help reply (140) ---------- */
ok("index.html defines DISTRESS exactly once", (HTML.match(/const DISTRESS = /g) || []).length === 1);
ok("index.html defines SAFE_REPLY exactly once", (HTML.match(/const SAFE_REPLY = /g) || []).length === 1);
const helpLine = (HTML.match(/^const searchHelp = .*$/m) || [""])[0];
ok("searchHelp uses the chat's DISTRESS and SAFE_REPLY, behind f140", /ddFlags\.has\("f140"\)/.test(helpLine) && /DISTRESS\.test\(/.test(helpLine) && /SAFE_REPLY/.test(helpLine) && !/LS\.|localStorage|fetch/.test(helpLine));
ok("viewExams shows searchHelp(S.q)", /function viewExams\(\)[\s\S]{0,2500}\$\{searchHelp\(S\.q\)\}/.test(HTML));
{
  const pick = re => (HTML.match(re) || [""])[0];
  const src = [pick(/^const DISTRESS = .*$/m), pick(/^const SAFE_REPLY = .*$/m), pick(/^function chatText\(m\) \{[\s\S]*?\n\}$/m), helpLine].join("\n");
  const hctx = vm.createContext({ ddFlags: new Set(), byId: {}, esc });
  vm.runInContext(src + "\nthis.searchHelp = searchHelp; this.SAFE_REPLY = SAFE_REPLY;", hctx);
  const H = hctx.searchHelp;
  ok("flag off: no help box, even for distress words", H("I want to die") === "");
  hctx.ddFlags.add("f140");
  const box = H("I want to die");
  ok("flag on: distress words show the help box with Tele-MANAS 14416 and 112 as tap-to-call", /id="qhelp"/.test(box) && /href="tel:14416"/.test(box) && /href="tel:112"/.test(box), box);
  ok("the box is Ask Dost's own SAFE_REPLY text", box.includes(esc(hctx.SAFE_REPLY).slice(0, 60)));
  ok("Hindi and Hinglish distress words also show it", /qhelp/.test(H("मरना चाहता हूँ")) && /qhelp/.test(H("jeene ka mann nahi")));
  ok("ordinary searches show nothing", ["jee main", "neet", "kill time before exam?", ""].every(s => H(s) === ""), ["jee main", "neet"].map(H));
}

/* ---------- 7. rumour week line (136) ---------- */
const R = sec("tools-rumour").logic.rumourFor, neet = DD.byId.neet;
const F = list => ({ updated: "2026-12-10", updates: [], rumours: list });
ok("no rumours key: nothing", R({ updates: [] }, neet, TODAY) === null && R(null, neet, TODAY) === null);
ok("an active entry for the exam is found", (r => r && r.topic === "re-exam" && r.link === "")(R(F([{ exam: "neet", topic: "re-exam", from: "2026-12-09", until: "2026-12-20" }]), neet, TODAY)));
ok("an entry for another exam is ignored", R(F([{ exam: "cuet", topic: "x", from: "2026-12-09" }]), neet, TODAY) === null);
ok("an entry that ended is ignored", R(F([{ exam: "neet", topic: "x", from: "2026-11-01", until: "2026-11-10" }]), neet, TODAY) === null);
ok("an entry that starts later is ignored", R(F([{ exam: "neet", topic: "x", from: "2026-12-20" }]), neet, TODAY) === null);
ok("no 'until': shows for 14 days", R(F([{ exam: "neet", topic: "x", from: "2026-11-27" }]), neet, TODAY) && !R(F([{ exam: "neet", topic: "x", from: "2026-11-26" }]), neet, TODAY));
ok("never longer than 31 days, whatever 'until' says", R(F([{ exam: "neet", topic: "x", from: "2026-11-01", until: "2027-06-01" }]), neet, TODAY) === null);
ok("official link kept (exam's own site)", R(F([{ exam: "neet", topic: "x", from: "2026-12-10", link: "https://neet.nta.nic.in/notice.pdf" }]), neet, TODAY).link === "https://neet.nta.nic.in/notice.pdf");
ok("official link kept (gov.in)", R(F([{ exam: "neet", topic: "x", from: "2026-12-10", link: "https://cdnbbsr.s3waas.gov.in/a.pdf" }]), neet, TODAY).link !== "");
ok("non-official or http links dropped", ["https://neet-news.com/x", "http://neet.nta.nic.in/x", "javascript:alert(1)"].every(l => R(F([{ exam: "neet", topic: "x", from: "2026-12-10", link: l }]), neet, TODAY).link === ""));
ok("topic is cleaned and cut to 80 characters", (r => r.topic.length <= 80 && !/[<>]/.test(r.topic))(R(F([{ exam: "neet", topic: "<b>" + "a".repeat(200), from: "2026-12-10" }]), neet, TODAY)));
ok("the newest of two active entries wins", R(F([{ exam: "neet", topic: "old", from: "2026-12-01" }, { exam: "neet", topic: "new", from: "2026-12-10" }]), neet, TODAY).topic === "new");
// Through the section: the module read the feed with self.fetch at load (stubbed above; feed was null then).
const rh = () => sec("tools-rumour").html({ x: neet });
ok("sheet line hidden when the feed has no entry", rh() === "");
feed = F([{ exam: "neet", topic: "re-exam", from: "2026-12-09" }]);
for (const f of ["exam-tools.js"]) { secs.splice(0, secs.length, ...secs.filter(s => s.id !== "tools-rumour" && !s.id.startsWith("tools-"))); vm.runInContext(fs.readFileSync(path.join(MODS, f), "utf8"), ctx, { filename: f }); }
await new Promise(r => setTimeout(r, 0));
const line = rh();
ok("rumour week, no notice: says 'No official notice yet' and links the official site", /People are talking about: re-exam\./.test(line) && /No official notice yet\./.test(line) && /href="https:\/\/neet\.nta\.nic\.in/.test(line), line);
feed.rumours[0].link = "https://neet.nta.nic.in/notice.pdf";
secs.splice(0, secs.length, ...secs.filter(s => !s.id.startsWith("tools-")));
vm.runInContext(fs.readFileSync(path.join(MODS, "exam-tools.js"), "utf8"), ctx, { filename: "exam-tools.js" });
await new Promise(r => setTimeout(r, 0));
ok("rumour week with a notice: links it", /Read the official notice/.test(rh()) && /href="https:\/\/neet\.nta\.nic\.in\/notice\.pdf"/.test(rh()) && !/No official notice yet/.test(rh()));
ok("the rumour line is only on the exam with the entry", sec("tools-rumour").html({ x: DD.byId.jeemain }) === "");
ok("updates.json entries stay separate: 'rumours' is never read as a date update", !/S\.updates\s*=[^;]*rumours/.test(HTML) && !/clean\([^)]*rumour/.test(HTML));

console.log(`test_safety: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
