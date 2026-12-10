// Pure-function tests for exam-app/pwa/mods/photo.js (photo & signature checker). No browser, no npm.
// Usage: node exam-app/tools/test_photo.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "mods", "photo.js");
const code = fs.readFileSync(FILE, "utf8");

// Load with a fake DD that records sections and actions.
const sections = [], actions = {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DD = {
  t: (k, fb, v) => (fb ?? k).replace(/\{(\w+)\}/g, (m, x) => v && x in v ? String(v[x]) : m),
  esc, safeUrl: u => /^https:\/\//.test(u) ? u : "", byId: { jeemain: { n: "JEE Main" } },
  fact: (f, fn) => f && f.st === "o" && f.v != null ? fn(f.v) : "Not on file yet.",
  section: (w, d) => sections.push({ w, d }), on: (a, fn) => { actions[a] = fn; },
  load: () => Promise.reject(new Error("no file")), render: () => {},
};
const self = { DD };
vm.runInContext(code, vm.createContext({ self, console, Promise, setTimeout }), { filename: FILE });
const P = self.DD_PHOTO;
assert.ok(P, "DD_PHOTO exposed");

let n = 0;
const test = async (name, fn) => { try { await fn(); n++; } catch (e) { console.log("✗ " + name); throw e; } };

await test("section registered in guide, gated photo", () => {
  assert.equal(sections.length, 1);
  const { w, d } = sections[0];
  assert.equal(w, "guide"); assert.equal(d.id, "photo"); assert.equal(d.gated, "photo"); assert.equal(d.group, "Applying for exams");
  for (const a of ["photo-mode", "photo-item", "photo-make", "photo-clear", "photo-share"]) assert.ok(actions[a], a);
});

await test("html renders without facts and without an image (own mode, privacy line first)", () => {
  const h = sections[0].d.html({ where: "guide" });
  assert.ok(h.length > 100);
  assert.ok(h.indexOf("stays on this phone") > 0 && h.indexOf("stays on this phone") < h.indexOf("photo-file"));
  assert.ok(h.includes('type="file"') && h.includes('accept="image/*"'));
  assert.ok(!h.includes("capture"), "no capture attribute");
  const bare = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|localStorage|indexedDB|caches\.|DD\.set\(|readAsDataURL|toDataURL/i.test(bare), "no network, storage or data URLs in the module");
});

await test("sniffFormat by bytes (PH04)", () => {
  assert.equal(P.sniffFormat(new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0])), "jpg");
  assert.equal(P.sniffFormat(new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A])), "png");
  const heic = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63]);
  assert.equal(P.sniffFormat(heic), "heic");
  assert.equal(P.sniffFormat(new Uint8Array([1, 2, 3, 4])), "");
  assert.equal(P.sniffFormat(new Uint8Array(0)), "");
  assert.equal(P.normFmt("image/jpeg"), "jpg"); assert.equal(P.normFmt("JPEG"), "jpg"); assert.equal(P.normFmt("tiff"), "");
});

const o = v => ({ v, st: "o", src: "https://example.gov.in/notice.pdf", ck: "2026-12-01" });
const r = v => ({ v, st: "r", src: "https://example.gov.in/notice.pdf", ck: "2026-12-01" });

await test("specFromFacts uses only Official facts", () => {
  const p = { kbMin: o(10), kbMax: r(200), w: o([200, 230]), h: o(230), fmt: o("jpg/jpeg"), bg: o("white"),
              sigKbMin: o(4), sigKbMax: o(30), sigW: { v: null, st: "o" }, sigH: r(80), note: o("Name and date on photo") };
  const s = P.specFromFacts(p, "photo");
  assert.equal(s.kbMin, 10); assert.equal(s.kbMax, null);
  assert.deepEqual({ ...s.w }, { min: 200, max: 230 }); assert.deepEqual({ ...s.h }, { min: 230, max: 230 });
  assert.deepEqual([...s.fmt], ["jpg"]); assert.equal(s.bg, "white"); assert.equal(s.note, "Name and date on photo");
  const g = P.specFromFacts(p, "sig");
  assert.equal(g.kbMin, 4); assert.equal(g.kbMax, 30); assert.equal(g.w, null); assert.equal(g.h, null); assert.equal(g.bg, "");
  assert.equal(P.specFromFacts(null, "photo"), null);
  assert.equal(P.specFromFacts({ kbMin: o(50), kbMax: o(10) }, "photo").kbMin, null, "min > max is ignored");
  assert.equal(P.specFromFacts({ kbMin: o("ten") }, "photo").kbMin, null, "wrong type ignored");
});

