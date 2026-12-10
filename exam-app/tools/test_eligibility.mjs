// Tests for mods/eligibility.js (pure match()) and mods/calm.js (help card phrases match SAFE_REPLY).
// Usage: node exam-app/tools/test_eligibility.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
let fails = 0, passes = 0;
const ok = (c, msg) => { if (c) passes++; else { fails++; console.log("  ✗ " + msg); } };

// Load data.js
const dctx = vm.createContext({ self: {} });
vm.runInContext(fs.readFileSync(path.join(PWA, "data.js"), "utf8"), dctx);
const EXAMS = dctx.self.EXAMS, STREAMSDATA = dctx.self.STREAMS;
const byId = Object.fromEntries(EXAMS.map(x => [x.id, x]));

// Stub DD: capture sections and handlers.
function load(file, extra = {}) {
  const sections = [], handlers = {}, store = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DD = {
    t: (k, fb, vars) => { const v = fb ?? k; return vars ? v.replace(/\{(\w+)\}/g, (m, q) => q in vars ? String(vars[q]) : m) : v; },
    esc, safeUrl: u => typeof u === "string" && /^https:\/\//.test(u) ? u : "",
    exams: EXAMS, byId, TODAY: "2026-12-09",
    section: (w, d) => sections.push({ w, d }), on: (a, f) => { handlers[a] = f; },
    get: (k, d) => k in store ? store[k] : d, set: (k, v) => { store[k] = v; },
    render() {}, toast() {}, openExam() {},
  };
  const self = { DD, ...extra };
  const ctx = vm.createContext({ self, console, setInterval, clearInterval });
  vm.runInContext(fs.readFileSync(path.join(PWA, "mods", file), "utf8"), ctx, { filename: file });
  return { self, sections, handlers, store };
}

const E = load("eligibility.js");
const { match } = E.self.DD_ELIG;
const where = (r, id) => ["open", "check", "no"].find(b => r[b].some(x => x.id === id));

// PG01: PCB, no Maths, no DOB
let r = match({ stream: "PCB", maths: false, cls: "", dob: "" }, EXAMS, {});
ok(where(r, "neet") === "open", "PG01 NEET should be open for PCB, got " + where(r, "neet"));
ok(where(r, "jeemain") === "no", "PG01 JEE Main should be 'no' for PCB, got " + where(r, "jeemain"));
ok(where(r, "nda") === "check", "PG01 NDA should be check for PCB, got " + where(r, "nda"));
ok(where(r, "agvayu") === "check", "PG01 Agniveervayu should be check for PCB, got " + where(r, "agvayu"));

// PG01b: Arts, Maths yes → ACCA open; Arts, Maths no → ACCA check
r = match({ stream: "ARTS", maths: true }, EXAMS, {});
ok(where(r, "acca") === "open", "PG01b ACCA should be open for Arts+Maths, got " + where(r, "acca"));
r = match({ stream: "ARTS", maths: false }, EXAMS, {});
ok(where(r, "acca") === "check", "PG01b ACCA should be check for Arts without Maths, got " + where(r, "acca"));

// Every exam lands in exactly one bucket; hum/com lists never in "no"; cbse12 always open.
for (const s of ["PCM", "PCB", "PCMB", "COM", "ARTS"]) for (const maths of [false, true]) {
  r = match({ stream: s, maths }, EXAMS, {});
  const all = [...r.open, ...r.check, ...r.no].map(x => x.id);
  ok(all.length === EXAMS.length && new Set(all).size === EXAMS.length, `${s}: every exam in exactly one bucket`);
  ok(where(r, "cbse12") === "open", `${s}: cbse12 open`);
  const list = s === "ARTS" ? STREAMSDATA.hum : s === "COM" ? STREAMSDATA.com : [];
  for (const id of list) ok(where(r, id) !== "no", `${s}: ${id} (in self.STREAMS) must not be 'not for your stream'`);
}

// Exams with an age (x.ag) and no DOB → check, never open
r = match({ stream: "PCM" }, EXAMS, {});
for (const x of EXAMS.filter(x => x.ag)) ok(where(r, x.id) !== "open", `${x.id} has an age limit; must not be open without DOB`);

// PG03: DOB given, Official age but no ageOn → check, never no
const facts = { jeemain: { elig: { ageMin: { v: 17, st: "o", src: "https://example.gov.in/n", ck: "2026-12-01" } } } };
r = match({ stream: "PCM", dob: "2008-01-01" }, EXAMS, facts);
ok(where(r, "jeemain") === "check", "PG03 age without ageOn should be check, got " + where(r, "jeemain"));

