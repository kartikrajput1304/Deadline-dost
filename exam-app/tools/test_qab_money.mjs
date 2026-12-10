// QA tester B: money tools (cost calculator, number parsing, ₹ format, scholarship finder) against hand-worked answers,
// plus a scan of every money fact and every user-facing string for advice wording.
//   node exam-app/tools/test_qab_money.mjs
// Node built-ins only. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const MODS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "mods");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 300) : "")); } };

const self = {};
vm.runInContext(fs.readFileSync(path.join(MODS, "money-data.js"), "utf8"), vm.createContext({ self, console }));
const M = self.DD_MONEY;

/* ---------- cost(): hand totals ---------- */
// Tuition 1,50,000 + hostel 80,000 + travel 20,000 = 2,50,000 a year; 4 years = 10,00,000; + one-time 25,000 = 10,25,000.
// Scholarship 12,000 x 4 = 48,000 -> 9,77,000. Loan 3,00,000 -> 6,77,000 still to arrange.
const c = M.cost({ perYear: { tuition: "1,50,000", hostel: "80000", coaching: "", travel: "₹ 20,000", other: "0" }, years: "4", oneTime: "25000", scholarshipPerYear: "12000", loan: "300000" });
ok("per year 2,50,000", c.perYear === 250000, c);
ok("total 10,25,000", c.total === 1025000, c.total);
ok("after scholarship 9,77,000", c.afterScholarship === 977000, c.afterScholarship);
ok("left after loan 6,77,000", c.fromFamily === 677000, c.fromFamily);
ok("no bad fields", c.ok && c.bad.length === 0, c.bad);
ok("₹ format 9,77,000 (Indian grouping)", M.inr(977000) === "₹9,77,000" && M.inr(100000) === "₹1,00,000" && M.inr(999) === "₹999" && M.inr(12345678) === "₹1,23,45,678");
ok("₹ format of 0 and junk", M.inr(0) === "₹0" && M.inr("abc") === "₹0");

/* ---------- edge inputs ---------- */
const bad = (inp, key) => M.cost(inp).bad.includes(key);
ok("negative tuition rejected", bad({ perYear: { tuition: "-5" }, years: "1" }, "tuition"));
ok("years 11 rejected, years 10 accepted", bad({ perYear: {}, years: "11" }, "years") && !bad({ perYear: {}, years: "10" }, "years"));
ok("years 4.5 rejected (whole years only)", bad({ perYear: {}, years: "4.5" }, "years"));
ok("'1e5' and 'abc' rejected", bad({ perYear: { tuition: "1e5" } }, "tuition") && bad({ perYear: { tuition: "abc" } }, "tuition"));
ok("Devanagari digits '१२००' are rejected with a message, not mis-read", bad({ perYear: { tuition: "१२००" } }, "tuition") && M.cost({ perYear: { tuition: "१२००" }, years: "1" }).perYear === 0);
ok("very long number (>1e10) rejected", bad({ perYear: { tuition: "99999999999" } }, "tuition"));
ok("paise '1500.50' accepted", M.num("1500.50") === 1500.5 && M.num("1500.555") === null);
ok("scholarship larger than cost never goes below 0", M.cost({ perYear: { tuition: "1000" }, years: "2", scholarshipPerYear: "5000" }).afterScholarship === 0);
ok("loan larger than cost never goes below 0", M.cost({ perYear: { tuition: "1000" }, years: "1", loan: "5000" }).fromFamily === 0);
ok("empty form = all zeros, no errors", (() => { const z = M.cost({}); return z.ok && z.total === 0 && z.perYear === 0; })());

