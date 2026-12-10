// Builds the "Colleges from past closing ranks" data from the OFFICIAL JoSAA opening/closing rank (OR-CR) pages only.
//   node exam-app/tools/make_predictor.mjs            fetch (or reuse the cache) and build
//   node exam-app/tools/make_predictor.mjs --refetch  ignore the cache and fetch again
//   node exam-app/tools/make_predictor.mjs --cache DIR  where raw HTML is cached (default: <os tmp>/dd-predictor)
// No packages. Node 18+ (global fetch).
//
// Source (and nothing else: no aggregator copies):
//   JoSAA current-year OR-CR page  https://josaa.admissions.nic.in/applicant/SeatAllotmentResult/CurrentORCR.aspx
//   (earlier years: .../applicant/seatmatrix/openingclosingrankarchieve.aspx; same form plus a Year box)
// The page is an ASP.NET form: each drop-down posts back. We replay those post-backs (Round -> Institute type ALL ->
// Institute ALL -> Program ALL -> Seat type ALL -> Submit) and read the result table. To learn each institute's type
// we post back once per type (IIT, NIT, IIIT, GFTI) and read the institute drop-down.
//
// Output (exam-app/pwa/mods/):
//   predictor-data.js            self.DD_PRED: meta, rank-basis quotes, dictionaries (institutes, programmes, codes)
//   predictor-r<R>-<type>.js     self.DD_PRED_ROWS["<R>-<type>"] = "<packed rows>"  (one file per round and type)
// Packed rows: groups "inst,prog:row;row;…" joined by "|". row = "code,open,close"; code = quota*20 + seat*2 + gender
// (indexes into DD_PRED.quotas / seats / genders). A rank ending in "P" is a preparatory-course rank (kept as text).
//
// The build refuses to write if: a rank is not a number or a number+"P"; open > close (both plain numbers);
// an unknown quota, seat type or gender; an institute with no type; a Home-State/Other-State institute with no
// home-state rule and not listed in HS_UNKNOWN; or a file would exceed 120 KB.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(TOOLS, "..", "pwa", "mods");
const argv = process.argv.slice(2);
const CACHE = argv.includes("--cache") ? path.resolve(argv[argv.indexOf("--cache") + 1]) : path.join(os.tmpdir(), "dd-predictor");
const REFETCH = argv.includes("--refetch");

const YEAR = 2026;
const URL_ORCR = "https://josaa.admissions.nic.in/applicant/SeatAllotmentResult/CurrentORCR.aspx";
const URL_ARCHIVE = "https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx";
const URL_BR = "https://cdnbbsr.s3waas.gov.in/s313111c20aee51aeb480ecbd988cd8cc9/uploads/2026/06/20260601632081678.pdf"; // JoSAA Business Rules 2026 (linked from https://josaa.nic.in/document/business-rule-3/)
const URL_BR_PAGE = "https://josaa.nic.in/document/business-rule-3/";
const URL_SCHED = "https://cdnbbsr.s3waas.gov.in/s313111c20aee51aeb480ecbd988cd8cc9/uploads/2026/06/202606011735423571.pdf"; // JoSAA Schedule 2026 (https://josaa.nic.in/document/josaa-schedule-2026/)
const pad = n => String(n).padStart(2, "0");
const now = new Date(), TODAY = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const MAX_FILE = 120 * 1024;

// Codes exactly as printed in the OR-CR table.
const QUOTAS = ["AI", "HS", "OS", "GO", "JK", "LA"];
const SEATS = ["OPEN", "EWS", "OBC-NCL", "SC", "ST", "OPEN (PwD)", "EWS (PwD)", "OBC-NCL (PwD)", "SC (PwD)", "ST (PwD)"];
const GENDERS = ["Gender-Neutral", "Female-only (including Supernumerary)"];
// Institute-type drop-down values on the OR-CR page -> our short keys.
const TYPES = { IIT: "iit", NIT: "nit", "3IT": "iiit", CFI: "gfti" };