// Official structured age with ageOn: in range → open, near limit → check
const fa = ageOn => ({ neet: { elig: { v: { ageMin: 17, ageOn }, st: "o", src: "https://neet.nta.nic.in/", ck: "2026-12-01" } } });
r = match({ stream: "PCB", dob: "2008-01-01" }, EXAMS, fa("2026-12-31"));
ok(where(r, "neet") === "open", "age 18y11m with min 17 should be open, got " + where(r, "neet"));
r = match({ stream: "PCB", dob: "2009-11-01" }, EXAMS, fa("2026-12-31"));
ok(where(r, "neet") === "check", "age 17y1m with min 17 (within 3 months) should be check, got " + where(r, "neet"));

// Non-Official facts are ignored
r = match({ stream: "PCB" }, EXAMS, { neet: { elig: { minPct: { v: 50, st: "r", src: "https://x.gov.in", ck: "2026-12-01" } } } });
ok(where(r, "neet") === "open", "reported minPct should be ignored");
// Official minPct → check
r = match({ stream: "PCB" }, EXAMS, { neet: { elig: { minPct: { v: 50, st: "o", src: "https://neet.nta.nic.in/", ck: "2026-12-01" } } } });
ok(where(r, "neet") === "check", "Official minPct should send to check");
// Official structured stream list
r = match({ stream: "COM" }, EXAMS, { cuet: { elig: { stream: { v: ["PCM"], st: "o", src: "https://cuet.nta.nic.in/", ck: "2026-12-01" } } } });
ok(where(r, "cuet") === "no", "Official stream list mismatch → no");
r = match({ stream: "COM" }, EXAMS, { cuet: { elig: { stream: { v: ["weird"], st: "o", src: "https://cuet.nta.nic.in/", ck: "2026-12-01" } } } });
ok(where(r, "cuet") === "check", "unrecognised Official stream → check");
// Unknown st value → check
r = match({ stream: "PCM" }, [{ id: "zz", st: "Something new" }], {});
ok(where(r, "zz") === "check", "unknown st → check");
// No stream → empty
r = match({ stream: "" }, EXAMS, {});
ok(!r.open.length && !r.check.length && !r.no.length, "no stream → empty");

// Section renders without throwing; nothing stored by default (PG04).
const sec = E.sections.find(s => s.d.id === "elig");
ok(sec && sec.w === "guide" && !sec.d.gated, "elig section registered in guide");
ok(typeof sec.d.html() === "string" && sec.d.html().includes("Pick your stream"), "elig html renders");
ok(!("ea-me" in E.store), "PG04: ea-me not written by default");
ok(!/https?:\/\/[^"]*\?[^"]*(stream|dob)/.test(sec.d.html()), "no personal data in URLs");

// ---- Calm ----
const C = load("calm.js", { matchMedia: () => ({ matches: true }) });
const html = fs.readFileSync(path.join(PWA, "index.html"), "utf8");
const m = html.match(/const SAFE_REPLY = "([^"]*)"/);
ok(!!m, "SAFE_REPLY found in index.html");
const SAFE_REPLY = m ? m[1] : "";
for (const [k, v] of Object.entries(C.self.DD_CALM.SAFE)) ok(SAFE_REPLY.includes(v), `calm phrase '${k}' must appear in SAFE_REPLY`);
ok(SAFE_REPLY.includes("14416"), "SAFE_REPLY uses 14416");
const csec = C.sections.find(s => s.d.id === "calm");
ok(csec && csec.w === "guide" && csec.d.gated === "calm", "calm section is gated 'calm'");
const ch = csec.d.html();
for (const tel of ['href="tel:14416"', 'href="tel:1800-891-4416"', 'href="tel:112"']) ok(ch.includes(tel), "calm has " + tel);
ok(!/calm-circle/.test(ch), "reduced motion: no circle");
const calmSrc = fs.readFileSync(path.join(PWA, "mods", "calm.js"), "utf8");
ok(!/DD\.(get|set)\(|localStorage|fetch\(|sendBeacon/.test(calmSrc), "calm stores and sends nothing");
ok(!/anxiety disorder|depression test|diagnos/i.test(ch), "calm has no diagnosis words");

console.log(`test_eligibility: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