await test("hasOfficial picks exams with any usable Official fact", () => {
  assert.equal(P.hasOfficial({ kbMin: r(10), w: { v: null, st: "o" } }), false);
  assert.equal(P.hasOfficial({ sigKbMax: o(30) }), true);
  assert.equal(P.hasOfficial(undefined), false);
  assert.equal(P.hasOfficial({ note: o("Plain background") }), true, "note-only Official fact still lists the exam");
});

await test("specFromInput validates typed limits", () => {
  let x = P.specFromInput({ kbMin: "10", kbMax: "200", w: "", h: "", fmt: "jpg" });
  assert.equal(x.errs.length, 0); assert.equal(x.spec.kbMin, 10); assert.equal(x.spec.w, null); assert.deepEqual([...x.spec.fmt], ["jpg"]);
  x = P.specFromInput({ kbMin: "300", kbMax: "200" }); assert.ok(x.errs.includes("order"));
  x = P.specFromInput({ kbMin: "-5", w: "abc", h: "99999" }); assert.ok(x.errs.includes("kbMin") && x.errs.includes("w") && x.errs.includes("h"));
  x = P.specFromInput({ w: "200", h: "230", fmt: "" }); assert.deepEqual({ ...x.spec.w }, { min: 200, max: 200 }); assert.equal(x.spec.fmt, null);
  assert.equal(P.hasRules(P.specFromInput({}).spec), false);
});

await test("checkRules: pass, fail, edge and no-rule (PH06)", () => {
  const spec = { kbMin: 10, kbMax: 200, w: { min: 200, max: 200 }, h: { min: 230, max: 230 }, fmt: ["jpg"] };
  let c = P.checkRules({ bytes: 50 * 1024, w: 200, h: 230, fmt: "jpg" }, spec);
  assert.deepEqual([...c.map(x => x.ok)], [true, true, true]);
  c = P.checkRules({ bytes: 4_000_000, w: 4000, h: 3000, fmt: "png" }, spec);
  assert.deepEqual([...c.map(x => x.ok)], [false, false, false]);
  c = P.checkRules({ bytes: 200 * 1000 + 500, w: 200, h: 230, fmt: "jpeg" }, spec);   // over 200×1000, under 200×1024
  assert.equal(c[0].ok, "edge");
  c = P.checkRules({ bytes: 50 * 1024, w: 999, h: 7, fmt: "png" }, { kbMin: null, kbMax: 100, w: null, h: null, fmt: null });
  assert.deepEqual([...c.map(x => x.ok)], [true, null, null]);
});

await test("fitSize keeps aspect, crops only when asked", () => {
  // No pixel rule: capped at 1600 longest side, never upscaled.
  let t = P.fitSize(4000, 3000, { w: null, h: null });
  assert.equal(t.w, 1600); assert.equal(t.h, 1200);
  t = P.fitSize(300, 200, {}); assert.equal(t.w, 300); assert.equal(t.h, 200);
  // Exact target with a different shape: no crop -> error "aspect"; crop -> exact size, centred.
  const spec = { w: { min: 200, max: 200 }, h: { min: 230, max: 230 } };
  assert.equal(P.fitSize(4000, 3000, spec, false).err, "aspect");
  t = P.fitSize(4000, 3000, spec, true);
  assert.equal(t.w, 200); assert.equal(t.h, 230); assert.ok(t.cropped && t.fixed);
  assert.ok(Math.abs(t.sw / t.sh - 200 / 230) < 1e-9); assert.equal(t.sy, 0); assert.ok(Math.abs(t.sx - (4000 - t.sw) / 2) < 1e-9);
  // Same shape: fits exactly without crop.
  t = P.fitSize(2000, 2300, spec, false); assert.equal(t.w, 200); assert.equal(t.h, 230); assert.ok(!t.cropped);
  // Ranges: keep aspect inside the box.
  t = P.fitSize(1000, 1000, { w: { min: 100, max: 300 }, h: { min: 100, max: 400 } }, false);
  assert.equal(t.w, 300); assert.equal(t.h, 300);
  // Width only.
  t = P.fitSize(1000, 500, { w: { min: 400, max: 400 }, h: null }, false); assert.equal(t.w, 400); assert.equal(t.h, 200);
  assert.equal(P.fitSize(0, 10, {}).err, "bad");
});

await test("shrinkSize respects pixel minimums and fixed sizes", () => {
  const spec = { w: { min: 100, max: 300 }, h: { min: 100, max: 400 } };
  let t = P.fitSize(1000, 1000, spec, false);
  const s = P.shrinkSize(t, spec); assert.equal(s.w, 270);
  assert.equal(P.shrinkSize({ ...t, w: 105, h: 105 }, spec), null);
  assert.equal(P.shrinkSize(P.fitSize(4000, 3000, { w: { min: 200, max: 200 }, h: { min: 230, max: 230 } }, true), {}), null, "fixed px never shrinks");
});

