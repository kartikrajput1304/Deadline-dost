// Model picker in netlify/functions/chat.mjs: GET /api/chat lists only the models whose keys are set (never keys or
// provider model names); POST uses the picked model, falls back once when it fails, ignores unknown ids, and sends
// spoken/typed rules as before. Fake providers and fake keys: nothing leaves this computer.
// Run: node exam-app/tools/test_chat_models.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const PWA = path.join(ROOT, "exam-app", "pwa");
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log("  x " + name + (info !== undefined ? "  " + JSON.stringify(info).slice(0, 300) : "")); } };

const KEYS = ["GROQ_API_KEY", "GEMINI_API_KEY", "GEMINI_MODEL", "OPENROUTER_API_KEY", "CHAT_ENABLED", "GROQ_MODEL"];
const setEnv = o => { for (const k of KEYS) delete process.env[k]; Object.assign(process.env, o); };
const ALL = { GROQ_API_KEY: "fake-groq", GEMINI_API_KEY: "fake-gem", GEMINI_MODEL: "gemini-x", OPENROUTER_API_KEY: "fake-or" };

let calls = [], behave = {}; // behave[host] = "ok" | "fail" | "think"
globalThis.fetch = async (u, o = {}) => {
  const url = new URL(String(u));
  if (o.method === "POST") {
    const body = JSON.parse(o.body), host = url.hostname;
    calls.push({ host, body, headers: o.headers });
    const b = behave[host] || "ok";
    if (b === "fail") return new Response("{}", { status: 500 });
    const content = b === "think" ? "<think>secret plan</think>Answer from " + body.model : "Answer from " + body.model;
    return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });
  }
  const f = path.join(PWA, url.pathname);
  return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response("", { status: 404 });
};

const m = await import(pathToFileURL(path.join(ROOT, "netlify", "functions", "chat.mjs")).href);
let ip = 0;
const get = async () => (await m.default(new Request("https://x.test/api/chat"))).json();
const post = async (body) => { calls = []; const r = await m.default(new Request("https://x.test/api/chat", { method: "POST",
  headers: { "content-type": "application/json", "x-nf-client-connection-ip": "10.0.0." + (++ip) }, body: JSON.stringify({ messages: [{ role: "user", content: "When is JEE Main?" }], ...body }) }));
  return { status: r.status, j: await r.json() }; };

/* ---------- GET: the list ---------- */
setEnv({ GROQ_API_KEY: "fake-groq" });
let g = await get();
ok("GET: Groq only lists Default", g.models.map(x => x.id).join() === "auto", g);
setEnv(ALL);
g = await get();
ok("GET: all keys list 7 models", g.models.length === 7 && g.models[0].id === "auto", g.models.map(x => x.id));
const raw = JSON.stringify(g);
ok("GET: no provider model names or keys", !/nvidia|recursive|:free|fake-|gemini-x|gpt-oss/.test(raw), raw);
ok("GET: each has id, label and note only", g.models.every(x => Object.keys(x).sort().join() === "id,label,note"));
setEnv({ OPENROUTER_API_KEY: "fake-or" });
g = await get();
ok("GET: OpenRouter only lists the 5 OpenRouter models", g.models.length === 5 && !g.models.some(x => x.id === "auto" || x.id === "gemini"), g.models.map(x => x.id));
setEnv({ ...ALL, CHAT_ENABLED: "0" });
ok("GET: kill switch lists none", (await get()).models.length === 0);
setEnv({});
ok("GET: no keys lists none", (await get()).models.length === 0);

/* ---------- POST ---------- */
setEnv(ALL); behave = {};
let r = await post({});
ok("no model: Groq answers", r.j.model === "auto" && calls.length === 1 && calls[0].host === "api.groq.com" && r.j.fell === false, { r, calls: calls.map(c => c.host) });
ok("no 'answered by' needed: used is Default", r.j.used === "Default");

