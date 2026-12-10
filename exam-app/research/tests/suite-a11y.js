// Deadline Dost: accessibility and speed check. No libraries: runs in the page with plain browser APIs.
// Run in a browser tab on the app (any local server), after a clean reset, at phone width (e.g. 375 or 320 px):
//   window.__A11Y = { theme: "light" | "dark" | "doom" };   // optional, default light
//   fetch("/__suite.js?s=a11y").then(r => r.text()).then(t => (0, eval)(t)).then(r => window.__R = r)
// Returns [{ id, pass, info }]. window.__A11Y_REPORT keeps every problem found, with the element.
// What it checks (WCAG 2.2 AA basics a script can test; a screen reader test by a person is still needed):
//   A1 page language   A2 zoom not blocked   A3 images have alt   A4 every button/link/field has a name
//   A5 form fields have a label   A6 ids are unique   A7 headings don't skip levels   A8 tap targets >= 44 px (24 px floor)
//   A9 text contrast >= 4.5:1 (3:1 for large text)   A10 nothing focusable inside aria-hidden   A11 visible focus style
//   A12 reduced-motion rules   A13 no horizontal scroll   A14 tab order follows no positive tabindex
// Speed: P1 first paint  P2 largest paint  P3 layout shift  P4 bytes on first load  P5 requests  P6 time on slow 4G (estimate)
(async () => {
  const OPT = window.__A11Y || {}, THEME = OPT.theme || "light";
  const R = [], REPORT = {}, sleep = ms => new Promise(r => setTimeout(r, ms));
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const ok = (id, cond, info = "") => R.push({ id, pass: !!cond, info: cond ? "" : String(info).slice(0, 400) });
  const desc = el => { const t = (el.innerText || el.value || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}${t ? ` "${t}"` : ""}`; };
  const visible = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && !el.closest("[hidden],[inert]") && !el.closest("details:not([open]) > :not(summary)"); };

  // ---------- speed: read what the browser measured for this page load (before we start clicking) ----------
  const nav = performance.getEntriesByType("navigation")[0] || {};
  const fcp = (performance.getEntriesByName("first-contentful-paint")[0] || {}).startTime;
  const lcp = await new Promise(res => { let v = 0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) v = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); } catch {} setTimeout(() => res(v), 300); });
  const cls = await new Promise(res => { let v = 0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {} setTimeout(() => res(v), 300); });
  const resLoad = performance.getEntriesByType("resource").filter(e => e.startTime < (nav.loadEventEnd || 5000) + 1500);
  const size = e => e.transferSize || e.encodedBodySize || 0;
  const bytes = size(nav) + resLoad.reduce((s, e) => s + size(e), 0);
  const kb = n => Math.round(n / 1024) + " KB";
  // Slow 4G as Lighthouse models it: ~1.6 Mbit/s down, 150 ms round trip. Files load about 6 at a time.
  const slow4g = bytes * 8 / 1.6e6 + 0.15 * Math.ceil((resLoad.length + 1) / 6) + 0.15;
  REPORT.speed = { fcp: Math.round(fcp || 0), lcp: Math.round(lcp), cls: +cls.toFixed(3), bytes: kb(bytes), requests: resLoad.length + 1,
    slow4g: slow4g.toFixed(1) + " s", files: [size(nav) && ["(page)", kb(size(nav))], ...resLoad.map(e => [e.name.replace(location.origin, ""), kb(size(e))])].filter(Boolean).sort((a, b) => parseInt(b[1]) - parseInt(a[1])).slice(0, 10) };
  ok(`P1 first paint under 1.8 s (${Math.round(fcp || 0)} ms on this computer)`, fcp && fcp < 1800, fcp);
  ok(`P2 largest paint under 2.5 s (${Math.round(lcp)} ms)`, lcp && lcp < 2500, lcp);
  ok(`P3 layout shift under 0.1 (${cls.toFixed(3)})`, cls < 0.1, cls);
  ok(`P4 first load under 500 KB (${kb(bytes)})`, bytes < 500 * 1024, REPORT.speed.files.map(f => f.join(" ")).join(", "));
  ok(`P5 under 25 requests on first load (${resLoad.length + 1})`, resLoad.length + 1 < 25);
  ok(`P6 usable on slow 4G in under 4 s (estimate ${slow4g.toFixed(1)} s)`, slow4g < 4, REPORT.speed.files.map(f => f.join(" ")).join(", "));

  // ---------- page-wide checks ----------
  ok("A1 page language is set", /^[a-z]{2}/.test(document.documentElement.lang), document.documentElement.lang);
  const vp = document.querySelector('meta[name="viewport"]')?.content || "";
  ok("A2 zoom is not blocked", !/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/.test(vp), vp);
  const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].map(r => r.cssText); } catch { return []; } }).join("\n");
  ok("A11 visible keyboard focus style", /:focus-visible\s*\{[^}]*outline:\s*[1-9]/.test(css));
  ok("A12 reduced-motion rules exist", /prefers-reduced-motion/.test(css));

  // ---------- theme ----------
  if (THEME === "light" || THEME === "dark" || THEME === "doom") { localStorage.setItem("ea-theme", JSON.stringify(THEME)); document.documentElement.setAttribute("data-theme", THEME); }
  await sleep(200);

  // ---------- colour contrast ----------
  const parse = c => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] == null ? 1 : p[3]]; };
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const blend = (top, bot) => { const a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a), 1]; };
  // Background behind an element: walk up, mixing see-through layers. Unknown if a picture or gradient is in the way.
  const bgOf = el => { const layers = []; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return null;
      const c = parse(cs.backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; } }
    let base = [255, 255, 255, 1]; const root = parse(getComputedStyle(document.body).backgroundColor) || parse(getComputedStyle(document.documentElement).backgroundColor);
    if (root && root[3] >= 1) base = root; for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base); return base; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  function contrastProblems(root) {
    const out = []; const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim().length > 1 ? 1 : 2 });
    const seen = new Set();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement; if (!el || seen.has(el) || !visible(el) || el.closest('[aria-hidden="true"]')) continue; seen.add(el);
      const cs = getComputedStyle(el); if (parseFloat(cs.opacity) === 0) continue;
      const fg = parse(cs.color), bg = bgOf(el); if (!fg || !bg) continue;
      // Disabled controls are exempt in WCAG.
      if (el.closest("button:disabled,input:disabled,select:disabled,[aria-disabled=true]")) continue;
      const r = ratio(blend(fg, bg), bg), px = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700;
      const need = px >= 24 || (bold && px >= 18.66) ? 3 : 4.5;
      if (r < need - 0.01) out.push(`${desc(el)} ${r.toFixed(2)}:1 (needs ${need})`);
    }
    return out;
  }

  // ---------- checks on one screen ----------
  const nameOf = el => (el.getAttribute("aria-label") || (el.getAttribute("aria-labelledby") || "").split(/\s+/).map(i => document.getElementById(i)?.innerText || "").join(" ")
    || el.innerText || el.value || el.getAttribute("title") || el.getAttribute("alt") || [...el.querySelectorAll("img[alt]")].map(i => i.alt).join(" ") || "").trim();
  const labelOf = el => el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.closest("label") || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) || el.getAttribute("title");
  function checkScreen(name, root) {
    const P = REPORT[name] = {};
    const add = (k, v) => (P[k] = P[k] || []).push(v);
    for (const img of $$("img", root)) if (!img.hasAttribute("alt")) add("A3", desc(img));
    for (const el of $$("button, a[href], [role=button], [role=tab], [role=link], summary", root)) if (visible(el) && !nameOf(el)) add("A4", desc(el));
    for (const el of $$("input:not([type=hidden]), select, textarea", root)) if (visible(el) && !labelOf(el)) add("A5", desc(el));
    const ids = $$("[id]").map(e => e.id), dup = [...new Set(ids.filter((v, i) => ids.indexOf(v) !== i))]; if (dup.length) add("A6", dup.join(", "));
    let last = 0; for (const h of $$("h1,h2,h3,h4,h5,h6", root).filter(visible)) { const l = +h.tagName[1]; if (last && l > last + 1) add("A7", `${desc(h)} h${last}→h${l}`); last = l; }
    for (const el of $$("button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [tabindex]:not([tabindex='-1'])", root)) {
      if (!visible(el)) continue;
      // A checkbox or radio inside a label (or with label[for]) is tapped through its label: measure the bigger of the two.
      const lab = /^(checkbox|radio)$/.test(el.type) && (el.closest("label") || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)));
      const r0 = el.getBoundingClientRect(), rl = lab && lab.getBoundingClientRect(), r = rl && rl.width * rl.height > r0.width * r0.height ? rl : r0;
      // WCAG 2.5.8 inline exception: a link (or link-style button) inside a sentence or table cell of text.
      const inline = (el.tagName === "A" || el.classList.contains("clink")) && /^inline/.test(getComputedStyle(el).display) && el.closest("p,li,td,small,.meta,dd") && !el.closest(".btn,.chip");
      if (inline) continue;
      if (r.width < 24 || r.height < 24) add("A8 (under 24 px)", `${desc(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
      else if (r.width < 44 || r.height < 44) add("A8b (under 44 px)", `${desc(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    for (const c of contrastProblems(root)) add("A9", c);
    for (const h of $$('[aria-hidden="true"]', root)) for (const f of $$("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])", h)) add("A10", desc(f));
    if (document.documentElement.scrollWidth > innerWidth + 1) add("A13", `page ${document.documentElement.scrollWidth}px wide at ${innerWidth}px`);
    for (const el of $$("[tabindex]", root)) if (+el.getAttribute("tabindex") > 0) add("A14", desc(el));
    return P;
  }

  // ---------- walk every tab with everything opened, then one exam page ----------
  const tabs = ["exams", "calendar", "alerts", "careers", "boards", "guide"];
  for (const t of tabs) {
    location.hash = "#" + t; await sleep(t === "boards" || t === "guide" ? 1800 : 700);
    $$("#view details").forEach(d => d.open = true); await sleep(400);
    checkScreen(t, document.querySelector("#view") || document.body);
  }
  checkScreen("header+nav", document.querySelector("header") || document.body);
  location.hash = "#exam/jeemain"; await sleep(1200);
  const sheet = document.querySelector("#sheet") || document.querySelector("#ov");
  if (sheet) { $$("details", sheet).forEach(d => d.open = true); await sleep(900); checkScreen("exam page (JEE Main)", sheet); }
  location.hash = "#exams"; await sleep(300);

  // ---------- one result line per rule ----------
  const rules = [["A3", "images have alt text"], ["A4", "every button and link has a name a screen reader can read"], ["A5", "every form field has a label"],
    ["A6", "ids are unique"], ["A7", "headings don't skip levels"], ["A8 (under 24 px)", "tap targets at least 24 px (WCAG 2.2 AA minimum)"],
    ["A8b (under 44 px)", "tap targets at least 44 px (recommended for phones)"], ["A9", `text contrast at least 4.5:1 (${THEME} theme)`],
    ["A10", "nothing focusable hidden from screen readers"], ["A13", "no sideways scrolling"], ["A14", "no positive tabindex"]];
  for (const [k, label] of rules) {
    const hits = Object.entries(REPORT).filter(([n]) => n !== "speed").flatMap(([n, P]) => (P[k] || []).map(v => `${n}: ${v}`));
    ok(`${k.split(" ")[0]} ${label}${hits.length ? ` (${hits.length})` : ""}`, !hits.length, hits.slice(0, 8).join(" | "));
  }
  window.__A11Y_REPORT = REPORT;
  return R;
})();