// Fake encoders: size grows with quality.
const linear = (base, k) => { const calls = []; const f = async q => { calls.push(q); return { size: Math.round(base + k * q) }; }; f.calls = calls; return f; };

await test("searchQuality: fits at top quality", async () => {
  const enc = linear(10_000, 50_000);   // 0.95 -> 57,500
  const r = await P.searchQuality(enc, P.byteBounds({ kbMin: 10, kbMax: 200 }));
  assert.equal(r.status, "ok"); assert.equal(r.q, 0.95); assert.equal(r.tries, 1);
});

await test("searchQuality: binary search lands inside the range (PH01)", async () => {
  const enc = linear(20_000, 400_000);  // 0.95 -> 400,000; 0.4 -> 180,000
  const b = P.byteBounds({ kbMin: 10, kbMax: 200 });
  const r = await P.searchQuality(enc, b);
  assert.equal(r.status, "ok");
  assert.ok(r.size <= 200 * 1000 && r.size >= 10 * 1024, "inside the safe range");
  assert.ok(r.size > 180_000, "picked a better quality than the floor");
  assert.ok(enc.calls.length <= 8, "bounded tries");
});

await test("searchQuality: too small at best quality, never padded (PH03)", async () => {
  const enc = linear(1000, 2000);  // ~2.9 KB
  const r = await P.searchQuality(enc, P.byteBounds({ kbMin: 10, kbMax: 200 }));
  assert.equal(r.status, "tooSmall"); assert.equal(r.blob, undefined);
});

await test("searchQuality: too big even at the floor", async () => {
  const r = await P.searchQuality(linear(500_000, 100_000), P.byteBounds({ kbMin: null, kbMax: 100 }));
  assert.equal(r.status, "tooBig");
});

await test("searchQuality: narrow range jumped over -> gap", async () => {
  // Steps: below 0.6 -> 9 KB, at/above 0.6 -> 60 KB. Range 20–50 KB can't be hit.
  const enc = async q => ({ size: q < 0.6 ? 9_000 : 60_000 });
  const r = await P.searchQuality(enc, P.byteBounds({ kbMin: 20, kbMax: 50 }));
  assert.equal(r.status, "gap");
});

await test("searchQuality: null min and null max", async () => {
  let r = await P.searchQuality(linear(1000, 1000), P.byteBounds({ kbMin: null, kbMax: null }));
  assert.equal(r.status, "ok"); assert.equal(r.q, 0.95);
  r = await P.searchQuality(linear(100_000, 100_000), P.byteBounds({ kbMin: null, kbMax: 150 }));
  assert.equal(r.status, "ok"); assert.ok(r.size <= 150_000);
  r = await P.searchQuality(linear(100, 100), P.byteBounds({ kbMin: 5, kbMax: null }));
  assert.equal(r.status, "tooSmall");
});

await test("searchQuality: encoder failure", async () => {
  assert.equal((await P.searchQuality(async () => null, {})).status, "error");
});

await test("byteBounds is safe under 1000 and 1024", () => {
  const b = P.byteBounds({ kbMin: 10, kbMax: 200 });
  assert.equal(b.minBytes, 10240); assert.equal(b.maxBytes, 200000);
  assert.equal(P.kb(51200), 50);
});

/* ---------- smoke test of the whole flow with a fake DOM (no browser) ----------
   Runs html() / after() / file pick / "Make a copy" / Clear through stubbed document, Image, FileReader, URL and canvas,
   so a throw in any render path (which would make the section vanish silently) is caught here. */
