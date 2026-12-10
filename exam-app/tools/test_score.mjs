// Tests for mods/score.js: 106 score yourself from the response sheet (parsing, marking maths, dropped and
// multiple-correct rules per exam, opt-in storage of numbers only) and 177 answer-key challenge cost (gate f177).
//   node exam-app/tools/test_score.mjs
// Node built-ins only. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const MODS = path.join(ROOT, "mods");
const SRC = fs.readFileSync(path.join(MODS, "score.js"), "utf8");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 400) : "")); } };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function sandbox({ flags = [], follows = [], ls = new Map() } = {}) {
  const FLAGS = new Set(flags), secs = [], on = {}, toasts = [];
  const localStorage = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) };
  const DD = {
    esc, fmt: s => s, TODAY: "2026-12-11", safeUrl: u => /^https:\/\//.test(String(u || "")) ? String(u) : "",
    stTag: s => `[${s}]`, t: (k, fb, v) => v ? String(fb).replace(/\{(\w+)\}/g, (m, x) => x in v ? v[x] : m) : fb,
    fact: (f, show) => !f || f.v == null ? "Not on file yet." : f.st !== "o" ? "Not confirmed yet." : (show ? show(f.v) : esc(f.v)),
    section: (where, d) => secs.push({ where, ...d }), on: (a, fn) => { if (!on[a]) on[a] = fn; },
    get: (k, d) => { const v = localStorage.getItem(k); try { return v ? JSON.parse(v) : d; } catch { return d; } },
    set: (k, v) => { if (/^ea-[a-z0-9-]{1,30}$/.test(k)) localStorage.setItem(k, JSON.stringify(v)); },
    render() {}, toast: m => toasts.push(m), flag: f => FLAGS.has(f), follows: () => follows.slice(), load: () => Promise.resolve(), byId: {}, exams: [],
  };
  const ctx = vm.createContext({ self: { DD }, DD, localStorage, console, setTimeout, confirm: () => true });
  vm.runInContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8"), ctx, { filename: "data.js" });
  DD.exams = ctx.self.EXAMS; for (const x of DD.exams) DD.byId[x.id] = x;
  for (const f of ["kit.js", "facts-data.js", "exam-info-data.js", "score.js"]) vm.runInContext(fs.readFileSync(path.join(MODS, f), "utf8"), ctx, { filename: f });
  return { DD, self: ctx.self, S: ctx.self.DD_SCORE, K: ctx.self.DD_KIT, sec: id => secs.find(s => s.id === id), secs, on, toasts, ls };
}