/* ---------- scholarship finder (CSSS and INSPIRE-SHE rules from the official FAQs/guidelines) ---------- */
const S = id => M.schemes.find(s => s.id === id);
const res = (id, a) => M.match(S(id), a).result;
ok("CSSS: top20, passed, B.Tech, income yes -> may be eligible", res("csss", { pct: "top20", now: "passed", course: "eng", income: "yes" }) === "may");
ok("CSSS: drop year -> probably not", res("csss", { pct: "top20", now: "gap", course: "eng", income: "yes" }) === "no");
ok("CSSS: diploma -> probably not", res("csss", { pct: "top1", now: "passed", course: "diploma", income: "yes" }) === "no");
ok("CSSS: income above limit -> probably not", res("csss", { pct: "top1", now: "passed", course: "eng", income: "no" }) === "no");
ok("CSSS: all 'Don't know' -> check", res("csss", { pct: "dk", now: "dk", course: "dk", income: "dk" }) === "check");
ok("SHE: top 1% + B.Sc -> may be eligible", res("inspire-she", { pct: "top1", now: "passed", course: "sci", rank: "no" }) === "may");
ok("SHE: B.Tech -> probably not (natural/basic sciences only)", res("inspire-she", { pct: "top1", now: "passed", course: "eng", rank: "yes" }) === "no");
ok("SHE: not top 1% but JEE/NEET top-10,000 rank -> may be eligible", res("inspire-she", { pct: "top20", now: "passed", course: "sci", rank: "yes" }) === "may");
ok("CSSS income limit fact is ₹4,50,000, official, with an https scholarships.gov.in source", S("csss").facts.income.v === 450000 && S("csss").facts.income.st === "o" && /^https:\/\/scholarships\.gov\.in\//.test(S("csss").facts.income.src));
ok("finder never asks marks, income figure, category, Aadhaar or bank", M.questions.every(q => !/aadhaar|bank|account|caste|category|marks? (did|you got)|how much/i.test(q.text)));

/* ---------- every fact: official needs https src and a past ck; null stays null ---------- */
const facts = [];
const walk = (o, p) => { if (!o || typeof o !== "object") return; if ("st" in o && ("v" in o || "src" in o)) { facts.push([p, o]); return; } for (const [k, v] of Object.entries(o)) walk(v, p + "." + k); };
walk(M, "M");
// Local date, as check_facts.mjs uses (a UTC date can still be yesterday in India before 05:30).
const today = (d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)(new Date());
const badF = facts.filter(([, f]) => f.st === "o" && (!/^https:\/\//.test(f.src || "") || !/^\d{4}-\d{2}-\d{2}$/.test(f.ck || "") || f.ck > today));
ok(`every official money fact has an https source and a past check date (${facts.length} facts)`, facts.length > 20 && badF.length === 0, badF.map(x => x[0]));
const offDomain = facts.filter(([, f]) => f.st === "o" && f.src && !/^https:\/\/([a-z0-9-]+\.)*(gov\.in|nic\.in|ac\.in|s3waas\.gov\.in|pib\.gov\.in)\//.test(f.src) && !/^https:\/\/(online-inspire\.gov\.in|scholarships\.gov\.in)/.test(f.src));
ok("official money facts come from government / institute domains only", offDomain.length === 0, offDomain.map(x => [x[0], x[1].src]));
ok("CSAB and MCC seat-fee figures stay empty (not confirmed)", M.seatFees.filter(b => /csab|mcc/i.test(b.id + b.body)).every(b => Object.values(b.facts || {}).every(f => f.v == null)));

/* ---------- wording in money.js + money-data.js: no advice phrasing ---------- */
const text = fs.readFileSync(path.join(MODS, "money.js"), "utf8") + fs.readFileSync(path.join(MODS, "money-data.js"), "utf8");
const strings = [...text.matchAll(/"((?:[^"\\]|\\.){12,})"/g)].map(m => m[1]);
const advice = strings.filter(s => /\byou qualify\b|\byou are eligible\b|\byou should (take|choose|pick|invest|borrow)\b|\bwe recommend\b|\bbest (loan|bank|scheme)\b|\bguaranteed? (to get|approval|loan)\b/i.test(s));
ok("no advice phrasing ('you qualify', 'we recommend', 'best bank', ...)", advice.length === 0, advice);
ok("'not financial or legal advice' disclaimer present", /not financial or legal advice/.test(text));
ok("finder results say 'May be eligible', never 'Eligible' alone", /May be eligible/.test(text) && !/"Eligible"/.test(text));

console.log(`test_qab_money: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