await test("flow smoke test with a fake DOM", async () => {
  const tick = () => new Promise(r => setTimeout(r, 5));
  const listeners = {}, created = [], revoked = [];
  const el = (id, extra) => ({ id, value: "", dataset: {}, files: null, checked: false, disabled: false, innerHTML: "",
    addEventListener(t, fn) { (listeners[id] ||= {})[t] = fn; }, setAttribute() {}, removeAttribute() {}, focus() {}, querySelector: () => null, ...extra });
  const dynEl = el("photo-dyn");
  const fileEl = el("photo-file");
  const details = { open: true, addEventListener(t, fn) { listeners.details = { [t]: fn }; } };
  let canvasScale = 1;   // bytes per pixel×quality in the fake encoder
  const mkCanvas = () => {
    const c = { width: 0, height: 0 };
    c.getContext = () => ({ fillRect() {}, drawImage() {}, set fillStyle(v) { c.fill = v; }, imageSmoothingEnabled: true,
      getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4).fill(240) }) });
    c.toBlob = (cb, type, q) => setTimeout(() => cb({ size: Math.round(c.width * c.height * q * canvasScale), type }), 0);
    return c;
  };
  const document = {
    getElementById: id => id === "photo-dyn" ? dynEl : id === "photo-file" ? fileEl : null,
    querySelector: sel => sel.includes('details[data-dd-sec="photo"]') ? details : null,
    querySelectorAll: () => [], addEventListener() {}, createElement: t => t === "canvas" ? mkCanvas() : {},
  };
  class Image { set src(v) { this._s = v; if (v) setTimeout(() => { this.naturalWidth = 4000; this.naturalHeight = 3000; this.width = 4000; this.height = 3000; this.onload && this.onload(); }, 0); } get src() { return this._s; } }
  class FileReader { readAsArrayBuffer() { setTimeout(() => { this.result = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0]).buffer; this.onload(); }, 0); } }
  const URL = { createObjectURL: b => { const u = "blob:fake/" + created.length; created.push(u); return u; }, revokeObjectURL: u => revoked.push(u) };
  const secs = [], acts = {};
  const DD2 = { ...DD, section: (w, d) => secs.push(d), on: (a, fn) => { acts[a] = fn; } };
  const self2 = { DD: DD2, addEventListener() {}, DD_FACTS: { jeemain: { photo: {
    kbMin: o(10), kbMax: o(200), w: { v: null, st: "e" }, h: { v: null, st: "e" }, fmt: o("JPG/JPEG"), bg: o("white"),
    sigKbMin: o(10), sigKbMax: o(100), note: o("Plain white background.") } }, clat: { photo: { note: o("Plain background.") } } } };
  vm.runInContext(code, vm.createContext({ self: self2, console, Promise, setTimeout, document, Image, FileReader, URL, navigator: {}, File: undefined }), { filename: FILE });
  const d = secs[0];
  const root = { closest: () => details, querySelector: s => s === "#photo-file" ? fileEl : s === "#photo-dyn" ? dynEl : null, querySelectorAll: () => [] };

  let h = d.html({});
  assert.ok(h.includes("photo-exam") && h.includes("JEE Main") && h.includes("clat"), "exam picker lists exams with Official photo facts");
  assert.ok(h.includes("10 KB") && h.includes("200 KB"), "spec card shows Official limits");
  d.after(root);
  // Pick a 4 MB "JPEG" 4000×3000.
  fileEl.files = [{ size: 4_000_000, type: "", slice: () => ({}) }];
  listeners["photo-file"].change();
  for (let i = 0; i < 5; i++) await tick();
  h = d.html({});
  assert.ok(h.includes("Your image now") && h.includes("4000 × 3000 px") && h.includes("JPG/JPEG"), "original checked");
  assert.ok(h.includes("photo-make") && !/photo-make"[^>]*disabled/.test(h), "make button enabled");
  // Make a copy: fake encoder gives width*height*q bytes; 1600×1200×0.95 is too big, search lands under 200,000 bytes.
  canvasScale = 0.1;
  acts["photo-make"]();
  for (let i = 0; i < 20; i++) await tick();
  h = d.html({});
  assert.ok(h.includes("Copy ready"), "copy made");
  assert.ok(h.includes('download="jeemain-photo.jpg"'), "download name");
  assert.ok(/1600 × 1200 px/.test(h), "no pixel rule: capped at 1600 px");
  // Signature item renders its own spec card.
  acts["photo-item"]({ dataset: { v: "sig" } });
  h = d.html({});
  assert.ok(h.includes("100 KB") && h.includes("Choose your signature image"));
  // Too plain to reach the minimum: honest message, no file offered.
  canvasScale = 0.000001;
  acts["photo-make"]();
  for (let i = 0; i < 20; i++) await tick();
  h = d.html({});
  assert.ok(h.includes("never pad") && !h.includes("Copy ready"), "tooSmall message, nothing to download");
  // Typed limits with an error.
  acts["photo-mode"]({ dataset: { v: "own" } });
  h = d.html({});
  assert.ok(h.includes("photo-kbmin") && h.includes("Type the limits"));
  // Close the section: everything cleared and URLs revoked.
  details.open = false; listeners.details.toggle();
  h = d.html({});
  assert.ok(!h.includes("Your image now"), "cleared on close");
  assert.ok(created.every(u => revoked.includes(u)), "every object URL revoked");
  // 30 MB file refused (PH05).
  details.open = true;
  fileEl.files = [{ size: 30 * 1024 * 1024, type: "image/jpeg", slice: () => ({}) }];
  listeners["photo-file"].change();
  await tick();
  assert.ok(d.html({}).includes("bigger than 25 MB"));
});

console.log(`test_photo: ${n} tests passed`);