/* ---------- 1. registration ---------- */
{
  const B = sandbox();
  ok("score-sheet is an ungated guide section", B.sec("score-sheet") && B.sec("score-sheet").where === "guide" && !B.sec("score-sheet").gated);
  ok("score-challenge is a guide section behind f177", B.sec("score-challenge") && B.sec("score-challenge").gated === "f177" && B.K.gateOk("f177"));
  const h = B.sec("score-sheet").html({});
  ok("score-sheet renders with no exam picked: picker, privacy line, no textareas yet", h.includes('id="score-exam"') && /Nothing you type here is saved or sent/.test(h) && !h.includes("<textarea"));
  ok("score-sheet links are https only", [...h.matchAll(/href="([^"]+)"/g)].every(m => m[1].startsWith("https://")));
  ok("score.js never sends or stores pasted text", !/fetch\(|sendBeacon|XMLHttpRequest|DD\.set\(|localStorage/.test(SRC));
}

/* ---------- 2. parsing ---------- */
{
  const { S } = sandbox();
  const p = S.parsePairs("1 B\nQ2: c\n3) 4.50\nQuestion No. 4 - \n5. option D; 6 A/C, 007 drop\n\njunk line\n123456789 2");
  const m = Object.fromEntries(p.map);
  ok("parses 'n X', 'Qn: x', 'n) num', 'Question No. n', 'n. option X', ';' and ',' separators, leading zeros, long IDs",
    m["1"] === "B" && m["2"] === "C" && m["3"] === "4.50" && (m["4"] === "" || m["4"] === "-") && m["5"] === "D" && m["6"] === "A/C" && m["7"] === "DROP" && m["123456789"] === "2", m);
  ok("unreadable lines are reported, not guessed", p.bad.length === 1 && p.bad[0] === "junk line", p.bad);
  ok("empty or missing input gives an empty map", S.parsePairs("").map.size === 0 && S.parsePairs(null).map.size === 0);
  ok("very long input is capped", S.parsePairs("1 A\n".repeat(20000)).map.size === 1);
  ok("keyKind: drop words, ALL, A/C, A or C, single", S.keyKind("BONUS").kind === "drop" && S.keyKind("ALL").kind === "all" && S.keyKind("A/C").set.join() === "A,C" && S.keyKind("A OR C").set.join() === "A,C" && S.keyKind("B").kind === "one");
}

/* ---------- 3. marking maths ---------- */
{
  const { S } = sandbox();
  const jm = { c: 4, w: -1, b: 0 };
  let r = S.grade("1 A\n2 B\n3 -\n4 D", "1 A\n2 C\n3 B\n4 D", jm, {});
  ok("+4 / -1 / 0: 2 right, 1 wrong, 1 blank → 7", r.score === 7 && r.correct === 2 && r.wrong === 1 && r.blank === 1 && r.max === 16, r);
  ok("lists the question that differs, with both answers", r.differ.length === 1 && r.differ[0].q === "2" && r.differ[0].yours === "B" && r.differ[0].key === "C");
  r = S.grade("1 4.0\n2 12", "1 4\n2 12.5", jm, {});
  ok("numerical answers compare as numbers (4.0 = 4, 12 ≠ 12.5)", r.correct === 1 && r.wrong === 1 && r.score === 3);
  r = S.grade("1 A", "1 A\n2 B", jm, {});
  ok("a key question missing from your answers counts as blank and is reported", r.blank === 1 && r.noAnswer === 1 && r.score === 4);
  r = S.grade("1 A\n9 B", "1 A", jm, {});
  ok("answers not in the key are listed and not counted", r.notInKey.join() === "9" && r.score === 4);
  r = S.grade("1 A\n2 B\n3 C", "1 A\n2 A\n3 A", { c: 5, w: -1, b: 0 }, {});
  ok("CUET-style +5 / -1: 1 right 2 wrong → 3", r.score === 3);
  r = S.grade("1 A\n2 B", "1 A\n2 A", { c: 3, w: -0.25, b: 0 }, {});
  ok("fractional negative marks round to 2 places", r.score === 2.75);
  ok("schemeOk rejects non-numbers, zero or negative correct marks, and huge values",
    S.schemeOk(jm) && !S.schemeOk({ c: NaN, w: -1, b: 0 }) && !S.schemeOk({ c: 0, w: -1, b: 0 }) && !S.schemeOk({ c: -4, w: -1, b: 0 }) && !S.schemeOk({ c: 400, w: -1, b: 0 }) && !S.schemeOk(null));
}

/* ---------- 4. dropped and multiple-correct rules, per exam, only as each bulletin says ---------- */
{
  const { S } = sandbox();
  const jm = { c: 4, w: -1, b: 0 };
  const key = "1 DROP\n2 A/C\n3 ALL\n4 B";
  const ans = "1 -\n2 C\n3 D\n4 B";
  const j = S.grade(ans, key, jm, S.rulesOf("jeemain"));
  ok("JEE Main: dropped → +4 even if blank; A/C and you marked C → +4; ALL and attempted → +4; total 16", j.score === 16 && j.dropped === 1 && j.special === 2 && j.uncounted.length === 0, j);
  const j2 = S.grade("1 -\n2 B\n3 -\n4 B", key, jm, S.rulesOf("jeemain"));
  ok("JEE Main: A/C but you marked B → -1; ALL but blank → 0", j2.score === 4 + -1 + 0 + 4, j2.score);
  const n = S.grade(ans, key, jm, S.rulesOf("neet"));
  ok("NEET (2026 rules, Reported): same three rules apply", n.score === 16);
  const c = S.grade(ans, key, { c: 5, w: -1, b: 0 }, S.rulesOf("cuet"));
  ok("CUET (2026 rules): no 'all options correct' rule, so Q3 is listed apart, not counted", c.uncounted.map(u => u.q + u.why).join() === "3all" && c.score === 5 + 5 + 5, c);
  const o = S.grade(ans, key, jm, S.rulesOf("bitsat"));
  ok("an exam with no rules on file: dropped, A/C and ALL are all listed apart", o.uncounted.map(u => u.why).sort().join() === "all,drop,multi" && o.score === 4);
  ok("'Other exam' uses no special rules", S.grade(ans, key, jm, {}).uncounted.length === 3);
  const k2 = S.grade("1 A", "1 -", jm, S.rulesOf("jeemain"));
  ok("a key line with no answer is not counted", k2.uncounted[0].why === "nokey" && k2.score === 0);
  ok("rule facts: JEE Main Official, NEET and CUET Reported, each from its bulletin",
    Object.values(S.RULES.jeemain).every(f => f.st === "o" && f.src === S.SRC.jeemain) && Object.values(S.RULES.neet).every(f => f.st === "r" && f.src === S.SRC.neet) && Object.values(S.RULES.cuet).every(f => f.st === "r" && f.src === S.SRC.cuet));
  ok("CUET has no 'all' rule on file", !("all" in S.RULES.cuet));
}

/* ---------- 5. marking scheme from facts ---------- */
{
  const B = sandbox(), S = B.S, F = B.self.DD_FACTS;
  const jm = S.schemeOf(F, "jeemain");
  ok("JEE Main scheme on file is Official +4 / -1 / 0", jm && jm.c === 4 && jm.w === -1 && jm.b === 0 && jm.st === "o");
  const ne = S.schemeOf(F, "neet");
  ok("NEET scheme is marked Reported", ne && ne.st === "r" && ne.c === 4);
  const ip = S.schemeOf(F, "ipmat");
  ok("IPMAT: blank mark not on file stays null, and its marking note is passed on", ip && ip.b === null && ip.text && /negative/i.test(ip.text.v));
  ok("an Expected scheme (CA Foundation) is not used", S.schemeOf(F, "cafnd") === null);
  ok("an exam with no scheme gives null", S.schemeOf(F, "nonsense") === null && S.schemeOf(null, "jeemain") === null);
  // UI: picking JEE Main fills the scheme; picking NEET shows the Reported note
  const sec = B.sec("score-sheet");
  const h0 = sec.html({});
  ok("the picker lists exams with a scheme and an 'Another exam' option, not Expected ones", h0.includes('value="jeemain"') && h0.includes('value="other"') && !h0.includes('value="cafnd"'));
}

/* ---------- 6. UI flow: work out, save only on opt-in, clear ---------- */
{
  const ls = new Map(), B = sandbox({ ls }), sec = B.sec("score-sheet");
  // drive the select through after(): fake root with the select and inputs
  const listeners = {};
  const els = { "#score-exam": { value: "jeemain", addEventListener: (e, fn) => { listeners.exam = fn; } } };
  sec.after({ querySelector: s => els[s] || null, querySelectorAll: () => [] });
  listeners.exam();
  let h = sec.html({});
  ok("picking JEE Main fills 4, -1, 0 and shows the Official tag and the rules note", h.includes('id="score-c" inputmode="decimal" maxlength="6" size="5" value="4"') && h.includes('value="-1"') && h.includes("[o]") && /counted the way the notice says/.test(h));
  // type into the textareas through the input listeners
  const inputs = [];
  sec.after({ querySelector: () => null, querySelectorAll: () => ["ans", "key"].map(k => ({ getAttribute: () => k, value: k === "ans" ? "1 A\n2 B\n3 C" : "1 A\n2 B\n3 D", addEventListener: (e, fn) => inputs.push(fn) })) });
  inputs.forEach(fn => fn());
  B.on["score-go"]();
  h = sec.html({});
  ok("result: 7 out of 12, the differing question, and the estimate note", /Estimated raw score: 7 out of 12/.test(h) && /Q 3/.test(h) && /not your result/.test(h));
  ok("nothing is stored after working it out", ![...ls.keys()].some(k => k.startsWith("ea-score")));
  ok("a Save button is offered (opt-in)", h.includes('data-dd="score-save"'));
  B.on["score-save"]();
  const saved = JSON.parse(ls.get("ea-score-mine"));
  ok("Save stores only exam name, numbers and date", saved.on === true && saved.v.score === "7" && saved.v.correct === "2" && saved.v.wrong === "1" && saved.v.on === "2026-12-11" && Object.keys(saved.v).sort().join() === "blank,correct,exam,on,score,wrong", saved);
  ok("the saved data never contains the pasted answers", !/1 A|2 B|3 C/.test(ls.get("ea-score-mine")));
  ok("the store is a kit key (reached by Clear my data)", B.K.keys().includes("ea-score-mine"));
  h = sec.html({});
  ok("after saving, the result shows a Delete button", h.includes('data-dd="kit-mine-clear" data-kit-store="score-mine"'));
  B.on["kit-mine-clear"]({ getAttribute: () => "score-mine" });
  ok("Delete removes ea-score-mine", !ls.has("ea-score-mine"));
  B.on["score-clear"]();
  ok("Clear empties the pasted text and the result", !/Estimated raw score/.test(sec.html({})) && !sec.html({}).includes("1 A\n2 B"));
  ok("JEE Main result has no 'exceptions' caveat", !/exceptions to its marking scheme/.test(sec.html({})));
  {
    const els3 = { "#score-exam": { value: "ipmat", addEventListener: (e, fn) => { listeners.exam = fn; } } };
    sec.after({ querySelector: s => els3[s] || null, querySelectorAll: () => [] }); listeners.exam();
    const typed = [];
    sec.after({ querySelector: () => null, querySelectorAll: () => ["ans", "key"].map(k => ({ getAttribute: () => k, value: "1 A", addEventListener: (e, fn) => typed.push(fn) })) });
    typed.forEach(fn => fn());
    const ib = sec.html({});
    ok("IPMAT: the blank mark is not on file, so the student must type it before scoring", /blank answer is not on file/.test(ib) && ib.includes('id="score-b" inputmode="decimal" maxlength="6" size="5" value=""'));
    B.on["score-go"]();
    ok("IPMAT: with no blank mark typed, no score is shown", /Type the marks for correct, wrong and blank/.test(sec.html({})));
    sec.after({ querySelector: () => null, querySelectorAll: () => [{ getAttribute: () => "b", value: "0", addEventListener: (e, fn) => fn() }] });
    B.on["score-go"]();
    ok("IPMAT: the result warns that its marking exceptions were not applied", /exceptions to its marking scheme/.test(sec.html({})) && /Estimated raw score: 4 out of 4/.test(sec.html({})));
  }
  // bad scheme
  const els2 = { "#score-exam": { value: "other", addEventListener: (e, fn) => { listeners.exam = fn; } } };
  sec.after({ querySelector: s => els2[s] || null, querySelectorAll: () => [] }); listeners.exam();
  B.on["score-go"]();
  ok("'Another exam' with no scheme typed gives a clear error, not a score", /Type the marks for correct, wrong and blank/.test(sec.html({})) && !/Estimated raw score/.test(sec.html({})));
}

/* ---------- 7. 177 challenge cost ---------- */
{
  const S = sandbox().S;
  ok("cost = questions × fee", S.cost(3, 200) === 600 && S.cost(0, 200) === 0);
  ok("cost refuses bad counts", S.cost(-1, 200) === null && S.cost(1.5, 200) === null && S.cost(501, 200) === null && S.cost("3", 200) === null && S.cost(3, null) === null);
  const B = sandbox({ flags: ["f177"], follows: ["jeemain", "neet", "bitsat"] });
  await B.K.infoLoad();
  const h = B.sec("score-challenge").html({});
  ok("JEE Main: ₹200 per question, Official, with its refund rule", /JEE[^<]*<\/b><br>Fee per question: ₹200 <span class="meta">\[o\]/.test(h) && /Refund: Not refunded/i.test(h), h.slice(0, 600));
  ok("NEET: ₹200 shown with the Reported tag and 'last year's notice'", /NEET[\s\S]*?₹200 <span class="meta">\[r\] last year&#39;s notice/.test(h));
  ok("an exam without a fee on file says so", /BITSAT[\s\S]*?Challenge fee not on file/.test(h));
  ok("the cost line starts at 0 with no score worked out", /Cost: ₹0/.test(h));
  ok("says it is not legal or financial advice", /not legal or financial advice/.test(h));
  ok("CHALLENGE facts: JEE Main Official, CUET Reported", S.CHALLENGE.jeemain.st === "o" && S.CHALLENGE.cuet.st === "r");
}

console.log(`test_score: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
