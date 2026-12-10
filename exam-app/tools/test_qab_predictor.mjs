// QA tester B: college predictor checked against an INDEPENDENT decoder of the shipped JoSAA row files.
//   node exam-app/tools/test_qab_predictor.mjs
// Node built-ins only. Does not change any app file. Exits 1 on any failure.
// Oracle: rows are decoded here without using predictor.js (code = quota*20 + seat*2 + gender), then specific rows
// are looked up by hand (IIT Bombay CSE, NIT Warangal CSE) and the module's match() is checked at the exact boundary.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const MODS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "mods");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 300) : "")); } };

const self = { DD_PRED_TEST: {} };
const ctx = vm.createContext({ self, console });
for (const f of fs.readdirSync(MODS).filter(f => /^predictor-(data|r\d-[a-z]+)\.js$/.test(f))) vm.runInContext(fs.readFileSync(path.join(MODS, f), "utf8"), ctx, { filename: f });
vm.runInContext(fs.readFileSync(path.join(MODS, "predictor.js"), "utf8"), ctx, { filename: "predictor.js" });
const D = self.DD_PRED, P = self.DD_PRED_TEST, ROWS = self.DD_PRED_ROWS;
ok("data and test hook loaded", D && P && typeof P.match === "function" && ROWS && Object.keys(ROWS).length === 8, ROWS && Object.keys(ROWS));

/* ---------- independent decoder ---------- */
function decode(str, round) {
  const out = [];
  for (const grp of str.split("|")) {
    const colon = grp.indexOf(":"), head = grp.slice(0, colon).split(",");
    for (const r of grp.slice(colon + 1).split(";")) {
      const [code, open, close] = r.split(","), n = parseInt(code, 10);
      out.push({ i: +head[0], p: +head[1], q: D.quotas[Math.floor(n / 20)], s: D.seats[Math.floor((n % 20) / 2)], g: n % 2 ? "F" : "N", open, close, round });
    }
  }
  return out;
}
const all = {}; for (const [k, s] of Object.entries(ROWS)) all[k] = decode(s, +k.split("-")[0]);
const instIx = re => D.inst.findIndex(x => re.test(x[0]));
const progIx = re => D.prog.findIndex(x => re.test(x[0]));