// Home-State rule per institute (Business Rules 2026, clauses 11-12). The state is the one in the institute's official
// name/location in BR Annexure 1. A human must check this table (see hand-back notes).
// hs: states whose candidates use the HS quota there. Special quotas: GO (Goa), JK (J&K), LA (Ladakh) at NIT Goa / NIT Srinagar.
const UT_TO_NIT = { // BR clause 12 table: states/UTs without an NIT
  "Andaman and Nicobar Islands": /Technology Puducherry$/, Lakshadweep: /Technology Goa$/, "Daman and Diu": /Technology Goa$/,
  "Dadra and Nagar Haveli": /Technology Goa$/, Chandigarh: /Technology Delhi$/, Ladakh: /Technology, Srinagar$/,
};
const NE8 = ["Arunachal Pradesh", "Assam", "Nagaland", "Manipur", "Meghalaya", "Mizoram", "Sikkim", "Tripura"];
const HS_RULES = [ // [name regex, home state(s)]
  [/Ambedkar National Institute of Technology, Jalandhar/, ["Punjab"]],
  [/Malaviya National Institute of Technology Jaipur/, ["Rajasthan"]],
  [/Maulana Azad National Institute of Technology Bhopal/, ["Madhya Pradesh"]],
  [/Motilal Nehru National Institute of Technology Allahabad/, ["Uttar Pradesh"]],
  [/National Institute of Technology Agartala/, ["Tripura"]],
  [/National Institute of Technology Calicut/, ["Kerala"]],
  [/National Institute of Technology Delhi$/, ["Delhi"]],
  [/National Institute of Technology Durgapur/, ["West Bengal"]],
  [/National Institute of Technology Goa$/, []], // Goa uses the GO quota; HS here = Daman & Diu, DNH, Lakshadweep (clause 12A)
  [/National Institute of Technology Hamirpur/, ["Himachal Pradesh"]],
  [/National Institute of Technology Karnataka, Surathkal/, ["Karnataka"]],
  [/National Institute of Technology Meghalaya/, ["Meghalaya"]],
  [/National Institute of Technology Nagaland/, ["Nagaland"]],
  [/National Institute of Technology Patna/, ["Bihar"]],
  [/National Institute of Technology Puducherry$/, ["Puducherry"]],
  [/National Institute of Technology Raipur/, ["Chhattisgarh"]],
  [/National Institute of Technology Sikkim/, ["Sikkim"]],
  [/National Institute of Technology Arunachal Pradesh/, ["Arunachal Pradesh"]],
  [/National Institute of Technology, Jamshedpur/, ["Jharkhand"]],
  [/National Institute of Technology, Kurukshetra/, ["Haryana"]],
  [/National Institute of Technology, Manipur/, ["Manipur"]],
  [/National Institute of Technology, Mizoram/, ["Mizoram"]],
  [/National Institute of Technology, Rourkela/, ["Odisha"]],
  [/National Institute of Technology, Silchar/, ["Assam"]],
  [/National Institute of Technology, Srinagar$/, []], // J&K uses JK, Ladakh uses LA (clause 12B)
  [/National Institute of Technology, Tiruchirappalli/, ["Tamil Nadu"]],
  [/National Institute of Technology, Uttarakhand/, ["Uttarakhand"]],
  [/National Institute of Technology, Warangal/, ["Telangana"]],
  [/Sardar Vallabhbhai National Institute of Technology, Surat/, ["Gujarat"]],
  [/Visvesvaraya National Institute of Technology, Nagpur/, ["Maharashtra"]],
  [/National Institute of Technology, Andhra Pradesh/, ["Andhra Pradesh"]],
  [/Indian Institute of Engineering Science and Technology, Shibpur/, ["West Bengal"]],
  [/^Assam University, Silchar/, ["Assam"]],
  [/^Punjab Engineering College, Chandigarh/, ["Chandigarh"]],
  [/^Puducherry Technological University/, ["Puducherry"]],
  [/^Ghani Khan Choudhary Institute of Engineering and Technology, Malda/, NE8], // clause 11(ii)
];
// Special home-state quotas (clause 12): quota code -> the state whose candidates use it, per institute.
const SPECIAL = [[/National Institute of Technology Goa$/, { GO: "Goa" }], [/National Institute of Technology, Srinagar$/, { JK: "Jammu and Kashmir", LA: "Ladakh" }]];
// Institutes that print HS rows but are not named in BR clause 11, so their home-state rule is not on file:
// their HS rows are never matched; the app says so.
const HS_UNKNOWN = [/^Institute of Chemical Technology, Mumbai: Indian Oil Odisha Campus/, /^Birla Institute of Technology, (Deoghar|Patna) Off-Campus/, /^Islamic University of Science and Technology Kashmir/];

// Which rank list each row is matched on (BR 2026 clauses 16, 19, 21).
const examOf = (type, prog) => type === "iit" ? "adv" : /\(\s*\d+ Years?, Bachelor of Architecture\)\s*$/.test(prog) ? "p2a" : /\(\s*\d+ Years?, Bachelor of Planning\)\s*$/.test(prog) ? "p2b" : "p1";

