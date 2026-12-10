/* Photo & signature checker (item 58). MODS group: "guide". Gate: "photo".
   Checks a photo or signature against the limits in an exam notice and makes a copy that fits, all inside the browser.
   Privacy: the image is never uploaded (no fetch / XHR), never stored (no localStorage, IndexedDB or Cache Storage),
   and is cleared when the section closes, the student leaves the tab, or taps "Clear".
   Specs: self.DD_FACTS[id].photo = {kbMin,kbMax,w,h,fmt,bg,sigKbMin,sigKbMax,sigW,sigH,note}, each a fact {v,st,src,ck}.
   Only facts with st "o" and a usable v are enforced. Pure functions are exposed on self.DD_PHOTO for tools/test_photo.mjs. */
(() => {
  const DD = self.DD;

  /* ---------- pure functions (no DOM) ---------- */
  const MAX_FILE = 25 * 1024 * 1024;   // refuse bigger files
  const WORK_MAX = 3000;                // longest side kept in memory for work
  const FREE_MAX = 1600;                // longest side of the copy when the notice gives no pixel size
  const FMTS = ["jpg", "png", "webp", "gif", "heic", "bmp"];

  const normFmt = s => {
    const v = String(s || "").toLowerCase().trim().replace(/^\./, "").replace(/^image\//, "");
    if (v === "jpeg" || v === "jpg" || v === "pjpeg") return "jpg";
    if (v === "heif" || v === "heic") return "heic";
    return FMTS.includes(v) ? v : "";
  };
  // Format from the first bytes; file.type can be empty or wrong.
  function sniffFormat(b) {
    if (!b || b.length < 4) return "";
    if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return "jpg";
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return "png";
    if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return "gif";
    if (b[0] === 0x42 && b[1] === 0x4D) return "bmp";
    if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "webp";
    if (b.length >= 12 && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) {
      const brand = String.fromCharCode(b[8], b[9], b[10], b[11]).toLowerCase();
      if (/^(heic|heix|hevc|hevx|heim|heis|mif1|msf1|avif)$/.test(brand)) return brand === "avif" ? "" : "heic";
    }
    return "";
  }
  const fmtList = v => {
    const arr = Array.isArray(v) ? v : typeof v === "string" ? v.split(/[\s,\/|]+/) : [];
    const out = [...new Set(arr.map(normFmt).filter(Boolean))];
    return out.length ? out : null;
  };
  const isNum = v => typeof v === "number" && isFinite(v) && v > 0;
  const off = f => !!f && typeof f === "object" && f.st === "o" && f.v != null && f.v !== "";
  const numFact = f => off(f) && isNum(f.v) ? f.v : null;
  function rangeOf(v) {
    if (isNum(v)) return { min: v, max: v };
    if (Array.isArray(v) && v.length === 2 && isNum(v[0]) && isNum(v[1])) return { min: Math.min(v[0], v[1]), max: Math.max(v[0], v[1]) };
    if (v && typeof v === "object" && isNum(v.min) && isNum(v.max)) return { min: Math.min(v.min, v.max), max: Math.max(v.min, v.max) };
    return null;
  }
  const rangeFact = f => off(f) ? rangeOf(f.v) : null;
  const strFact = f => off(f) && typeof f.v === "string" ? f.v.slice(0, 300) : "";
  const FIELDS = { photo: ["kbMin", "kbMax", "w", "h"], sig: ["sigKbMin", "sigKbMax", "sigW", "sigH"] };

  // Usable rules for one item from DD_FACTS[id].photo. Anything not Official is not enforced.
  function specFromFacts(p, item) {
    if (!p || typeof p !== "object") return null;
    const [a, b, c, d] = FIELDS[item === "sig" ? "sig" : "photo"];
    let kbMin = numFact(p[a]), kbMax = numFact(p[b]);
    if (kbMin != null && kbMax != null && kbMin > kbMax) { kbMin = null; kbMax = null; } // bad data: enforce nothing
    return { kbMin, kbMax, w: rangeFact(p[c]), h: rangeFact(p[d]), fmt: off(p.fmt) ? fmtList(p.fmt.v) : null,
             bg: item === "sig" ? "" : strFact(p.bg), note: strFact(p.note) };
  }
  const hasRules = s => !!s && (s.kbMin != null || s.kbMax != null || !!s.w || !!s.h || !!s.fmt);
  // True when the exam has at least one Official photo fact with a value (even a note only; the card then says no limits are confirmed).
  const hasOfficial = p => !!p && typeof p === "object" && Object.keys(p).some(k => off(p[k]));

  // Limits typed from a notice. raw: strings from the form. Returns {spec, errs:[keys]}.
  function specFromInput(raw) {
    raw = raw || {};
    const errs = [];
    const num = (k, lo, hi) => {
      const s = String(raw[k] == null ? "" : raw[k]).trim();
      if (!s) return null;
      const n = Number(s);
      if (!isFinite(n) || n < lo || n > hi) { errs.push(k); return null; }
      return n;
    };
    let kbMin = num("kbMin", 1, 10000), kbMax = num("kbMax", 1, 10000);
    const w = num("w", 10, 10000), h = num("h", 10, 10000);
    if (kbMin != null && kbMax != null && kbMin > kbMax) { errs.push("order"); }
    const f = String(raw.fmt || "");
    const fmt = f === "jpg" ? ["jpg"] : f === "png" ? ["png"] : f === "jpgpng" ? ["jpg", "png"] : null;
    return { spec: { kbMin, kbMax, w: w ? { min: Math.round(w), max: Math.round(w) } : null, h: h ? { min: Math.round(h), max: Math.round(h) } : null, fmt, bg: "", note: "" }, errs };
  }

  // KB: the notice may mean 1000 or 1024 bytes. "Safe" passes under both; "edge" passes under only one.
  function kbState(bytes, min, max) {
    const safe = (min == null || bytes >= min * 1024) && (max == null || bytes <= max * 1000);
    const loose = (min == null || bytes >= min * 1000) && (max == null || bytes <= max * 1024);
    return safe ? true : loose ? "edge" : false;
  }
  const inR = (v, r) => !r || (v >= r.min && v <= r.max);
  // One line per rule. ok: true, false, "edge" (KB on the boundary) or null (no rule in the notice).
  function checkRules(info, spec) {
    spec = spec || {};
    const out = [];
    out.push({ k: "kb", ok: spec.kbMin == null && spec.kbMax == null ? null : kbState(info.bytes, spec.kbMin, spec.kbMax) });
    out.push({ k: "px", ok: !spec.w && !spec.h ? null : inR(info.w, spec.w) && inR(info.h, spec.h) });
    out.push({ k: "fmt", ok: !spec.fmt ? null : spec.fmt.includes(normFmt(info.fmt)) });
    return out;
  }

  // Target size and source rectangle. Keeps the aspect; crops the centre only when crop is true.
  function fitSize(W, H, spec, crop, cap) {
    cap = cap || FREE_MAX;
    if (!isNum(W) || !isNum(H)) return { err: "bad" };
    const wr = spec && spec.w, hr = spec && spec.h;
    const full = { sx: 0, sy: 0, sw: W, sh: H };
    if (!wr && !hr) {
      const s = Math.min(1, cap / Math.max(W, H));
      return { ...full, w: Math.max(1, Math.round(W * s)), h: Math.max(1, Math.round(H * s)), fixed: false };
    }
    if (crop && wr && hr) {
      const w = Math.round(wr.max), h = Math.round(hr.max), r = w / h;
      let sx = 0, sy = 0, sw = W, sh = H;
      if (W / H > r) { sw = H * r; sx = (W - sw) / 2; } else { sh = W / r; sy = (H - sh) / 2; }
      return { sx, sy, sw, sh, w, h, fixed: wr.min === wr.max && hr.min === hr.max, cropped: true };
    }
    let sMax = Infinity, sMin = 0;
    if (wr) { sMax = Math.min(sMax, wr.max / W); sMin = Math.max(sMin, wr.min / W); }
    if (hr) { sMax = Math.min(sMax, hr.max / H); sMin = Math.max(sMin, hr.min / H); }
    if (sMin > sMax * 1.02) return { err: "aspect" };   // the shape doesn't match; ticking "crop to fit" solves it
    let w = Math.round(W * sMax), h = Math.round(H * sMax);
    // A rounding gap of up to 2% is closed by a tiny, invisible stretch.
    if (wr) w = Math.min(wr.max, Math.max(wr.min, w));
    if (hr) h = Math.min(hr.max, Math.max(hr.min, h));
    return { ...full, w: Math.max(1, w), h: Math.max(1, h), fixed: !!(wr && hr && wr.min === wr.max && hr.min === hr.max) };
  }
  // 10% smaller, if the pixel rules still allow it. null when they don't.
  function shrinkSize(t, spec, f) {
    f = f || 0.9;
    if (!t || t.fixed) return null;
    const w = Math.round(t.w * f), h = Math.round(t.h * f);
    if (w < 16 || h < 16) return null;
    if (spec && spec.w && w < spec.w.min) return null;
    if (spec && spec.h && h < spec.h.min) return null;
    return { ...t, w, h };
  }

  // Find the best JPEG quality whose size lands inside [minBytes, maxBytes].
  // encode(q) -> Promise<{size} | Blob | null>. Never pads: if even top quality is below the minimum, says so.
  // status: "ok" | "tooSmall" | "tooBig" | "gap" (the range is too narrow to land in) | "error"
  async function searchQuality(encode, opt) {
    opt = opt || {};
    const minB = opt.minBytes == null ? null : opt.minBytes, maxB = opt.maxBytes == null ? null : opt.maxBytes;
    const hiQ = opt.qHi || 0.95, loQ = opt.qLo || 0.4, tries = opt.tries || 8;
    let n = 0;
    const enc = async q => { n++; const b = await encode(q); return b && typeof b.size === "number" ? b : null; };
    const top = await enc(hiQ);
    if (!top) return { status: "error", tries: n };
    if (maxB == null || top.size <= maxB) {
      if (minB != null && top.size < minB) return { status: "tooSmall", size: top.size, tries: n };
      return { status: "ok", blob: top, q: hiQ, size: top.size, tries: n };
    }
    const low = await enc(loQ);
    if (!low) return { status: "error", tries: n };
    if (low.size > maxB) return { status: "tooBig", size: low.size, tries: n };
    let lo = loQ, hi = hiQ, good = low, gq = loQ;
    while (n < tries) {
      const mid = (lo + hi) / 2, b = await enc(mid);
      if (!b) return { status: "error", tries: n };
      if (b.size <= maxB) { lo = mid; good = b; gq = mid; } else hi = mid;
    }
    if (minB != null && good.size < minB) return { status: "gap", size: good.size, tries: n };
    return { status: "ok", blob: good, q: gq, size: good.size, tries: n };
  }
  // Byte bounds safe under both 1000- and 1024-byte KB.
  const byteBounds = spec => ({ minBytes: spec && spec.kbMin != null ? Math.ceil(spec.kbMin * 1024) : null,
                                maxBytes: spec && spec.kbMax != null ? Math.floor(spec.kbMax * 1000) : null });
  const kb = bytes => Math.round(bytes / 1024 * 10) / 10;
  const rangeTxt = r => !r ? "" : r.min === r.max ? String(r.min) : `${r.min}–${r.max}`;

  self.DD_PHOTO = Object.freeze({ sniffFormat, normFmt, fmtList, specFromFacts, specFromInput, hasOfficial, hasRules,
    kbState, checkRules, fitSize, shrinkSize, searchQuality, byteBounds, kb, MAX_FILE });

  if (!DD || typeof DD.section !== "function") return;

  /* ---------- state (memory only, this page only) ---------- */
  const T = (k, fb, v) => DD.t("photo." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const st = {
    mode: "own", chosen: false, exam: "", item: "photo", crop: false, // until the student picks: exam if any are on file, else own
    own: { kbMin: "", kbMax: "", w: "", h: "", fmt: "jpg" },
    gen: 0, busy: "", err: "",
    file: null,          // {bytes, fmt, w, h}
    src: null,           // work source: Image or canvas (≤ WORK_MAX)
    img: null,           // the decoded <img>, kept only to release it
    origUrl: "", out: null, // out: {blob, url, bytes, w, h, status, msg}
    hint: "",
  };
  let hooked = false;

  const facts = () => (self.DD_FACTS && typeof self.DD_FACTS === "object") ? self.DD_FACTS : {};
  const examIds = () => Object.keys(facts()).filter(id => /^[a-z0-9-]{1,40}$/.test(id) && hasOfficial(facts()[id] && facts()[id].photo));
  const examName = id => (DD.byId && DD.byId[id] && DD.byId[id].n) || id;
  function curSpec() {
    if (st.mode === "exam") {
      const p = st.exam && facts()[st.exam] && facts()[st.exam].photo;
      return { spec: specFromFacts(p, st.item), errs: [] };
    }
    return specFromInput(st.own);
  }

  function dropOut() {
    if (st.out && st.out.url) try { URL.revokeObjectURL(st.out.url); } catch {}
    st.out = null;
  }
  function zap(c) { if (c && c.getContext) { c.width = 0; c.height = 0; } }
  function clearAll() {
    st.gen++;
    dropOut();
    if (st.origUrl) try { URL.revokeObjectURL(st.origUrl); } catch {}
    if (st.img) { st.img.onload = st.img.onerror = null; st.img.src = ""; }
    zap(st.src);
    st.origUrl = ""; st.img = null; st.src = null; st.file = null; st.busy = ""; st.err = ""; st.hint = "";
    if (typeof document !== "undefined") document.querySelectorAll('[data-dd-sec="photo"] img').forEach(i => i.remove());
  }
  const hasData = () => !!(st.file || st.out || st.origUrl || st.busy);
  // Clear when the section is closed or gone (tab changed). Runs after the app has finished redrawing.
  function checkOpen() {
    if (!hasData() || typeof document === "undefined") return;
    const d = document.querySelector('#view details[data-dd-sec="photo"]');
    if (!d || !d.open) { clearAll(); patch(); }
  }
  function hook() {
    if (hooked || typeof document === "undefined") return;
    hooked = true;
    document.addEventListener("click", () => setTimeout(checkOpen, 0), true);
    self.addEventListener("hashchange", () => setTimeout(checkOpen, 0));
    self.addEventListener("pagehide", clearAll);
  }

  /* ---------- reading the image ---------- */
  function readHead(file) {
    return new Promise(ok => {
      try {
        const r = new FileReader();
        r.onload = () => ok(new Uint8Array(r.result || new ArrayBuffer(0)));
        r.onerror = () => ok(new Uint8Array(0));
        r.readAsArrayBuffer(file.slice(0, 32));
      } catch { ok(new Uint8Array(0)); }
    });
  }
  function decode(url) {
    return new Promise((ok, no) => { const im = new Image(); im.decoding = "async"; im.onload = () => ok(im); im.onerror = () => no(new Error("decode")); im.src = url; });
  }
  // Draw a source rectangle into ctx at w×h, halving in steps so big photos stay sharp and memory stays low.
  function drawScaled(ctx, src, sx, sy, sw, sh, w, h) {
    let cur = src, tmp = null;
    while (sw / 2 >= w && sh / 2 >= h && sw > 2 && sh > 2) {
      const tw = Math.max(1, Math.round(sw / 2)), th = Math.max(1, Math.round(sh / 2));
      const c = document.createElement("canvas"); c.width = tw; c.height = th;
      const x = c.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
      x.drawImage(cur, sx, sy, sw, sh, 0, 0, tw, th);
      if (tmp) zap(tmp);
      cur = tmp = c; sx = 0; sy = 0; sw = tw; sh = th;
    }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(cur, sx, sy, sw, sh, 0, 0, w, h);
    if (tmp) zap(tmp);
  }
  // A hint only: average brightness of the border pixels.
  function edgeHint(src) {
    try {
      const c = document.createElement("canvas"); c.width = 48; c.height = 48;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.fillStyle = "#fff"; x.fillRect(0, 0, 48, 48); x.drawImage(src, 0, 0, 48, 48);
      const d = x.getImageData(0, 0, 48, 48).data; let sum = 0, n = 0;
      for (let y = 0; y < 48; y++) for (let xx = 0; xx < 48; xx++) {
        if (y > 3 && y < 44 && xx > 3 && xx < 44) continue;
        const i = (y * 48 + xx) * 4; sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++;
      }
      zap(c);
      return n && sum / n < 150 ? "dark" : "";
    } catch { return ""; }
  }

  async function onFile(file) {
    clearAll();
    if (!file) { patch(); return; }
    const g = st.gen;
    if (file.size > MAX_FILE) { st.err = T("err.big", "This file is bigger than 25 MB. Pick a smaller photo, or take a screenshot of it and use that."); patch(); return; }
    st.busy = "load"; patch();
    const head = await readHead(file);
    if (g !== st.gen) return;
    const fmt = sniffFormat(head) || normFmt(file.type);
    const url = URL.createObjectURL(file);
    let im;
    try { im = await decode(url); }
    catch {
      try { URL.revokeObjectURL(url); } catch {}
      if (g !== st.gen) return;
      st.busy = "";
      st.err = fmt === "heic"
        ? T("err.heic", "This photo is in HEIC format, which this browser can't open. On iPhone: Settings → Camera → Formats → Most Compatible. Or take a screenshot of the photo and use that.")
        : T("err.open", "Couldn't open this image. Try another photo, or take a screenshot of it and use that.");
      patch(); return;
    }
    if (g !== st.gen) { try { URL.revokeObjectURL(url); } catch {} im.src = ""; return; }
    const W = im.naturalWidth, H = im.naturalHeight;
    let src = im;
    if (Math.max(W, H) > WORK_MAX) {   // keep a smaller working copy; the big decode is released
      try {
        const s = WORK_MAX / Math.max(W, H), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(W * s)); c.height = Math.max(1, Math.round(H * s));
        drawScaled(c.getContext("2d"), im, 0, 0, W, H, c.width, c.height);
        src = c;
      } catch { src = im; }
    }
    st.img = im; st.src = src; st.origUrl = url; st.busy = "";
    st.file = { bytes: file.size, fmt: fmt || "", w: W, h: H };
    st.hint = edgeHint(src);
    patch();
  }

  async function makeCopy() {
    if (!st.src || st.busy) return;
    const { spec, errs } = curSpec();
    if (errs.length || !hasRules(spec)) return;
    dropOut();
    if (spec.fmt && !spec.fmt.includes("jpg")) {
      st.out = { status: "nojpg" }; patch(); return;
    }
    const g = st.gen;
    st.busy = "make"; patch();
    const sw = st.src.width || st.src.naturalWidth, sh = st.src.height || st.src.naturalHeight;
    let t = fitSize(sw, sh, spec, st.crop && !!(spec.w && spec.h));
    if (t.err) { st.busy = ""; st.out = { status: t.err === "aspect" ? "aspect" : "error" }; patch(); return; }
    const c = document.createElement("canvas"), ctx = c.getContext("2d");
    const bounds = byteBounds(spec);
    let res = null;
    try {
      for (let i = 0; i < 10; i++) {
        c.width = t.w; c.height = t.h;
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, t.w, t.h);   // white first: transparent PNG areas would turn black in JPEG
        drawScaled(ctx, st.src, t.sx, t.sy, t.sw, t.sh, t.w, t.h);
        const encode = q => new Promise(ok => { try { c.toBlob(b => ok(b), "image/jpeg", q); } catch { ok(null); } });
        res = await searchQuality(encode, bounds);
        if (g !== st.gen) { zap(c); return; }
        if (res.status !== "tooBig") break;
        const t2 = shrinkSize(t, spec);
        if (!t2) break;
        t = t2;
      }
    } catch { res = { status: "error" }; }
    zap(c);
    if (g !== st.gen) return;
    st.busy = "";
    if (res && res.status === "ok" && res.blob) {
      st.out = { status: "ok", blob: res.blob, url: URL.createObjectURL(res.blob), bytes: res.blob.size, w: t.w, h: t.h, cropped: !!t.cropped };
    } else st.out = { status: (res && res.status) || "error" };
    patch(st.out && st.out.status === "ok" ? "#photo-dl" : "#photo-make");
  }

  async function shareOut() {
    if (!st.out || !st.out.blob) return;
    try {
      const f = new File([st.out.blob], fileName(), { type: "image/jpeg" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] });
    } catch {}
  }
  const fileName = () => `${st.mode === "exam" && st.exam ? st.exam : "my"}-${st.item === "sig" ? "signature" : "photo"}.jpg`;
  const canShareFiles = () => { try { return !!(self.navigator && navigator.canShare && typeof File === "function" && navigator.canShare({ files: [new File([""], "a.jpg", { type: "image/jpeg" })] })); } catch { return false; } };

  /* ---------- view ---------- */
  const mark = ok => ok === true ? `<b aria-hidden="true">✓</b> <span class="sr">${E(T("ok", "Passes"))}</span>`
    : ok === "edge" ? `<b aria-hidden="true">⚠</b> <span class="sr">${E(T("edge", "On the edge"))}</span>`
    : ok === false ? `<b aria-hidden="true">✗</b> <span class="sr">${E(T("bad", "Fails"))}</span>` : `<span aria-hidden="true">–</span>`;
  const FMTNAME = { jpg: "JPG/JPEG", png: "PNG", webp: "WebP", gif: "GIF", heic: "HEIC", bmp: "BMP" };
  const fmtName = f => FMTNAME[f] || T("fmt.unknown", "Unknown");
  function wantTxt(k, spec) {
    if (k === "kb") {
      if (spec.kbMin == null && spec.kbMax == null) return T("rule.none.kb", "No KB limit given");
      if (spec.kbMin != null && spec.kbMax != null) return T("rule.kb", "{a}–{b} KB", { a: spec.kbMin, b: spec.kbMax });
      return spec.kbMin != null ? T("rule.kbmin", "at least {a} KB", { a: spec.kbMin }) : T("rule.kbmax", "at most {b} KB", { b: spec.kbMax });
    }
    if (k === "px") {
      if (!spec.w && !spec.h) return T("rule.none.px", "No pixel size in the notice");
      return T("rule.px", "{w} × {h} px", { w: spec.w ? rangeTxt(spec.w) : T("any", "any"), h: spec.h ? rangeTxt(spec.h) : T("any", "any") });
    }
    return spec.fmt ? spec.fmt.map(fmtName).join(" / ") : T("rule.none.fmt", "No format given");
  }
  function haveTxt(k, info) {
    if (k === "kb") return T("have.kb", "{n} KB", { n: kb(info.bytes) });
    if (k === "px") return T("have.px", "{w} × {h} px", { w: info.w, h: info.h });
    return fmtName(normFmt(info.fmt));
  }
  const LABEL = k => k === "kb" ? T("lab.kb", "File size") : k === "px" ? T("lab.px", "Pixel size") : T("lab.fmt", "Format");
  function table(info, spec, caption) {
    const rows = checkRules(info, spec).map(r => `<tr><th scope="row">${E(LABEL(r.k))}</th><td>${E(haveTxt(r.k, info))}</td><td>${E(wantTxt(r.k, spec))}</td><td>${mark(r.ok)}</td></tr>`).join("");
    const edge = checkRules(info, spec).some(r => r.ok === "edge");
    return `<table class="ph-t"><caption>${E(caption)}</caption><thead><tr><th scope="col">${E(T("col.what", "Check"))}</th><th scope="col">${E(T("col.have", "Yours"))}</th><th scope="col">${E(T("col.want", "Needed"))}</th><th scope="col"><span class="sr">${E(T("col.res", "Result"))}</span></th></tr></thead><tbody>${rows}</tbody></table>`
      + (edge ? `<p class="meta">${E(T("edge.note", "⚠ Right on the KB limit. Portals count KB differently (1000 or 1024 bytes), so make a copy to be safe."))}</p>` : "");
  }

  function specCard() {
    const p = st.exam && facts()[st.exam] && facts()[st.exam].photo;
    if (!p) return "";
    const sig = st.item === "sig";
    const [a, b, c, d] = FIELDS[sig ? "sig" : "photo"];
    const px = v => { const r = rangeOf(v); return E(r ? rangeTxt(r) + " px" : String(v)); };
    const kbv = v => E(String(v) + " KB");
    const line = (lab, f, fn) => `<li><span>${E(lab)}:</span> ${DD.fact(f, fn)}</li>`;
    return `<ul class="ph-spec">${line(T("spec.kbMin", "Smallest file size"), p[a], kbv)}${line(T("spec.kbMax", "Largest file size"), p[b], kbv)}`
      + `${line(T("spec.w", "Width"), p[c], px)}${line(T("spec.h", "Height"), p[d], px)}`
      + `${line(T("spec.fmt", "Format"), p.fmt, v => E((fmtList(v) || []).map(fmtName).join(" / ") || String(v)))}`
      + `${!sig ? line(T("spec.bg", "Background (advice, not checked)"), p.bg, v => E(v)) : ""}`
      + `${p.note ? line(T("spec.note", "Note"), p.note, v => E(v)) : ""}</ul>`;
  }

  // The typed-limit inputs. They stay in the page while typing; only #photo-dyn is redrawn (see patch()).
  function ownForm() {
    const o = st.own;
    const inp = (k, lab, hint) => `<label for="photo-${k.toLowerCase()}">${E(lab)}<input id="photo-${k.toLowerCase()}" data-ph="${k}" type="number" inputmode="decimal" min="1" step="any" value="${E(o[k])}" placeholder="${E(hint)}"></label>`;
    return `<div class="ph-grid">${inp("kbMin", T("in.kbMin", "Smallest KB"), "10")}${inp("kbMax", T("in.kbMax", "Largest KB"), "200")}`
      + `${inp("w", T("in.w", "Width (px)"), T("in.opt", "optional"))}${inp("h", T("in.h", "Height (px)"), T("in.opt", "optional"))}`
      + `<label for="photo-fmt">${E(T("in.fmt", "Format"))}<select id="photo-fmt" data-ph="fmt">`
      + [["jpg", "JPG/JPEG"], ["png", "PNG"], ["jpgpng", T("in.fmt.both", "JPG or PNG")], ["", T("in.fmt.none", "Not stated")]].map(([v, l]) => `<option value="${v}"${o.fmt === v ? " selected" : ""}>${E(l)}</option>`).join("")
      + `</select></label></div>`;
  }

  function outHtml(spec) {
    const o = st.out; if (!o) return "";
    const msg = {
      tooSmall: T("out.small", "This image is too small or too plain to reach {a} KB, even at the best quality. We never pad files with junk to reach a minimum. Try a clearer photo in good light, or a bigger one.", { a: spec.kbMin }),
      tooBig: T("out.big", "Couldn't get it under {b} KB at the allowed pixel size. Try a simpler photo with a plain background.", { b: spec.kbMax }),
      gap: T("out.gap", "The KB range is too narrow to land in with this photo. Try another photo, or check the limits again."),
      aspect: T("out.aspect", "Your photo's shape doesn't match {w} × {h} px. Tick \"Crop to fit\" to cut the edges from the centre, or crop it yourself first.", { w: rangeTxt(spec.w), h: rangeTxt(spec.h) }),
      nojpg: T("out.nojpg", "The notice asks for a format this tool can't make (it makes JPG only). Use a photo app to save it in that format."),
      error: T("out.err", "Something went wrong making the copy. Try again, or try another photo."),
    };
    if (o.status !== "ok") return `<p class="ph-err" role="alert">${E(msg[o.status] || msg.error)}</p>`;
    const info = { bytes: o.bytes, w: o.w, h: o.h, fmt: "jpg" };
    const share = canShareFiles() ? `<button class="btn" type="button" data-dd="photo-share">${E(T("share", "Share / Save to Photos"))}</button>` : "";
    const fixedPx = !!(spec.w && spec.h) && !(inR(o.w, spec.w) && inR(o.h, spec.h));
    return `<div class="ph-out"><p role="status">${E(T("out.ready", "Copy ready: {n} KB, {w} × {h} px, JPG.", { n: kb(o.bytes), w: o.w, h: o.h }))}</p>`
      + `<img src="${E(o.url)}" alt="${E(T("alt.out", "The new copy"))}" class="ph-img">`
      + table(info, spec, T("cap.out", "Your new copy"))
      + (o.cropped ? `<p class="meta">${E(T("out.cropped", "The edges were cut from the centre to fit the shape. Check your face is fully in the picture."))}</p>` : "")
      + (fixedPx ? `<p class="meta">${E(T("out.pxoff", "The pixel size couldn't match exactly. Tick \"Crop to fit\" and make it again."))}</p>` : "")
      + `<div class="ph-row"><a class="btn pri" id="photo-dl" href="${E(o.url)}" download="${E(fileName())}">${E(T("dl", "Download {f}", { f: fileName() }))}</a>${share}</div>`
      + `<p class="meta">${E(T("dl.ios", "On iPhone (app on home screen): if the picture opens instead of saving, press and hold it, then tap Save. In WhatsApp or Instagram's browser, open this site in Chrome or Safari to download."))}</p>`
      + `<p class="meta">${E(T("eye", "Check by eye before you upload: face clear and centred, plain light background, no glare, signature in dark ink. Some notices also want your name and date on the photo; this tool can't add those."))}</p></div>`;
  }

  // Everything that depends on the limits or the image. Redrawn on its own by patch().
  function dyn() {
    const { spec, errs } = curSpec();
    const sig = st.item === "sig";
    let h = "";
    if (st.mode === "own" && errs.length) h += `<p class="ph-err" role="alert">${E(errs.includes("order") ? T("err.order", "The smallest KB is bigger than the largest KB. Check the numbers.") : T("err.num", "Check the numbers: KB 1–10000, pixels 10–10000."))}</p>`;
    if (spec && spec.w && spec.h) h += `<label class="ph-chk" for="photo-crop"><input type="checkbox" id="photo-crop"${st.crop ? " checked" : ""}> ${E(T("crop", "Crop to fit (cut the edges from the centre to match the shape)"))}</label>`;
    if (st.busy === "load") h += `<p class="meta" role="status">${E(T("loading", "Loading photo…"))}</p>`;
    if (st.err) h += `<p class="ph-err" role="alert">${E(st.err)}</p>`;
    if (st.file) {
      h += `<img src="${E(st.origUrl)}" alt="${E(T("alt.orig", "The image you chose"))}" class="ph-img">`;
      h += table(st.file, spec || {}, T("cap.orig", "Your image now"));
      if (!sig && st.hint === "dark") h += `<p class="meta">${E(T("hint.dark", "Hint: the edges look dark. Most notices ask for a plain light or white background."))}</p>`;
      if (spec && spec.bg && !sig) h += `<p class="meta">${E(T("bg", "Background asked for: {b} (we can't check this; look yourself).", { b: spec.bg }))}</p>`;
      const can = !errs.length && hasRules(spec);
      h += `<div class="ph-row"><button class="btn pri" id="photo-make" type="button" data-dd="photo-make"${can && !st.busy ? "" : " disabled"}>${E(st.busy === "make" ? T("working", "Working…") : T("make", "Make a copy that fits"))}</button>`
        + `<button class="btn" id="photo-clear" type="button" data-dd="photo-clear">${E(T("clear", "Clear"))}</button></div>`;
      if (!can) h += `<p class="meta">${E(T("need", "Type at least one limit (KB, pixels or format) to make a copy."))}</p>`;
      h += outHtml(spec || {});
    }
    return h;
  }
  function wireDyn(d) {
    const cr = d.querySelector("#photo-crop");
    if (cr) cr.addEventListener("change", () => { st.crop = cr.checked; dropOut(); patch("#photo-crop"); });
  }
  // Redraw only the results area, so typing and focus in the limit fields are never disturbed.
  function patch(focusSel) {
    if (typeof document === "undefined") return;
    const d = document.getElementById("photo-dyn");
    if (!d) return;
    d.innerHTML = dyn();
    wireDyn(d);
    const errs = curSpec().errs;
    document.querySelectorAll("#view [data-ph]").forEach(el => { if (errs.includes(el.dataset.ph)) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); });
    const f = focusSel && d.querySelector(focusSel);
    if (f && !f.disabled) f.focus({ preventScroll: true });
  }

  function html() {
    hook();
    const ids = examIds();
    if (!st.chosen) st.mode = ids.length ? "exam" : "own"; else if (st.mode === "exam" && !ids.length) st.mode = "own";
    if (st.mode === "exam" && !ids.includes(st.exam)) st.exam = ids[0] || "";
    const { spec } = curSpec();
    const sig = st.item === "sig";
    const btn = (act, v, on, lab) => `<button class="btn${on ? " on" : ""}" type="button" data-dd="${act}" data-v="${v}" aria-pressed="${on}">${E(lab)}</button>`;
    let h = `<style>#view .ph-t{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}#view .ph-t caption{text-align:left;font-weight:600;padding:4px 0}#view .ph-t th,#view .ph-t td{padding:6px 4px;border-bottom:1px solid var(--line,#8883);text-align:left;vertical-align:top;overflow-wrap:anywhere}#view .ph-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:8px 0}#view .ph-grid label,#view .ph-pick label{display:grid;gap:4px;font-size:14px;font-weight:600}#view .ph-grid input,#view .ph-grid select,#view .ph-pick select,#view .ph-pick input{width:100%;min-width:0;box-sizing:border-box}#view .ph-row{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#view .ph-img{display:block;max-width:100%;max-height:220px;height:auto;margin:8px 0;border:1px solid var(--line,#8883)}#view .ph-err{color:var(--bad,#c62828);font-weight:600}#view .ph-spec{padding-left:18px;font-size:14px;overflow-wrap:anywhere}#view .ph-chk{display:flex;gap:8px;align-items:center;min-height:44px}#view .ph-chk input{width:22px;height:22px;min-height:0}#view .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}</style>`;
    h += `<p><b>${E(T("privacy", "🔒 Your photo stays on this phone: it is checked inside your browser, never uploaded or saved, and cleared when you close this or tap Clear."))}</b></p>`;
    h += `<p class="meta">${E(T("intro", "Check your photo or signature against the exam's limits (KB, pixels, format) and make a copy that fits."))}</p>`;
    h += `<div class="ph-row" role="group" aria-label="${E(T("mode.lab", "Where the limits come from"))}">`
      + (ids.length ? btn("photo-mode", "exam", st.mode === "exam", T("mode.exam", "Pick an exam")) : "")
      + btn("photo-mode", "own", st.mode === "own", T("mode.own", "Type the limits from your notice")) + `</div>`;
    if (!ids.length) h += `<p class="meta">${E(T("noexams", "No exam limits are on file yet from official notices. Type the limits from your exam's official notice."))}</p>`;
    h += `<div class="ph-row" role="group" aria-label="${E(T("item.lab", "What are you checking?"))}">`
      + btn("photo-item", "photo", !sig, T("item.photo", "📷 Photo")) + btn("photo-item", "sig", sig, T("item.sig", "✍️ Signature")) + `</div>`;
    if (st.mode === "exam") {
      h += `<div class="ph-pick"><label for="photo-exam">${E(T("exam.lab", "Exam"))}<select id="photo-exam">`
        + ids.map(id => `<option value="${E(id)}"${id === st.exam ? " selected" : ""}>${E(examName(id))}</option>`).join("") + `</select></label></div>`;
      h += specCard();
      if (!hasRules(spec)) h += `<p class="meta">${E(T("noitem", "No confirmed limits for this item yet. Use \"Type the limits from your notice\"."))}</p>`;
    } else h += ownForm();
    h += `<div class="ph-pick"><label for="photo-file">${E(sig ? T("file.sig", "Choose your signature image") : T("file.photo", "Choose your photo"))}<input id="photo-file" type="file" accept="image/*"></label></div>`;
    h += `<div id="photo-dyn">${dyn()}</div>`;
    h += `<p class="meta">${E(T("limits", "Good to know: this tool can't set DPI (portals usually check only KB and pixels). iPhone HEIC photos may not open in some browsers. Your original file is never changed."))}</p>`;
    return h;
  }

  function after(root) {
    const det = root.closest && root.closest("details");
    if (det && !det._phHooked) { det._phHooked = true; det.addEventListener("toggle", () => { if (!det.open && hasData()) { clearAll(); patch(); } }); }
    setTimeout(checkOpen, 0);
    const f = root.querySelector("#photo-file");
    if (f) f.addEventListener("change", () => { const file = f.files && f.files[0]; f.value = ""; onFile(file); });
    const ex = root.querySelector("#photo-exam");
    if (ex) ex.addEventListener("change", () => { st.exam = ex.value; dropOut(); DD.render("#photo-exam"); });
    const d = root.querySelector("#photo-dyn");
    if (d) wireDyn(d);
    root.querySelectorAll("[data-ph]").forEach(el => {
      const k = el.dataset.ph;
      if (!(k in st.own)) return;
      const upd = () => { const v = String(el.value).slice(0, 12); if (v === st.own[k]) return; st.own[k] = v; dropOut(); patch(); };
      el.addEventListener("input", upd);
      el.addEventListener("change", upd);
    });
    patch();   // sets aria-invalid on the limit fields
  }

  DD.on("photo-mode", el => { const v = el.dataset.v; if (v === "exam" || v === "own") { st.mode = v; st.chosen = true; dropOut(); DD.render(); } });
  DD.on("photo-item", el => { const v = el.dataset.v; if (v === "photo" || v === "sig") { st.item = v; dropOut(); DD.render(); } });
  DD.on("photo-make", () => { makeCopy(); });
  DD.on("photo-clear", () => { clearAll(); patch(); const f = typeof document !== "undefined" && document.getElementById("photo-file"); if (f) f.focus(); });
  DD.on("photo-share", () => { shareOut(); });

  DD.section("guide", { id: "photo", group: T("group", "Applying for exams"), title: T("title", "📷 Photo & signature checker"), gated: "photo", order: 30, html, after });


  // Exam limits come from facts-data.js (another module). If it's missing, "Type the limits" still works.
  if (!self.DD_FACTS) Promise.resolve(DD.load && DD.load("mods/facts-data.js")).then(() => { if (self.DD_FACTS) DD.render(); }).catch(() => {});
})();
