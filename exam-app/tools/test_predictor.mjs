// Tests for mods/predictor.js (pure method, via self.DD_PRED_TEST) and the built JoSAA data files.
//   node exam-app/tools/test_predictor.mjs
// No packages. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const MODS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "mods");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  ✗ " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 300) : "")); } };

// Load the module with no DD: only the pure functions are exposed.
const ctx = { self: { DD_PRED_TEST: {} }, console };
vm.createContext(ctx);
const src = fs.readFileSync(path.join(MODS, "predictor.js"), "utf8");
vm.runInContext(src, ctx, { filename: "predictor.js" });
const P = ctx.self.DD_PRED_TEST;
ok("test hook exposes the pure functions", P && typeof P.match === "function" && typeof P.unpack === "function");

/* ---------- listOfSeat: each seat type is compared only with its own rank list ---------- */
const L = P.listOfSeat;
ok("OPEN seat uses CRL for everyone", L(0, "GEN", false) === "crl" && L(0, "SC", true) === "crl");
ok("OPEN (PwD) only for PwD, on CRL-PwD", L(5, "GEN", false) === null && L(5, "GEN", true) === "crlPwd");
ok("OBC-NCL seat uses the OBC-NCL list", L(2, "OBC-NCL", false) === "cat");
ok("GEN student can't take OBC-NCL seat", L(2, "GEN", false) === null);
ok("EWS student can't take SC seat", L(3, "GEN-EWS", false) === null);
ok("SC (PwD) seat needs PwD", L(8, "SC", false) === null && L(8, "SC", true) === "catPwd");
ok("ST seat for ST", L(4, "ST", false) === "cat" && L(9, "ST", true) === "catPwd");

/* ---------- parseRank ---------- */
const R = P.parseRank;
ok("parseRank accepts commas and spaces", R("12,345") === 12345 && R(" 7 ") === 7);
ok("parseRank rejects 0, negatives, decimals, text, huge", [R("0"), R("-5"), R("1.5"), R("abc"), R(""), R("99999999")].every(v => v === null));

/* ---------- unpack ---------- */
// code = quota*20 + seat*2 + gender. "3,7:0,10,50;41,5,9P" -> AI OPEN GN 10..50 ; quota 2 (OS) seat 0 gender 1 ...
const u = P.unpack("3,7:0,10,50;23,5,9P|4,1:2,1,2", 5);
ok("unpack row count", u.length === 3, u);
ok("unpack first row", JSON.stringify(u[0]) === JSON.stringify([3, 7, 0, 0, 0, "10", "50", 5]), u[0]);
ok("unpack code decode (23 = OS, seat 1, female)", u[1][2] === 1 && u[1][3] === 1 && u[1][4] === 1 && u[1][6] === "9P", u[1]);
ok("unpack second group", u[2][0] === 4 && u[2][1] === 1 && u[2][3] === 1, u[2]);
ok("unpack empty", P.unpack("", 1).length === 0);

/* ---------- match on a tiny synthetic data set ---------- */
const D = {
  quotas: ["AI", "HS", "OS", "GO", "JK", "LA"],
  seats: ["OPEN", "EWS", "OBC-NCL", "SC", "ST", "OPEN (PwD)", "EWS (PwD)", "OBC-NCL (PwD)", "SC (PwD)", "ST (PwD)"],
  inst: [["IIT X", "iit", null, 0, 0, 1], ["NIT Y", "nit", ["Bihar"], 0, 0, 1], ["NIT Z", "nit", ["Kerala"], 0, 0, 1], ["NIT Q", "nit", null, 1, 0, 1]],
  prog: [["CSE", "p1"], ["Arch", "p2a"]],
  ut: {},
};
const row = (i, p, q, s, g, o, c) => [i, p, q, s, g, String(o), String(c), 5];
const rows = [
  row(0, 0, 0, 0, 0, 1, 100),     // IIT, AI OPEN GN, closes 100
  row(1, 0, 1, 0, 0, 1, 5000),    // NIT Y HS OPEN
  row(1, 0, 2, 0, 0, 1, 3000),    // NIT Y OS OPEN
  row(2, 0, 2, 2, 0, 1, 9000),    // NIT Z OS OBC
  row(2, 0, 2, 0, 1, 1, 8000),    // NIT Z OS OPEN female-only
  row(1, 1, 0, 0, 0, 1, 7000),    // NIT Y Arch (p2a) AI OPEN
  row(3, 0, 1, 0, 0, 1, 99999),   // NIT Q HS, rule unknown
  row(2, 0, 2, 0, 0, 1, "500P"),  // preparatory rank
];
const inp = (o) => Object.assign({ exam: "p1", cat: "GEN", pwd: false, female: false, home: "Bihar", ranks: { crl: 4000, cat: null, crlPwd: null, catPwd: null } }, o);
let m = P.match(D, rows, inp({}));
ok("Bihar CRL 4000: HS at NIT Y (5000) shown, OS at NIT Y not (home state)", m.out.crl.some(r => r[0] === 1 && r[2] === 1) && !m.out.crl.some(r => r[0] === 1 && r[2] === 2), m.out.crl);
ok("IIT row never in JEE Main results", !m.out.crl.some(r => r[0] === 0));
ok("B.Arch row not in Paper 1 results", !m.out.crl.some(r => r[1] === 1));
ok("female-only seat hidden for non-female", !m.out.crl.some(r => r[4] === 1));
ok("unknown HS rule counted, not shown", m.hsUnknown === 1 && !m.out.crl.some(r => r[0] === 3));
m = P.match(D, rows, inp({ female: true }));
ok("female-only seat shown when female", m.out.crl.some(r => r[4] === 1) && m.femaleUsed);
m = P.match(D, rows, inp({ cat: "OBC-NCL" }));
ok("OBC row needs OBC rank: counted in need.cat", m.need.cat >= 1 && m.out.cat.length === 0, m.need);
m = P.match(D, rows, inp({ cat: "OBC-NCL", ranks: { crl: 4000, cat: 8000, crlPwd: null, catPwd: null } }));
ok("OBC rank 8000 matches OBC row closing 9000", m.out.cat.length === 1 && m.out.cat[0][3] === 2, m.out.cat);
m = P.match(D, rows, inp({ ranks: { crl: 6000, cat: null, crlPwd: null, catPwd: null } }));
ok("rank worse than every closing rank: none shown", m.out.crl.length === 0, m.out.crl);
ok("preparatory rank never compared", P.match(D, rows, inp({ home: "Bihar", ranks: { crl: 1, cat: null, crlPwd: null, catPwd: null } })).prep === 1);
m = P.match(D, rows, inp({ home: "" }));
ok("no home state: HS/OS rows counted as noHome", m.noHome > 0 && m.out.crl.length === 0, m);
m = P.match(D, rows, inp({ exam: "adv", ranks: { crl: 50, cat: null, crlPwd: null, catPwd: null } }));
ok("Advanced rank 50 matches IIT row closing 100", m.out.crl.length === 1 && m.out.crl[0][0] === 0);