const BASIS = {
  src: URL_BR, page: URL_BR_PAGE, ck: TODAY,
  quotes: [
    "Clause 16: \"Seat allocation in IITs and IISc is based on JEE (Advanced) 2026 rank and seat allocation in NIT+ System is based on JEE (Main) 2026 rank.\"",
    "Clause 16 lists ten rank lists: CRL, GEN-EWS, OBC-NCL, SC, ST, CRL-PwD, GEN-EWS-PwD, OBC-NCL-PwD, SC-PwD and ST-PwD.",
    "Clause 19: NIT+ rank lists come in three sets: JEE (Main) Paper 1 (B.E./B.Tech.), Paper IIA (B.Arch.) and Paper IIB (B.Plan.).",
    "Clause 21 table: OPEN seats are allotted on the CRL, OPEN-PwD on the CRL-PwD list, and each category seat (GEN-EWS, OBC-NCL, SC, ST and their PwD versions) on that category's own list.",
    "Clause 17: IIT preparatory-course seats use separate preparatory rank lists (shown on the OR-CR page with a P after the rank).",
    "Clause 11: NITs, IIEST Shibpur and PEC Chandigarh have Home State and Other States quotas; Home State is decided by the 'State Code of Eligibility' (the state where you first appeared for Class 12), not where you live (clause 8).",
    "Clause 12: NIT Goa and NIT Srinagar split their home-state seats (Goa / Daman & Diu, DNH, Lakshadweep; J&K / Ladakh). States/UTs without an NIT use: A&N -> NIT Puducherry, Lakshadweep, Daman & Diu, DNH -> NIT Goa, Chandigarh -> NIT Delhi, Ladakh -> NIT Srinagar.",
  ],
};

