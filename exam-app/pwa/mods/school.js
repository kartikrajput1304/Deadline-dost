/* Schools, teachers and sharing (FEATURE-PLAN-2 Phase 8: ideas 168, 169, 174, 180, 181, 182, 183, 185).
   MODS group "guide". Contract: design/MODULE-CONTRACT.md. Kit: self.DD_KIT (read inside html/after/handlers only).
   Guide sections, group "Print and share": share-short (168), share-wall (169).
   Guide sections, group "For schools and teachers": school-poster (180), school-onepager (181), school-share (183),
   school-slides (182), school-widget (185). Exam sheet: school-sub (174, calendar subscription).
   Storage: none of its own. "Add shared dates" writes the planner's own key ea-sdates (My school dates), only after a tap.
   Nothing typed here is sent anywhere. Shared school dates travel inside the link's #fragment (never sent to a server)
   or inside the QR code itself.
   The pure part (QR encoder, share codec, countdown, slides) runs without DD or a browser, as self.DD_SCHOOL, so
   tools/make_pages.mjs (widget and /sd/ pages) and tools/test_parents_school.mjs use this same file. */
(() => {
  const root = typeof self !== "undefined" ? self : globalThis;
  const SITE = "https://deadlinedost.netlify.app";
  const pad = n => String(n).padStart(2, "0");
  const isDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && (() => {
    const [y, m, d] = v.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  })();
  const dayN = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const diffD = (a, b) => dayN(b) - dayN(a);
  const addD = (s, n) => { const t = new Date((dayN(s) + n) * 864e5); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };

  /* ================= QR code (ISO/IEC 18004), byte mode, error correction level M, versions 1-10 =================
     Written for this app (no library). Enough for a link of up to 213 bytes. */
  const EXP = new Array(512), LOG = new Array(256);
  { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }
  const gmul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;
  function rsGen(n) { let g = [1]; for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); for (let j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= gmul(g[j], EXP[i]); } g = ng; } return g; }
  function rsRem(data, n) { const g = rsGen(n), r = data.concat(new Array(n).fill(0)); for (let i = 0; i < data.length; i++) { const c = r[i]; if (c) for (let j = 0; j < g.length; j++) r[i + j] ^= gmul(g[j], c); } return r.slice(data.length); }
  // Level M blocks per version: [EC codewords per block, blocks in group 1, data codewords each, blocks in group 2, data codewords each]
  const BLOCKS_M = [null, [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0], [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const REMBITS = [0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0];
  const QR_MAX_V = 10;
  const dataCap = v => { const b = BLOCKS_M[v]; return b[1] * b[2] + b[3] * b[4]; };
  const byteCap = v => Math.floor((dataCap(v) * 8 - 4 - (v < 10 ? 8 : 16)) / 8);
  const utf8 = s => { const out = []; for (const ch of String(s)) { let c = ch.codePointAt(0);
    if (c < 0x80) out.push(c); else if (c < 0x800) out.push(0xc0 | c >> 6, 0x80 | c & 63);
    else if (c < 0x10000) out.push(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63); else out.push(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63); } return out; };
  const formatBits = mask => { const data = (0 << 3) | mask; let rem = data; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537); return ((data << 10) | rem) ^ 0x5412; }; // level M = 00
  const versionBits = v => { let rem = v; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25); return (v << 12) | rem; };
  const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
    (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  // The codewords for text: data with padding, split into blocks, error correction added, interleaved.
  function codewords(bytes, v) {
    const bits = [], put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); for (const b of bytes) put(b, 8);
    const cap = dataCap(v) * 8;
    put(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
    for (let p = 0; data.length < dataCap(v); p ^= 1) data.push(p ? 0x11 : 0xec);
    const [ec, n1, d1, n2, d2] = BLOCKS_M[v], blocks = []; let k = 0;
    for (let i = 0; i < n1 + n2; i++) { const len = i < n1 ? d1 : d2, d = data.slice(k, k + len); k += len; blocks.push({ d, e: rsRem(d, ec) }); }
    const out = [], maxD = Math.max(d1, d2);
    for (let i = 0; i < maxD; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i]);
    for (let i = 0; i < ec; i++) for (const b of blocks) out.push(b.e[i]);
    return out;
  }
  function penalty(m) {
    const n = m.length; let p = 0;
    const lines = []; for (let i = 0; i < n; i++) { lines.push(m[i]); lines.push(m.map(r => r[i])); }
    for (const l of lines) {
      let run = 1; for (let i = 1; i <= n; i++) { if (i < n && l[i] === l[i - 1]) run++; else { if (run >= 5) p += run - 2; run = 1; } }
      const s = l.map(b => b ? 1 : 0).join(""); for (const pat of ["10111010000", "00001011101"]) { let at = s.indexOf(pat); while (at >= 0) { p += 40; at = s.indexOf(pat, at + 1); } }
    }
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
    const dark = m.reduce((a, r) => a + r.filter(Boolean).length, 0);
    p += Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
    return p;
  }
  // text → { v, size, mask, m: rows of booleans (true = dark) } or null when it is too long for version 10-M.
  function qr(text, opt = {}) {
    const bytes = utf8(text);
    let v = 1; while (v <= QR_MAX_V && byteCap(v) < bytes.length) v++;
    if (v > QR_MAX_V) return null;
    const size = 17 + 4 * v, m = [], fn = [];
    for (let i = 0; i < size; i++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    const setF = (x, y, dark) => { m[y][x] = !!dark; fn[y][x] = true; };
    for (let i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]])
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < size && y >= 0 && y < size) setF(x, y, d !== 2 && d !== 4); }
    const al = ALIGN[v], last = al.length - 1;
    for (let i = 0; i < al.length; i++) for (let j = 0; j < al.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    const drawFormat = mask => {
      const b = formatBits(mask), bit = i => ((b >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) setF(8, i, bit(i));
      setF(8, 7, bit(6)); setF(8, 8, bit(7)); setF(7, 8, bit(8));
      for (let i = 9; i < 15; i++) setF(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) setF(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) setF(8, size - 15 + i, bit(i));
      setF(8, size - 8, true); // the dark module
    };
    drawFormat(0);
    if (v >= 7) { const b = versionBits(v); for (let i = 0; i < 18; i++) { const bit = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i / 3); setF(a, c, bit); setF(c, a, bit); } }
    const cw = codewords(bytes, v), nbits = cw.length * 8;
    let k = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!fn[y][x] && k < nbits) { m[y][x] = ((cw[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; }
      }
    }
    const applyMask = mk => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASKS[mk](x, y)) m[y][x] = !m[y][x]; };
    let best = Number.isInteger(opt.mask) && opt.mask >= 0 && opt.mask < 8 ? opt.mask : -1;
    if (best < 0) {
      let low = Infinity;
      for (let mk = 0; mk < 8; mk++) { applyMask(mk); drawFormat(mk); const p = penalty(m); if (p < low) { low = p; best = mk; } applyMask(mk); }
    }
    applyMask(best); drawFormat(best);
    return { v, size, mask: best, m, fn, bits: nbits, rem: REMBITS[v] };
  }
  // SVG with a 4-module quiet zone. Colours are fill attributes, so the print stylesheet can't blank them.
  function qrSvg(text, label) {
    const q = qr(text); if (!q) return "";
    const n = q.size + 8; let d = "";
    for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.m[y][x]) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    const t = String(label || "QR code").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    return `<svg class="sch-qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="180" height="180" role="img" aria-label="${t}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#ffffff"/><path d="${d}" fill="#000000"/></svg>`;
  }

  /* ================= 183: school dates in a link (#fragment) or QR =================
     Format: "sd1~" + rows joined by "~"; a row is YYMMDD followed by its label. The link is SITE/sd/#<encoded>.
     The receiving side treats it as untrusted input: one bad row rejects the whole code. */
  const SD = Object.freeze({ PREFIX: "sd1", ROWS: 10, LABEL: 40, RAW: 900, URL: 100, TEXT: 600, KEEP: 30 }); // RAW: longest #fragment; URL: room for the address before it
  const LABEL_OK = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} ,()&'+-]{0,39}$/u;
  const SCRIPTY = /<|>|javascript|vbscript|data\s*:|on[a-z]+\s*=|&#|\\u|%3c|%3e/i;
  const cleanLabel = s => String(s == null ? "" : s).replace(/[^\p{L}\p{M}\p{N} ,()&'+-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, SD.LABEL).trim();
  // rows: [{d, t}] as My school dates stores them. Keeps dates from today on, soonest first, at most 10.
  function encodeShare(rows, today) {
    const list = (Array.isArray(rows) ? rows : []).filter(r => r && isDate(r.d) && (!today || r.d >= today) && r.d >= "2000-01-01" && r.d <= "2099-12-31")
      .map(r => ({ d: r.d, t: cleanLabel(r.t) })).filter(r => r.t && LABEL_OK.test(r.t) && !SCRIPTY.test(r.t))
      .sort((p, q) => p.d.localeCompare(q.d) || p.t.localeCompare(q.t)).slice(0, SD.ROWS);
    // Drop the latest dates until the code fits what decodeShare accepts (Hindi letters take 9 characters each in a link).
    for (let n = list.length; n > 0; n--) {
      const txt = [SD.PREFIX, ...list.slice(0, n).map(r => r.d.slice(2).replace(/-/g, "") + r.t)].join("~"), enc = encodeURIComponent(txt);
      if (enc.length <= SD.RAW && txt.length <= SD.TEXT) return enc;
    }
    return "";
  }
  const shareLink = (frag, base) => `${/^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(String(base || "")) ? base : SITE}/sd/#${frag}`;
  // Untrusted input: a #fragment, or a whole pasted link. → { ok: true, rows } or { ok: false, why }.
  function decodeShare(input) {
    if (typeof input !== "string") return { ok: false, why: "empty" };
    let s = input.trim();
    if (!s) return { ok: false, why: "empty" };
    if (s.length > SD.RAW + SD.URL) return { ok: false, why: "long" };
    const h = s.indexOf("#"); if (h >= 0) s = s.slice(h + 1);
    if (s.length > SD.RAW) return { ok: false, why: "long" };
    let txt; try { txt = decodeURIComponent(s); } catch { return { ok: false, why: "bad" }; }
    if (txt.length > SD.TEXT) return { ok: false, why: "long" };
    if (/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(txt)) return { ok: false, why: "bad" };
    if (SCRIPTY.test(txt)) return { ok: false, why: "bad" };
    const parts = txt.split("~");
    if (parts[0] !== SD.PREFIX) return { ok: false, why: "bad" };
    const rows = parts.slice(1);
    if (!rows.length || rows.length > SD.ROWS) return { ok: false, why: rows.length ? "many" : "bad" };
    const out = [], seen = new Set();
    for (const r of rows) {
      const m = /^(\d{2})(\d{2})(\d{2})(.+)$/su.exec(r);
      if (!m) return { ok: false, why: "bad" };
      const d = `20${m[1]}-${m[2]}-${m[3]}`, t = m[4];
      if (!isDate(d) || !LABEL_OK.test(t) || t !== t.trim()) return { ok: false, why: "bad" };
      const k = d + "|" + t; if (seen.has(k)) continue; seen.add(k);
      out.push({ d, t });
    }
    return { ok: true, rows: out };
  }
  // Adds shared rows to My school dates (ea-sdates rows {d, t}); skips ones already there; never more than 30.
  function mergeRows(existing, incoming) {
    const have = (Array.isArray(existing) ? existing : []).filter(r => r && isDate(r.d) && typeof r.t === "string" && r.t.trim()).slice(0, SD.KEEP).map(r => ({ d: r.d, t: r.t.trim().slice(0, 80) }));
    const keys = new Set(have.map(r => r.d + "|" + r.t)); let added = 0, skipped = 0, full = 0;
    for (const r of incoming || []) {
      if (keys.has(r.d + "|" + r.t)) { skipped++; continue; }
      if (have.length >= SD.KEEP) { full++; continue; }
      have.push({ d: r.d, t: r.t }); keys.add(r.d + "|" + r.t); added++;
    }
    return { rows: have, added, skipped, full };
  }

  /* ================= 185 widget countdown: Official and Reported dates only ================= */
  // evs: [{k, a, b, t, s}]. today "YYYY-MM-DD". → { k, t, s, day, n (days left), what: "opens"|"closes"|"on" } or null.
  // A window that has started counts down to its last day; one not yet started counts down to its first day.
  function nextDate(evs, today) {
    if (!isDate(today)) return null;
    let best = null;
    for (const e of Array.isArray(evs) ? evs : []) {
      if (!e || (e.s !== "o" && e.s !== "r") || !isDate(e.a)) continue;
      const end = isDate(e.b) && e.b >= e.a ? e.b : e.a;
      if (end < today) continue;
      const started = e.a < today, day = started ? end : e.a;
      const what = String(e.k).startsWith("form") ? (started ? "closes" : "opens") : started ? "ends" : "on";
      if (!best || day < best.day) best = { k: String(e.k), t: String(e.t || ""), s: e.s, day, n: diffD(today, day), what };
    }
    return best;
  }

  /* ================= 182 career-day slides, from the paths data (self.DD_PATHS) and the exam list ================= */
  function slides(P, byId) {
    if (!P || !Array.isArray(P.courses)) return [];
    const name = id => byId && byId[id] && byId[id].n ? String(byId[id].n) : "";
    const streams = (Array.isArray(P.streams) ? P.streams : []).filter(s => typeof s === "string");
    const out = [{ kind: "title", h: "After Class 12: paths to explore", lines: ["Courses and the entrance exams that lead to them.", "From the Deadline Dost app. Check every exam's official website before you apply."] }];
    out.push({ kind: "streams", h: "Your Class 12 stream", lines: streams.map(s => s === "Any" ? "Open to any stream (each exam has its own rules)" : s) });
    for (const st of streams) {
      const cs = P.courses.filter(c => c && Array.isArray(c.streams) && c.streams.includes(st) && c.n);
      if (!cs.length) continue;
      for (let i = 0; i < cs.length; i += 5) out.push({ kind: "stream", stream: st, h: (st === "Any" ? "Open to any stream" : st + " stream") + (cs.length > 5 ? ` (${i / 5 + 1} of ${Math.ceil(cs.length / 5)})` : ""),
        items: cs.slice(i, i + 5).map(c => ({ id: String(c.id), n: String(c.n), exams: (Array.isArray(c.exams) ? c.exams : []).map(name).filter(Boolean).slice(0, 6) })) });
    }
    out.push({ kind: "end", h: "Before you decide", lines: ["Eligibility, fees and dates change every year.", "Read the official notice of each exam.", "Track form and exam dates free: deadlinedost.netlify.app"] });
    return out;
  }

  /* ================= 168 short text for a basic phone ================= */
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dm = s => `${+s.slice(8)} ${MON[+s.slice(5, 7) - 1]}`;
  const STW = { o: "Official", r: "Reported", e: "Expected" };
  const KIND = [["form", "form"], ["exam", "exam"], ["admit", "admit card"], ["result", "result"], ["corr", "correction window"], ["akey", "answer key"], ["recheck", "re-check"], ["supp", "supplementary exam"], ["counsel", "counselling"], ["schol", "scholarship"]];
  const kindWord = k => (KIND.find(([p]) => String(k).startsWith(p)) || [0, "notice"])[1];
  // list: [{x: {n}, e: {k, a, b, s}}] sorted soonest first (DD.upcoming order). Plain ASCII-friendly text, at most n lines.
  function shortText(list, today, n = 6) {
    const L = [];
    for (const { x, e } of (Array.isArray(list) ? list : []).slice(0, n)) {
      if (!x || !e || !isDate(e.a)) continue;
      const started = e.a < today, end = isDate(e.b) && e.b >= e.a ? e.b : e.a;
      const what = String(e.k).startsWith("form") ? (started ? "form closes" : "form opens") : kindWord(e.k) + (started ? " ends" : "");
      L.push(`${L.length + 1}. ${String(x.n)}: ${what} ${dm(started ? end : e.a)}${e.s === "e" ? " (expected)" : e.s === "r" ? " (reported)" : ""}`);
    }
    return L;
  }

  root.DD_SCHOOL = Object.freeze({ SITE, SD, isDate, dayN, diffD, addD, utf8, rsRem, formatBits, versionBits, BLOCKS_M, ALIGN, byteCap, dataCap, codewords, qr, qrSvg, MASKS,
    cleanLabel, encodeShare, shareLink, decodeShare, mergeRows, nextDate, slides, shortText });

  /* ===================== browser part (needs self.DD) ===================== */
  const DD = root.DD;
  if (!DD || typeof DD.section !== "function") return;
  const T = (k, fb, vars) => DD.t("school." + k, fb, vars);
  const esc = v => DD.esc(String(v == null ? "" : v));
  const kit = () => root.DD_KIT || null;
  const base = () => (typeof location !== "undefined" && /^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(location.origin || "") ? location.origin : SITE);
  const tag = s => DD.stTag(s === "o" || s === "r" ? s : "e");
  const printBtn = (id, title) => { const K = kit(); return K && typeof K.printButton === "function" ? `<p class="noprint">${K.printButton(id, title)}</p>` : ""; };
  const follows = () => DD.follows().filter(id => DD.byId[id]);
  const endOf = e => isDate(e.b) && e.b >= e.a ? e.b : e.a;
  const rowWhat = e => String(e.k).startsWith("form") ? (e.a < DD.TODAY ? T("w.fclose", "Form closes") : T("w.fopen", "Form opens")) : DD.kindLabel(e.k) + (e.a < DD.TODAY ? " " + T("w.ends", "ends") : "");
  const rowDay = e => e.a >= DD.TODAY ? e.a : endOf(e);
  const sorted = list => list.slice().sort((p, q) => rowDay(p.e).localeCompare(rowDay(q.e)));
  async function copyText(text, okMsg) {
    try { if (typeof navigator !== "undefined" && navigator.clipboard) { await navigator.clipboard.writeText(text); DD.toast(okMsg); return true; } } catch {}
    DD.toast(T("copy.manual", "Couldn't copy. Select the text and copy it by hand."));
    return false;
  }
  const table = rows => `<div class="cutw"><table class="cutt"><thead><tr><th scope="col">${esc(T("th.date", "Date"))}</th><th scope="col">${esc(T("th.exam", "Exam"))}</th><th scope="col">${esc(T("th.what", "What"))}</th><th scope="col">${esc(T("th.status", "Status"))}</th></tr></thead><tbody>
    ${rows.map(({ x, e }) => `<tr><td>${esc(DD.fmt(rowDay(e)))}</td><td>${esc(x.n)}</td><td>${esc(rowWhat(e))}</td><td>${tag(e.s)}</td></tr>`).join("")}</tbody></table></div>`;
  const statusNote = () => `<p class="meta">${esc(T("st.note", "Official: from the exam body. Reported: from news sites. Expected: a guess from past years. Check the official website before you act."))}</p>`;

  /* ---------- 168 short text for a basic phone ---------- */
  const shortList = () => DD.upcoming(new Set(follows()));
  const shortMsg = () => {
    const lines = shortText(shortList(), DD.TODAY, 6);
    return [T("short.head", "Deadline Dost: next exam dates ({d})", { d: DD.fmt(DD.TODAY) }), ...lines, T("short.foot", "Check the official website before you act.")].join("\n");
  };
  DD.section("guide", {
    id: "share-short", title: T("short.title", "Short text for a basic phone"), group: T("grp.share", "Print and share"), order: 80,
    html() {
      if (!follows().length) return `<p>${esc(T("short.none", "Follow your exams first. Then this makes a short message with the next dates, to send to a parent's basic phone by SMS or WhatsApp."))}</p>
        <p><button class="btn" data-dd="school-goexams">${esc(T("go.exams", "Choose exams"))}</button></p>`;
      const msg = shortMsg();
      return `<p class="meta">${esc(T("short.help", "Plain text with your next dates. Share it, or copy it into an SMS. Only exam dates are in it, nothing about you."))}</p>
        <label for="school-short-txt">${esc(T("short.lbl", "Message"))}</label><br><textarea id="school-short-txt" rows="8" readonly style="width:100%">${esc(msg)}</textarea>
        <p><button class="btn pri" data-dd="school-short-share">${esc(T("short.share", "Share"))}</button> <button class="btn" data-dd="school-short-copy">${esc(T("short.copy", "Copy"))}</button></p>`;
    },
  });
  DD.on("school-goexams", () => DD.go("exams"));
  DD.on("school-short-copy", () => { copyText(shortMsg(), T("short.copied", "Copied. Paste it into an SMS or chat.")); });
  DD.on("school-short-share", async () => {
    const text = shortMsg();
    if (typeof navigator !== "undefined" && navigator.share) { try { await navigator.share({ text }); } catch {} return; }
    copyText(text, T("short.copied", "Copied. Paste it into an SMS or chat."));
  });

  /* ---------- 169 printable wall calendar (A4, through the kit's print layout) ---------- */
  DD.section("guide", {
    id: "share-wall", title: T("wall.title", "Wall calendar to print"), group: T("grp.share", "Print and share"), order: 81,
    html() {
      const f = follows();
      if (!f.length) return `<p>${esc(T("wall.none", "Follow your exams first. Then this makes a one-page A4 calendar of their dates for the family wall."))}</p>
        <p><button class="btn" data-dd="school-goexams">${esc(T("go.exams", "Choose exams"))}</button></p>`;
      const until = addD(DD.TODAY, 183), rows = shortList().filter(({ e }) => rowDay(e) <= until).slice(0, 40);
      const months = [...new Set(rows.map(({ e }) => rowDay(e).slice(0, 7)))];
      const body = rows.length ? months.map(m => `<h3>${esc(MON[+m.slice(5) - 1] + " " + m.slice(0, 4))}</h3>${table(rows.filter(({ e }) => rowDay(e).startsWith(m)))}`).join("")
        : `<p>${esc(T("wall.empty", "No dates in the next 6 months for the exams you follow."))}</p>`;
      return `<div id="school-wall"><p class="meta">${esc(T("wall.help", "Dates for the next 6 months for the exams you follow ({n}).", { n: f.length }))}</p>${body}${statusNote()}</div>
        ${printBtn("school-wall", T("wall.ptitle", "Our exam dates"))}`;
    },
  });

  /* ---------- 180 classroom notice-board poster with QR ---------- */
  DD.section("guide", {
    id: "school-poster", title: T("poster.title", "Notice-board poster (this month)"), group: T("grp.school", "For schools and teachers"), order: 60,
    html() {
      const f = follows(), mine = f.length > 0, until = addD(DD.TODAY, 30);
      const rows = DD.upcoming(mine ? new Set(f) : null).filter(({ e }) => rowDay(e) <= until).slice(0, 20);
      const url = SITE + "/";
      return `<div id="school-poster-p"><h3>${esc(T("poster.h", "Key exam dates: next 30 days"))}</h3>
        <p class="meta">${esc(mine ? T("poster.mine", "For the {n} exams you follow. Made {d}.", { n: f.length, d: DD.fmt(DD.TODAY) }) : T("poster.all", "Across all exams in the app (follow exams to make a shorter list). Made {d}.", { d: DD.fmt(DD.TODAY) }))}</p>
        ${rows.length ? table(rows) : `<p>${esc(T("poster.empty", "No dates in the next 30 days."))}</p>`}
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:10px">${qrSvg(url, T("poster.qralt", "QR code that opens the Deadline Dost app"))}
        <p><b>${esc(T("poster.scan", "Scan for every date, free, no login:"))}</b><br>deadlinedost.netlify.app</p></div>${statusNote()}</div>
        ${printBtn("school-poster-p", "")}`;
    },
  });

  /* ---------- 181 counsellor's one-pager ---------- */
  DD.section("guide", {
    id: "school-onepager", title: T("one.title", "Counsellor's one-pager"), group: T("grp.school", "For schools and teachers"), order: 61,
    html() {
      const until = addD(DD.TODAY, 60), all = DD.upcoming(null).filter(({ e }) => rowDay(e) <= until);
      const part = (h, pre, empty) => { const r = all.filter(({ e }) => String(e.k).startsWith(pre)).slice(0, 25); return `<h3>${esc(h)}</h3>${r.length ? table(r) : `<p class="meta">${esc(empty)}</p>`}`; };
      return `<div id="school-one-p"><p class="meta">${esc(T("one.help", "Upcoming forms, counselling rounds and scholarships for the next 60 days, across all {n} exams in the app. Made {d}.", { n: DD.exams.length, d: DD.fmt(DD.TODAY) }))}</p>
        ${part(T("one.forms", "Application forms"), "form", T("one.noforms", "No form dates on file for the next 60 days."))}
        ${part(T("one.counsel", "Counselling rounds"), "counsel", T("one.nocounsel", "No counselling dates on file for the next 60 days."))}
        ${part(T("one.schol", "Scholarships"), "schol", T("one.noschol", "No scholarship dates on file for the next 60 days."))}
        <p>${esc(T("one.more", "Every date and the official link for each exam: deadlinedost.netlify.app"))}</p>${statusNote()}</div>
        ${printBtn("school-one-p", T("one.ptitle", "Upcoming forms, counselling and scholarships"))}`;
    },
  });

  /* ---------- 183 share school dates by QR (no server) ---------- */
  const UI = { paste: "", got: null };
  const sdates = () => mergeRows(DD.get("ea-sdates", []), []).rows; // same rules as the planner's own check (V.sdates)
  const whyText = w => w === "long" ? T("rx.long", "That code is too long. Ask for a new one.") : w === "many" ? T("rx.many", "That code has too many dates.") : w === "empty" ? T("rx.empty", "Paste a shared link first.") : T("rx.bad", "That isn't a valid school-dates link. Nothing was added.");
  DD.section("guide", {
    id: "school-share", title: T("sd.title", "Share school dates by QR"), group: T("grp.school", "For schools and teachers"), order: 62,
    html() {
      const rows = sdates(), frag = encodeShare(rows, DD.TODAY), link = frag ? shareLink(frag, base()) : "";
      const nFuture = rows.filter(r => r.d >= DD.TODAY).length, nSent = frag ? (decodeShare(frag).rows || []).length : 0;
      const partly = frag && nSent < nFuture ? `<p class="meta">${esc(T("sd.partly", "Sharing {n} of your {m} dates from today on. A code holds up to 10, and names with only symbols, or ones too long for a link, are left out.", { n: nSent, m: nFuture }))}</p>` : "";
      const code = link ? qrSvg(link, T("sd.qralt", "QR code with your school dates")) : "";
      const send = !rows.length ? `<p>${esc(T("sd.none", "Add practical, viva or pre-board dates in My school dates (Study tab) first. Then share them here as a QR code or a link."))}</p>
          <p><button class="btn" data-dd="school-gosd">${esc(T("sd.go", "Open My school dates"))}</button></p>`
        : !frag ? `<p class="meta">${esc(T("sd.nofuture", "None of your school dates are from today on, so there is nothing to share."))}</p>`
        : `<p class="meta">${esc(T("sd.help", "Up to 10 dates from today on. Classmates scan the QR (or open the link) and tap Add. The dates travel inside the code: no server, no account."))}</p>${partly}
          ${code ? `<div id="school-sd-qr">${code}</div>` : `<p class="meta">${esc(T("sd.tooqr", "Too long for one QR code: share the link instead, or shorten the names."))}</p>`}
          <p><label for="school-sd-link">${esc(T("sd.link", "Link"))}</label><br><input id="school-sd-link" type="text" readonly value="${esc(link)}" style="width:100%"></p>
          <p><button class="btn" data-dd="school-sd-copy">${esc(T("sd.copy", "Copy link"))}</button></p>`;
      const got = UI.got && UI.got.ok ? `<div class="week" style="display:block"><p><b>${esc(T("rx.got", "{n} dates in this link:", { n: UI.got.rows.length }))}</b></p>
          <ul>${UI.got.rows.map(r => `<li>${esc(DD.fmt(r.d))} · ${esc(r.t)}</li>`).join("")}</ul>
          <p><button class="btn pri" data-dd="school-sd-add">${esc(T("rx.add", "Add to My school dates"))}</button> <button class="btn" data-dd="school-sd-cancel">${esc(T("rx.cancel", "Cancel"))}</button></p></div>`
        : UI.got ? `<p class="meta" role="alert">${esc(whyText(UI.got.why))}</p>` : "";
      return `${send}<h3>${esc(T("rx.h", "Got a link from a classmate?"))}</h3>
        <p class="meta">${esc(T("rx.help", "Scanning the QR opens a page that adds the dates. Or paste the link here. You see the dates before anything is saved."))}</p>
        <p><label for="school-sd-paste">${esc(T("rx.lbl", "Shared link"))}</label><br><input id="school-sd-paste" type="text" maxlength="${SD.RAW + SD.URL}" autocomplete="off" style="width:100%" value="${esc(UI.paste)}"></p>
        <p><button class="btn" data-dd="school-sd-check">${esc(T("rx.check", "Check link"))}</button></p>${got}`;
    },
    after(root) { root.addEventListener("input", e => { if (e.target.id === "school-sd-paste") UI.paste = String(e.target.value).slice(0, SD.RAW + SD.URL); }); },
  });
  DD.on("school-gosd", () => DD.go("boards/plan-school"));
  DD.on("school-sd-copy", () => { const f = encodeShare(sdates(), DD.TODAY); if (f) copyText(shareLink(f, base()), T("sd.copied", "Link copied.")); });
  DD.on("school-sd-check", () => { UI.got = decodeShare(UI.paste); DD.render("#school-sd-paste"); });
  DD.on("school-sd-cancel", () => { UI.got = null; UI.paste = ""; DD.render("#school-sd-paste"); });
  DD.on("school-sd-add", () => {
    if (!UI.got || !UI.got.ok) return;
    const r = mergeRows(sdates(), UI.got.rows);
    DD.set("ea-sdates", r.rows);
    DD.toast(r.full ? T("rx.full", "Added {a}. My school dates is full (30), so {f} were left out.", { a: r.added, f: r.full }) : T("rx.added", "Added {a} dates to My school dates.", { a: r.added }));
    UI.got = null; UI.paste = ""; DD.render("#school-sd-paste");
  });

  /* ---------- 182 career-day slides (offline, full screen) ---------- */
  let pathsSt = "idle";
  const paths = () => {
    if (root.DD_PATHS) return root.DD_PATHS;
    if (pathsSt === "idle") { pathsSt = "loading"; Promise.resolve(DD.load("mods/paths-data.js")).then(() => { pathsSt = root.DD_PATHS ? "done" : "failed"; }, () => { pathsSt = "failed"; }).then(() => DD.render()); }
    return null;
  };
  DD.section("guide", {
    id: "school-slides", title: T("sl.title", "Career-day slides"), group: T("grp.school", "For schools and teachers"), order: 63,
    html() {
      const P = paths();
      if (!P) return `<p class="meta">${esc(pathsSt === "failed" ? T("sl.fail", "Couldn't load the courses list. Check your internet and open this again.") : T("sl.load", "Loading the courses list…"))}</p>`;
      const n = slides(P, DD.byId).length;
      return `<p>${esc(T("sl.help", "A simple slide show on paths after Class 12, made from the app's own courses list. It works offline once loaded. Connect the phone or laptop to a projector or TV."))}</p>
        <p><button class="btn pri" data-dd="school-sl-start">${esc(T("sl.start", "Start slides ({n})", { n }))}</button></p>
        <p class="meta">${esc(T("sl.keys", "Use the Next and Back buttons, or the arrow keys. Esc closes."))}</p>`;
    },
  });
  const SL = { i: 0, list: [], prev: null };
  function slideHtml(s) {
    const line = t => `<p>${esc(t)}</p>`;
    if (s.items) return `<h2>${esc(s.h)}</h2><ul>${s.items.map(c => `<li><b>${esc(c.n)}</b>${c.exams.length ? `<br><small>${esc(T("sl.via", "Exams: {e}", { e: c.exams.join(", ") }))}</small>` : ""}</li>`).join("")}</ul>`;
    return `<h2>${esc(s.h)}</h2>${(s.lines || []).map(line).join("")}`;
  }
  function slideDraw() {
    const box = typeof document !== "undefined" && document.getElementById("school-slides-ov"); if (!box) return;
    const s = SL.list[SL.i];
    box.querySelector(".sch-sl-body").innerHTML = slideHtml(s);
    box.querySelector(".sch-sl-n").textContent = T("sl.n", "{i} of {n}", { i: SL.i + 1, n: SL.list.length });
    box.querySelector("[data-sl=prev]").disabled = SL.i === 0;
    box.querySelector("[data-sl=next]").disabled = SL.i === SL.list.length - 1;
  }
  function slideClose() {
    const box = document.getElementById("school-slides-ov"); if (box) box.remove();
    document.removeEventListener("keydown", slideKey, true);
    if (SL.prev && SL.prev.focus) SL.prev.focus(); SL.prev = null;
  }
  function slideKey(ev) {
    if (ev.key === "Escape") { ev.preventDefault(); slideClose(); }
    else if (ev.key === "ArrowRight" || ev.key === "PageDown") { ev.preventDefault(); if (SL.i < SL.list.length - 1) { SL.i++; slideDraw(); } }
    else if (ev.key === "ArrowLeft" || ev.key === "PageUp") { ev.preventDefault(); if (SL.i > 0) { SL.i--; slideDraw(); } }
  }
  DD.on("school-sl-start", el => {
    const P = paths(); if (!P || typeof document === "undefined") return;
    SL.list = slides(P, DD.byId); SL.i = 0; SL.prev = el;
    if (!SL.list.length) return;
    const old = document.getElementById("school-slides-ov"); if (old) old.remove();
    const box = document.createElement("div");
    box.id = "school-slides-ov"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", T("sl.title", "Career-day slides"));
    box.style.cssText = "position:fixed;inset:0;z-index:9999;background:var(--bg,#f7f4ec);color:var(--ink,#06222e);display:flex;flex-direction:column;padding:4vh 6vw;overflow:auto;font-size:clamp(18px,3.2vw,34px);line-height:1.35";
    box.innerHTML = `<div class="sch-sl-body" style="flex:1" aria-live="polite"></div>
      <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:16px"><button class="btn" data-sl="prev">◀ ${esc(T("sl.prev", "Back"))}</button><button class="btn pri" data-sl="next">${esc(T("sl.next", "Next"))} ▶</button>
      <span class="sch-sl-n meta" style="flex:1"></span><button class="btn" data-sl="close">${esc(T("sl.close", "Close"))}</button></div>`;
    box.addEventListener("click", ev => {
      const b = ev.target.closest && ev.target.closest("[data-sl]"); if (!b) return;
      const a = b.getAttribute("data-sl");
      if (a === "close") return slideClose();
      if (a === "next" && SL.i < SL.list.length - 1) SL.i++;
      if (a === "prev" && SL.i > 0) SL.i--;
      slideDraw();
    });
    document.body.appendChild(box);
    document.addEventListener("keydown", slideKey, true);
    slideDraw();
    box.querySelector("[data-sl=next]").focus();
  });

  /* ---------- 185 countdown widget: embed code ---------- */
  const W = { id: "" };
  const widgetUrl = id => `${SITE}/widget/?exam=${encodeURIComponent(id)}`;
  const embedCode = id => `<iframe src="${widgetUrl(id)}" title="Exam countdown from Deadline Dost" width="320" height="200" style="border:0;max-width:100%" loading="lazy"></iframe>`;
  DD.section("guide", {
    id: "school-widget", title: T("wg.title", "Countdown box for your school website"), group: T("grp.school", "For schools and teachers"), order: 64,
    html() {
      const list = DD.exams.filter(x => /^[a-z0-9]{1,20}$/.test(x.id));
      if (!list.length) return `<p class="meta">${esc(T("wg.load", "Loading the exam list…"))}</p>`;
      const id = list.some(x => x.id === W.id) ? W.id : (follows()[0] || list[0].id);
      return `<p class="meta">${esc(T("wg.help", "Paste this code into your school website's page. It shows a countdown to the exam's next Official or Reported date. It has no ads, no cookies and no tracking."))}</p>
        <p><label for="school-wg-ex">${esc(T("wg.exam", "Exam"))}</label><br><select id="school-wg-ex">${list.map(x => `<option value="${esc(x.id)}"${x.id === id ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</select></p>
        <p><label for="school-wg-code">${esc(T("wg.code", "Embed code"))}</label><br><textarea id="school-wg-code" rows="4" readonly style="width:100%;font-family:monospace">${esc(embedCode(id))}</textarea></p>
        <p><button class="btn" data-dd="school-wg-copy">${esc(T("wg.copy", "Copy code"))}</button> <a href="${esc(widgetUrl(id))}" target="_blank" rel="noopener">${esc(T("wg.preview", "Preview"))} ↗</a></p>`;
    },
    after(root) { root.addEventListener("change", e => { if (e.target.id === "school-wg-ex") { W.id = String(e.target.value); DD.render("#school-wg-ex"); } }); },
  });
  DD.on("school-wg-copy", () => { const el = typeof document !== "undefined" && document.getElementById("school-wg-code"); if (el) copyText(el.value, T("wg.copied", "Code copied.")); });

  /* ---------- 174 calendar subscription in the exam sheet ---------- */
  const feedUrl = id => `${SITE}/exam/${id}/dates.ics`;
  DD.section("sheet", {
    id: "school-sub", title: T("sub.title", "Subscribe in your calendar"), order: 70,
    html(ctx) {
      const K = kit(), x = ctx && ctx.x;
      if (!K || !K.ics || !x || !/^[a-z0-9]+$/.test(String(x.id)) || !K.ics.examEvents(x, DD.events(x)).length) return "";
      const url = feedUrl(x.id);
      return `<p>${esc(T("sub.help", "Add this exam's Official and Reported dates to your calendar once. When a date changes, your calendar updates by itself. Only exam dates, nothing about you."))}</p>
        <p><button class="btn pri" data-dd="school-webcal" data-id="${esc(x.id)}">📅 ${esc(T("sub.btn", "Subscribe"))}</button> <button class="btn" data-dd="school-subcopy" data-id="${esc(x.id)}">${esc(T("sub.copy", "Copy link"))}</button></p>
        <p class="meta">${esc(T("sub.link", "Calendar link:"))} <a href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace("https://", ""))}</a></p>
        <ul class="meta"><li>${esc(T("sub.iphone", "iPhone: tap Subscribe. Or in the Calendar app tap Calendars, then Add Calendar, then Add Subscription Calendar, paste the link and tap Find."))}</li>
        <li>${esc(T("sub.google", "Google Calendar: this needs a computer (the phone app can't subscribe). Open Google Calendar, next to \"Other calendars\" click the add button, choose \"From URL\", paste the link and click \"Add calendar\"."))}</li>
        <li>${esc(T("sub.lag", "Your calendar app decides how often it checks, so a change can take a day or more to show."))}</li></ul>`;
    },
  });
  DD.on("school-webcal", el => { const id = String(el.getAttribute("data-id") || ""); if (/^[a-z0-9]+$/.test(id) && DD.byId[id]) location.href = feedUrl(id).replace(/^https:/, "webcal:"); });
  DD.on("school-subcopy", el => { const id = String(el.getAttribute("data-id") || ""); if (/^[a-z0-9]+$/.test(id) && DD.byId[id]) copyText(feedUrl(id), T("sub.copied", "Calendar link copied.")); });
})();
