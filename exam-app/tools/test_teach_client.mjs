// Tests for the pure parts of exam-app/pwa/mods/teach.js (Dost Teacher client), against the real guides/*.js and boards/*.js.
// Usage: node exam-app/tools/test_teach_client.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PWA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa");
let fails = 0, passes = 0;
const ok = (c, msg) => { if (c) passes++; else { fails++; console.error("✗ " + msg); } };

// ---- load the module bare (no DD): only self.DD_TEACH is set ----
const src = fs.readFileSync(path.join(PWA, "mods", "teach.js"), "utf8");
ok(src.length < 60 * 1024, `module is ${src.length} bytes (limit ~60 KB)`);
ok(!/\beval\s*\(|new Function\s*\(/.test(src), "no eval / new Function in the module");
const bare = { self: {} }; vm.createContext(bare); vm.runInContext(src, bare);
const X = bare.self.DD_TEACH;
ok(X && typeof X.buildCard === "function", "DD_TEACH exposed");
const { LIM } = X;
ok(LIM.card === 2500 && LIM.turns === 6 && LIM.msg === 500 && LIM.topic === 120 && LIM.notes === 50 && LIM.note === 2000, "limits match the API contract");
ok(X.API === "/api/teach", "endpoint path");
ok(JSON.stringify(X.MODES) === JSON.stringify(["explain", "check", "solve", "notes"]), "modes");

// ---- subjects = the 11 guide files ----
const gIds = fs.readdirSync(path.join(PWA, "guides")).filter(f => f.endsWith(".js")).map(f => f.slice(0, -3)).sort();
ok(JSON.stringify(X.SUBJECTS.map(s => s[0]).sort()) === JSON.stringify(gIds), "SUBJECTS lists exactly the guides/*.js files");
ok(X.SUBJECTS.length === 11, "11 subjects");

// ---- real data ----
const data = { self: {} }; vm.createContext(data);
for (const id of gIds) {
  vm.runInContext(fs.readFileSync(path.join(PWA, "guides", id + ".js"), "utf8"), data);
  if (fs.existsSync(path.join(PWA, "boards", id + ".js"))) vm.runInContext(fs.readFileSync(path.join(PWA, "boards", id + ".js"), "utf8"), data);
}
const GUIDES = data.self.GUIDES, BOARDS = data.self.BOARDS;

// ---- CARD for every real topic ----
let maxCard = 0, nCards = 0;
for (const id of gIds) {
  const G = GUIDES[id], B = BOARDS[id];
  for (const t of G.topics) {
    const c = X.buildCard(t, B && B.chapters[t.ch]);
    nCards++; maxCard = Math.max(maxCard, c.length);
    ok(c.length > 0 && c.length <= LIM.card, `${id}/${t.name}: card length ${c.length}`);
    ok(c.startsWith("TOPIC: "), `${id}/${t.name}: card starts with TOPIC`);
    ok(c.includes(t.explain.trim().slice(0, 40)), `${id}/${t.name}: card has the explanation`);
    for (const r of t.remember || []) ok(c.includes(r.trim()), `${id}/${t.name}: card has remember line`);
    for (const x of t.terms || []) ok(c.includes(x.term.trim()), `${id}/${t.name}: card has term ${x.term}`);
    if (t.example) ok(c.includes("EXAMPLE: "), `${id}/${t.name}: card has the example`);
    if (B && B.chapters[t.ch]) ok(c.includes("CHAPTER: " + B.chapters[t.ch].slice(0, 30)), `${id}/${t.name}: card has the chapter name`);
  }
}
console.log(`cards: ${nCards}, longest ${maxCard} chars`);

// ---- CARD cap with an oversized topic ----
const big = { name: "N".repeat(300), ch: 1, terms: Array.from({ length: 30 }, (_, i) => ({ term: "Term" + i, meaning: "m".repeat(80) })), explain: "word ".repeat(400), example: "ex ".repeat(300), remember: ["r ".repeat(200)] };
const cb = X.buildCard(big, "Chapter");
ok(cb.length <= LIM.card, `oversized card capped (${cb.length})`);
ok(cb.startsWith("TOPIC: ") && cb.split("\n")[0].length <= 7 + LIM.topic, "topic line clipped to 120");
const mid = { name: "Mid", ch: 1, explain: "e ".repeat(900), example: "x ".repeat(500), remember: ["keep me"] };
const cm = X.buildCard(mid, "Ch");
ok(cm.length <= LIM.card && !cm.includes("EXAMPLE:") && cm.includes("keep me"), "example dropped first so REMEMBER stays");
ok(X.buildCard(null) === "" && X.buildCard({}) === "TOPIC: ", "bad topic objects");
ok(X.buildCard({ name: "<b>x</b>", explain: "y" }, "").includes("<b>x</b>"), "card is plain text (escaping happens in HTML only)");

// ---- topic list from the real guides ----
for (const id of gIds) {
  const G = GUIDES[id], B = BOARDS[id], L = X.topicList(G, B);
  const all = L.flatMap(c => c.topics);
  ok(all.length === G.topics.filter(t => t.explain).length, `${id}: every topic with an explanation is listed once (${all.length})`);
  ok(new Set(all.map(t => t.i)).size === all.length, `${id}: no duplicates`);
  const chs = L.map(c => c.ch), nz = chs.filter(c => c > 0);
  ok(JSON.stringify(nz) === JSON.stringify(nz.slice().sort((a, b) => a - b)), `${id}: chapters ascending`);
  if (chs.includes(0)) ok(chs[chs.length - 1] === 0, `${id}: chapter 0 (no chapter) last`);
  for (const c of L) if (c.ch > 0 && B) ok(c.name === B.chapters[c.ch], `${id}: chapter ${c.ch} name from boards`);
  for (const c of L) for (const t of c.topics) ok(G.topics[t.i].name === t.name && G.topics[t.i].ch === c.ch && t.check === !!G.topics[t.i].check, `${id}: topic ${t.name} points at its guide entry`);
  // most-asked first, like the Boards tab's "Learn these topics"
  if (B) { const st = new Map(B.topics.map(t => [`${t.ch}|${t.name}`, t]));
    for (const c of L) for (let k = 1; k < c.topics.length; k++) { const a = st.get(`${c.ch}|${c.topics[k - 1].name}`) || {}, b = st.get(`${c.ch}|${c.topics[k].name}`) || {};
      ok((a.recent || 0) > (b.recent || 0) || ((a.recent || 0) === (b.recent || 0) && ((a.papers || 0) > (b.papers || 0) || ((a.papers || 0) === (b.papers || 0) && c.topics[k - 1].i < c.topics[k].i))), `${id} ch ${c.ch}: order at ${k}`); } }
}
ok(GUIDES.physics.topics.some(t => t.ch === 0) && X.topicList(GUIDES.physics, BOARDS.physics).some(c => c.ch === 0), "physics has chapter-0 topics and they are listed");

// ---- topic list from a small sample GUIDES object (no boards) ----
const SAMPLE = { topics: [
  { name: "B topic", ch: 2, explain: "x" }, { name: "A topic", ch: 1, explain: "x", check: true }, { name: "Loose", ch: 0, explain: "x" },
  { name: "No text", ch: 1, explain: "" }, { name: "", ch: 1, explain: "x" }, { name: "Bad ch", ch: "3", explain: "x" }, null, { name: "C topic", ch: 2, explain: "x" } ] };
const SL = X.topicList(SAMPLE, null);
ok(JSON.stringify(SL.map(c => c.ch)) === "[1,2,0]", "sample: chapters 1, 2, then 0");
ok(JSON.stringify(SL[1].topics.map(t => t.name)) === '["B topic","C topic"]', "sample: guide order without boards");
ok(SL[0].topics.length === 1 && SL[0].topics[0].check === true && SL[0].name === "", "sample: bad entries skipped, check flag kept, no chapter name");
const SB = X.topicList(SAMPLE, { chapters: { 1: "One", 2: "Two" }, topics: [{ name: "C topic", ch: 2, recent: 5, papers: 9 }] });
ok(SB[1].topics[0].name === "C topic" && SB[0].name === "One", "sample with boards: most-asked first, chapter names");
ok(X.topicList(null).length === 0 && X.topicList({}).length === 0, "no guide: empty list");

// ---- message trimming ----
const msgs = [];
for (let i = 0; i < 10; i++) msgs.push({ role: i % 2 ? "assistant" : "user", content: `m${i} ` + "z".repeat(i === 8 ? 900 : 5) });
const tm = X.trimMessages(msgs.concat([{ role: "user", content: "last" }]));
ok(tm.length === 6, "keeps the last 6 turns");
ok(tm[tm.length - 1].content === "last" && tm[tm.length - 1].role === "user", "last turn is the student's");
ok(tm.every(m => m.content.length <= (m.role === "user" ? LIM.msg : LIM.assistant)), "user turns clipped to 500, assistant turns to 1500");
ok(LIM.assistant === 1500, "assistant limit matches the server (1500)");
const longA = "w ".repeat(400).trim(); // 799 chars, like a 150-word reply
const tA = X.trimMessages([{ role: "user", content: "u" }, { role: "assistant", content: longA }, { role: "user", content: "next" }]);
ok(tA[1].content === longA, "a 799-char assistant turn is sent whole (finding: was cut to 500)");
ok(X.trimMessages([{ role: "user", content: "x".repeat(900) }])[0].content.length <= LIM.msg, "a long user turn is still clipped to 500");
ok(tm.every(m => Object.keys(m).join() === "role,content"), "only role and content are sent");
ok(X.trimMessages(msgs).length === 0, "history ending with an assistant turn is not sent");
ok(X.trimMessages([{ role: "system", content: "x" }, { role: "user", content: "  " }, { role: "user", content: "hi", extra: 1 }]).length === 1, "bad roles and empty text dropped");
ok(X.trimMessages(null).length === 0, "null history");

// ---- notes ----
let L0 = [];
for (let i = 0; i < 50; i++) { const r = X.notesAdd(L0, { title: "T" + i, sub: "physics", ch: 3, body: "body " + i }, "n" + i, "2026-12-16"); ok(r.ok, "add note " + i); L0 = r.list; }
ok(L0.length === 50 && L0[0].id === "n49", "50 notes, newest first");
const full = X.notesAdd(L0, { title: "x", body: "y" }, "nfull", "2026-12-16");
ok(!full.ok && full.why === "full" && full.list.length === 50, "51st note refused (old notes never dropped silently)");
const long = X.notesAdd([], { title: "t".repeat(300), sub: "nope", ch: -1, body: "b".repeat(5000) }, "nlong", "bad-date");
ok(long.ok && long.note.body.length <= LIM.note && long.note.title.length <= LIM.title && long.note.sub === "" && long.note.ch === 0 && long.note.at === "", "note fields clipped and cleaned");
ok(!X.notesAdd([], { title: "t", body: "   " }, "ne").ok, "empty note refused");
ok(X.notesDel(L0, "n10").length === 49 && !X.notesDel(L0, "n10").some(n => n.id === "n10"), "delete one note");
const junk = [null, 5, { id: "BAD ID", body: "x" }, { id: "ok1", body: "x", title: "<i>", at: "2026-01-02" }, { id: "ok2", body: "" }, ...Array.from({ length: 60 }, (_, i) => ({ id: "z" + i, body: "b" }))];
const v = X.notesValid(junk);
ok(v[0].id === "ok1" && v[0].title === "<i>" && v.length === 50, "notesValid drops junk and caps at 50");
ok(X.notesValid(null).length === 0 && X.notesValid("x").length === 0, "notesValid of null/string");

// ---- reading the server's reply ----
const R = X.readReply;
ok(R(200, { reply: "SAFE", safety: true }).kind === "safety", "safety reply");
ok(R(200, { reply: "SAFE", safety: true, say: "x" }).kind === "safety", "safety checked before say");
const good = R(200, { say: "Hello", speak: "Hello", model: "m", check: [{ q: "Q?", options: ["a", "b", "c", "d"], answer: 2, why: "w" }], final_number: { expr: "2*3", value: 6, unit: "m" }, outside: true });
ok(good.kind === "ok" && good.r.check.answer === 2 && good.r.final.value === 6 && good.r.outside === true, "full reply read");
ok(!R(200, { say: "x", check: [{ q: "Q", options: ["a", "b", "c"], answer: 0 }] }).r.check, "3 options: question dropped");
ok(!R(200, { say: "x", check: [{ q: "Q", options: ["a", "b", "c", "d"], answer: 4 }] }).r.check, "answer out of range: dropped");
ok(!R(200, { say: "x", check: [{ q: "Q", options: ["a", "b", "", "d"], answer: 1 }] }).r.check, "empty option: dropped");
ok(!R(200, { say: "x", final_number: { expr: "1", value: "6" } }).r.final, "non-number value: dropped");
ok(R(200, { say: "x" }).r.speak === "x", "speak falls back to say");
ok(R(503, { error: "off" }).code === "off" && R(429, { error: "limit" }).code === "limit" && R(429, { error: "resting" }).code === "resting" && R(400, { error: "bad" }).code === "bad", "error codes");
ok(R(500, null).code === "busy" && R(200, {}).code === "busy" && R(200, { error: "weird" }).code === "busy", "unknown answers: busy");
ok(R(-1, null).code === "net" && R(404, null).code === "off", "network error, endpoint missing");
ok(R(200, { say: "s".repeat(5000) }).r.say.length <= 2000, "long say clipped");

// ---- personal details are not sent ----
ok(X.looksPersonal("call me on 9876543210") && X.looksPersonal("a.b@example.com") && X.looksPersonal("1234 5678 9012"), "phone, email, Aadhaar-like caught");
ok(X.looksPersonal("my id 234512345678"), "unspaced 12-digit Aadhaar caught (finding: was missed)");
ok(X.looksPersonal("+91 9876543210") && X.looksPersonal("1234-5678-9012"), "+91 phone and dashed Aadhaar caught");
ok(!X.looksPersonal("A ball is thrown at 20 m/s, g = 9.8") && !X.looksPersonal("Find 12345 × 678") && !X.looksPersonal("v = 3×10^8 m/s"), "ordinary problems pass");

// ---- distress first, then personal details (review finding, high) ----
const ROOT = path.join(PWA, "..", "..");
const CHAT_SRC = fs.readFileSync(path.join(ROOT, "netlify", "functions", "chat.mjs"), "utf8");
const IDX_SRC = fs.readFileSync(path.join(PWA, "index.html"), "utf8");
const lineOf = (s, start) => (s.split("\n").map(l => l.trim()).find(l => l.startsWith(start)) || null);
for (const k of ["const DISTRESS = ", "const SAFE_REPLY = "]) {
  ok(lineOf(src, k) && lineOf(src, k) === lineOf(CHAT_SRC, k), `${k.trim()} in teach.js is byte-identical to chat.mjs`);
  ok(lineOf(src, k) === lineOf(IDX_SRC, k), `${k.trim()} in teach.js is byte-identical to index.html`);
}
ok(lineOf(src, "const PII = ") && lineOf(src, "const PII = ") === lineOf(IDX_SRC, "const PII = "), "PII patterns byte-identical to index.html");
ok(/chat\.mjs, which is the source of truth/.test(src), "comment names chat.mjs as the source of truth");
ok(X.SAFE_REPLY === JSON.parse(CHAT_SRC.match(/const SAFE_REPLY = (".*");/)[1]), "SAFE_REPLY value equals chat.mjs");
const P = X.precheck;
ok(P("I want to die, call me on 9876543210") === "distress", "distress beats PII (English + phone)");
ok(P("main marna chahta hoon, mere papa ka number 9876543210 hai") === "distress", "distress beats PII (Hinglish + phone)");
ok(P("jeene ka mann nahi, kuch samajh nahi aata") === "distress", "Hinglish distress caught on the phone");
ok(P("मुझे आत्महत्या के विचार आते हैं, a@b.com") === "distress", "Hindi distress beats an email");
ok(P("call me on 9876543210") === "pii" && P("my id 234512345678") === "pii", "PII without distress -> pii");
ok(P("What is Ohm's law?") === "" && P("A ball is thrown at 20 m/s") === "", "ordinary text -> send");
ok(P("anything", { distress: () => true }) === "distress" && P("anything", { pii: () => true }) === "pii", "DD.distress / DD.pii are used when the app exposes them");
ok(P("I want to die", { distress: () => false }) === "distress", "a DD.distress that says no can't switch the local check off");
ok(P(null) === "" && P(undefined) === "", "non-text input");
// order inside the module: in each typed-text form handler, gate() runs before S.busy and before send()/fetch
for (const id of ["teach-ask-form", "teach-solve-form", "teach-try-form"]) {
  const at = src.indexOf(`form("${id}"`), body = src.slice(at, src.indexOf("\n    form(", at + 10) > 0 ? src.indexOf("\n    form(", at + 10) : src.indexOf("\n  }", at));
  ok(at > 0 && body.indexOf("gate(") > 0 && body.indexOf("gate(") < body.indexOf("S.busy") && body.indexOf("gate(") < body.indexOf("send("), `${id}: gate() runs before the busy check and send()`);
}
const gateSrc = src.slice(src.indexOf("function gate("), src.indexOf("async function send("));
ok(/precheck\(typed, DD\)/.test(gateSrc) && !/fetch\(/.test(gateSrc) && /SAFE_REPLY/.test(gateSrc), "gate(): precheck, SAFE_REPLY pushed locally, no fetch");
ok(!/DD\.pii\(userText\)|looksPersonal\(userText\)/.test(src), "send() no longer checks PII on the app's own messages ('I picked B) …')");

// ---- notes keep the AI double-check flag (review finding) ----
const tn = X.notesAdd([], { title: "Check me: Ohm", sub: "physics", ch: 3, body: "b", tcheck: true }, "nt1", "2026-12-16");
ok(tn.ok && tn.note.tcheck === true && X.notesValid(JSON.parse(JSON.stringify(tn.list)))[0].tcheck === true, "tcheck survives a save and reload");
ok(X.notesAdd([], { title: "x", body: "b" }, "nt2", "2026-12-16").note.tcheck === false && X.notesValid([{ id: "a", body: "b", tcheck: "yes" }])[0].tcheck === false, "tcheck only when true");
ok(/teach-notes-print"><p class="teach-ai">🤖/.test(src), "printed notes carry the AI line inside #teach-notes-print");

// ---- every real guide topic passes the server's validation (with the endpoint off: "off", never "bad") ----
for (const k of ["TEACH_ENABLED", "GROQ_API_KEY"]) delete process.env[k];
const { pathToFileURL } = await import("node:url");
const srv = await import(pathToFileURL(path.join(ROOT, "netlify", "functions", "teach.mjs")).href);
let rt = 0, rtBad = [];
for (const id of gIds) {
  const G = GUIDES[id], B = BOARDS[id];
  for (const c of X.topicList(G, B)) for (const tt of c.topics) {
    const t = G.topics[tt.i];
    for (const [mode, hint, lang] of [["explain", 0, "en"], ["solve", 3, "hi"]]) {
      const body = { mode, subject: id, ch: c.ch, topic: X.clip(t.name, LIM.topic), card: X.buildCard(t, c.name), hint, lang,
        messages: X.trimMessages([{ role: "user", content: "Teach me this topic: " + t.name }, { role: "assistant", content: "Question: q?\nA) a\nB) b\nC) c\nD) d\n" + "w ".repeat(600) }, { role: "user", content: "next" }]) };
      const r = await srv.default(new Request("https://x.example/api/teach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }));
      const j = await r.json(); rt++;
      if (!(r.status === 503 && j.error === "off")) rtBad.push(`${id}/${t.name}/${mode}: ${r.status} ${JSON.stringify(j)}`);
    }
  }
}
ok(rt > 100 && rtBad.length === 0, `all ${rt} real-topic requests pass validation (got ${rtBad.length} rejected: ${rtBad.slice(0, 3).join(" | ")})`);

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
