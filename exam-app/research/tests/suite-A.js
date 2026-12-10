// Deadline Dost: tester A browser suite (core app, new tabs, date kinds, sheet modules, module system, Study, papers, voice, chat).
// Served as /__suite.js by test_server.mjs on port 8801. Set window.__MODE before eval:
//   "main" (default) | "flags" (page opened with ?flags=...) | "flags2" (reload without query) | "flags3" (?flags=<odd input>)
//   "cold" (page opened at /#guide/pg-moving) | "layout" (run at 375 and 320 px)
//   "fallback" / "fallback-all" (module files answered with index.html, as sw.js does offline for files it never cached)
(async () => {
  const MODE = window.__MODE || "main";
  const R = [], sleep = ms => new Promise(r => setTimeout(r, ms));
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ok = (id, cond, info = "") => R.push({ id, pass: !!cond, info: cond ? "" : String(info).slice(0, 300) });
  const hash = async (h, ms = 400) => { location.hash = h; await sleep(ms); };
  const click = async (el, ms = 300) => { el && el.click(); await sleep(ms); };
  const noOverflow = () => document.documentElement.scrollWidth <= innerWidth + 1;
  const until = async (fn, ms = 5000) => { for (let t = 0; t < ms; t += 100) { if (fn()) return true; await sleep(100); } return !!fn(); };
  const esc = () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); return sleep(500); };
  const sheetOpen = () => $("#ov").classList.contains("show");
  const sec = id => $(`#view details[data-dd-sec="${id}"]`), ssec = id => $(`#sheet details[data-dd-sec="${id}"]`);
  const errs = [], cerr = [];
  const onErr = e => errs.push(e.message), onRej = e => errs.push("rejection: " + (e.reason && e.reason.message || e.reason));
  addEventListener("error", onErr); addEventListener("unhandledrejection", onRej);
  const oErr = console.error; console.error = (...a) => { cerr.push(a.map(x => x && x.stack ? x.stack.split("\n")[0] : String(x)).join(" ")); oErr.apply(console, a); };
  const done = () => { console.error = oErr; removeEventListener("error", onErr); removeEventListener("unhandledrejection", onRej); return R; };
  const ask = async q => { const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: [{ role: "user", content: q }] }) }); await r.text(); return (await fetch("/__last")).text(); };
  const DD = self.DD;
  // The app's own variables live in a block scope; read MODS from the served index.html instead.
  const SRC = await (await fetch("/index.html", { cache: "no-store" })).text();
  const MODS = Function("return " + SRC.match(/const MODS = (\{[\s\S]*?\});/)[1])();
  await until(() => DD && self.DD_FACTS && $$("script[src]").some(s => s.getAttribute("src") === "mods/today.js"), 6000); await sleep(300); // boot modules in
  const unfollowAll = async () => { await hash("#exams", 300); for (let i = 0; i < 100; i++) { const b = $('#view .acts [data-follow][aria-pressed="true"]'); if (!b) break; await click(b, 80); } await sleep(200); };

  // =====================================================================================================
  if (MODE === "flags" || MODE === "flags2" || MODE === "flags3") {
    const want = ["planb", "money", "calm", "photo", "quiz"];
    const saved = JSON.parse(localStorage.getItem("ea-flags") || "null");
    if (MODE === "flags3") {
      ok("TA-FL10 odd ?flags input: only valid names saved", JSON.stringify(saved) === '["ok-1"]', JSON.stringify(saved));
      await hash("#guide", 400); await until(() => sec("ap-mistakes"));
      ok("TA-FL11 odd flags: gated sections hidden again", !sec("calm") && !sec("money-finder") && !sec("gb-recheck"));
      ok("TA-FL12 no script injected through ?flags", !window.__xssf);
      ok("TA-FL13 no uncaught errors (odd flags)", !errs.length, errs.join(" | "));
      return done();
    }
    const n = MODE === "flags" ? "a" : "b";
    ok(`TA-FL01${n} ea-flags saved (${MODE})`, want.every(f => (saved || []).includes(f)), JSON.stringify(saved));
    ok(`TA-FL02${n} DD.flag reports the flags`, want.every(f => DD.flag(f)) && !DD.flag("nope"));
    await hash("#guide", 400);
    const G = ["calm", "money-finder", "photo", "paths-quiz", "gb-recheck", "gb-supp", "gb-improve", "paths-nios"];
    await until(() => G.every(sec), 7000);
    ok(`TA-FL03${n} gated guide sections visible (calm, money, photo, quiz, planb)`, G.every(sec), G.filter(i => !sec(i)).join(","));
    ok(`TA-FL04${n} gated sections listed in the index chips`, !!$('#view .dd-idx a[href="#guide/money-finder"]') && !!$('#view .dd-idx a[href="#guide/gb-recheck"]'));
    ok(`TA-FL05${n} predictor and mock stay hidden (their flags are off)`, !$('[data-dd-sec="pred"]') && !$('[data-dd-sec="mock"]'));
    if (MODE === "flags") {
      ok("TA-FL09 money data downloaded only now (flag on)", !!self.DD_MONEY || performance.getEntriesByType("resource").some(r => /money-data\.js/.test(r.name)));
      const d = sec("money-finder"); d.open = true; await sleep(300);
      const b = d.querySelector('[data-dd="money-ans"][data-v]');
      if (b) { await click(b, 400); ok("TA-FL14 scholarship-finder answer (button with data-v) keeps you on the Guide tab", location.hash.startsWith("#guide") && DD.view() === "guide", location.hash); }
      else ok("TA-FL14 scholarship-finder answer button found", false, sec("money-finder")?.innerText.slice(0, 120));
      const p = sec("photo"); p.open = true; await sleep(300);
      const pb = p.querySelector("[data-dd][data-v]");
      if (pb) { await click(pb, 300); ok("TA-FL15 photo-checker button with data-v keeps you on the Guide tab", DD.view() === "guide", location.hash); }
      else ok("TA-FL15 photo-checker data-v button (none on first screen: skipped)", true);
      await hash("#guide/gb-supp", 800);
      ok("TA-FL16 #guide/gb-supp opens the gated section when the flag is on", !!sec("gb-supp")?.open, location.hash);
    }
    ok(`TA-FL17${n} no uncaught errors`, !errs.length, errs.join(" | "));
    ok(`TA-FL18${n} no module errors logged`, !cerr.length, cerr.join(" | "));
    return done();
  }

  // =====================================================================================================
  if (MODE === "cold") {
    await until(() => sec("pg-moving"), 6000); await sleep(800);
    const d = sec("pg-moving"), r = d && d.getBoundingClientRect();
    ok("TA-GD20 cold load of #guide/pg-moving: section exists and is open", !!d && d.open, location.hash);
    ok("TA-GD21 cold load of #guide/pg-moving: section scrolled into view", !!r && r.top < innerHeight && r.bottom > 0, r && `top ${Math.round(r.top)}, viewport ${innerHeight}, scrollY ${scrollY}`);
    ok("TA-GD22 cold load: Guide tab marked current", $('.tab[data-v="guide"]').getAttribute("aria-current") === "true");
    return done();
  }

  // =====================================================================================================
  if (MODE === "fallback") {
    const oAppend = document.head.appendChild.bind(document.head);
    document.head.appendChild = n => { if (n.tagName === "SCRIPT" && /\/mods\/(docs|eligibility)\.js/.test(n.src)) n.src = "/index.html?as-module"; return oAppend(n); };
    await hash("#guide", 400); await sleep(3000);
    document.head.appendChild = oAppend;
    ok("TA-OF05 Guide with two module files answered by index.html: the other guides still show", !!sec("ap-mistakes"), $("#view").innerText.slice(0, 160));
    ok("TA-OF06 the missing modules' guides are absent; the page keeps working", !sec("docs-checklist") && !sec("elig") && !!$(".tab[data-v=guide]"));
    return done();
  }
  if (MODE === "fallback-all" || MODE === "fail-404") {
    // fallback-all: every Guide-only module answered by index.html (what sw.js:41 returns offline for a file it never cached)
    // fail-404: every Guide-only module fails to download (script error event), e.g. no network and no service worker
    const tag = MODE === "fallback-all" ? "a" : "b", to = MODE === "fallback-all" ? "/index.html?as-module" : "/mods/__missing__.js";
    const oAppend = document.head.appendChild.bind(document.head);
    document.head.appendChild = n => { if (n.tagName === "SCRIPT" && /\/mods\//.test(n.src) && !/(kit|facts-data|apply|exam-tools|paths-guide|today)\.js/.test(n.src)) n.src = to; return oAppend(n); };
    await hash("#guide", 400); await sleep(3500);
    document.head.appendChild = oAppend;
    const t = $("#view").innerText;
    ok(`TA-OF07${tag} Guide modules could not load (${MODE}): the tab says some guides are missing`, /Couldn't load/.test(t), "no message; sections shown: " + $$("#view details.dd-sec").map(d => d.dataset.ddSec).length);
    await hash("#exams", 300); await hash("#guide", 3500);
    ok(`TA-OF08${tag} opening the Guide tab again (files reachable now) loads the missing guides`, !!sec("docs-checklist"), "still missing docs-checklist; sections: " + $$("#view details.dd-sec").map(d => d.dataset.ddSec).length);
    return done();
  }

  // =====================================================================================================
  if (MODE === "layout") {
    const W = innerWidth, small = [], over = [];
    const tap = (scope, sel, label) => { for (const el of $$(scope + " " + sel)) { const r = el.getBoundingClientRect(); if (r.width && r.height && (r.height < 44 || r.width < 44)) small.push(`${label}:${(el.innerText || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 24)} ${Math.round(r.width)}x${Math.round(r.height)}`); } };
    const chk = l => { if (!noOverflow()) over.push(`${l} ${document.documentElement.scrollWidth}`); };
    tap("", ".tab[data-v]:not([hidden])", "tab");
    { const hs = []; for (const el of $$("header button:not([hidden])")) { const r = el.getBoundingClientRect(); if (r.width && (r.width < 44 || r.height < 44)) hs.push(`${el.id || el.innerText.trim()} ${Math.round(r.width)}x${Math.round(r.height)}`); }
      ok(`TA-LY05 @${W}: header buttons (theme, text size) at least 44 px`, !hs.length, hs.join(" | ")); }
    ok(`TA-LY01 @${W}: 6 visible tabs fit, no overflow`, $$(".tab[data-v]").filter(t => !t.hidden).length === 6 && noOverflow(), document.documentElement.scrollWidth);
    for (const h of ["#exams", "#calendar", "#alerts", "#careers", "#boards", "#guide"]) { await hash(h, h === "#guide" || h === "#boards" ? 2500 : 900); chk(h); }
    await hash("#guide", 300); await until(() => sec("ap-mistakes"));
    $$("#view details.dd-sec").forEach(d => d.open = true); await sleep(600); chk("guide all open");
    tap("#view", ".dd-idx .chip", "guide-chip"); tap("#view", "details.dd-sec > summary", "guide-summary"); tap("#view", ".dd-body button", "guide-btn");
    await hash("#boards", 1500); $$("#view details.dd-sec").forEach(d => d.open = true); await sleep(800); chk("study all open"); tap("#view", ".dd-body button", "study-btn"); tap("#view", "details.dd-sec > summary", "study-summary");
    for (const id of ["jeemain", "nid", "cbse12", "uceed"]) {
      await hash("#exam/" + id, 900); $$("#sheet details").forEach(d => d.open = true); await sleep(1000);
      if ($("#sheet").scrollWidth > $("#sheet").clientWidth + 1) over.push(`sheet ${id} ${$("#sheet").scrollWidth}/${$("#sheet").clientWidth}`); chk("sheet " + id);
      if (id === "jeemain") { tap("#sheet", "details.dd-s > summary", "sheet-summary"); tap("#sheet", ".dd-body button", "sheet-btn"); }
    }
    await esc(); await hash("#exams", 400);
    ok(`TA-LY02 @${W}: no horizontal overflow on tabs, open guides, Study, sheets`, !over.length, over.join(" | "));
    ok(`TA-LY03 @${W}: tap targets at least 44 px (tabs, guide chips and summaries, module buttons)`, !small.length, `${small.length}: ` + [...new Set(small)].slice(0, 14).join(" | "));
    ok(`TA-LY04 @${W}: no uncaught errors`, !errs.length, errs.join(" | "));
    return done();
  }

  // =====================================================================================================
  // MAIN
  // ---------- NV: tabs and navigation ----------
  await hash("#exams", 600);
  const tabs = $$(".tab[data-v]");
  const vis = tabs.filter(t => !t.hidden).map(t => t.dataset.v);
  ok("TA-NV01 six tabs in order: Exams, Calendar, Alerts, Careers, Study, Guide", vis.join() === "exams,calendar,alerts,careers,boards,guide", vis.join());
  const st = $('.tab[data-v="boards"]'), gt = $('.tab[data-v="guide"]');
  ok("TA-NV02 Boards tab renamed 📚 Study", /📚/.test(st.innerText) && /Study/.test(st.innerText) && !/Boards/.test(st.innerText), st.innerText);
  ok("TA-NV03 new 🧭 Guide tab", /🧭/.test(gt.innerText) && /Guide/.test(gt.innerText), gt.innerText);
  ok("TA-NV04 tabs are real buttons (keyboard reachable)", tabs.every(t => t.tagName === "BUTTON" && t.tabIndex >= 0));
  ok("TA-NV00 Guide modules not loaded before the Guide tab opens", !$$("script[src]").some(s => s.getAttribute("src") === "mods/docs.js"));
  await click(gt, 400);
  ok("TA-NV05 tapping Guide: hash #guide, aria-current on Guide only", location.hash === "#guide" && gt.getAttribute("aria-current") === "true" && tabs.filter(t => t.getAttribute("aria-current") === "true").length === 1, location.hash);
  ok("TA-NV06 Guide modules load on first open", await until(() => !!sec("docs-checklist"), 6000), $("#view").innerText.slice(0, 120));
  await hash("#boards", 1200);
  ok("TA-NV07 old route #boards still opens Study", st.getAttribute("aria-current") === "true" && /Class 12 board papers/.test($("#view").innerText), location.hash);
  await hash("#study", 400);
  ok("TA-NV08 unknown route #study falls back to Exams without errors", location.hash === "#exams" && $('.tab[data-v="exams"]').getAttribute("aria-current") === "true", location.hash);
  await hash("#guide", 300); await hash("#careers", 700);
  history.back(); await sleep(700);
  ok("TA-NV09 Back returns to the previous tab (Guide)", location.hash === "#guide" && DD.view() === "guide", location.hash);
  history.forward(); await sleep(700);
  ok("TA-NV10 Forward goes to Careers again", location.hash === "#careers" && DD.view() === "careers", location.hash);
  gt.focus(); await click(gt, 300);
  ok("TA-NV11 focus stays on the tab after switching", document.activeElement === gt, document.activeElement?.outerHTML.slice(0, 80));
  ok("TA-NV12 focused tab has a visible outline (:focus-visible rule, 2px+)", (() => { const cs = getComputedStyle(gt); return !gt.matches(":focus-visible") || (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2); })(), getComputedStyle(gt).outline);

  // ---------- GD: Guide tab ----------
  await hash("#guide", 500); await until(() => sec("docs-checklist"), 5000);
  const ids = $$("#view details.dd-sec").map(d => d.dataset.ddSec);
  ok("TA-GD01 Guide shows heading, intro and one index chip per section", /Guide/.test($("#view h2.sec")?.innerText || "") && $$("#view .dd-idx a.chip").length === ids.length && ids.length >= 20, `${ids.length} sections, ${$$("#view .dd-idx a.chip").length} chips`);
  ok("TA-GD02 groups shown as headings", $$("#view h3.dd-grp").length >= 4, $$("#view h3.dd-grp").map(h => h.innerText).join(","));
  ok("TA-GD03 open board guides shown: gb-papers, gb-practicals, gb-internal, gb-examday, gb-results", ["gb-papers", "gb-practicals", "gb-internal", "gb-examday", "gb-results"].every(sec));
  const GATED = ["calm", "photo", "paths-quiz", "money-finder", "money-loan", "money-cost", "gb-recheck", "gb-supp", "gb-improve", "paths-nios", "paths-drop"];
  ok("TA-GD04 no flags: every gated section absent (sections and chips)", GATED.every(i => !sec(i) && !$(`#view .dd-idx a[href="#guide/${i}"]`)), GATED.filter(i => sec(i)).join(","));
  ok("TA-GD05 no flags: money data never downloaded", !self.DD_MONEY && !performance.getEntriesByType("resource").some(r => /money-data\.js/.test(r.name)));
  ok("TA-GD06 every section starts closed", $$("#view details.dd-sec[open]").length === 0, $$("#view details.dd-sec[open]").map(d => d.dataset.ddSec).join(","));
  ok("TA-GD07 every guide link is https, new tab, noopener", $$("#view .dd-body a[href^='http']").every(a => a.href.startsWith("https://") && a.target === "_blank" && /noopener/.test(a.rel)), $$("#view .dd-body a[href^='http']").filter(a => !a.href.startsWith("https://") || a.target !== "_blank").map(a => a.href).slice(0, 3).join(" "));
  await click($('#view .dd-idx a[href="#guide/ap-category"]'), 800);
  ok("TA-GD08 index chip opens its section (#guide/ap-category) and scrolls to it", location.hash === "#guide/ap-category" && sec("ap-category")?.open && sec("ap-category").getBoundingClientRect().top < innerHeight, location.hash);
  await hash("#guide/gb-recheck", 600);
  ok("TA-GD09 deep link to a gated section without its flag: Guide shows, nothing breaks", DD.view() === "guide" && !sec("gb-recheck") && !!sec("ap-mistakes"), location.hash);
  await hash("#guide/NOT_VALID!!", 500);
  ok("TA-GD10 malformed #guide/<sub> falls back to the plain Guide", location.hash === "#guide" && DD.view() === "guide", location.hash);
  await hash("#guide/" + "a".repeat(60), 500);
  ok("TA-GD11 very long #guide/<sub> ignored", location.hash === "#guide", location.hash);
  await hash("#guide", 300);
  sec("ap-city").open = true; sec("gb-papers").open = true; await sleep(100);
  DD.render(); await sleep(200);
  ok("TA-GD12 open guide sections stay open after DD.render()", sec("ap-city")?.open && sec("gb-papers")?.open);
  await hash("#guide/ap-proof", 500); sec("ap-proof").open = false; await sleep(100); DD.render(); await sleep(200);
  ok("TA-GD13 a deep-linked section closed by hand stays closed after a redraw", sec("ap-proof") && !sec("ap-proof").open, "reopened after DD.render()");
  await hash("#guide", 300);
  const dc = sec("docs-checklist"); dc.open = true; await sleep(150);
  const tick = dc.querySelector("[data-dd]");
  if (tick) { const before = localStorage.getItem("ea-docs"); await click(tick, 300);
    ok("TA-MS10 [data-dd] action runs (documents checklist tick saves ea-docs on the phone, section stays open)", localStorage.getItem("ea-docs") !== before && sec("docs-checklist")?.open, localStorage.getItem("ea-docs")); }
  else ok("TA-MS10 documents checklist has a [data-dd] button", false);
  localStorage.setItem("ea-lang", '"hi"'); DD.render(); await sleep(200);
  ok("TA-GD14 ea-lang=hi: Guide still renders (English fallback), no raw string keys", !!sec("ap-mistakes") && !/\bguide\.title\b|\bap\.g\.|\btools\.[a-z]/.test($("#view").innerText), $("#view").innerText.slice(0, 120));
  localStorage.removeItem("ea-lang"); DD.render(); await sleep(150);
  ok("TA-GD15 no overflow on Guide", noOverflow(), document.documentElement.scrollWidth);
  { const c = $$("#view .dd-idx a").map(a => a.getAttribute("href").slice(7)), s = $$("#view details.dd-sec").map(d => d.dataset.ddSec), i = c.findIndex((x, k) => x !== s[k]);
    ok("TA-GD16 index chips follow the same order (and groups) as the sections below", i < 0, `first difference at chip ${i + 1}: chip ${c[i]} vs section ${s[i]}`); }

  // ---------- MS: module system ----------
  ok("TA-MS01 self.DD is frozen, version 1", Object.isFrozen(DD) && DD.v === 1);
  try { DD.toast = null; DD.zz = 1; } catch {}
  ok("TA-MS02 DD cannot be changed", typeof DD.toast === "function" && DD.zz === undefined);
  DD.set("bad key", 1); DD.set("ea-" + "x".repeat(40), 1); DD.set("ea-qa-test", { a: 1 });
  ok("TA-MS03 DD.set/get accept only ea-* keys", localStorage.getItem("bad key") === null && !Object.keys(localStorage).some(k => k.length > 33) && DD.get("ea-qa-test", 0).a === 1 && DD.get("nope", 7) === 7);
  localStorage.removeItem("ea-qa-test");
  await hash("#guide", 400);
  const nSec = $$("#view details.dd-sec").length, logged = cerr.length;
  DD.section("guide", { id: "Bad Id", title: "QA bad", html: () => "x" }); DD.section("guide", { id: "ap-city", title: "QA dup", html: () => "dup" }); DD.section("nowhere", { id: "qa-x", title: "QA nowhere", html: () => "x" });
  DD.render(); await sleep(200);
  ok("TA-MS04 DD.section rejects bad ids, unknown areas and duplicate ids", $$("#view details.dd-sec").length === nSec && !/QA (bad|dup|nowhere)/.test($("#view").innerText), $$("#view details.dd-sec").length + " vs " + nSec);
  cerr.length = logged; // those rejections log on purpose
  let hijack = 0; DD.on("docs-tick", () => { hijack++; });
  { const d = sec("docs-checklist"); d.open = true; await sleep(100); const b = d.querySelector('[data-dd="docs-tick"]'); const v0 = localStorage.getItem("ea-docs"); await click(b, 300);
    ok("TA-MS05 DD.on ignores a second handler for an existing action", hijack === 0 && localStorage.getItem("ea-docs") !== v0, "second handler ran: " + hijack); }
  ok("TA-MS06 boot modules loaded after first paint", MODS.boot.every(s => $$("script[src]").some(x => x.getAttribute("src") === s)) && !!self.DD_FACTS);
  ok("TA-MS07 every Guide module file loaded by the Guide tab", MODS.guide.every(s => $$("script[src]").some(x => x.getAttribute("src") === s)));
  ok("TA-MS08 sw.js VERSION is set and precaches every boot module", await (async () => { const t = await (await fetch("sw.js", { cache: "no-store" })).text(); return /VERSION = "ea-v\d+"/.test(t) && MODS.boot.every(s => t.includes(`"${s}"`)); })());
  ok("TA-MS09 every file in sw.js SHELL is served (one missing file would fail the whole install)", await (async () => {
    const t = await (await fetch("sw.js", { cache: "no-store" })).text(); const list = JSON.parse(t.match(/const SHELL = (\[[\s\S]*?\]);/)[1]);
    const r = await Promise.all(list.map(u => fetch(u, { cache: "no-store" }).then(x => x.ok ? "" : u + " " + x.status))); window.__shellBad = r.filter(Boolean); return !window.__shellBad.length; })(), String(window.__shellBad));

  // ---------- EX: Exams tab, date kinds, top countdown ----------
  await unfollowAll();
  const KL = { corr2: "Correction window", admit: "Admit card", akey: "Answer key", result: "Result", recheck: "Re-check window", supp: "Supplementary exam", counsel: "Counselling round", schol: "Scholarship", notice: "Notice", form: "Form", exam1: "Exam" };
  ok("TA-EX01 DD.kindLabel names every date kind", Object.entries(KL).every(([k, v]) => DD.kindLabel(k) === v), Object.entries(KL).filter(([k, v]) => DD.kindLabel(k) !== v).map(([k]) => k + "=" + DD.kindLabel(k)).join(","));
  const ffirst = DD.upcoming(null).filter(({ e }) => /^(form|exam)/.test(e.k))[0];
  ok("TA-EX02 top countdown (no follows) shows the soonest form/exam date", !!ffirst && $("#ticket").innerText.includes(ffirst.x.n) && /across all exams/.test($("#ticket").innerText), ffirst && ffirst.x.n + " | " + $("#ticket").innerText.slice(0, 120));
  ok("TA-EX03 top countdown never names an admit card, result, answer key, correction or re-check", !/admit card|result|answer key|correction|re-check/i.test($("#ticket .what")?.innerText || ""), $("#ticket .what")?.innerText);
  ok("TA-EX04 the 'next 3' list under the countdown has only form/exam rows", $$("#ticket .next3 li").length === 3 && $$("#ticket .next3 li").every(li => /form (opens|closes)|exam/i.test(li.innerText)), $$("#ticket .next3 li").map(l => l.innerText).join(" / "));
  await click($('#view [data-follow="nid"]'), 400);
  const tk = $("#ticket").innerText, nidEx = DD.events(DD.byId.nid).find(e => e.k === "exam");
  ok("TA-EX05 following only NID: countdown is the DAT Prelims exam (20 Dec), not today's admit card", /Next deadline in your exams/.test(tk) && /NID DAT: exam/.test(tk) && new RegExp(`\\b${DD.days(nidEx.a)} days\\b`).test(tk) && !/^Today/.test($("#ticket .big").innerText), tk.slice(0, 160));
  const nidCard = $('#view [data-follow="nid"]').closest(".card");
  ok("TA-EX06 NID card shows its next date (admit card today) with its label", /Admit card today/.test(nidCard.innerText) && /Admit card: DAT Prelims admit card/.test(nidCard.innerText), nidCard.innerText.slice(0, 200));
  ok("TA-EX07 NID card: an admit card today is not marked urgent (only deadlines are)", !nidCard.querySelector(".cd.u"), nidCard.querySelector(".cd")?.className);
  await hash("#exam/nid", 700);
  const dateRows = () => [...$("#sheet table").tBodies[0].rows];
  const rows = dateRows().map(tr => [...tr.cells].map(c => c.innerText.trim()));
  const lab = rows.map(r => r[0]);
  ok("TA-EX08 NID sheet lists Form, Admit card, Exam, Correction window, Result, Re-check window", ["Form", "Admit card", "Exam", "Correction window", "Result", "Re-check window"].every(l => lab.includes(l)), lab.join(","));
  ok("TA-EX09 every NID date row shows ✓ Official", rows.length >= 6 && rows.every(r => /Official/.test(r[2])), rows.map(r => r[2]).join(","));
  ok("TA-EX10 sheet says 'Dates checked on 10 Dec 2026'", /Dates checked on 10 Dec 2026/.test($("#sheet").innerText));
  const nsrc = [...new Set(DD.byId.nid.ev.map(e => e[5]).filter(Boolean))];
  ok("TA-EX11 the Dates table links the source document of its official rows", nsrc.length > 0 && nsrc.every(u => [...$("#sheet table").querySelectorAll("a")].some(a => a.href === u)), `${$("#sheet table").querySelectorAll("a").length} links in the Dates table; data.js has ${nsrc.length} source URL(s)`);
  await hash("#exam/jeemain", 700);
  const jr = dateRows().map(tr => [...tr.cells].map(c => c.innerText.trim()));
  ok("TA-EX12 JEE Main: 7 rows; Session 1 Official, Session 2 Reported", jr.length === 7 && jr.filter(r => /Session 1/.test(r[1])).every(r => /Official/.test(r[2])) && jr.filter(r => /Session 2/.test(r[1])).every(r => /Reported/.test(r[2])), JSON.stringify(jr.map(r => [r[0], r[2]])));
  ok("TA-EX13 JEE Main correction window and two admit cards labelled", jr.some(r => r[0] === "Correction window" && /8–10 Feb 2027/.test(r[1])) && jr.filter(r => r[0] === "Admit card").length === 2);
  await hash("#exam/viteee", 700);
  const vt = dateRows().filter(tr => /tentative/.test(tr.innerText));
  ok("TA-EX14 VITEEE: form Official; admit card and exam say tentative and are Reported", /20 Oct 2026 – 31 Mar 2027[\s\S]*Official/.test($("#sheet table").innerText) && vt.length === 2 && vt.every(tr => /Reported/.test(tr.innerText)), $("#sheet table").innerText);
  await hash("#exam/cafnd", 700);
  ok("TA-EX15 CA Foundation Jan sitting 3, 5, 7 and 9 Jan 2027, Official", /3, 5, 7 and 9 Jan 2027[\s\S]*Official/.test($("#sheet table").innerText), $("#sheet table").innerText.slice(0, 120));
  await hash("#exam/nift", 700);
  ok("TA-EX16 NIFT: exam 10 Jan 2027 and admit card 4 Jan 2027, Official; old Feb row gone", /10 Jan 2027/.test($("#sheet table").innerText) && /4 Jan 2027/.test($("#sheet table").innerText) && !/Feb 2027/.test($("#sheet table").innerText));
  await esc();
  await hash("#calendar", 600);
  ok("TA-EX17 Calendar lists new kinds with their labels (admit card, correction window, result)", /admit card/i.test($("#view").innerText) && /correction window/i.test($("#view").innerText) && /result/i.test($("#view").innerText), $("#view").innerText.slice(0, 200));
  ok("TA-EX18 no overflow on Calendar", noOverflow());
  await hash("#exams", 400);
  await click($('#view [data-follow="nid"]'), 300); // unfollow

  // ---------- SH: exam sheet module sections ----------
  await hash("#exam/jeemain", 800);
  let ab = ssec("apply-before");
  ok("TA-SH01 JEE Main has '📝 Before you apply', closed at first", !!ab && !ab.open && /Before you apply/.test(ab.querySelector("summary").innerText));
  ab.open = true; await sleep(150);
  const abt = ab.innerText;
  ok("TA-SH02 Before you apply: official site link, 'Have ready', 'Common mistakes'", /Have ready/.test(abt) && /Common mistakes/.test(abt) && !!ab.querySelector('a[href="https://jeemain.nta.nic.in"]'), abt.slice(0, 160));
  ok("TA-SH03 JEE Main 'Before you apply' shows the Application fee: General ₹1,000, ✓ Official, Source", /Application fee/.test(abt) && /General:\s*₹1,000\s*✓ Official/.test(abt) && !!ab.querySelector('a[href^="https://cdnbbsr.s3waas.gov.in"]'), "headings: " + [...ab.querySelectorAll("h4")].map(h => h.innerText).join(", "));
  ok("TA-SH04 NTA exam: official NTA practice tests link", !!ab.querySelector('a[href="https://nta.ac.in/Quiz"]'));
  ok("TA-SH05 photo/signature and marking labels are words, not data keys (kbMin, sigKbMax, fmt, correct…)", !/^(kbMin|kbMax|sigKbMin|sigKbMax|sigW|sigH|minPct|ageMin|ageMax|fmt|bg|correct|wrong|unanswered|text): /m.test(abt), (abt.match(/^(kbMin|kbMax|sigKbMin|sigKbMax|fmt|bg|correct|wrong|text): .{0,20}/gm) || []).join(" | "));
  ok("TA-SH06 Before you apply links to 3 guides", $$('#sheet [data-dd-sec="apply-before"] a[href^="#guide/"]').length === 3);
  const tm = ssec("tools-marking"); tm.open = true; await sleep(150);
  ok("TA-SH07 '✍️ Marking & fees': marking scheme and fee table", /Marking scheme/.test(tm.innerText) && /Application fee/.test(tm.innerText) && !!tm.querySelector("table"), tm.innerText.slice(0, 160));
  const tw = ssec("tools-weight"); tw.open = true;
  ok("TA-SH08 '📊 Where the marks come from' loads JEE Main chapter bars", await until(() => tw.querySelectorAll(".bars li").length > 3, 4000), tw.innerText.slice(0, 120));
  const pb = ssec("planb"); pb.open = true; await sleep(150);
  const pbBtns = $$('#sheet [data-dd-sec="planb"] [data-dd="planb-open"]');
  ok("TA-SH09 'If not this…' lists other related exams", !!pb && pbBtns.length >= 2 && pbBtns.every(b => b.dataset.id !== "jeemain" && DD.byId[b.dataset.id]), pbBtns.map(b => b.dataset.id).join(","));
  ok("TA-SH10 module sections come before Careers in the sheet", (() => { const all = $$("#sheet details"); return all.indexOf(ssec("apply-before")) >= 0 && all.indexOf($("#sheet details.car")) > all.indexOf(ssec("apply-before")); })());
  $$("#sheet details").forEach(d => d.open = false); await sleep(50);
  ssec("tools-marking").open = true; await sleep(50);
  await click($('#sheet [data-follow="jeemain"]'), 600);
  ok("TA-SH11 an open module section survives a redraw (Follow in the sheet)", ssec("tools-marking")?.open && !ssec("apply-before")?.open, `marking ${ssec("tools-marking")?.open}, before-you-apply ${ssec("apply-before")?.open}`);
  $$("#sheet details").forEach(d => d.open = false); await sleep(50);
  const sylOf = () => [...$$("#sheet details.syl")].find(d => /Syllabus/.test(d.querySelector("summary")?.innerText || ""));
  sylOf().open = true; await sleep(50);
  await click($('#sheet [data-follow="jeemain"]'), 600);
  ok("TA-SH12 an open Syllabus survives a redraw, and no other section opens instead", sylOf()?.open && !ssec("apply-before")?.open, `syllabus ${sylOf()?.open}, before-you-apply ${ssec("apply-before")?.open}`);
  // Same on an exam with no past-papers bars inside its sheet (NEET): the first ".syl" in the sheet is then a module section
  await hash("#exam/neet", 700); $$("#sheet details").forEach(d => d.open = false); await sleep(50);
  sylOf().open = true; await sleep(50);
  await click($('#sheet [data-follow="neet"]'), 600);
  ok("TA-SH12b NEET: open Syllabus survives Follow, and 'Before you apply' does not open instead", sylOf()?.open && !ssec("apply-before")?.open, `syllabus ${sylOf()?.open}, before-you-apply ${ssec("apply-before")?.open}`);
  await click($('#sheet [data-follow="neet"]'), 600); // unfollow
  await hash("#exam/jeemain", 700);
  ssec("apply-before").open = true; await sleep(50);
  await click($('#sheet [data-dd-sec="apply-before"] a[href="#guide/ap-mistakes"]'), 1500);
  ok("TA-SH13 'Full guide: form mistakes' closes the sheet and opens that guide", !sheetOpen() && DD.view() === "guide" && !!sec("ap-mistakes")?.open, location.hash);
  await hash("#exams", 300);
  await hash("#exam/jeemain", 700); ssec("planb").open = true; await sleep(100);
  const other = $('#sheet [data-dd="planb-open"]'), oid = other?.dataset.id;
  await click(other, 800);
  ok("TA-SH14 tapping an 'If not this…' exam opens that exam's sheet", sheetOpen() && $("#ovt").innerText === DD.byId[oid]?.n, $("#ovt")?.innerText);
  await hash("#exam/cbse12", 700);
  ok("TA-SH15 board exam: no 'Before you apply'", !ssec("apply-before"));
  const cw = ssec("tools-weight"); cw.open = true;
  ok("TA-SH16 board exam weightage: 11 subject chips and Physics bars", await until(() => cw.querySelectorAll('[data-dd="tools-wsub"]').length === 11 && cw.querySelectorAll(".bars li").length > 2, 4000));
  await click(cw.querySelector('[data-dd="tools-wsub"][data-sub="chemistry"]'), 300);
  ok("TA-SH17 picking Chemistry loads its unit bars in place", await until(() => ssec("tools-weight")?.querySelector('[data-sub="chemistry"][aria-pressed="true"]') && ssec("tools-weight").querySelectorAll(".bars li").length > 2, 4000), ssec("tools-weight")?.innerText.slice(0, 120));
  { let pick = null; for (const [id, F] of Object.entries(self.DD_FACTS || {})) { const f = F.fee && F.fee.gen; if (DD.byId[id] && f && f.st !== "o" && typeof f.v === "number" && f.v >= 100) { pick = [id, f.v]; break; } }
    if (pick) { await hash("#exam/" + pick[0], 700); const a = ssec("apply-before"); a.open = true; await sleep(100);
      const n = pick[1].toLocaleString("en-IN");
      ok(`TA-SH18 ${pick[0]}: a fee that is not Official (₹${n}) is not shown as a number`, !a.innerText.includes(n) && /Not confirmed yet/.test(a.innerText), a.innerText.match(/General.{0,80}/)?.[0]); }
    else ok("TA-SH18 (no non-official fee with a value in DD_FACTS: nothing to hide)", true); }
  { const bad = [];
    for (const x of DD.exams) {
      await hash("#exam/" + x.id, 180);
      if (!sheetOpen()) { bad.push(x.id + " not open"); continue; }
      const t = [...$$("#sheet details.dd-s")].map(d => d.innerHTML).join("");
      if (/\bundefined\b|\bNaN\b|\[object Object\]/.test(t.replace(/<[^>]+>/g, " "))) bad.push(x.id + " undefined/NaN");
      if (x.c !== "brd" && !ssec("apply-before")) bad.push(x.id + " no before-you-apply");
    }
    ok("TA-SH19 all 88 sheets: module sections render, no undefined/NaN, Before you apply on every entrance exam", !bad.length, bad.slice(0, 6).join(", "));
    await esc(); }
  ok("TA-SH20 no module errors while opening every sheet", !cerr.length, cerr.slice(0, 3).join(" | "));

  // ---------- ET: Exams-tab card (clash + fee total) ----------
  await unfollowAll();
  ok("TA-ET01 no 'Your exams' card with fewer than 2 follows", !$("#view .tools-mine"));
  await click($('#view [data-follow="jeemain"]'), 300); await click($('#view [data-follow="jeep2"]'), 400);
  const mc = () => $("#view .tools-mine");
  ok("TA-ET02 following JEE Main + Paper 2: overlap warning shown", !!mc() && /overlap/i.test(mc().innerText), mc()?.innerText.slice(0, 160));
  ok("TA-ET03 fee total asks for a category first", /Pick your category/.test(mc()?.innerText || ""));
  const gen = mc().querySelector('[data-cat="gen"]'); gen.focus(); await click(gen, 400);
  ok("TA-ET04 picking General saves ea-cat and adds up official fees", localStorage.getItem("ea-cat") === '"gen"' && /₹[\d,]+ for \d of 2 exams/.test(mc().innerText), mc().innerText.slice(-200));
  ok("TA-ET05 keyboard focus stays on the picked category chip", document.activeElement?.dataset?.cat === "gen", document.activeElement?.outerHTML?.slice(0, 80));
  ok("TA-ET06 the picked chip is aria-pressed", mc().querySelector('[data-cat="gen"]').getAttribute("aria-pressed") === "true");
  await click(mc().querySelector('[data-dd="tools-open"]'), 700);
  ok("TA-ET07 an exam name in the card opens its sheet", sheetOpen());
  await esc();
  await click(mc().querySelector('[data-dd="tools-cat"][data-cat=""]'), 300);
  ok("TA-ET08 Clear removes the category", JSON.parse(localStorage.getItem("ea-cat")) === "" && /Pick your category/.test(mc().innerText));
  await unfollowAll();

  // ---------- ST: Study tab, topic explanations ----------
  await hash("#boards", 1200);
  if ($('#view [data-bsub="physics"]')?.getAttribute("aria-pressed") !== "true") await click($('#view [data-bsub="physics"]'), 400);
  await until(() => self.GUIDES && self.GUIDES.physics && $("#view .btop [data-glearn]"), 6000);
  ok("TA-ST01 Study tab: board papers, then study modules (parent summary section)", /Class 12 board papers/.test($("#view").innerText) && await until(() => !!sec("tools-parent"), 4000));
  ok("TA-ST02 study modules load on Study (planner.js present now)", $$("script[src]").some(s => s.getAttribute("src") === "mods/planner.js"));
  const c11 = $('#view details.bch[data-bch="11"]'); c11.open = true; await sleep(300);
  ok("TA-ST03 'Learn these topics' inside a chapter", /Learn these topics/.test(c11.innerText) && c11.querySelectorAll("details.gtop").length > 0);
  const tp = c11.querySelector("details.gtop"); tp.open = true; await sleep(150);
  const w = tp.querySelector(".gvid a");
  ok("TA-ST04 Watch link: https, new tab, noopener", !!w && w.href.startsWith("https://") && w.target === "_blank" && /noopener/.test(w.rel), w?.outerHTML.slice(0, 120));
  const pdf = $$("#view .bgl a").filter(a => /\.pdf$/i.test(a.pathname));
  ok("TA-ST05 NCERT/CBSE PDF links are official and marked PDF", pdf.every(a => /(ncert\.nic\.in|cbseacademic\.nic\.in|cbse\.gov\.in)$/.test(a.hostname) && /PDF/.test(a.closest("li")?.textContent || a.textContent)), pdf.length);
  ok("TA-ST06 double-check note only on flagged topics", $$("#view .gtop").every(x => !!x.querySelector(".gchk") === !!(self.GUIDES.physics.topics[+x.dataset.gt] || {}).check));
  c11.open = false; await sleep(50);
  const lb = $("#view .btop [data-glearn]"); const [lch, li] = lb.dataset.glearn.split("|");
  await click(lb, 500);
  const tg = $(`#view details.bch[data-bch="${lch}"] details.gtop[data-gt="${li}"]`);
  ok("TA-ST07 Learn → opens that chapter and topic and focuses it", !!tg && tg.open && document.activeElement === tg.querySelector("summary"));
  await hash("#exams", 400); await hash("#boards", 1000);
  ok("TA-ST08 coming back to Study: the guide file is reused (one download), Learn buttons shown", $$("script[src]").filter(s => s.getAttribute("src") === "guides/physics.js").length === 1 && !!$("#view .btop [data-glearn]"), $$("script[src]").filter(s => /guides\/physics/.test(s.src)).length);
  await click($("#view .btop [data-glearn]"), 600);
  ok("TA-ST09 Learn → still works after coming back", !!$("#view details.gtop[open]") && document.activeElement?.tagName === "SUMMARY");
  ok("TA-ST10 Study renders no duplicate 'Learn these topics' blocks", $$("#view details.bch").every(d => d.querySelectorAll(":scope > .bgl").length <= 1));
  const tp2 = sec("tools-parent"); tp2.open = true; await sleep(100);
  ok("TA-ST11 parent summary without follows says to follow exams", /Follow some exams/.test(tp2.innerText));
  ok("TA-ST12 no overflow on Study", noOverflow(), document.documentElement.scrollWidth);
  await hash("#exams", 300); await hash("#boards/tools-parent", 1200);
  ok("TA-ST13 deep link #boards/<id> opens the Study section", !!sec("tools-parent")?.open && DD.view() === "boards", location.hash);

  // ---------- PP: past papers UCEED and JEE Main Paper 2 ----------
  for (const id of ["uceed", "jeep2"]) {
    await hash("#exam/" + id, 700);
    const d = $("#sheet details.pap"); if (!d) { ok(`TA-PP01 ${id}: Past papers section`, false); continue; }
    d.open = true; await until(() => self.PAPERS && self.PAPERS[id] && d.querySelectorAll(".bars li").length, 5000);
    const P = self.PAPERS[id], links = [...d.querySelectorAll(".bfiles a")];
    ok(`TA-PP01 ${id}: Past papers loads with bars, official https links and the not-a-prediction note`, !!P && d.querySelectorAll(".bars li").length === P.subjects.length && links.length > 0 && links.every(a => a.href.startsWith("https://") && a.target === "_blank" && /noopener/.test(a.rel)) && /not a prediction/.test(d.innerText) && !/NaN|undefined/.test(d.innerText), d.innerText.slice(0, 120));
    const tw2 = ssec("tools-weight"); if (tw2) { tw2.open = true; await until(() => tw2.querySelectorAll(".bars li").length, 3000); }
    ok(`TA-PP02 ${id}: 'Where the marks come from' uses the same papers`, !!tw2 && tw2.querySelectorAll(".bars li").length > 0, tw2?.innerText.slice(0, 100));
  }
  await esc();
  { const s1 = await ask("UCEED important chapters from previous papers");
    ok("TA-PP03 Ask Dost: a UCEED papers question gets only UCEED's papers", (s1.match(/Past papers section/g) || []).length === 1 && /UCEED past papers/.test(s1) && !/JEE Main[^\n]{0,40} past papers|JEE Advanced past papers/.test(s1), s1.slice(-300));
    const s2 = await ask("JEE Main Paper 2 B.Arch important topics from previous papers");
    ok("TA-PP04 Ask Dost: a JEE Main Paper 2 question gets Paper 2's papers, not Paper 1's", (s2.match(/Past papers section/g) || []).length === 1 && /Paper 2 \(B\.Arch \/ B\.Planning\) past papers/.test(s2) && !/JEE Main \(B\.E\.\/B\.Tech\) past papers/.test(s2), (s2.match(/[^\n]*past papers[^\n]*/) || ["no papers line"])[0].slice(0, 200));
    const s3 = await ask("UCEED exam date kab hai");
    ok("TA-PP05 Ask Dost: a date question gets no papers data", !/Past papers section/.test(s3)); }

  // ---------- VC: free voice chat ----------
  await hash("#exams", 400);
  const VOK = !!((self.SpeechRecognition || self.webkitSpeechRecognition) && "speechSynthesis" in self);
  ok("TA-VC01 home 'Talk to Dost' card: free, no price, both buttons", !!$("#feat") && /free/i.test($("#feat").innerText) && !/₹/.test($("#feat").innerText) && !!$("#feat [data-chat]") && $("#hvoice").hidden === !VOK);
  const spoken = [], oSpeak = speechSynthesis.speak.bind(speechSynthesis), oCancel = speechSynthesis.cancel.bind(speechSynthesis);
  speechSynthesis.speak = u => { spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 30); }; speechSynthesis.cancel = () => {};
  if (VOK) {
    localStorage.setItem("ea-chatn", "{}"); sessionStorage.setItem("ea-chat", "[]");
    await click($("#hvoice"), 600);
    ok("TA-VC02 'Talk by voice' opens chat with the voice offer (AI, not a human; no personal details)", $("#chatov").classList.contains("show") && !!$("#vbox [data-vstart]") && /not a human/.test($("#vbox").innerText) && /name, phone number or marks/.test($("#vbox").innerText));
    const SRC = self.SpeechRecognition || self.webkitSpeechRecognition, P = SRC.prototype, oStart = P.start, oAbort = P.abort; let n = 0;
    P.start = function () { n++; }; P.abort = function () { this._ab = true; };
    await click($("[data-vstart]"), 300);
    ok("TA-VC03 Start talking: listening state and Stop button", /Listening/.test($("#vbox").innerText) && !!$("#vbox [data-vstop]") && /Stop voice chat/.test($("#vopen").textContent) && n === 1, $("#vbox").innerText);
    await click($("#vbox [data-vstop]"), 300);
    ok("TA-VC04 Stop ends voice chat and resets the button", /Talk to Dost by voice/.test($("#vopen").textContent) && $("#vopen").getAttribute("aria-pressed") === "false", $("#vopen").textContent);
    n = 0; const before = $$("#cmsgs .cm.me").length;
    P.start = function () { n++; const me = this, said = n === 1 ? "कौन सा exam सबसे पहले है" : ""; setTimeout(() => { if (me._ab) return; if (said) me.onresult && me.onresult({ results: [[{ transcript: said }]] }); me.onend && me.onend(); }, 60); };
    await click($("#vopen"), 200); await click($("[data-vstart]"), 2800);
    ok("TA-VC05 a Hindi spoken question is sent to the chat and answered aloud", $$("#cmsgs .cm.me").length === before + 1 && /कौन सा exam/.test($$("#cmsgs .cm.me").pop().innerText) && spoken.some(t => /test reply/.test(t)), spoken.join("|").slice(0, 120));
    ok("TA-VC06 the spoken question used one of the 20 a day", /19 of 20/.test($("#cleft").textContent), $("#cleft").textContent);
    ok("TA-VC07 silence after the answer stops voice chat with a message", /Didn't hear anything/.test($("#vbox").innerText) && n === 2, $("#vbox").innerText);
    localStorage.setItem("ea-chatn", JSON.stringify({ day: DD.TODAY, n: 20 })); n = 0;
    await click($("#vopen"), 200); await click($("[data-vstart]"), 300);
    ok("TA-VC08 voice chat respects the 20-a-day limit already used by typing", /used today's questions/.test($("#vbox").innerText) && n === 0, $("#vbox").innerText);
    P.start = oStart; P.abort = oAbort;
    await click($('[data-vclose]'), 100); await click($("#chatclose"), 500);
    localStorage.setItem("ea-chatn", "{}");
  } else ["TA-VC02", "TA-VC03", "TA-VC04", "TA-VC05", "TA-VC06", "TA-VC07", "TA-VC08"].forEach(i => ok(i + " (skipped: no speech recognition)", true));
  speechSynthesis.speak = oSpeak; speechSynthesis.cancel = oCancel;
  await hash("#exams", 300);
  await click($('#feat [data-chat]'), 600);
  ok("TA-VC09 'Type a question' opens chat without the voice panel", $("#chatov").classList.contains("show") && $("#vbox").hidden);
  // ---------- CH: Ask Dost basics ----------
  const nMe = $$("#cmsgs .cm.me").length;
  $("#cin").value = "   "; $("#cform").requestSubmit(); await sleep(400);
  ok("TA-CH01 an empty question is not sent or counted", $$("#cmsgs .cm.me").length === nMe && /20 of 20/.test($("#cleft").textContent), $("#cleft").textContent);
  $("#cin").value = "which exam for design after 12th"; $("#cform").requestSubmit(); await sleep(1600);
  const ai = $$("#cmsgs .cm.ai").pop();
  ok("TA-CH02 a typed question gets a reply; counter 19 of 20", /test reply/.test(ai?.innerText || "") && /19 of 20/.test($("#cleft").textContent), $("#cleft").textContent);
  ok("TA-CH03 HTML in the reply is not injected", !ai.querySelector("img"));
  ok("TA-CH04 the input is limited to 500 characters", $("#cin").maxLength === 500);
  $("#cin").value = "NID DAT ka admit card kab aayega?"; $("#cform").requestSubmit(); await sleep(1600);
  const sys = await (await fetch("/__last")).text();
  ok("TA-CH05 Ask Dost gets NID's new date kinds with labels (admit card 10 Dec 2026)", /admit card/i.test(sys) && /NID/.test(sys) && /10 Dec 2026/.test(sys), (sys.match(/[^\n]*NID DAT[^\n]*/) || ["no NID line"])[0].slice(0, 240));
  ok("TA-CH06 chat history kept for this session only", !!sessionStorage.getItem("ea-chat") && !localStorage.getItem("ea-chat"));
  await click($("#chatclose"), 500);
  ok("TA-CH07 Close returns to the tab", !$("#chatov").classList.contains("show") && location.hash !== "#chat", location.hash);

  // ---------- PR: privacy ----------
  const res = performance.getEntriesByType("resource").map(r => r.name).filter(u => !u.startsWith(location.origin) && !/^data:/.test(u));
  ok("TA-PR01 no request to another site during the whole run", !res.length, res.slice(0, 5).join(" "));
  ok("TA-PR02 no personal data in the URL", !/[?&](rank|cat|marks|name|dob)=/i.test(location.href));

  ok("TA-ZZ01 no uncaught errors in the main run", !errs.length, errs.join(" | "));
  ok("TA-ZZ02 no module errors logged in the main run", !cerr.length, cerr.slice(0, 4).join(" | "));
  return done();
})();
