/* Browser smoke test for every module section built in FEATURE-PLAN-2 Phases 0–9 (and anything else registered).
   Run on the QA server. Two modes, each on a fresh page load:
     window.__NEW = "all"   page opened with ?flags=<every gate in DD_KIT.GATES>  → every section must draw, work and be accessible
     window.__NEW = "none"  page opened with ?flags=                              → gated sections must stay hidden
   Results: window.__R = { done, pass, fail, rows, ids }. Downloads, print, share and clipboard are stubbed. */
(async () => {
  const R = window.__R = { done: false, pass: 0, fail: 0, rows: [], ids: {} };
  const MODE = window.__NEW || "all";
  const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch {} await wait(80); } return false; };
  const ok = (id, cond, note = "") => { R.rows.push(`${cond ? "PASS" : "FAIL"} ${id}${note ? " — " + String(note).slice(0, 260) : ""}`); cond ? R.pass++ : R.fail++; };
  // Capture errors: modules log failures with console.error("module", e) and drop the section.
  const errs = [];
  const oErr = console.error; console.error = (...a) => { errs.push(a.map(x => x && x.stack ? x.stack.split("\n").slice(0, 2).join(" ") : String(x)).join(" ")); oErr.apply(console, a); };
  addEventListener("error", e => errs.push("uncaught " + (e.message || e)));
  addEventListener("unhandledrejection", e => errs.push("rejection " + (e.reason && e.reason.message || e.reason)));
  // Stubs: nothing leaves the page, no dialogs.
  window.print = () => { window.__printed = (window.__printed || 0) + 1; };
  const oClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download || /^blob:|^data:/.test(this.href)) { window.__downloads = (window.__downloads || 0) + 1; return; } return oClick.call(this); };
  try { Object.defineProperty(navigator, "share", { value: async () => {}, configurable: true }); } catch {}
  if (navigator.clipboard) navigator.clipboard.writeText = async () => {};
  window.open = () => null;
  window.confirm = () => true; window.alert = () => {};
  const bad = el => { const t = el.innerText || ""; return /\bundefined\b|\bNaN\b|\[object |\$\{|null,|Invalid Date/.test(t) ? (t.match(/.{0,40}(\bundefined\b|\bNaN\b|\[object |\$\{|null,|Invalid Date).{0,40}/) || [""])[0] : ""; };
  const unnamed = root => $$("button, input:not([type=hidden]), select, textarea, a[href]", root).filter(e => e.getClientRects().length).filter(e => {
    if (e.tagName === "BUTTON" || e.tagName === "A") return !(e.textContent.trim() || e.getAttribute("aria-label") || e.getAttribute("title") || e.querySelector("img[alt]"));
    return !(e.labels && e.labels.length || e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || e.getAttribute("title"));
  }).map(e => e.outerHTML.slice(0, 80));
  const dupIds = () => { const seen = {}, d = []; $$("[id]").forEach(e => { if (seen[e.id]) d.push(e.id); seen[e.id] = 1; }); return [...new Set(d)]; };
  const go = async h => { location.hash = h; await wait(250); };
  const guideReady = () => until(() => !/Loading…/.test($("#view").innerText) && $$("#view details.dd-sec").length > 3, 15000);

  try {
    await until(() => window.DD_KIT && window.DD, 8000);
    const gates = Object.keys((window.DD_KIT || {}).GATES || {});
    const flagsNow = JSON.parse(localStorage.getItem("ea-flags") || "[]");
    ok("SETUP kit loaded", gates.length > 50, `${gates.length} gates`);
    if (MODE === "all") ok("SETUP all flags on", gates.every(g => flagsNow.includes(g)), gates.filter(g => !flagsNow.includes(g)).join(","));
    else ok("SETUP no flags", flagsNow.length === 0, flagsNow.join(","));

    // ---------- Guide tab ----------
    await go("#guide"); await guideReady(); await wait(600);
    const gIds = $$("#view details.dd-sec").map(d => d.dataset.ddSec);
    R.ids.guide = gIds;
    ok("G-01 Guide sections drawn", gIds.length > 20, gIds.length + " sections");
    ok("G-02 index chips match sections", $$("#view .dd-idx a").length === gIds.length, $$("#view .dd-idx a").length + " vs " + gIds.length);
    ok("G-03 no duplicate ids on the Guide page", !dupIds().length, dupIds().join(","));
    // Open every section, then check its body.
    for (const d of $$("#view details.dd-sec")) d.open = true;
    await wait(300);
    const emptySecs = [], badText = [], noName = [];
    for (const d of $$("#view details.dd-sec")) {
      const body = d.querySelector(".dd-body"), id = d.dataset.ddSec;
      if (!body || body.innerText.trim().length < 20) emptySecs.push(id);
      const b = bad(body); if (b) badText.push(id + ": " + b);
      const n = unnamed(body); if (n.length) noName.push(id + ": " + n[0]);
    }
    ok("G-04 every Guide section has content", !emptySecs.length, emptySecs.join(","));
    ok("G-05 no undefined / NaN / template text", !badText.length, badText.slice(0, 4).join(" | "));
    ok("G-06 every control has a name or label", !noName.length, noName.slice(0, 4).join(" | "));
    ok("G-07 no module errors while drawing the Guide", !errs.length, errs.slice(0, 3).join(" | "));
    // Headings: each section's own headings must not skip from h2 to h4+.
    const skips = $$("#view details.dd-sec").filter(d => $$("h4,h5,h6", d.querySelector(".dd-body")).length && !$$("h3", d.querySelector(".dd-body")).length).map(d => d.dataset.ddSec);
    ok("G-08 headings don't skip a level", !skips.length, skips.join(","));
    // External links open safely.
    const unsafe = $$("#view .dd-body a[target=_blank]").filter(a => !/noopener/.test(a.rel)).map(a => a.href);
    ok("G-09 new-tab links use rel=noopener", !unsafe.length, unsafe.slice(0, 3).join(" "));
    const http = $$("#view .dd-body a[href^='http:']").map(a => a.href);
    ok("G-10 no plain http links", !http.length, http.slice(0, 3).join(" "));

    // Click every button in every section once (fuzz). Skip ones that open the exam sheet or the chat.
    if (MODE === "all") {
      const e0 = errs.length; let clicked = 0;
      const ids = $$("#view details.dd-sec").map(d => d.dataset.ddSec);
      for (const id of ids) {
        for (let i = 0; i < 40; i++) {
          const sec = $(`#view details.dd-sec[data-dd-sec="${CSS.escape(id)}"]`); if (!sec) break;
          sec.open = true;
          const btns = $$(".dd-body button", sec).filter(b => !b.disabled && b.offsetParent !== null && !b.dataset.open && !b.dataset.chat && !b.dataset.talk);
          if (i >= btns.length) break;
          try { btns[i].click(); clicked++; } catch (e) { errs.push(id + " click " + e.message); }
          await wait(40);
          if ($("#ov").classList.contains("show")) { $("#ov .sheet button, #ovclose, [data-close]")?.click(); history.replaceState(null, "", location.pathname + location.search + "#guide"); }
          if (location.hash !== "#guide" && !location.hash.startsWith("#guide/")) { await go("#guide"); await guideReady(); }
        }
      }
      // Type into every text box, then fire input/change.
      for (const inp of $$("#view .dd-body input:not([type=checkbox]):not([type=radio]):not([type=file]), #view .dd-body textarea")) {
        try { inp.value = inp.type === "date" ? "2027-01-20" : inp.type === "number" ? "42" : inp.type === "time" ? "09:30" : "Test 123"; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) { errs.push("input " + e.message); }
      }
      await wait(400);
      ok("G-11 clicking every button and typing in every box raises no errors", errs.length === e0, `${clicked} clicks; ` + errs.slice(e0, e0 + 4).join(" | "));
      ok("G-12 the page still works after the fuzz", $$("#view details.dd-sec").length > 20 || ($("#view").innerText.length > 200));
      // Nothing sent anywhere: no requests to other sites during the run.
      const ext = performance.getEntriesByType("resource").map(r => r.name).filter(u => !u.startsWith(location.origin) && !/^data:|^blob:/.test(u));
      ok("G-13 no requests to other sites", !ext.length, ext.slice(0, 4).join(" "));
      // Stored keys stay ea-* only.
      const keys = Object.keys(localStorage).filter(k => !k.startsWith("ea-"));
      ok("G-14 only ea-* keys in storage", !keys.length, keys.join(","));
    }

    // ---------- Study tab ----------
    await go("#boards"); await until(() => !/Loading study tools/.test($("#view").innerText) && $$("#view details.dd-sec").length >= 5, 15000); await wait(500);
    const sIds = $$("#view details.dd-sec").map(d => d.dataset.ddSec);
    R.ids.study = sIds;
    for (const d of $$("#view details.dd-sec")) d.open = true;
    await wait(300);
    const sBad = $$("#view details.dd-sec").map(d => [d.dataset.ddSec, bad(d)]).filter(([, b]) => b).map(x => x.join(": "));
    ok("S-01 Study sections drawn", sIds.length >= 5, sIds.join(","));
    ok("S-02 no undefined / NaN text in Study", !sBad.length, sBad.slice(0, 3).join(" | "));
    ok("S-03 every Study control named", !unnamed($("#view")).length, unnamed($("#view")).slice(0, 3).join(" | "));
    ok("S-04 no module errors in Study", !errs.length, errs.slice(0, 3).join(" | "));

    // ---------- Exams tab top + exam sheets ----------
    await go("#exams"); await wait(400);
    R.ids.examsTop = $$("#view [data-dd-id]").map(d => d.dataset.ddId);
    for (const id of ["jeemain", "neet", "cuet", "cbse12", "nid", "clat"]) {
      await go("#exam/" + id); await until(() => $("#ov").classList.contains("show"), 4000); await wait(700);
      const secs = $$("#sheet details[data-dd-sec]");
      secs.forEach(d => d.open = true); await wait(200);
      const b = secs.map(d => [d.dataset.ddSec, bad(d)]).filter(([, x]) => x).map(x => x.join(": "));
      ok(`X-${id} exam sheet sections draw cleanly`, secs.length >= 1 && !b.length, secs.map(d => d.dataset.ddSec).join(",") + (b.length ? " BAD " + b.join(" | ") : ""));
      if (id === "jeemain") R.ids.sheet = secs.map(d => d.dataset.ddSec);
    }
    await go("#exams");
    ok("X-99 no module errors on exam sheets", !errs.length, errs.slice(0, 3).join(" | "));

    // ---------- Gating (mode none) ----------
    if (MODE === "none") {
      const all = JSON.parse(sessionStorage.getItem("__new_all_ids") || "null");
      if (all) {
        const extra = gIds.filter(id => !all.guide.includes(id));
        ok("N-01 no section appears without flags that didn't appear with all flags", !extra.length, extra.join(","));
        ok("N-02 gated sections are hidden without flags", all.guide.length - gIds.length >= 40, `${all.guide.length} with flags, ${gIds.length} without`);
      } else ok("N-00 run mode 'all' first in this tab", false);
    } else sessionStorage.setItem("__new_all_ids", JSON.stringify(R.ids));
  } catch (e) { R.rows.push("ERROR " + (e.stack || e.message)); R.fail++; }
  console.error = oErr;
  R.done = true;
})();