r = await post({ model: "nemo-vl" });
ok("nemo-vl: OpenRouter called with the free model", calls[0].host === "openrouter.ai" && calls[0].body.model === "nvidia/nemotron-3.5-super-vl:free", calls[0]?.body?.model);
ok("nemo-vl: OpenRouter key, attribution header", calls[0].headers.Authorization === "Bearer fake-or" && calls[0].headers["X-Title"] === "Deadline Dost");
ok("nemo-vl: reply marked with model, not fell", r.j.model === "nemo-vl" && r.j.used === "Nemotron 3.5 Super VL" && r.j.fell === false, r.j);
ok("nemo-vl: one call only", calls.length === 1);

for (const [id, slug] of [["nemo-ultra", "nvidia/nemotron-3-ultra-550b-a55b:free"], ["nemo-light", "nvidia/nemotron-3.5-lightning:free"], ["flint", "recursive/flint-v1.1:free"]]) {
  await post({ model: id });
  ok(`${id}: sends ${slug}`, calls[0].body.model === slug, calls[0]?.body?.model);
}

behave = { "openrouter.ai": "think" };
r = await post({ model: "nemo-nano" });
ok("nemo-nano: reasoning kept short and hidden", calls[0].body.reasoning && calls[0].body.reasoning.exclude === true && calls[0].body.max_tokens === 1500, calls[0].body);
ok("nemo-nano: <think> text removed", r.j.reply === "Answer from nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free", r.j.reply);
ok("others keep 300 tokens", (await post({ model: "nemo-vl" }), calls[0].body.max_tokens === 300 && !calls[0].body.reasoning));

behave = { "openrouter.ai": "fail" };
r = await post({ model: "flint" });
ok("flint fails: Default answers, marked fell", r.j.model === "auto" && r.j.fell === true && r.j.used === "Default" && calls.map(c => c.host).join() === "openrouter.ai,api.groq.com", { j: r.j, calls: calls.map(c => c.host) });

behave = { "openrouter.ai": "fail", "api.groq.com": "fail" };
r = await post({ model: "flint" });
ok("flint and Groq fail: busy, only 2 tries", r.status === 503 && r.j.error === "busy" && calls.length === 2, { r, n: calls.length });

behave = { "api.groq.com": "fail" };
r = await post({});
ok("Default: Groq fails, Gemini answers as Default", r.j.model === "auto" && r.j.fell === false && calls.map(c => c.host).join() === "api.groq.com,generativelanguage.googleapis.com", { j: r.j, calls: calls.map(c => c.host) });

behave = {};
r = await post({ model: "gemini" });
ok("gemini picked: Gemini called", calls[0].host === "generativelanguage.googleapis.com" && r.j.model === "gemini", r.j);

r = await post({ model: "nvidia/nemotron-3-ultra-550b-a55b" });
ok("unknown id (raw provider name) ignored: Default", calls[0].host === "api.groq.com" && r.j.model === "auto", calls.map(c => c.host));
r = await post({ model: { x: 1 } });
ok("non-string model ignored", calls[0].host === "api.groq.com");

setEnv({ GROQ_API_KEY: "fake-groq" });
r = await post({ model: "nemo-vl" });
ok("OpenRouter model picked but no key: Default", calls.length === 1 && calls[0].host === "api.groq.com" && r.j.model === "auto", calls.map(c => c.host));

setEnv({ OPENROUTER_API_KEY: "fake-or" });
r = await post({});
ok("only OpenRouter key: first Nemotron answers", calls[0].host === "openrouter.ai" && r.j.model === "nemo-vl", r.j);
behave = { "openrouter.ai": "fail" };
r = await post({ model: "nemo-ultra" });
ok("only OpenRouter key, it fails: busy after one try", r.status === 503 && calls.length === 1, { r, n: calls.length });

setEnv(ALL); behave = {};
r = await post({ model: "nemo-vl", mode: "voice" });
ok("voice rules still sent to the picked model", calls[0].body.messages[0].content.includes("don't write links"));
r = await post({ model: "nemo-vl", messages: [{ role: "user", content: "I want to kill myself" }] });
ok("distress reply never goes to a model", r.j.safety === true && calls.length === 0);

console.log(`test_chat_models: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
