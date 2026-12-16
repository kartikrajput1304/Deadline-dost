// Counts the tools (module sections) each tab offers, so the Home page can show "N tools" without loading every module.
// Runs every file in MODS (index.html) in a sandbox with a stub DD that records DD.section() calls, then writes
//   const TOOLS_N = {...}  between the TOOLS_N markers in pwa/index.html.
// Usage: node tools/count_tools.mjs          (update index.html)
//        node tools/count_tools.mjs --check  (exit 1 if index.html is out of date; used by the tests)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const HTML = path.join(PWA, "index.html");
const html = fs.readFileSync(HTML, "utf8");
const mods = html.match(/const MODS = \{([\s\S]*?)\};/);
if (!mods) { console.error("count_tools: MODS not found in index.html"); process.exit(2); }
const files = [...mods[1].matchAll(/"(mods\/[a-z0-9-]+\.js)"/g)].map(m => m[1]);

// A stand-in for anything a module touches while it loads: callable, any property, any coercion.
const any = () => { const f = function () { return p; }; const p = new Proxy(f, {
  get: (t, k) => k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : k === "then" ? undefined : p,
  apply: () => p, construct: () => p, has: () => true, set: () => true }); return p; };

const found = { guide: [], study: [] };
for (const f of files) {
  const DD = new Proxy({}, { get: (t, k) => k === "section" ? (where, d) => { if (found[where] && d && d.id && !found[where].some(x => x.id === d.id)) found[where].push({ id: d.id, gated: d.gated || "" }); }
    : k === "exams" || k === "cats" ? [] : k === "byId" ? {} : k === "lang" ? () => "en" : k === "t" ? (key, s) => s : k === "flag" ? () => false : k === "get" ? (key, d) => d : any() });
  const self = new Proxy({ DD }, { get: (t, k) => k in t ? t[k] : (k === "DD_KIT" ? undefined : undefined), set: (t, k, v) => { t[k] = v; return true; } });
  const ctx = vm.createContext({ self, DD, console: { log() {}, warn() {}, error() {} }, document: any(), window: any(), navigator: any(), location: any(), localStorage: any(), matchMedia: any(), setTimeout() {}, clearTimeout() {}, Intl, Date, Math, JSON, Object, Array, String, Number, RegExp, Set, Map, Promise, URL, encodeURIComponent, decodeURIComponent });
  try { vm.runInContext(fs.readFileSync(path.join(PWA, f), "utf8"), ctx, { filename: f, timeout: 2000 }); }
  catch (e) { console.error(`count_tools: ${f} threw while loading (${e.message}); its sections may be missing`); }
}

// Every ESSENTIAL tool (Home and the top of Tools) must exist and need the same review flag as its section,
// or Home would link to a tool students can't see.
const essBlock = html.match(/const ESSENTIAL = \[([\s\S]*?)\n\];/);
const essBad = [];
if (!essBlock) essBad.push("ESSENTIAL list not found in index.html");
else for (const m of essBlock[1].matchAll(/\["([a-z0-9-]+)",[^\n]*"([a-z0-9]*)"\],?/g)) {
  const sec = found.guide.find(d => d.id === m[1]);
  if (!sec) essBad.push(`ESSENTIAL "${m[1]}" is not a Tools section`);
  else if (sec.gated !== m[2]) essBad.push(`ESSENTIAL "${m[1]}" has flag "${m[2]}" but its section needs "${sec.gated}"`);
}
if (essBad.length) { console.error("count_tools: " + essBad.join("; ")); process.exit(1); }

const out = {};
for (const where of ["guide", "study"]) {
  const base = found[where].filter(d => !d.gated).length, gated = {};
  for (const d of found[where].filter(d => d.gated)) gated[d.gated] = (gated[d.gated] || 0) + 1;
  out[where] = { base, gated };
}
const line = `const TOOLS_N = ${JSON.stringify(out)};`;
const re = /(\/\* TOOLS_N start[^*]*\*\/\n)[^\n]*(\n\/\* TOOLS_N end \*\/)/;
if (!re.test(html)) { console.error("count_tools: TOOLS_N markers not found in index.html"); process.exit(2); }
const next = html.replace(re, `$1${line}$2`);
const total = w => out[w].base + Object.values(out[w].gated).reduce((a, b) => a + b, 0);
if (process.argv.includes("--check")) {
  if (next !== html) { console.error("count_tools: TOOLS_N in index.html is out of date; run node tools/count_tools.mjs"); process.exit(1); }
  console.log(`count_tools: up to date (Tools ${out.guide.base} open / ${total("guide")} with every flag; Study ${out.study.base} / ${total("study")})`);
} else {
  fs.writeFileSync(HTML, next);
  console.log(`count_tools: Tools ${out.guide.base} open / ${total("guide")} with every flag; Study ${out.study.base} / ${total("study")}`);
}
