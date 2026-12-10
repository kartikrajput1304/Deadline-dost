// QA tester B: timed-mock scoring checked against hand-worked answers (UCEED 2026 Part A marking printed in the paper).
//   node exam-app/tools/test_qab_mock.mjs
// Node built-ins only. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const MODS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "mods");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 300) : "")); } };

const secs = [];
const self = {
  DD: { t: (k, fb) => fb, esc: s => String(s), section: (w, d) => secs.push(d), on() {}, get: (k, d) => d, set() {}, safeUrl: u => u, fmt: d => d, load: () => Promise.resolve(), render() {}, toast() {} },
};
const ctx = vm.createContext({ self, console });
vm.runInContext(fs.readFileSync(path.join(MODS, "mock-data.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(MODS, "mock.js"), "utf8"), ctx);
const def = secs.find(d => d.id === "mock");
ok("mock section registered, gated 'mock'", def && def.gated === "mock");
const { score } = def;
const U = self.DD_MOCK.uceed[0];
ok("UCEED 2026 Part A: 57 questions, 200 marks, 120 minutes", U.questions.length === 57 && U.total === 200 && U.minutes === 120 && U.questions.reduce((a, q) => a + q.marks, 0) === 200);

// Hand-worked attempt. Keys read from mock-data.js: Q1 NUM 14, Q2 NUM 2, Q15 ABC, Q16 BC, Q18 BC or BCD, Q30 A, Q31 B.
// Q1 "14"  -> +4 (right)            Q2 "3"   -> 0 (wrong, NAT has no negative)
// Q15 "AB" -> +2 (2 of 3, no wrong)  Q16 "BC" -> +4 (right)
// Q18 "BD" -> +2 (vs BCD: partial 2; vs BC: wrong -1; keep the better)
// Q30 "B"  -> -0.71 (wrong)          Q31 "B"  -> +3 (right)
// Total 4 + 0 + 2 + 4 + 2 - 0.71 + 3 = 14.29
const ans = { 1: "14", 2: "3", 15: "AB", 16: "BC", 18: "BD", 30: "B", 31: "B" };
const r = score(U, ans);
ok("hand total 14.29 / 200", r.got === 14.29 && r.max === 200, { got: r.got, max: r.max });
ok("counts: right 3, partial 2, wrong 2, blank 50", r.right === 3 && r.partial === 2 && r.wrong === 2 && r.blank === 50, r);
ok("section 1 (NAT 1-14): 4 / 56", r.sections[0].got === 4 && r.sections[0].max === 56, r.sections[0]);
ok("section 2 (MSQ 15-29): 8 / 60", r.sections[1].got === 8 && r.sections[1].max === 60, r.sections[1]);
ok("section 3 (MCQ 30-57): 2.29 / 84", r.sections[2].got === 2.29 && r.sections[2].max === 84, r.sections[2]);
ok("per-question Q18 partial +2", r.perQ.find(x => x.q === 18).got === 2 && r.perQ.find(x => x.q === 18).res === "partial");

// 7 wrong MCQs: -0.71 x 7 = -4.97 exactly (no float drift).
const wrong7 = {}; U.questions.filter(q => q.type === "MCQ1").slice(0, 7).forEach(q => { wrong7[q.q] = ["A", "B", "C", "D"].find(o => o !== q.key); });
ok("7 wrong MCQs = -4.97 exactly", score(U, wrong7).got === -4.97, score(U, wrong7).got);
// All correct = 200.
const best = {}; for (const q of U.questions) best[q.q] = q.type === "NUM" ? String(q.key[0][0]) : q.type === "MCQM" ? q.key[q.key.length - 1] : q.key;
ok("all official answers = 200 / 200", score(U, best).got === 200, score(U, best).got);
ok("empty attempt = 0, all blank", score(U, {}).got === 0 && score(U, {}).blank === 57);
ok("garbled answers (objects, arrays, junk) never throw, score as blank or wrong", (() => { try { const x = score(U, { 1: {}, 2: [], 15: "zz", 30: "E", 31: null }); return x.got <= 0 && Number.isFinite(x.got); } catch (e) { return false; } })());
// NAT: decimal and range edges.
const q1 = U.questions.find(q => q.q === 1);
ok("NAT '14.0' right, '14.0001' wrong, '' blank, '-' blank", def.scoreQ(q1, "14.0").res === "right" && def.scoreQ(q1, "14.0001").res === "wrong" && def.scoreQ(q1, "").res === "blank" && def.scoreQ(q1, "-").res === "blank");
const rangeQ = self.DD_MOCK.uceed.flatMap(p => p.questions).find(q => q.type === "NUM" && q.key.some(([lo, hi]) => lo !== hi));
if (rangeQ) { const [lo, hi] = rangeQ.key.find(([a, b]) => a !== b); ok(`NAT range ${lo}-${hi}: both ends right, just outside wrong`, def.scoreQ(rangeQ, String(lo)).res === "right" && def.scoreQ(rangeQ, String(hi)).res === "right" && def.scoreQ(rangeQ, String(hi + 0.01)).res === "wrong"); }
else ok("NAT range key present (none in data; skipped)", true);

// ACET: no negative marks; marks 1/2/3 by section.
const A = self.DD_MOCK.acet[0];
ok("ACET June 2026: 70 questions, 100 marks, no negative marks", A.questions.length === 70 && A.total === 100 && A.questions.every(q => q.neg === 0));
const aw = {}; A.questions.forEach(q => { aw[q.q] = ["A", "B", "C", "D"].find(o => o !== q.key); });
ok("ACET all wrong = 0", score(A, aw).got === 0);

console.log(`test_qab_mock: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