// Module rows for the same file, to compare decoders.
for (const [k, s] of Object.entries(ROWS)) {
  const mine = all[k], theirs = P.unpack(s, +k.split("-")[0]);
  const same = mine.length === theirs.length && mine.every((r, j) => r.i === theirs[j][0] && r.p === theirs[j][1] && D.quotas[theirs[j][2]] === r.q && D.seats[theirs[j][3]] === r.s && (theirs[j][4] ? "F" : "N") === r.g && r.open === theirs[j][5] && r.close === theirs[j][6]);
  ok(`decoder agrees with unpack() for ${k} (${mine.length} rows)`, same);
}
ok("metadata: year 2026, final round 5, rounds [5,1], https sources", D.year === 2026 && D.final === 5 && JSON.stringify(D.rounds) === "[5,1]" && /^https:\/\/josaa\.admissions\.nic\.in\//.test(D.src.orcr) && /^https:\/\//.test(D.src.br));
ok("data checked date is not in the future", /^\d{4}-\d{2}-\d{2}$/.test(D.ck) && D.ck <= new Date().toISOString().slice(0, 10), D.ck);

/* ---------- hand lookups ---------- */
const IITB = instIx(/^Indian Institute of Technology Bombay$/), CSE = progIx(/^Computer Science and Engineering \(4 Years, Bachelor of Technology\)$/);
const iitbCse = all["5-iit"].filter(r => r.i === IITB && r.p === CSE);
const row = (q, s, g) => iitbCse.find(r => r.q === q && r.s === s && r.g === g);
ok("IIT Bombay CSE, AI, OPEN, gender-neutral, round 5 closes at 67 (finishing agent's spot check)", row("AI", "OPEN", "N") && row("AI", "OPEN", "N").close === "67", row("AI", "OPEN", "N"));
ok("IIT Bombay CSE, AI, OPEN, female-only closes at 395", row("AI", "OPEN", "F")?.close === "395");
ok("IIT Bombay CSE, AI, OBC-NCL, gender-neutral closes at 62", row("AI", "OBC-NCL", "N")?.close === "62");
ok("IIT Bombay CSE, AI, OPEN (PwD), gender-neutral closes at 6", row("AI", "OPEN (PwD)", "N")?.close === "6");

const base = { exam: "adv", cat: "GEN", pwd: false, female: false, home: "", ranks: { crl: null, cat: null, crlPwd: null, catPwd: null } };
const run = (over, rows = all["5-iit"]) => P.match(D, P.unpack(ROWS["5-iit"], 5).filter(() => true), { ...base, ...over, ranks: { ...base.ranks, ...(over.ranks || {}) } });
const has = (res, L, i, p, seat, g) => res.out[L].some(r => r[0] === i && r[1] === p && D.seats[r[3]] === seat && (r[4] ? "F" : "N") === g);

ok("CRL 67: IITB CSE OPEN shown (closing rank equal to your rank counts)", has(run({ ranks: { crl: 67 } }), "crl", IITB, CSE, "OPEN", "N"));
ok("CRL 68: IITB CSE OPEN not shown", !has(run({ ranks: { crl: 68 } }), "crl", IITB, CSE, "OPEN", "N"));
ok("CRL 395, not female: female-only row hidden", !has(run({ ranks: { crl: 395 } }), "crl", IITB, CSE, "OPEN", "F"));
ok("CRL 395, female: female-only row shown", has(run({ female: true, ranks: { crl: 395 } }), "crl", IITB, CSE, "OPEN", "F"));
ok("CRL 396, female: female-only row (close 395) not shown", !has(run({ female: true, ranks: { crl: 396 } }), "crl", IITB, CSE, "OPEN", "F"));
ok("OBC-NCL list 62: OBC-NCL row shown on the cat list", has(run({ cat: "OBC-NCL", ranks: { cat: 62 } }), "cat", IITB, CSE, "OBC-NCL", "N"));
ok("OBC-NCL list 63: OBC-NCL row not shown", !has(run({ cat: "OBC-NCL", ranks: { cat: 63 } }), "cat", IITB, CSE, "OBC-NCL", "N"));
ok("GEN student never gets OBC-NCL seats", !run({ ranks: { crl: 1, cat: 1 } }).out.cat.length);
ok("PwD CRL-PwD 6: OPEN (PwD) shown; non-PwD never", has(run({ pwd: true, ranks: { crlPwd: 6 } }), "crlPwd", IITB, CSE, "OPEN (PwD)", "N") && !run({ ranks: { crl: 1, crlPwd: 1 } }).out.crlPwd.length);
ok("no rank on a list: rows counted in need[], none shown", (() => { const r = run({ cat: "SC", pwd: true, ranks: { crl: 100 } }); return r.need.cat > 0 && r.need.crlPwd > 0 && r.out.cat.length === 0; })());

// Preparatory ("…P") rows: never shown, for any rank list.
const prepRows = Object.values(all).flat().filter(r => /P$/.test(r.close));
ok("data has preparatory rows to test with", prepRows.length > 0, prepRows.length);
const allIit = P.unpack(ROWS["5-iit"], 5);
for (const [cat, pwd] of [["GEN", true], ["SC", true], ["ST", true], ["OBC-NCL", true]]) {
  const r = P.match(D, allIit, { exam: "adv", cat, pwd, female: true, home: "", ranks: { crl: 1, cat: 1, crlPwd: 1, catPwd: 1 } });
  const leaked = Object.values(r.out).flat().filter(x => /P$/.test(x[6]));
  ok(`rank 1 on every list (${cat}, PwD): no preparatory row shown, counted in prep`, leaked.length === 0 && r.prep > 0, { leaked: leaked.length, prep: r.prep });
}

/* ---------- NIT Warangal: Home State vs Other State ---------- */
const NITW = instIx(/^National Institute of Technology, Warangal$/);
const nit5 = P.unpack(ROWS["5-nit"], 5);
const wcse = all["5-nit"].filter(r => r.i === NITW && r.p === CSE);
const hs = wcse.find(r => r.q === "HS" && r.s === "OPEN" && r.g === "N"), os = wcse.find(r => r.q === "OS" && r.s === "OPEN" && r.g === "N");
ok("NIT Warangal CSE HS OPEN closes 4034, OS OPEN closes 2581", hs?.close === "4034" && os?.close === "2581", { hs, os });
const mm = (home, crl) => P.match(D, nit5, { exam: "p1", cat: "GEN", pwd: false, female: false, home, ranks: { crl, cat: null, crlPwd: null, catPwd: null } });
const hasQ = (res, q) => res.out.crl.some(r => r[0] === NITW && r[1] === CSE && D.quotas[r[2]] === q && D.seats[r[3]] === "OPEN" && !r[4]);
ok("Telangana, CRL 4034: Warangal CSE Home-State seat shown", hasQ(mm("Telangana", 4034), "HS"));
ok("Telangana, CRL 4035: Warangal CSE Home-State seat not shown", !hasQ(mm("Telangana", 4035), "HS"));
ok("Telangana student: never shown Warangal's Other-State seat", !hasQ(mm("Telangana", 1), "OS"));
ok("Karnataka, CRL 2581: Other-State seat shown, Home-State not", hasQ(mm("Karnataka", 2581), "OS") && !hasQ(mm("Karnataka", 1), "HS"));
ok("Karnataka, CRL 2582: Other-State seat not shown", !hasQ(mm("Karnataka", 2582), "OS"));
ok("no state chosen: HS/OS rows not compared (counted as noHome)", mm("", 1).noHome > 0 && !hasQ(mm("", 1), "HS") && !hasQ(mm("", 1), "OS"));

/* ---------- independent matcher over many random inputs ---------- */
// Re-implements the documented rules without predictor.js: seat list by category/PwD, female pool, quota by home state,
// no preparatory rows, closing rank >= your rank on the same list.
const CATSEAT = { "GEN-EWS": "EWS", "OBC-NCL": "OBC-NCL", SC: "SC", ST: "ST" };
function myList(seat, cat, pwd) {
  if (seat === "OPEN") return "crl";
  if (seat === "OPEN (PwD)") return pwd ? "crlPwd" : null;
  const s = CATSEAT[cat]; if (!s) return null;
  if (seat === s) return "cat";
  if (seat === s + " (PwD)") return pwd ? "catPwd" : null;
  return null;
}
function myHome(i) { const s = new Set(D.inst[i][2] || []); for (const [ut, ix] of Object.entries(D.ut || {})) if (ix === i) s.add(ut); return s; }
function myQuota(i, q, home) {
  if (q === "AI") return true; if (!home) return false;
  const sp = D.inst[i][4] || {};
  if (["GO", "JK", "LA"].includes(q)) return sp[q] === home;
  if (D.inst[i][3]) return false;
  if (q === "HS") return myHome(i).has(home);
  if (q === "OS") return !myHome(i).has(home) && !Object.values(sp).includes(home);
  return false;
}
let seed = 12345; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
const STATES = P.STATES, CATS = P.CATS;
let agree = 0, disagree = [];
for (let t = 0; t < 150; t++) {
  const exam = ["adv", "p1", "p2a", "p2b"][rnd(4)], cat = CATS[rnd(5)], pwd = !!rnd(2), female = !!rnd(2), home = rnd(5) ? STATES[rnd(STATES.length)] : "";
  const rk = () => rnd(3) ? 1 + rnd(exam === "adv" ? 20000 : 300000) : null;
  const ranks = { crl: rk(), cat: rk(), crlPwd: rk(), catPwd: rk() };
  const types = exam === "adv" ? ["iit"] : ["nit", "iiit", "gfti"];
  const rowsD = types.flatMap(ty => all["5-" + ty]), rowsM = types.flatMap(ty => P.unpack(ROWS["5-" + ty], 5));
  const want = new Set();
  for (const r of rowsD) {
    const ex = D.inst[r.i][1] === "iit" ? "adv" : D.prog[r.p][1];
    if (ex !== exam || (r.g === "F" && !female)) continue;
    const L = myList(r.s, cat, pwd); if (!L || !myQuota(r.i, r.q, home)) continue;
    const mine = ranks[L]; if (!mine || !/^\d+$/.test(r.close)) continue;
    if (+r.close >= mine) want.add([L, r.i, r.p, r.q, r.s, r.g].join("|"));
  }
  const res = P.match(D, rowsM, { exam, cat, pwd, female, home, ranks });
  const got = new Set(Object.entries(res.out).flatMap(([L, rs]) => rs.map(r => [L, r[0], r[1], D.quotas[r[2]], D.seats[r[3]], r[4] ? "F" : "N"].join("|"))));
  const same = want.size === got.size && [...want].every(x => got.has(x));
  if (same) agree++; else disagree.push({ exam, cat, pwd, female, home, ranks, want: want.size, got: got.size });
}
ok(`independent matcher agrees on 150 random inputs (${agree}/150)`, disagree.length === 0, disagree.slice(0, 2));

// Results are sorted by closing rank (lowest first) within each list.
const big = P.match(D, nit5, { exam: "p1", cat: "OBC-NCL", pwd: false, female: true, home: "Bihar", ranks: { crl: 20000, cat: 5000, crlPwd: null, catPwd: null } });
ok("each list sorted by closing rank", ["crl", "cat"].every(L => big.out[L].every((r, j, a) => !j || +a[j - 1][6] <= +r[6])));

console.log(`test_qab_predictor: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
