// Deadline Dost: test passes built from five public Claude Code testing skills (read 2026-12-11), run with plain
// browser APIs instead of Playwright/axe (no new dependencies). Test case list: TEST-CASES-SKILLS.md (this folder).
//   window.__SKILL = "s1" fugazi/test-automation-skills-agents  a11y-playwright-testing
//                    "s2" fernandezbaptiste/Skrillz            accessibility-testing
//                    "s3" lackeyjb/playwright-skill           functional end-to-end
//                    "s4" Community-Access/accessibility-agents  kb-playwright-testing (keyboard trap, viewports, a11y tree)
//                    "s5" charlesjones-dev ai-accessibility     accessibility-audit (semantics, live regions, forms, zoom)
// Serve as /__suite.js?s=skills, then: fetch(...).then(t => (0, eval)(t)).then(r => window.__R = r)
// Run each pass on a fresh page load after a clean reset (localStorage, caches, service workers).
(async () => {
  const SK = window.__SKILL || "s1";
  const R = [], sleep = ms => new Promise(r => setTimeout(r, ms));
  const $ = s => document.querySelector(s), $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const ok = (id, cond, info = "") => R.push({ id: SK.toUpperCase() + "-" + id, pass: !!cond, info: cond ? "" : String(info).slice(0, 400) });
  const desc = el => !el ? "(none)" : `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : ""} "${(el.innerText || el.value || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 30)}"`;
  const visible = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && !el.closest("[hidden],[inert]") && !el.closest("details:not([open]) > :not(summary)"); };
  const TABBABLE = "a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]";
  const tabbables = root => $$(TABBABLE, root).filter(el => !el.disabled && el.tabIndex >= 0 && visible(el) && !el.closest('[aria-hidden="true"]'));
  const go = async (h, ms = 700) => { location.hash = h; await sleep(ms); };
  const key = (el, k, shift = false) => { const e = new KeyboardEvent("keydown", { key: k, shiftKey: shift, bubbles: true, cancelable: true }); (el || document).dispatchEvent(e); return e.defaultPrevented; };
  const errors = []; const onErr = e => errors.push(String(e.message || e.reason || e)); addEventListener("error", onErr); addEventListener("unhandledrejection", onErr);
  // Accessible name, roughly as a screen reader computes it: aria-label, aria-labelledby, else visible text minus aria-hidden parts.
  const textNoHidden = el => { const c = el.cloneNode(true); c.querySelectorAll('[aria-hidden="true"],[hidden]').forEach(x => x.remove()); return c.textContent; };
  const nameOf = el => (el.getAttribute("aria-label") || (el.getAttribute("aria-labelledby") || "").split(/\s+/).map(i => document.getElementById(i)?.innerText || "").join(" ") || textNoHidden(el) || el.value || el.title || "").replace(/\s+/g, " ").trim();
  const labelOf = el => el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.closest("label") || (el.id && $(`label[for="${CSS.escape(el.id)}"]`)) || el.title;
  const TABS = ["exams", "calendar", "alerts", "careers", "boards", "guide"];
  const openAll = async () => { $$("#view details").forEach(d => d.open = true); await sleep(400); };
  const closeOverlays = async () => { if ($("#chatov")?.classList.contains("show")) $("#chatclose").click(); if ($("#ov")?.classList.contains("show")) key(document, "Escape"); await sleep(300); };

  // Open a dialog with a real click on its opener, then test focus-in, Tab trap both ways, Escape, focus return.
  async function dialogTest(tag, opener, box, isOpen) {
    if (!opener) { ok(`${tag} opener found`, false); return; }
    opener.focus(); opener.click(); await sleep(900);
    ok(`${tag} opens`, isOpen());
    ok(`${tag} focus moves into the dialog`, box().contains(document.activeElement), desc(document.activeElement));
    const f = tabbables(box());
    if (f.length > 1) {
      f[f.length - 1].focus(); const p1 = key(f[f.length - 1], "Tab");
      ok(`${tag} Tab on the last control wraps to the first (focus trap)`, p1 && document.activeElement === f[0], desc(document.activeElement));
      f[0].focus(); const p2 = key(f[0], "Tab", true);
      ok(`${tag} Shift+Tab on the first control wraps to the last`, p2 && document.activeElement === f[f.length - 1], desc(document.activeElement));
    }
    key(document.activeElement, "Escape"); await sleep(500);
    ok(`${tag} Escape closes it`, !isOpen());
    ok(`${tag} focus returns to the control that opened it`, document.activeElement === opener || (opener.dataset.open && document.activeElement?.dataset?.open === opener.dataset.open), desc(document.activeElement));
  }

  // ============ S1: fugazi a11y-playwright-testing ============
  if (SK === "s1") {
    await go("#exams", 800);
    // Locator-as-signal: key controls must be findable by role + accessible name.
    const byRole = (sel, re) => $$(sel).find(el => visible(el) && re.test(nameOf(el)));
    for (const [n, re] of [["Exams", /^Exams$/], ["Calendar", /^Calendar$/], ["Alerts", /^Alerts$/], ["Careers", /^Careers$/], ["Study", /^Study$/], ["Guide", /^Guide$/]])
      ok(`01 nav button "${n}" findable by role and name`, byRole("nav button, nav [role=tab]", re), $$("nav button").map(nameOf).join("|"));
    ok("02 search box findable by its label", $$("input").some(i => /search/i.test(nameOf(i) || i.getAttribute("aria-label") || "") && visible(i)));
    ok("03 theme and text-size buttons have names", /theme/i.test(nameOf($("#theme") || document.body)) && /text size/i.test(nameOf($("#tsize") || document.body)));
    ok("04 every Follow button has a name", $$("[data-follow]").filter(visible).every(b => nameOf(b)));
    // Skip link: first Tab stop should be "Skip to main content", and it should lead to <main>.
    const first = tabbables(document)[0];
    ok("05 first Tab stop is a 'Skip to content' link", first && /skip to (main|content)/i.test(nameOf(first)), desc(first));
    if (first && /skip/i.test(nameOf(first))) { first.click(); await sleep(200); const t = document.activeElement;
      ok("06 skip link moves focus to the main content", t && (t.tagName === "MAIN" || t.id === "view" || t.closest("main")), desc(t)); }
    // Logical tab order: in DOM order, nothing jumps back up the page (fixed bars excepted).
    for (const t of TABS) { await go("#" + t, t === "guide" || t === "boards" ? 1600 : 700); await sleep(500); scrollTo(0, 0); await sleep(100); // let fade-in motion settle
      const pinned = el => { for (let e = el; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true; return false; };
      const list = tabbables($("#view")).filter(el => !pinned(el));
      let bad = ""; for (let i = 1; i < list.length; i++) { const a = list[i - 1].getBoundingClientRect(), b = list[i].getBoundingClientRect(); if (b.bottom < a.top - 8 && Math.abs(b.left - a.left) < 200) { bad = `${desc(list[i - 1])} (top ${Math.round(a.top)}) → ${desc(list[i])} (bottom ${Math.round(b.bottom)})`; break; } }
      ok(`07 ${t}: tab order follows the reading order`, !bad, bad); }
    // Dialog focus management (exam sheet and Ask Dost chat).
    await go("#exams", 600);
    await dialogTest("08 exam details sheet", $$("#view [data-open]").find(visible), () => $("#sheet"), () => $("#ov").classList.contains("show"));
    await closeOverlays();
    await dialogTest("09 Ask Dost chat", $$("button").find(b => visible(b) && /type a question/i.test(b.innerText)), () => $("#chat"), () => $("#chatov").classList.contains("show"));
    await closeOverlays();
    // Stable state: async sections must be loaded before any scan.
    await go("#guide", 2000);
    ok("10 Guide sections loaded before scanning (no 'Loading…' left)", $$("#view details.dd-sec").length > 5 && !/^Loading/.test($("#view").innerText.trim().split("\n").slice(-1)[0] || ""), $$("#view details.dd-sec").length);
    await go("#boards", 2000);
    ok("11 Study tools loaded before scanning", !/Loading study tools/.test($("#view").innerText), $("#view").innerText.slice(0, 80));
  }

  // ============ S2: Skrillz accessibility-testing ============
  if (SK === "s2") {
    // Header tab order is a fixed, known sequence.
    const head = tabbables($("header") || document.body).map(nameOf).map(s => s.replace(/\s+/g, " "));
    ok("01 header tab order: theme, text size, then the six tabs in order", /theme/i.test(head[0] || "") && /text size/i.test(head[1] || "") && head.slice(2, 8).join("|") === "Exams|Calendar|Alerts|Careers|Study|Guide", head.join(" | "));
    // Focus visibility needs real key presses (browsers show :focus-visible only after keyboard use), so it is
    // tested with the real-key Tab run in TEST-CASES-SKILLS.md (S2-02R / S4-06R), not here.
    // Form labels, images, ARIA validity, on every tab with everything opened.
    const ROLES = new Set("alert alertdialog application article banner button cell checkbox columnheader combobox complementary contentinfo definition dialog directory document feed figure form grid gridcell group heading img link list listbox listitem log main marquee math menu menubar menuitem menuitemcheckbox menuitemradio meter navigation none note option presentation progressbar radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator slider spinbutton status switch tab table tablist tabpanel term textbox timer toolbar tooltip tree treegrid treeitem".split(" "));
    const ARIA = new Set("activedescendant atomic autocomplete busy checked colcount colindex colspan controls current describedby description details disabled errormessage expanded flowto haspopup hidden invalid keyshortcuts label labelledby level live modal multiline multiselectable orientation owns placeholder posinset pressed readonly relevant required roledescription rowcount rowindex rowspan selected setsize sort valuemax valuemin valuenow valuetext".split(" "));
    const unl = [], noalt = [], badRole = [], badAttr = [], badRef = [], badVal = [];
    for (const t of TABS) { await go("#" + t, t === "guide" || t === "boards" ? 1600 : 600); await openAll();
      for (const el of $$("input:not([type=hidden]), select, textarea")) if (visible(el) && !labelOf(el)) unl.push(`${t}: ${desc(el)}`);
      for (const img of $$("img")) if (!img.hasAttribute("alt") && !/^(presentation|none)$/.test(img.getAttribute("role") || "")) noalt.push(`${t}: ${img.src.slice(-30)}`);
      for (const el of $$("[role]")) for (const r of el.getAttribute("role").split(/\s+/)) if (!ROLES.has(r)) badRole.push(`${t}: ${desc(el)} role=${r}`);
      for (const el of $$("*")) for (const a of el.attributes) { if (!a.name.startsWith("aria-")) continue; const n = a.name.slice(5);
        if (!ARIA.has(n)) badAttr.push(`${t}: ${desc(el)} ${a.name}`);
        if (/^(labelledby|describedby|controls|owns|errormessage|details|flowto|activedescendant)$/.test(n) && visible(el)) for (const id of a.value.split(/\s+/).filter(Boolean)) if (!document.getElementById(id)) badRef.push(`${t}: ${desc(el)} ${a.name}=${id}`);
        if (/^(expanded|pressed|checked|hidden|selected|modal|disabled|busy|atomic|required|readonly|invalid)$/.test(n) && !/^(true|false|mixed|grammar|spelling|undefined)$/.test(a.value)) badVal.push(`${t}: ${desc(el)} ${a.name}="${a.value}"`);
        if (n === "live" && !/^(off|polite|assertive)$/.test(a.value)) badVal.push(`${t}: ${desc(el)} aria-live="${a.value}"`);
        if (n === "current" && !/^(page|step|location|date|time|true|false)$/.test(a.value)) badVal.push(`${t}: ${desc(el)} aria-current="${a.value}"`); } }
    ok(`04 every form field has a label (${unl.length})`, !unl.length, [...new Set(unl)].slice(0, 8).join(" | "));
    ok(`05 every image has alt or a presentation role (${noalt.length})`, !noalt.length, noalt.slice(0, 8).join(" | "));
    ok(`06 every role is a valid ARIA role (${badRole.length})`, !badRole.length, [...new Set(badRole)].slice(0, 8).join(" | "));
    ok(`07 every aria-* attribute name is valid (${badAttr.length})`, !badAttr.length, [...new Set(badAttr)].slice(0, 8).join(" | "));
    ok(`08 aria-labelledby/controls/describedby point at elements that exist (${badRef.length})`, !badRef.length, [...new Set(badRef)].slice(0, 8).join(" | "));
    ok(`09 aria-* values are valid (${badVal.length})`, !badVal.length, [...new Set(badVal)].slice(0, 8).join(" | "));
    ok("10 aria-hidden is never on <body> or <main>", !$("body[aria-hidden=true], main[aria-hidden=true]"));
  }

  // ============ S3: lackeyjb playwright-skill (functional) ============
  if (SK === "s3") {
    ok("01 page title is set", /Deadline Dost/.test(document.title), document.title);
    // Click through the main navigation.
    for (const t of TABS) { const b = $(`nav [data-v="${t}"]`) || $(`[data-v="${t}"]`); b && b.click(); await sleep(t === "guide" || t === "boards" ? 1600 : 700);
      ok(`02 nav: ${t} tab opens, marks itself current and shows content`, location.hash.startsWith("#" + t) && b?.getAttribute("aria-current") === "true" && $("#view").innerText.trim().length > 40, `${location.hash} ${b?.getAttribute("aria-current")}`); }
    // Search.
    await go("#exams", 600); const q = $("#q");
    const type = async v => { const box = $("#q"); box.focus(); box.value = v; box.dispatchEvent(new Event("input", { bubbles: true })); await sleep(1000); }; // fresh: a redraw replaces the box
    if (q) { await type("neet"); ok("03 search 'neet' shows NEET UG", /NEET/.test($("#view").innerText));
      await type("zzqqxx"); ok("04 search with no match says so", /no exam|nothing|no match|no result/i.test($("#view").innerText), $("#view").innerText.slice(0, 200));
      await type(""); } else ok("03 search box present", false);
    // Images load; internal links all answer 200.
    const imgs = $$("img").filter(i => i.getAttribute("src") && !i.hidden); ok("05 every shown image loads", imgs.every(i => i.complete && i.naturalWidth > 0), imgs.filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.src).join(" "));
    const internal = new Set(); const ext = new Set(); const badHref = [];
    for (const t of TABS) { await go("#" + t, t === "guide" || t === "boards" ? 1600 : 600); await openAll();
      for (const a of $$("a[href]")) { const h = a.getAttribute("href"); if (h.startsWith("#") || h.startsWith("tel:") || h.startsWith("mailto:") || h.startsWith("upi:")) continue;
        if (/^https?:\/\//.test(h) && !h.startsWith(location.origin)) { ext.add(h); if (!h.startsWith("https://")) badHref.push(h); if (a.target === "_blank" && !/noopener/.test(a.rel)) badHref.push("no noopener " + h); } else internal.add(new URL(h, location.href).pathname); } }
    const res = await Promise.all([...internal].map(p => fetch(p, { cache: "no-store" }).then(r => [p, r.status]).catch(() => [p, "error"])));
    const broken = res.filter(([, s]) => s !== 200);
    ok(`06 internal links work (${internal.size} checked)`, !broken.length, broken.map(b => b.join(" ")).join(", "));
    ok(`07 external links are https and open safely (${ext.size} links)`, !badHref.length, badHref.slice(0, 6).join(" | "));
    window.__EXT_LINKS = [...ext];
    // Follow → appears in Alerts; Calendar file download link present.
    await go("#exams", 600); const fb = $$("#view [data-follow]").find(visible); const fid = fb?.dataset.follow; fb && fb.click(); await sleep(500);
    ok("08 Follow saves the exam on the phone", fid && (localStorage.getItem("ea-state") || "").includes(fid), (localStorage.getItem("ea-state") || "").slice(0, 120));
    ok("09 Follow shows a confirmation the screen reader announces", /follow/i.test($("#toast")?.textContent || "") && $("#toast")?.getAttribute("role") === "status", $("#toast")?.textContent);
    await go("#calendar", 700); ok("10 Calendar lists dates and offers to add them to the phone calendar", /\d{1,2} [A-Z][a-z]{2}/.test($("#view").innerText) && $$("#view a[download], #view button").some(b => /calendar|\.ics|add/i.test(b.innerText + (b.getAttribute("download") || ""))), $("#view").innerText.slice(0, 120));
    // Eligibility form: change stream, results update.
    await go("#guide/elig", 1800); const elig = $('[data-dd-sec="elig"]'); if (elig) elig.open = true; await sleep(300);
    const pcm = $$('#view input[type=radio]').find(r => /PCM\b/.test(r.closest("label")?.innerText || r.value));
    if (pcm) { pcm.click(); await sleep(500); ok("11 eligibility: picking PCM lists exams you may be eligible for", /may be eligible/i.test($('[data-dd-sec="elig"]').innerText), $('[data-dd-sec="elig"]').innerText.slice(0, 200)); }
    else ok("11 eligibility form has a PCM choice", false);
    const dob = $("#elig-dob"); if (dob) { dob.value = "2099-01-01"; dob.dispatchEvent(new Event("change", { bubbles: true })); await sleep(400); ok("12 eligibility: a future date of birth is not accepted", !$("#elig-dob").value || $("#elig-dob").value <= new Date().toISOString().slice(0, 10), $("#elig-dob").value); }
    // Ask Dost: type a question, get a reply (test server answers with a fake reply).
    await go("#exams", 500); const tq = $$("button").find(b => visible(b) && /type a question/i.test(b.innerText));
    if (tq) { tq.click(); await sleep(600); const cin = $("#cin"); cin.value = "When is the JEE Main form due?"; $("#cform").requestSubmit(); await sleep(2500);
      ok("13 Ask Dost answers a typed question", $$("#cmsgs > *").length >= 2, $("#cmsgs").innerText.slice(0, 160));
      ok("14 Ask Dost reply has no unsafe HTML (no <img onerror>)", !$("#cmsgs img[onerror]") && !$("#cmsgs [onerror]"));
      $("#chatclose").click(); await sleep(300); }
    ok("15 no script errors during the run", !errors.length, errors.slice(0, 5).join(" | "));
    ok(`16 no sideways scrolling at ${innerWidth}px`, document.documentElement.scrollWidth <= innerWidth + 1, document.documentElement.scrollWidth);
  }

  // ============ S4: Community-Access kb-playwright-testing ============
  if (SK === "s4") {
    // Accessibility tree: landmarks.
    ok("01 one banner landmark (header)", $$("header, [role=banner]").filter(e => !e.closest("article,section,main")).length === 1);
    ok("02 navigation landmark with a name", $$("nav, [role=navigation]").every(n => nameOf(n) || n.getAttribute("aria-label")) && $$("nav").length >= 1, $$("nav").map(n => n.getAttribute("aria-label")).join("|"));
    ok("03 one main landmark", $$("main, [role=main]").length === 1);
    ok("04 footer is a contentinfo landmark", !!$("body > footer, [role=contentinfo]"));
    // Viewport reflow at this width (run at 320, 768, 1024, 1280): every tab, everything opened.
    const over = [];
    // Inside a strip that scrolls sideways on purpose (overflow-x auto/scroll, e.g. filter chips, wide tables) is fine.
    const inScroller = el => { for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
    for (const t of TABS) { await go("#" + t, t === "guide" || t === "boards" ? 1600 : 600); await openAll();
      if (document.documentElement.scrollWidth > innerWidth + 1) over.push(`${t} ${document.documentElement.scrollWidth}px`);
      for (const el of $$("#view *")) { const r = el.getBoundingClientRect(); if (r.width && r.right > innerWidth + 2 && !inScroller(el) && getComputedStyle(el).position !== "fixed") { over.push(`${t}: ${desc(el)} right=${Math.round(r.right)}`); break; } } }
    await go("#exam/jeemain", 1200); $$("#sheet details").forEach(d => d.open = true); await sleep(800);
    for (const el of $$("#sheet *")) { const r = el.getBoundingClientRect(); if (r.width && r.right > innerWidth + 2 && !inScroller(el)) { over.push(`exam page: ${desc(el)} right=${Math.round(r.right)}`); break; } }
    await closeOverlays();
    ok(`05 reflow at ${innerWidth}px: nothing wider than the screen (SC 1.4.10)`, !over.length, over.join(" | "));
    // Keyboard trap detection is done with real key presses (see TEST-CASES-SKILLS.md, S4-06): here we only arm the recorder.
    window.__FOCUSLOG = []; document.addEventListener("focusin", e => window.__FOCUSLOG.push(desc(e.target)), { capture: true });
    ok("06 focus recorder armed for the real-key Tab run", true);
  }

  // ============ S5: charlesjones-dev accessibility-audit ============
  if (SK === "s5") {
    const h1s = {};
    for (const t of TABS) { await go("#" + t, t === "guide" || t === "boards" ? 1600 : 600); await openAll();
      h1s[t] = $$("h1").filter(visible).length;
      let last = 0, skip = ""; for (const h of $$("h1,h2,h3,h4,h5,h6").filter(visible)) { const l = +h.tagName[1]; if (last && l > last + 1) { skip = `${desc(h)} h${last}→h${l}`; break; } last = l; }
      ok(`01 ${t}: headings don't skip levels`, !skip, skip); }
    ok("02 exactly one h1 on every tab", Object.values(h1s).every(n => n === 1), JSON.stringify(h1s));
    // Live regions: status messages are announced.
    ok("03 toast is a status live region", $("#toast")?.getAttribute("role") === "status");
    ok("04 chat messages area is a polite live region", $("#cmsgs")?.getAttribute("aria-live") === "polite");
    ok("05 countdown ticket is a polite live region", $("#ticket")?.getAttribute("aria-live") === "polite");
    // Modals: aria-modal and a name.
    // A dialog's name comes from its heading, which exists only while it is open, so open each one first.
    const dlg = [], judge = d => { dlg.push(`${d.id}:${d.getAttribute("aria-modal")}:"${nameOf(d).slice(0, 30)}"`); if (!(d.getAttribute("aria-modal") === "true" && nameOf(d))) dlg.push("BAD"); };
    await go("#exams", 600); $$("#view article.card button").find(b => /Details/.test(b.innerText))?.click(); await sleep(700); judge($("#ov"));
    await closeOverlays(); $("#view [data-chat]")?.click(); await sleep(700); judge($("#chatov")); await closeOverlays();
    ok("06 every dialog, when open, has aria-modal and a name", !dlg.includes("BAD"), dlg.join(" "));
    // Forms: inputs grouped and errors identified.
    await go("#guide/elig", 1800); const el = $('[data-dd-sec="elig"]'); if (el) el.open = true; await sleep(300);
    const radios = $$('#view [data-dd-sec="elig"] input[type=radio]');
    ok("07 radio groups sit in a fieldset with a legend (SC 1.3.1)", radios.length && radios.every(r => r.closest("fieldset")?.querySelector("legend")), radios.filter(r => !r.closest("fieldset")?.querySelector("legend")).map(desc).slice(0, 3).join(" | "));
    // Colour is not the only signal: date status tags say Official / Reported / Expected in words.
    await go("#exams", 600);
    ok("08 date status uses words, not only colour (SC 1.4.1)", $$("#view .st").filter(visible).every(s => /Official|Reported|Expected/.test(s.innerText)), $$("#view .st").filter(visible).map(s => s.innerText).slice(0, 5).join("|"));
    // Text size setting (the app's own 'Aa' button): largest size, no sideways scroll (SC 1.4.4).
    const ts = $("#tsize"); let n = 0; const over = [];
    while (ts && n++ < 4 && !/large|biggest|extra/i.test(ts.getAttribute("aria-label") || "")) { ts.click(); await sleep(200); }
    for (const t of TABS) { await go("#" + t, t === "guide" || t === "boards" ? 1600 : 600); if (document.documentElement.scrollWidth > innerWidth + 1) over.push(`${t} ${document.documentElement.scrollWidth}`); }
    ok(`09 largest text size (${ts?.getAttribute("aria-label")}): no sideways scrolling`, !over.length, over.join(" | "));
    while (ts && n++ < 10 && !/normal/i.test(ts.getAttribute("aria-label") || "")) { ts.click(); await sleep(150); }
    ok("10 no script errors during the audit", !errors.length, errors.slice(0, 5).join(" | "));
    const mf = await fetch($('link[rel=manifest]')?.href || "manifest.webmanifest").then(r => r.json()).catch(() => ({}));
    ok("11 installed app is not locked to one orientation (SC 1.3.4)", !mf.orientation || /^(any|natural)$/.test(mf.orientation), mf.orientation);
  }

  removeEventListener("error", onErr); removeEventListener("unhandledrejection", onErr);
  await closeOverlays();
  return R;
})();
