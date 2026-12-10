// QA (tester A): offline behaviour of exam-app/pwa/sw.js, simulated in Node (the desktop Browser pane cannot register
// service workers). Runs the real sw.js with a fake Cache Storage and a fake network that serves files from exam-app/pwa.
// Run: node exam-app/tools/test_qaa_sw.mjs   (Node built-ins only; nothing is written)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
const ORIGIN = "https://deadlinedost.netlify.app";
let pass = 0, fail = 0;
const ok = (id, cond, info = "") => { if (cond) pass++; else { fail++; console.log(`  FAIL ${id}${info ? " :: " + String(info).slice(0, 300) : ""}`); } };
const HTML = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const MODS = vm.runInNewContext("(" + HTML.match(/const MODS = (\{[\s\S]*?\});/)[1] + ")");

let online = true;
const norm = u => new URL(u, ORIGIN + "/");
const key = u => { const x = norm(u); return x.pathname + x.search; };
const file = p => { let f = decodeURIComponent(p.split("?")[0]); if (f.endsWith("/")) f += "index.html"; return path.join(ROOT, f); };
async function net(u) {
  if (!online) throw new TypeError("Failed to fetch");
  const f = file(norm(u).pathname);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return new Response("not found", { status: 404 });
  return new Response(fs.readFileSync(f), { status: 200 });
}
const stores = new Map();
const cacheOf = name => {
  if (!stores.has(name)) stores.set(name, new Map());
  const m = stores.get(name);
  return {
    async put(req, res) { m.set(key(req.url || req), await res.clone().arrayBuffer().then(b => ({ b, s: res.status }))); },
    async match(req, o = {}) { const k = key(req.url || req), hit = m.get(k) || (o.ignoreSearch ? [...m.entries()].find(([kk]) => kk.split("?")[0] === k.split("?")[0])?.[1] : null); return hit ? new Response(hit.b, { status: hit.s }) : undefined; },
    async addAll(list) { const rs = await Promise.all(list.map(async u => [u, await net(u)])); for (const [u, r] of rs) if (!r.ok) throw new TypeError("addAll: " + u + " " + r.status); for (const [u, r] of rs) await this.put(u, r); },
    keys: () => [...m.keys()],
  };
};
const caches = {
  open: async n => cacheOf(n), keys: async () => [...stores.keys()], delete: async n => stores.delete(n),
  match: async (req, o) => { for (const n of stores.keys()) { const r = await cacheOf(n).match(req, o); if (r) return r; } },
};
const L = {};
const ctx = { caches, fetch: (u, o) => net(typeof u === "string" ? u : u.url), Response, URL, Promise, console, location: new URL(ORIGIN + "/sw.js"),
  importScripts: f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx), clients: { claim: async () => {} },
  addEventListener: (t, fn) => { L[t] = fn; }, skipWaiting: async () => {}, registration: {} };
ctx.self = ctx; vm.createContext(ctx);
const SW = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
vm.runInContext(SW, ctx);
const ev = () => { let p = Promise.resolve(); return { waitUntil: x => { p = x; }, done: () => p }; };
async function get(u) {
  let res = null; const e = { request: { url: norm(u).href, method: "GET" }, respondWith: r => { res = r; } };
  L.fetch(e);
  if (!res) return { passthrough: true, r: online ? await net(u) : null };
  try { return { r: await res }; } catch (x) { return { err: x.message }; }
}
const text = async x => x && x.r ? Buffer.from(await x.r.arrayBuffer()).toString("utf8") : "";

const VER = (SW.match(/const VERSION = "(ea-v(\d+))"/) || [])[1] || "", OLD = VER ? "ea-v" + (Number(VER.slice(4)) - 1) : "ea-old";
ok(`S01 VERSION is set (${VER})`, !!VER);
const SHELL = vm.runInNewContext(SW.match(/const SHELL = (\[[\s\S]*?\]);/)[1]);
ok("S02 SHELL lists every boot module", MODS.boot.every(m => SHELL.includes(m)), MODS.boot.filter(m => !SHELL.includes(m)).join(","));
ok("S03 every SHELL file exists (one missing file fails the whole install)", SHELL.every(f => fs.existsSync(file("/" + f.replace(/^\.\//, "")))), SHELL.filter(f => !fs.existsSync(file("/" + f.replace(/^\.\//, "")))).join(","));
ok("S04 Guide and Study modules are not precached (cached on first use)", ![...MODS.guide, ...MODS.study].some(m => SHELL.includes(m)));
stores.set(OLD, new Map([["/index.html", { b: new ArrayBuffer(1), s: 200 }]])); stores.set("ea-state", new Map());
{ const e = ev(); L.install(e); await e.done(); }
ok(`S05 install stores the app shell in ${VER}`, stores.has(VER) && cacheOf(VER).keys().length === SHELL.length, cacheOf(VER).keys().length);
{ const e = ev(); L.activate(e); await e.done(); }
ok(`S06 activate deletes the old ${OLD} cache and keeps ea-state`, !stores.has(OLD) && stores.has("ea-state") && stores.has(VER), [...stores.keys()].join(","));

// One online visit to the Guide tab caches its modules.
for (const m of MODS.guide) await get("/" + m);
await new Promise(r => setTimeout(r, 50));
online = false;
const home = await get("/");
ok("S07 offline: the app page loads from the cache", home.r && home.r.status === 200 && /<title>Deadline Dost/.test(await text(home)));
for (const m of MODS.boot) { const g = await get("/" + m); ok(`S08 offline: boot module ${m} served from the cache`, g.r && g.r.status === 200 && !/<!DOCTYPE html>/i.test(await text(g)), g.err); }
for (const m of MODS.guide) { const g = await get("/" + m); ok(`S09 offline after one online Guide visit: ${m} served`, g.r && !/<!DOCTYPE html>/i.test(await text(g)), g.err); }
const flagged = await get("/?flags=money");
ok("S10 offline: a page opened with ?flags= still loads (cache ignores the query)", flagged.r && /<title>Deadline Dost/.test(await text(flagged)));
const study = await get("/" + MODS.study[0]);
ok(`S11 offline, Study never opened: ${MODS.study[0]} is answered with index.html (the app must not treat that as loaded)`, /<!DOCTYPE html>/i.test(await text(study)), "got real module");
const api = await get("/api/chat");
ok("S12 /api/ is never answered from the cache", api.passthrough === true);
const page = await get("/exam/jeemain/");
ok("S13 static exam pages are never served from the cache (always fresh)", page.passthrough === true);
const upd = await get("/updates.json");
ok("S14 offline with no saved feed: updates.json gives 503, not index.html", upd.r && upd.r.status === 503);
online = true;
console.log(`test_qaa_sw: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