/* ---------- the real data files ---------- */
const dctx = { self: {} };
vm.createContext(dctx);
const dsrc = fs.readFileSync(path.join(MODS, "predictor-data.js"), "utf8");
vm.runInContext(dsrc, dctx);
const RD = dctx.self.DD_PRED;
const isDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const pad = n => String(n).padStart(2, "0"), now = new Date(), TODAY = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
ok("data: year, final round, rounds", RD && Number.isInteger(RD.year) && RD.rounds.includes(RD.final));
ok("data: checked date valid and not in the future", isDate(RD.ck) && RD.ck <= TODAY, RD.ck);
ok("data: every source is an official https link", Object.values(RD.src).every(u => /^https:\/\/([a-z0-9-]+\.)*(nic\.in|gov\.in)\//.test(u)), RD.src);
ok("data: predictor-data.js under 120 KB", Buffer.byteLength(dsrc) < 120 * 1024);
let total = 0, bad = [], files = 0;
for (const [key, rel] of Object.entries(RD.files)) {
  const f = path.join(MODS, "..", rel), txt = fs.readFileSync(f, "utf8"); files++;
  ok(`data: ${rel} under 120 KB`, Buffer.byteLength(txt) < 120 * 1024);
  ok(`data: ${rel} path is a safe module path`, /^mods\/predictor-r\d+-(iit|nit|iiit|gfti)\.js$/.test(rel));
  const c2 = { self: {} }; vm.createContext(c2); vm.runInContext(txt, c2);
  const rs = P.unpack(c2.self.DD_PRED_ROWS[key], Number(key.split("-")[0]));
  total += rs.length;
  const type = key.split("-")[1];
  for (const r of rs) {
    const [i, p, q, s, g, o, c] = r;
    const num = v => /^\d+$/.test(v), prep = v => /^\d+P$/.test(v);
    if (!RD.inst[i] || RD.inst[i][1] !== type || !RD.prog[p] || !RD.quotas[q] || !RD.seats[s] || !(g === 0 || g === 1)
      || !(num(o) || prep(o)) || !(num(c) || prep(c)) || (num(o) && num(c) && Number(o) > Number(c))) { bad.push([key, r]); if (bad.length > 5) break; }
  }
}
ok("data: every row has valid indexes, ranks and open <= close", bad.length === 0, bad);
ok("data: rows loaded from every file", files === Object.keys(RD.files).length && total > 1000, { files, total });

// Sanity on the real data: a top Advanced rank sees IIT rows, and every shown row closed at or beyond the rank.
const allIit = [];
for (const [key, rel] of Object.entries(RD.files)) if (key === `${RD.final}-iit`) { const c2 = { self: {} }; vm.createContext(c2); vm.runInContext(fs.readFileSync(path.join(MODS, "..", rel), "utf8"), c2); allIit.push(...P.unpack(c2.self.DD_PRED_ROWS[key], RD.final)); }
const mr = P.match(RD, allIit, { exam: "adv", cat: "GEN", pwd: false, female: false, home: "", ranks: { crl: 5000, cat: null, crlPwd: null, catPwd: null } });
ok("real data: Advanced CRL 5000 finds IIT rows", mr.out.crl.length > 0, mr.out.crl.length);
ok("real data: every shown row closed at or beyond 5000", mr.out.crl.every(r => Number(r[6]) >= 5000));

/* ---------- privacy and wording ---------- */
ok("privacy: no network calls in predictor.js", !/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(src));
ok("privacy: nothing written to the URL", !/location\.(hash|search|href)\s*=|history\.(push|replace)State/.test(src));
ok("privacy: saved only under ea-pred, only when Remember is on", !/DD\.set\("ea-(?!pred")/.test(src) && /if \(remember\) DD\.set\("ea-pred", F\)/.test(src));
ok("wording: says past data, not a prediction or guarantee", /Past data only/.test(src) && /not a prediction or a guarantee/.test(src));
ok("wording: no chance % or 'safe' labels", !/chance|\bsafe\b|probabilit|guaranteed seat/i.test(src.replace(/no chance %/i, "")));
ok("both sections gated behind predictor", (src.match(/gated: "predictor"/g) || []).length === 2);

console.log(`test_predictor: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