/* ---------- fetching (ASP.NET post-backs) ---------- */
const P = "ctl00$ContentPlaceHolder1$";
const unent = s => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const hiddenOf = h => { const o = {}; for (const m of h.matchAll(/<input type="hidden" name="([^"]+)" id="[^"]*"(?: value="([^"]*)")?/g)) o[m[1]] = unent(m[2] || ""); return o; };
const selectsOf = h => { const o = {}; for (const m of h.matchAll(/<select name="([^"]+)"[\s\S]*?<\/select>/g)) o[m[1]] = [...m[0].matchAll(/<option (selected="selected" )?value="([^"]*)">([^<]*)<\/option>/g)].map(x => ({ v: x[2], t: unent(x[3]).replace(/\s+/g, " ").trim(), sel: !!x[1] })); return o; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function session(url) {
  let cookie = "", h = "";
  const req = async body => {
    const r = await fetch(url, { method: body ? "POST" : "GET", body, headers: { "User-Agent": "Mozilla/5.0 (DeadlineDost data build)", "Content-Type": "application/x-www-form-urlencoded", Referer: url, ...(cookie ? { Cookie: cookie } : {}) } });
    const sc = r.headers.getSetCookie ? r.headers.getSetCookie() : []; if (sc.length) cookie = sc.map(c => c.split(";")[0]).join("; ");
    if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
    h = await r.text();
    if (/Something Went Wrong/.test(h)) throw new Error("JoSAA page returned its error page (post-back rejected)");
    return h;
  };
  await req();
  return {
    get html() { return h; },
    // Post back one field (or Submit). Empty drop-downs are left out: ASP.NET event validation rejects them.
    async post(field, value) {
      const form = hiddenOf(h);
      for (const [n, opts] of Object.entries(selectsOf(h))) { if (!opts.length) continue; const s = opts.find(o => o.sel); form[n] = (s || opts[0]).v; }
      if (field === "SUBMIT") { form[P + "btnSubmit"] = "Submit"; form.__EVENTTARGET = ""; }
      else { const name = Object.keys(selectsOf(h)).find(n => n === P + field); if (!name) throw new Error("no field " + field); form[name] = value; form.__EVENTTARGET = name; }
      form.__EVENTARGUMENT = "";
      await sleep(800); // be gentle with the official server
      return req(new URLSearchParams(form).toString());
    },
    options(field) { return selectsOf(h)[P + field] || []; },
  };
}

async function cached(name, make) {
  const f = path.join(CACHE, name);
  if (!REFETCH && fs.existsSync(f)) return fs.readFileSync(f, "utf8");
  const v = await make(); fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f, v); return v;
}

async function fetchAll() {
  // rounds available this year
  const roundsJson = await cached(`rounds-${YEAR}.json`, async () => {
    const s = await session(URL_ORCR);
    const title = (s.html.match(/Joint Seat Allocation Authority (\d{4})/) || [])[1];
    if (Number(title) !== YEAR) throw new Error(`OR-CR page is for ${title}, expected ${YEAR}`);
    return JSON.stringify(s.options("ddlroundno").map(o => Number(o.v)).filter(n => n > 0));
  });
  const rounds = JSON.parse(roundsJson), final = Math.max(...rounds);
  const want = [...new Set([final, 1])];
  // institute -> type, from the Institute drop-down filtered by type (final round)
  const typesJson = await cached(`types-${YEAR}.json`, async () => {
    const out = {};
    for (const [code, key] of Object.entries(TYPES)) {
      const s = await session(URL_ORCR);
      await s.post("ddlroundno", String(final)); await s.post("ddlInstype", code);
      for (const o of s.options("ddlInstitute")) if (o.v !== "0" && o.v !== "ALL") out[o.t] = key;
    }
    return JSON.stringify(out);
  });
  const pages = {};
  for (const r of want) pages[r] = await cached(`orcr-${YEAR}-r${r}.html`, async () => {
    const s = await session(URL_ORCR);
    await s.post("ddlroundno", String(r)); await s.post("ddlInstype", "ALL"); await s.post("ddlInstitute", "ALL");
    await s.post("ddlBranch", "ALL"); await s.post("ddlSeattype", "ALL"); return s.post("SUBMIT");
  });
  return { rounds, final, want, types: JSON.parse(typesJson), pages };
}

/* ---------- parse, validate, pack ---------- */
const clean = s => unent(s).replace(/\s+/g, " ").replace(/\(\s+/g, "(").trim();
function parse(html) {
  const t = html.slice(html.indexOf("GridView1"));
  return [...t.matchAll(/<tr>\s*<td[^>]*>([^<]*)<\/td>([\s\S]*?)<\/tr>/g)].map(m => [clean(m[1]), ...[...m[2].matchAll(/<span[^>]*>([^<]*)<\/span>/g)].map(x => clean(x[1]))]);
}
const RANK = /^\d+P?$/;
// A few rows print a whole number as "1173808.0"; that is the same rank, so ".0" is dropped (counted in the log).
let dotZero = 0;
const normRank = v => /^\d+\.0$/.test(v) ? (dotZero++, v.slice(0, -2)) : v;

function build({ final, want, types, pages }) {
  const errs = [];
  const typeOf = n => types[n] || types[Object.keys(types).find(k => clean(k) === n)];
  const inst = [], instIx = new Map(), prog = [], progIx = new Map();
  const files = {}, counts = {};
  for (const r of want) {
    const rows = parse(pages[r]);
    if (rows.length < 5000) errs.push(`round ${r}: only ${rows.length} rows; the page layout may have changed`);
    const groups = {}; // type -> Map(key -> [rows])
    for (const [iname, pname, q, s, g, o0, c0] of rows) {
      const o = normRank(o0), c = normRank(c0);
      const where = `r${r} ${iname} / ${pname} / ${q} ${s} ${g}`;
      const type = typeOf(iname);
      if (!type) { errs.push(`no institute type: ${iname}`); continue; }
      const qi = QUOTAS.indexOf(q), si = SEATS.indexOf(s), gi = GENDERS.indexOf(g);
      if (qi < 0 || si < 0 || gi < 0) { errs.push(`unknown code: ${where}`); continue; }
      if (!RANK.test(o) || !RANK.test(c)) { errs.push(`bad rank "${o}" / "${c}": ${where}`); continue; }
      if (/^\d+$/.test(o) && /^\d+$/.test(c) && Number(o) > Number(c)) errs.push(`open > close: ${where}`);
      if (!instIx.has(iname)) {
        const hsRule = HS_RULES.find(([re]) => re.test(iname));
        instIx.set(iname, inst.length);
        const sp = SPECIAL.find(([re]) => re.test(iname));
        inst.push({ n: iname, t: type, hs: hsRule ? hsRule[1] : null, hsx: HS_UNKNOWN.some(re => re.test(iname)) ? 1 : 0, sp: sp ? sp[1] : 0 });
      }
      const ii = instIx.get(iname), I = inst[ii];
      if ((q === "HS" || q === "OS") && I.hs === null && !I.hsx) errs.push(`HS/OS rows but no home-state rule on file: ${iname}`);
      if (["GO", "JK", "LA"].includes(q) && !(I.sp && I.sp[q])) errs.push(`${q} quota at an institute with no clause-12 rule: ${iname}`);
      if (!progIx.has(pname)) { progIx.set(pname, prog.length); prog.push({ n: pname, x: null }); }
      const pi = progIx.get(pname);
      if (r === final) (I.progs ||= new Set()).add(pi);
      const ex = examOf(type, pname); if (prog[pi].x && prog[pi].x !== ex && type !== "iit") errs.push(`programme in two rank lists: ${pname}`);
      if (type !== "iit") prog[pi].x = ex;
      ((groups[type] ||= new Map()).get(ii + "," + pi) || groups[type].set(ii + "," + pi, []).get(ii + "," + pi)).push(`${qi * 20 + si * 2 + gi},${o},${c}`);
    }
    for (const [type, m] of Object.entries(groups)) {
      const key = `${r}-${type}`, body = [...m].map(([k, rs]) => k + ":" + rs.join(";")).join("|");
      const js = `/* Built by exam-app/tools/make_predictor.mjs from the official JoSAA OR-CR page (${URL_ORCR}), ${YEAR} round ${r}. Do not edit by hand. */\n(self.DD_PRED_ROWS = self.DD_PRED_ROWS || {})[${JSON.stringify(key)}] = ${JSON.stringify(body)};\n`;
      if (js.length > MAX_FILE) errs.push(`predictor-r${r}-${type}.js is ${Math.round(js.length / 1024)} KB (> ${MAX_FILE / 1024} KB): split it further`);
      files[`predictor-r${r}-${type}.js`] = js;
      counts[key] = [...m.values()].reduce((a, rs) => a + rs.length, 0);
    }
  }
  if (errs.length) { console.error("Refusing to write:\n  " + errs.slice(0, 40).join("\n  ") + (errs.length > 40 ? `\n  … ${errs.length - 40} more` : "")); process.exit(1); }
  const utMap = {};
  for (const [ut, re] of Object.entries(UT_TO_NIT)) { const i = inst.findIndex(x => re.test(x.n)); if (i < 0) { console.error("UT rule: no institute for " + ut); process.exit(1); } utMap[ut] = i; }
  const DATA = {
    v: 1, year: YEAR, final, rounds: want.sort((a, b) => b - a), ck: TODAY,
    src: { orcr: URL_ORCR, archive: URL_ARCHIVE, br: URL_BR, brPage: URL_BR_PAGE, schedule: URL_SCHED },
    note: `JoSAA ${YEAR}: round ${final} was the last JoSAA round (JoSAA Schedule ${YEAR}). CSAB special rounds are not included.`,
    basis: BASIS,
    quotas: QUOTAS, seats: SEATS, genders: GENDERS,
    // inst: [name, type, home states (null = none on file), 1 = prints HS rows but its rule is not on file, special quotas {GO:"Goa"} or 0,
    //        number of programmes listed in the final round]
    inst: inst.map(x => [x.n, x.t, x.hs, x.hsx, x.sp, x.progs ? x.progs.size : 0]),
    // prog: [name, rank list for non-IIT rows: "p1" | "p2a" | "p2b"]; IIT rows always use JEE (Advanced)
    prog: prog.map(x => [x.n, x.x || "p1"]),
    ut: utMap, ne8: NE8,
    files: Object.fromEntries(Object.keys(files).map(f => { const m = f.match(/^predictor-r(\d+)-(\w+)\.js$/); return [`${m[1]}-${m[2]}`, "mods/" + f]; })),
    counts,
  };
  const head = `/* Built by exam-app/tools/make_predictor.mjs. Do not edit by hand; rerun the tool.\n   Source: official JoSAA opening & closing ranks (${URL_ORCR}) and JoSAA Business Rules ${YEAR} (${URL_BR}).\n   Row files (predictor-r<round>-<type>.js) are loaded only when the student runs a search. */\n`;
  files["predictor-data.js"] = head + "self.DD_PRED = " + JSON.stringify(DATA) + ";\n";
  if (files["predictor-data.js"].length > MAX_FILE) { console.error("predictor-data.js too big"); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) if (/^predictor-r\d+-\w+\.js$/.test(f) && !files[f]) fs.unlinkSync(path.join(OUT, f)); // old splits we no longer make
  for (const [f, js] of Object.entries(files)) { fs.writeFileSync(path.join(OUT, f), js); console.log(`wrote mods/${f}  ${(js.length / 1024).toFixed(1)} KB`); }
  console.log(`ranks printed as "N.0" and read as N: ${dotZero}`);
  console.log("rows:", counts, "institutes:", inst.length, "programmes:", prog.length);
}

build(await fetchAll());
