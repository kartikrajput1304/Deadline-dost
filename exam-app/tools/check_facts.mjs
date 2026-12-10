// Checks every "fact" object in exam-app/pwa/mods/*.js.
// A fact is any object with an "st" key: { v, st: "o"|"r"|"e"|"c", src: "https://…", ck: "YYYY-MM-DD" }.
// Fails (exit 1) on: bad st; an Official fact with no https src or no valid ck; a ck in the future; a non-https src.
// Usage: node exam-app/tools/check_facts.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const MODS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "mods");
const pad = n => String(n).padStart(2, "0");
const d = new Date(), TODAY = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const isDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v + "T00:00:00Z"));

const files = fs.existsSync(MODS) ? fs.readdirSync(MODS, { recursive: true }).filter(f => f.endsWith(".js")).map(f => path.join(MODS, f)) : [];
const noop = () => {};
const DD = new Proxy({}, { get: (t, k) => k === "t" ? (key, fb) => fb ?? key : k === "exams" ? [] : k === "byId" ? {} : k === "TODAY" ? TODAY : noop });
const errors = [];
let facts = 0;

function walk(o, where, seen = new Set()) {
  if (!o || typeof o !== "object" || seen.has(o)) return;
  seen.add(o);
  if (!Array.isArray(o) && "st" in o && ("v" in o || "src" in o || "ck" in o)) {
    facts++;
    if (!["o", "r", "e", "c"].includes(o.st)) errors.push(`${where}: st must be o/r/e/c, got ${JSON.stringify(o.st)}`);
    if (o.src != null && !(typeof o.src === "string" && o.src.startsWith("https://"))) errors.push(`${where}: src must be https://`);
    if (o.ck != null && !isDate(o.ck)) errors.push(`${where}: ck must be YYYY-MM-DD`);
    if (isDate(o.ck) && o.ck > TODAY) errors.push(`${where}: ck ${o.ck} is in the future`);
    if (o.st === "o" && o.v != null) {
      if (!(typeof o.src === "string" && o.src.startsWith("https://"))) errors.push(`${where}: Official fact needs an https src`);
      if (!isDate(o.ck)) errors.push(`${where}: Official fact needs a checked date (ck)`);
    }
  }
  for (const [k, v] of Object.entries(o)) walk(v, `${where}.${k}`, seen);
}

let examInfo = null;
for (const f of files) {
  const self = { DD };
  const ctx = vm.createContext({ self, DD, console: { log: noop, warn: noop, error: noop }, setTimeout: noop, document: undefined });
  try { vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f, timeout: 2000 }); }
  catch (e) { errors.push(`${path.basename(f)}: does not run: ${e.message}`); continue; }
  for (const [k, v] of Object.entries(self)) if (k !== "DD") walk(v, `${path.basename(f)}:${k}`);
  if (self.DD_EXAMINFO) examInfo = self.DD_EXAMINFO;
}

// Exam-day facts (mods/exam-info-data.js, FEATURE-PLAN-2 block F3): known exam ids, known field names, every field a
// fact with a value (a field nobody has read stays out), Official/Reported read on an official domain, and value types.
if (examInfo) {
  const dctx = vm.createContext({ self: {} });
  vm.runInContext(fs.readFileSync(path.join(MODS, "..", "data.js"), "utf8"), dctx);
  const exams = Object.fromEntries((dctx.self.EXAMS || []).map(x => [x.id, x]));
  const ids = new Set(Object.keys(exams));
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
  const TYPE = { helpdesk: "text", dress: "text", banned: "text", report: "text", langs: "text", akeyRefund: "text", hindi: "bool", result: "url", akeyFee: "num", domains: "hosts" };
  // Official: a government or academic domain, or the exam body's own site (its "u" in data.js), as apply.js allows.
  const official = (u, id) => { const h = host(u); return !!h && (/(\.gov\.in|\.nic\.in|\.ac\.in|\.edu\.in)$/.test(h) || (!!exams[id] && h === host(exams[id].u))); };
  const typeOk = { text: v => typeof v === "string" && v.trim().length > 0 && v.length <= 600, bool: v => typeof v === "boolean", num: v => typeof v === "number" && v >= 0 && v < 100000,
    url: v => typeof v === "string" && v.startsWith("https://"), hosts: v => Array.isArray(v) && v.length > 0 && v.every(h => typeof h === "string" && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(h)) };
  for (const [id, x] of Object.entries(examInfo)) {
    const w = `exam-info-data.js:${id}`;
    if (!ids.has(id)) errors.push(`${w}: no exam with this id in data.js`);
    if (!x || typeof x !== "object") { errors.push(`${w}: not an object`); continue; }
    for (const [k, f] of Object.entries(x)) {
      if (!TYPE[k]) { errors.push(`${w}.${k}: unknown field (allowed: ${Object.keys(TYPE).join(", ")})`); continue; }
      if (!f || typeof f !== "object" || !("st" in f) || !("v" in f)) { errors.push(`${w}.${k}: must be a fact {v, st, src, ck}`); continue; }
      if (f.v == null) { errors.push(`${w}.${k}: no value: leave the field out until it is read on the official page`); continue; }
      if (!typeOk[TYPE[k]](f.v)) errors.push(`${w}.${k}: value should be ${TYPE[k]}`);
      if ((f.st === "o" || f.st === "r") && !official(f.src, id)) errors.push(`${w}.${k}: ${f.st} fact needs an official-domain src`);
      if (!isDate(f.ck)) errors.push(`${w}.${k}: needs a checked date (ck)`);
    }
  }
}

console.log(`check_facts: ${files.length} files, ${facts} facts, ${errors.length} problems`);
for (const e of errors) console.log("  ✗ " + e);
process.exit(errors.length ? 1 : 0);
