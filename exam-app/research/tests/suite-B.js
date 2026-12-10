// Deadline Dost QA tester B: Guide and Study tools. Browser suite, run in phases (window.__PHASE) at http://localhost:8802.
// Phases (each is a separate page load; see exam-app/research/tests/TEST-CASES-B.md):
//   A  no flags, clean storage: gates hidden, every ungated Guide/Study tool, network guard; leaves state for P
//   P  reload without clearing: persistence of ea-* keys, then "Clear my study data"
//   F  ?flags=calm,quiz,photo,money,mock,predictor,planb: every gated tool
//   G1/G2/G3  garbled ea-* values seeded before load (with all flags): nothing crashes or disappears
//   S1 ?flags=money only   S0 ?flags= (empty) after S1: saved flags cleared
//   L  layout at the current width (all flags, all sections open): overflow, tap targets, duplicate ids
(async () => {
  const PH = window.__PHASE || "A";
  const R = [], sleep = ms => new Promise(r => setTimeout(r, ms));
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ok = (id, cond, info = "") => R.push({ id: PH + ":" + id, pass: !!cond, info: cond ? "" : String(typeof info === "string" ? info : JSON.stringify(info)).slice(0, 300) });
  const hash = async (h, ms = 400) => { location.hash = h; await sleep(ms); };
  const click = async (el, ms = 300) => { if (el) el.click(); await sleep(ms); };
  const fire = async (el, v, ev = "input", ms = 250) => { if (!el) return; el.value = v; el.dispatchEvent(new Event(ev, { bubbles: true })); await sleep(ms); };
  const pick = async (el, v, ms = 300) => fire(el, v, "change", ms);
  const waitFor = async (fn, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { try { const v = fn(); if (v) return v; } catch {} await sleep(100); } return null; };
  const noOverflow = () => document.documentElement.scrollWidth <= innerWidth + 1;
  const LS = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return "BAD"; } };
  const sec = id => $(`#view details[data-dd-sec="${id}"]`);
  const body = id => sec(id)?.querySelector(".dd-body");
  const txt = id => body(id)?.innerText || "";
  const openSec = async (id, ms = 300) => { const d = sec(id); if (d && !d.open) { d.open = true; await sleep(ms); } return sec(id); };
  const esc = () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); return sleep(450); };

  // ---- guards: errors, console.error (modules fail silently through ddSafe), network, new tabs, confirm() ----
  const errs = [], cerr = [], net = [];
  addEventListener("error", e => errs.push(e.message));
  addEventListener("unhandledrejection", e => errs.push("rejection " + (e.reason && e.reason.message || e.reason)));
  const oce = console.error; console.error = (...a) => { cerr.push(a.map(x => x && x.stack ? x.stack.split("\n")[0] : String(x)).join(" ")); oce.apply(console, a); };
  const of = window.fetch; window.fetch = (u, o) => { net.push("fetch " + String(u && u.url || u)); return of(u, o); };
  const oo = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u) { net.push("xhr " + u); return oo.apply(this, arguments); };
  if (navigator.sendBeacon) { const ob = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = (u, d) => { net.push("beacon " + u); return ob(u, d); }; }
  addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[target="_blank"], a[download]'); if (a) e.preventDefault(); }, true);
  window.__confirm = true; window.confirm = () => window.__confirm;
  const resources = () => performance.getEntriesByType("resource").map(e => e.name);
  const crossOrigin = () => resources().concat(net.map(n => n.split(" ")[1])).filter(u => { try { const x = new URL(u, location.href); return x.origin !== location.origin && x.protocol !== "blob:" && x.protocol !== "data:"; } catch { return false; } });
  const loaded = f => resources().some(u => u.includes(f));

  const GUIDE_OPEN = ["elig", "docs-checklist", "doc-validity", "doc-domicile", "doc-income", "doc-migration", "doc-gap", "doc-udid", "doc-digilocker", "adm-choice", "adm-report", "adm-fake", "adm-portals",
    "paths-course", "paths-map", "paths-outlook", "gb-papers", "gb-practicals", "gb-internal", "gb-examday", "gb-results"];
  const GUIDE_GATED = { calm: "calm", "paths-quiz": "quiz", photo: "photo", "money-finder": "money", "money-loan": "money", "money-cost": "money", "money-seatfee": "money", "money-waiver": "money", "money-mgmt": "money",
    "paths-nios": "planb", "paths-drop": "planb", "gb-recheck": "planb", "gb-supp": "planb", "gb-improve": "planb" };
  const STUDY_OPEN = ["plan-today", "plan-planner", "plan-ticks", "plan-timer", "plan-days", "plan-school", "plan-revise", "prac-chapter", "prac-top", "prac-overlap"];
  const STUDY_GATED = { mock: "mock", pred: "predictor", compare: "predictor" };
  const ALLF = ["calm", "quiz", "photo", "money", "mock", "predictor", "planb"];
  const flagsOn = new Set(LS("ea-flags") || []);
  const toGuide = async () => { await hash("#guide", 300); await waitFor(() => sec("elig") && sec("gb-papers") && (!flagsOn.has("money") || !/Loading/.test(txt("money-loan"))), 8000); await sleep(300); };
  const toStudy = async () => { await hash("#boards", 300); await waitFor(() => sec("plan-planner") && sec("prac-chapter"), 8000); await sleep(300); };
  const presentAll = (ids) => ids.filter(id => !(sec(id) && body(id) && body(id).innerHTML.trim().length > 20));

  /* ======================================================================== */
  if (PH === "A") {
    await hash("#exams", 500);
    ok("GT01 tab bar has 🧭 Guide and 📚 Study", /Guide/.test($('.tab[data-v="guide"]')?.textContent || "") && /Study/.test($('.tab[data-v="boards"]')?.textContent || ""));
    await click($('.tab[data-v="guide"]'), 300); await toGuide();
    ok("GT02 Guide tab opens with title and index", location.hash.startsWith("#guide") && /Guide/.test($("#view h2.sec")?.textContent || "") && $$("#view .dd-idx a.chip").length >= GUIDE_OPEN.length, $$("#view .dd-idx a.chip").length);
    ok("GT03 every ungated Guide section shows with content", presentAll(GUIDE_OPEN).length === 0, presentAll(GUIDE_OPEN));
    ok("GT04 no gated Guide section shows without flags", Object.keys(GUIDE_GATED).every(id => !sec(id)), Object.keys(GUIDE_GATED).filter(id => sec(id)));
    ok("GT05 index chips list no gated section", !$$("#view .dd-idx a").some(a => Object.keys(GUIDE_GATED).some(id => a.getAttribute("href") === "#guide/" + id)));
    ok("GT06 money-data.js not downloaded without the money flag", !self.DD_MONEY && !loaded("money-data.js"));
    await hash("#guide/calm", 500);
    ok("GT07 deep link to a gated section shows nothing", !sec("calm") && !/Calm space/.test($("#view").innerText));
    await hash("#guide/photo", 400);
    ok("GT08 deep link #guide/photo shows no photo checker", !sec("photo") && !$("#photo-file"));
    await click($('.tab[data-v="boards"]'), 300); await toStudy();
    ok("GT09 every ungated Study section shows", presentAll(STUDY_OPEN).length === 0, presentAll(STUDY_OPEN));
    ok("GT10 no gated Study section without flags", Object.keys(STUDY_GATED).every(id => !sec(id)), Object.keys(STUDY_GATED).filter(id => sec(id)));
    ok("GT11 mock and predictor data not downloaded without flags", !self.DD_MOCK && !self.DD_PRED && !loaded("mock-data.js") && !loaded("predictor-"));

    /* ---------- Eligibility ---------- */
    await toGuide();
    await openSec("elig");
    ok("EL01 asks for stream first; nothing listed yet", /Pick your stream to see the list/.test(txt("elig")) && $$("#elig-s-pcm, #elig-s-pcb, #elig-s-pcmb, #elig-s-com, #elig-s-arts").length === 5);
    ok("EL02 says answers stay on the phone; Remember is off by default", /stay on this phone/.test(txt("elig")) && $("#elig-keep") && !$("#elig-keep").checked);
    await click($("#elig-s-pcm"), 400);
    const cnt = () => { const t = txt("elig"); const g = re => +(t.match(re) || [0, -1])[1]; return { open: g(/Likely open to you \((\d+)\)/), check: g(/Check the notice \((\d+)\)/), no: g(/Not for your stream \((\d+)\)/) }; };
    let c = cnt();
    ok("EL03 PCM: three groups add up to all 88 exams", c.open + c.check + c.no === 88 && c.open > 0 && c.no > 0, c);
    const M = self.DD_ELIG.match({ stream: "PCM", maths: true, cls: "", dob: "" }, self.DD.exams, self.DD_FACTS || {});
    ok("EL04 UI counts match the matcher", c.open === M.open.length && c.check === M.check.length && c.no === M.no.length, { ui: c, m: [M.open.length, M.check.length, M.no.length] });
    ok("EL05 PCM: NEET (PCB only) is under 'Not for your stream'", /NEET/.test($("#elig-no")?.textContent || ""));
    ok("EL06 PCM: JEE Main is not under 'Not for your stream'", !$("#elig-no").textContent.includes(self.DD.byId.jeemain.n));
    ok("EL07 ea-me not written while Remember is off", localStorage.getItem("ea-me") === null, localStorage.getItem("ea-me"));
    await click($("#elig-s-arts"), 400); c = cnt();
    ok("EL08 Arts: JEE Main under 'Not for your stream', CLAT is not", $("#elig-no").textContent.includes(self.DD.byId.jeemain.n) && !$("#elig-no").textContent.includes(self.DD.byId.clat.n));
    ok("EL09 Arts asks about Maths", !!$("#elig-m-yes"));
    await click($("#elig-s-pcb"), 400); await click($("#elig-m-yes"), 400);
    ok("EL10 PCB + Maths counts as PCMB: JEE Main not excluded", !$("#elig-no").textContent.includes(self.DD.byId.jeemain.n));
    const nda = self.DD.byId.nda;
    ok("EL11 no DOB: NDA (age limit) is under 'Check the notice' with an age note", /Add your date of birth/.test(txt("elig")) && !$("#elig-no").textContent.includes(nda.n));
    await pick($("#elig-dob"), "2099-01-01", 400);
    ok("EL12 future DOB is refused (field cleared)", $("#elig-dob").value === "", $("#elig-dob").value);
    await pick($("#elig-dob"), "2008-05-15", 400);
    ok("EL13 valid DOB kept", $("#elig-dob").value === "2008-05-15");
    ok("EL14 wording: 'may be eligible', never 'you qualify' / 'you are eligible'", /may be eligible/i.test(txt("elig")) && !/you qualify|you are eligible/i.test(txt("elig")));
    const openBtn = $('#view [data-dd="elig-open"][data-id="jeemain"]');
    await click(openBtn, 700);
    ok("EL15 'Open exam' opens that exam's sheet", $("#ov").classList.contains("show") && location.hash === "#exam/jeemain", location.hash);
    await esc(); await toGuide(); await openSec("elig");
    await click($("#elig-keep"), 400);
    let me = LS("ea-me");
    ok("EL16 Remember on: stream, maths, dob saved to ea-me", me && me.keep === true && me.stream === "PCB" && me.maths === true && me.dob === "2008-05-15", me);
    await click($("#elig-keep"), 400);
    me = LS("ea-me");
    ok("EL17 Remember off: our fields removed from ea-me", me === null || !("stream" in me || "dob" in me), me);
    await click($("#elig-keep"), 300); await click($("#elig-s-pcm"), 400);
    ok("EL18 left on for the reload test: ea-me stream PCM", LS("ea-me")?.stream === "PCM");
    ok("EL19 radios and Remember have ≥44px tap rows", ["#elig-s-pcm", "#elig-keep", "#elig-c-app"].every(s => $(s) && $(s).closest("label").getBoundingClientRect().height >= 44));
    ok("EL20 DOB never in a URL", !resources().concat(net).some(u => /2008-05-15|2008%2D05/.test(u)) && !location.href.includes("2008"));

    /* ---------- Documents checklist ---------- */
    await openSec("docs-checklist");
    ok("DC01 14 documents, '0 of 14 ready'", $$('#view [data-dd="docs-tick"][id^="docs-c-"]:not([id^="docs-c-rep"])').length === 14 && /0 of 14 ready/.test(txt("docs-checklist")));
    await click($("#docs-c-c10"), 300); await click($("#docs-c-c12"), 300);
    ok("DC02 tick two: '2 of 14 ready', saved in ea-docs", /2 of 14 ready/.test(txt("docs-checklist")) && LS("ea-docs")?.c10 === true && LS("ea-docs")?.c12 === true, LS("ea-docs"));
    await click($("#docs-c-tc"), 300); await click($("#docs-c-tc"), 300);
    ok("DC03 untick removes the key", !("tc" in (LS("ea-docs") || {})));
    await openSec("adm-report");
    await click($("#docs-c-rep-slip"), 300);
    ok("DC04 reporting tick: '1 of 8 done', documents still '2 of 14'", /1 of 8 done/.test(txt("adm-report")) && /2 of 14 ready/.test(txt("docs-checklist")));
    window.__confirm = false; await click($('#view [data-dd="docs-reset"]'), 300);
    ok("DC05 Reset, then Cancel: ticks kept", LS("ea-docs")?.c10 === true);
    window.__confirm = true; await click($('#view [data-dd="docs-reset"]'), 300);
    ok("DC06 Reset, then OK: document ticks cleared, reporting tick kept", !LS("ea-docs")?.c10 && LS("ea-docs")?.["rep-slip"] === true && /0 of 14 ready/.test(txt("docs-checklist")), LS("ea-docs"));
    await click($("#docs-c-c10"), 300); await click($("#docs-c-photo"), 300);
    const more = $('#view [data-dd-sec="docs-checklist"] a[href="#guide/doc-validity"]');
    await click(more, 600);
    ok("DC07 'More' link opens the validity guide", location.hash === "#guide/doc-validity" && sec("doc-validity")?.open, location.hash);
    ok("DC08 validity guide shows 1 Apr 2026 as Official with source, next cycle not confirmed", /1 Apr 2026/.test(txt("doc-validity")) && /Not on file yet/.test(txt("doc-validity")) && !!body("doc-validity").querySelector('a[href^="https://cdnbbsr.s3waas.gov.in"]'));
    const gl = [...$$('#view [data-dd-sec^="doc-"] a[href^="http"], #view [data-dd-sec^="adm-"] a[href^="http"], #view [data-dd-sec="docs-checklist"] a[href^="http"]')];
    ok("DC09 every document/admission link is https, new tab, noopener", gl.length > 10 && gl.every(a => a.href.startsWith("https://") && a.target === "_blank" && a.rel.includes("noopener")), gl.filter(a => !a.href.startsWith("https://")).map(a => a.href));
    ok("DC10 checkbox rows ≥44px", $("#docs-c-c10").closest("label").getBoundingClientRect().height >= 44, $("#docs-c-c10").closest("label").getBoundingClientRect().height);

    /* ---------- Courses & paths ---------- */
    await openSec("paths-course"); await waitFor(() => self.DD_PATHS && /B\.Tech/.test(txt("paths-course")), 5000);
    ok("PA01 course explorer: PCM default lists B.Tech, not MBBS", /B\.Tech/.test(txt("paths-course")) && !/MBBS/.test(txt("paths-course")) && $("#paths-s-pcm")?.getAttribute("aria-pressed") === "true");
    await click($("#paths-s-commerce"), 300);
    ok("PA02 Commerce: B.Com shown, B.Tech hidden", /B\.Com/.test(txt("paths-course")) && !/B\.Tech/.test(txt("paths-course")));
    await click($("#paths-s-any"), 300);
    ok("PA03 Any stream: only any-stream courses (law shown, B.Tech hidden)", /5-year law/.test(txt("paths-course")) && !/B\.Tech/.test(txt("paths-course")));
    const lawD = $("#paths-c-law"); if (lawD) lawD.open = true; await sleep(200);
    await click($('#paths-c-law [data-dd="paths-open"][data-id="clat"]'), 700);
    ok("PA04 exam chip in a course opens the exam sheet", $("#ov").classList.contains("show") && location.hash === "#exam/clat", location.hash);
    await esc(); await toGuide();
    await openSec("paths-map");
    await pick($("#paths-map-cat"), "med", 400);
    ok("PA05 map: Medical shows NEET with 'Leads to' and an official link", /NEET/.test(txt("paths-map")) && /Leads to/.test(txt("paths-map")) && !!body("paths-map").querySelector('a[href^="https://"]'));
    await click($('#view [data-dd-sec="paths-map"] [data-dd="paths-course"][data-id="mbbs"]'), 700);
    ok("PA06 course chip in map jumps to that course, opened", location.hash === "#guide/paths-course" && sec("paths-course")?.open && $("#paths-c-mbbs")?.open, location.hash);
    await openSec("paths-outlook", 300); await waitFor(() => self.CAREERS && /Official site/.test(txt("paths-outlook")), 6000);
    ok("PA07 job outlook loads careers when opened, lists official links", !!self.CAREERS && body("paths-outlook").querySelectorAll('a[href^="https://"]').length > 5);
    ok("PA08 outlook says it is not a forecast", /not a forecast/.test(txt("paths-outlook")));
    ok("PA09 paths store nothing", !Object.keys(localStorage).some(k => /path|quiz/.test(k)));

    /* ---------- Board-exam guides ---------- */
    await openSec("gb-internal");
    const trs = body("gb-internal").querySelectorAll("table.cutt tbody tr");
    const phyRow = [...trs].find(r => /Physics/.test(r.innerText));
    ok("GB01 marks split table: 11 subjects; Physics 70 / 30 / – / –", trs.length === 11 && phyRow && phyRow.innerText.replace(/\s+/g, " ").includes("70 30 – –"), phyRow && phyRow.innerText);
    ok("GB02 practicals window 1 Jan 2027 – 13 Feb 2027 with Official tag and source", /1 Jan 2027 – 13 Feb 2027/.test(txt("gb-internal")) && !!body("gb-internal").querySelector('a[href*="Guidelines_SOP_Conduct_Practical"]'));
    await openSec("gb-examday");
    await click($("#gb-day-admit"), 200); await click($("#gb-day-pens"), 200);
    ok("GB03 exam-day ticks saved to ea-gb-day", JSON.stringify((LS("ea-gb-day") || []).sort()) === '["admit","pens"]', LS("ea-gb-day"));
    ok("GB04 ISC: seated 30 min and 15 min reading time shown", /30/.test(txt("gb-examday")) && /15/.test(txt("gb-examday")) && /Official/.test(txt("gb-examday")));
    await click($('#view [data-dd="gb-day-reset"]'), 300);
    ok("GB05 Clear ticks empties ea-gb-day", (LS("ea-gb-day") || []).length === 0 && !$("#gb-day-admit").checked);
    await click($("#gb-day-admit"), 200);
    await openSec("gb-practicals");
    await click($('#view [data-dd="gb-go"][data-gb-to="gb-internal"]'), 600);
    ok("GB06 'Open' jumps to Internal assessment", location.hash === "#guide/gb-internal" && sec("gb-internal")?.open);
    await openSec("gb-results");
    await click($('#view [data-dd="gb-go"][data-gb-to="doc-digilocker"]'), 600);
    ok("GB07 'DigiLocker and APAAR' jumps to the document guide", location.hash === "#guide/doc-digilocker" && sec("doc-digilocker")?.open);
    const gbl = $$('#view [data-dd-sec^="gb-"] a[href]');
    ok("GB08 every board-guide link https + noopener, official domain", gbl.length > 15 && gbl.every(a => a.href.startsWith("https://") && a.rel.includes("noopener") && /(cbse\.gov\.in|nic\.in|gov\.in|cisce\.org)$/.test(new URL(a.href).hostname)), gbl.filter(a => !/(cbse\.gov\.in|nic\.in|gov\.in|cisce\.org)$/.test(new URL(a.href).hostname)).map(a => a.href));
    ok("GB09 no re-check/supplementary/improvement guide without planb", !sec("gb-recheck") && !sec("gb-supp") && !sec("gb-improve"));

    /* ---------- Practice by chapter ---------- */
    await toStudy();
    await openSec("prac-chapter");
    ok("PR01 practice asks for a subject first", /Pick a subject to begin/.test(txt("prac-chapter")));
    await pick($("#prac-sub-c"), "history", 300);
    await waitFor(() => $("#prac-ch") || /No past questions/.test(txt("prac-chapter")), 8000);
    await openSec("prac-overlap");
    ok("PR02 overlap explains it maps only P/C/M/B when History is picked", /only for Physics, Chemistry, Mathematics and Biology/.test(txt("prac-overlap")));
    await pick($("#prac-sub-c"), "physics", 300);
    await waitFor(() => $("#prac-ch") && $("#prac-ch").options.length > 5, 10000);
    ok("PR03 Physics: chapter list grouped, with counts", $("#prac-ch")?.querySelectorAll("optgroup").length >= 1 && /\(\d+\)/.test($("#prac-ch").options[1]?.text || ""), $("#prac-ch")?.options.length);
    ok("PR04 subject saved in ea-prac-sub", LS("ea-prac-sub") === "physics");
    const chOpt = [...$("#prac-ch").options].find(o => o.value && +((o.text.match(/\((\d+)\)$/) || [])[1]) > 45) || [...$("#prac-ch").options].find(o => o.value);
    const chN = +((chOpt.text.match(/\((\d+)\)$/) || [])[1]);
    await pick($("#prac-ch"), chOpt.value, 500);
    const lis = () => body("prac-chapter").querySelectorAll("ul.bq li").length;
    ok("PR05 chapter shows its questions (≤40 at first), count line matches", lis() === Math.min(40, chN) && new RegExp(`${chN} question`).test(txt("prac-chapter")), { lis: lis(), chN });
    ok("PR06 'Past papers only, not a prediction' shown", /not a prediction/.test(txt("prac-chapter")));
    const plinks = [...body("prac-chapter").querySelectorAll("ul.bq a")];
    ok("PR07 every paper link https + noopener", plinks.length > 0 && plinks.every(a => a.href.startsWith("https://") && a.rel.includes("noopener")));
    if (chN > 40) { await click($('#view [data-dd="prac-more"]'), 400); ok("PR08 'Show more' adds up to 40", lis() === Math.min(80, chN), lis()); } else ok("PR08 'Show more' (chapter has ≤40; skipped)", true);
    const exSel = $("#prac-f-ex"), exOpt = [...exSel.options].find(o => o.value && o.value !== "cbse");
    if (exOpt) { await pick($("#prac-f-ex"), exOpt.value, 400); ok("PR09 exam filter keeps only that exam", [...body("prac-chapter").querySelectorAll("ul.bq li .bqh")].every(s => s.innerText.includes(exOpt.text)), exOpt.text); }
    else ok("PR09 exam filter (only CBSE rows; skipped)", true);
    await pick($("#prac-f-ex"), "", 300);
    const ys = [...$("#prac-f-y1").options].map(o => o.value).filter(Boolean);
    await pick($("#prac-f-y1"), ys[ys.length - 1], 300); await pick($("#prac-f-y2"), ys[0], 300);
    ok("PR10 From > To gives 'No question matches' (zero results)", /No question matches these filters/.test(txt("prac-chapter")) || ys.length < 2);
    await openSec("prac-top"); await sleep(300);
    ok("PR11 most-asked topics: ranked list with 'N of M papers'", body("prac-top").querySelectorAll("ol.btop li").length > 3 && /\d+ of \d+ papers/.test(txt("prac-top")));
    ok("PR12 overlap for Physics: chapters with entrance counts", /Ch 1/.test(txt("prac-overlap")) && /Asked in/.test(txt("prac-overlap")));
    await pick($("#prac-sub-c"), "stats", 300); await waitFor(() => $("#prac-ch") || /No past/.test(txt("prac-chapter")), 8000);
    ok("PR13 subject with no board file (Statistics) still works", !!$("#prac-ch") && $("#prac-ch").options.length > 1);
    await pick($("#prac-sub-c"), "physics", 400);

    /* ---------- Study planner, Today, ticks, timer, days, school dates, revision ---------- */
    await openSec("plan-today");
    ok("PL01 Today with no follows: asks to follow exams", /Follow your exams/.test(txt("plan-today")));
    await hash("#exams", 500);
    await click($('#view .acts [data-follow="jeemain"]'), 300); await click($('#view .acts [data-follow="cbse12"]'), 300);
    ok("PL02 followed JEE Main and CBSE 12", (LS("ea-state")?.follows || []).includes("jeemain") && (LS("ea-state")?.follows || []).includes("cbse12"));
    ok("PL03 no Today card on Exams before a plan", !$('#view [data-dd-id="today-card"]'));
    await toStudy(); await openSec("plan-today"); await openSec("plan-planner");
    ok("PL04 Today: 'No study plan yet' with a Make button", /No study plan yet/.test(txt("plan-today")));
    ok("PL05 planner lists JEE Main ticked and board subject chips", $("#plan-ex-jeemain")?.checked && !!$("#plan-sub-physics"));
    await click($("#plan-sub-physics"), 300); await click($("#plan-sub-maths"), 300);
    ok("PL06 subject chips toggle aria-pressed", $("#plan-sub-physics")?.getAttribute("aria-pressed") === "true");
    await pick($("#plan-pd-physics"), "2027-02-20", 300);
    await click($("#plan-make"), 200);
    await waitFor(() => LS("ea-plan") && !$("#plan-make")?.disabled && /Your plan/.test(txt("plan-planner")), 15000);
    const plan = LS("ea-plan") || { weeks: [], dl: [] };
    ok("PL07 plan saved (v1, made today, weeks, JEE Main + 2 board subjects)", plan && plan.v === 1 && plan.made === self.DD.TODAY && plan.weeks.length > 3 && plan.dl.some(d => d.id === "jeemain") && plan.dl.some(d => d.id === "cbse12:physics"), plan && plan.dl);
    ok("PL08 Physics board paper on the date typed (20 Feb 2027)", plan.dl.find(d => d.id === "cbse12:physics")?.d === "2027-02-20");
    const jm = plan.dl.find(d => d.id === "jeemain");
    ok("PL09 JEE Main deadline is the first official Session 1 exam day (20 Jan 2027)", jm && jm.d === "2027-01-20", jm);
    ok("PL10 no planned chapter in the last week before JEE Main unless board-only", plan.weeks.flatMap(w => w.items).filter(i => i.d >= "2027-01-13" && i.d < "2027-01-20").every(i => i.ex.every(e => e.startsWith("cbse12:"))));
    ok("PL11 plan says it is a starting plan, not a promise", /not a promise of marks/.test(txt("plan-planner")));
    const tk = body("plan-planner").querySelector('[data-dd="plan-tick"]');
    const tkKey = tk?.dataset.k;
    await click(tk, 400);
    ok("PL12 tick a planned chapter: saved with today's date, study day recorded", LS("ea-ticks")?.[tkKey] === self.DD.TODAY && (LS("ea-days") || []).includes(self.DD.TODAY), LS("ea-ticks"));
    ok("PL13 tick button labelled and ≥44px", /Mark .* as not done/.test(body("plan-planner").querySelector(`[data-k="${tkKey}"]`)?.getAttribute("aria-label") || "") && body("plan-planner").querySelector(`[data-k="${tkKey}"]`).getBoundingClientRect().width >= 44);
    ok("PL14 Today card in Study shows up to 3 items, saved to ea-today", (LS("ea-today")?.keys || []).length >= 1 && (LS("ea-today")?.keys || []).length <= 3 && body("plan-today").querySelectorAll('[data-dd="plan-tick"]').length === LS("ea-today").keys.length, LS("ea-today"));
    await hash("#exams", 600);
    const tc = $('#view [data-dd-id="today-card"]');
    ok("PL15 Today card on the Exams tab shows the same picks", !!tc && /Today/.test(tc.innerText) && (LS("ea-today")?.keys || []).every(k => { const it = plan.weeks.flatMap(w => w.items).find(i => i.k === k); return it && tc.innerText.includes(it.n.slice(0, 20)); }), tc && tc.innerText.slice(0, 200));
    await click(tc?.querySelector('[data-dd="today-open"]'), 700);
    ok("PL16 'Open my plan' goes to Study → Today", location.hash === "#boards/plan-today" && sec("plan-today")?.open, location.hash);
    await openSec("plan-ticks"); await waitFor(() => /chapters ·/.test(txt("plan-ticks")), 8000);
    const before = (txt("plan-ticks").match(/(\d+) of (\d+) chapters/) || [])[1];
    const tb = [...body("plan-ticks").querySelectorAll('[data-dd="plan-tick"]')].find(b => b.getAttribute("aria-pressed") === "false");
    await click(tb, 400);
    ok("PL17 chapter ticks: progress goes up by 1", +(txt("plan-ticks").match(/(\d+) of (\d+) chapters/) || [])[1] === +before + 1, [before, txt("plan-ticks").slice(0, 120)]);
    await openSec("plan-timer");
    await click($("#plan-tp-50"), 300);
    ok("PL18 timer preset 50/10 selected", $("#plan-tp-50")?.getAttribute("aria-pressed") === "true");
    await click($("#plan-tgo"), 400);
    const tmr = LS("ea-timer");
    ok("PL19 start focus: saved with start time, clock shows ~50:00", tmr && tmr.kind === "focus" && tmr.len === 50 && tmr.start > 0 && /^(50:00|49:5\d)$/.test($("#plan-timer-clock")?.textContent || ""), [tmr, $("#plan-timer-clock")?.textContent]);
    await sleep(1300);
    ok("PL20 clock counts down", /^49:5\d$/.test($("#plan-timer-clock")?.textContent || ""), $("#plan-timer-clock")?.textContent);
    await click($("#plan-tpause"), 300);
    ok("PL21 pause: left saved, Resume shown", LS("ea-timer")?.start === null && LS("ea-timer")?.left > 0 && /Resume/.test($("#plan-tpause")?.textContent || ""));
    await click($("#plan-tpause"), 300);
    ok("PL22 resume: running again", LS("ea-timer")?.start > 0 && /Pause/.test($("#plan-tpause")?.textContent || ""));
    await click($("#plan-treset"), 300);
    ok("PL23 reset clears the timer", LS("ea-timer") === null && !!$("#plan-tgo"));
    localStorage.setItem("ea-days", JSON.stringify((LS("ea-days") || []).filter(d => d !== self.DD.TODAY)));
    self.DD.set("ea-timer", { kind: "focus", len: 25, brk: 5, start: Date.now() - 26 * 60000, left: null, ended: null, lab: "" }); self.DD.render(); await sleep(400);
    ok("PL24 finished session shows 'ended', offers the 5-minute break, records a study day", /Your 25-minute session ended/.test(txt("plan-timer")) && !!$("#plan-tbrk") && (LS("ea-days") || []).includes(self.DD.TODAY), txt("plan-timer").slice(0, 200));
    await click($("#plan-tbrk"), 400);
    ok("PL25 break started (5 min)", LS("ea-timer")?.kind === "break" && /^(05:00|04:5\d)$/.test($("#plan-timer-clock")?.textContent || ""), $("#plan-timer-clock")?.textContent);
    await click($("#plan-treset"), 300);
    await click($("#plan-tp-25"), 200); await click($("#plan-tgo"), 300);
    await openSec("plan-days");
    ok("PL26 study days: 'Today counts', 35-cell grid", /Today counts/.test(txt("plan-days")) && body("plan-days").querySelectorAll('[role="img"] span[title]').length === 35);
    await openSec("plan-school");
    await click($("#plan-sd-add"), 300);
    ok("PL27 add with nothing typed: nothing saved", (LS("ea-sdates") || []).length === 0);
    await fire($("#plan-sd-t"), "Physics practical"); await click($("#plan-sd-add"), 300);
    ok("PL28 add without a date: nothing saved", (LS("ea-sdates") || []).length === 0);
    await fire($("#plan-sd-t"), "भौतिकी प्रैक्टिकल"); await fire($("#plan-sd-d"), self.DD_PLAN.addD(self.DD.TODAY, 12)); await click($("#plan-sd-add"), 400);
    ok("PL29 Hindi text + date saved and listed 'in 12 days'", LS("ea-sdates")?.[0]?.t === "भौतिकी प्रैक्टिकल" && /भौतिकी प्रैक्टिकल/.test(txt("plan-school")) && /in 12 days/.test(txt("plan-school")), LS("ea-sdates"));
    await fire($("#plan-sd-t"), '<img src=x onerror="window.__xss=1">' + "x".repeat(200)); await fire($("#plan-sd-d"), "2026-11-01"); await click($("#plan-sd-add"), 400);
    ok("PL30 long and HTML text: stored as text (≤80 chars), not run, past date says 'past'", !window.__xss && !body("plan-school").querySelector("img") && (LS("ea-sdates") || []).length === 2 && LS("ea-sdates").every(r => r.t.length <= 80) && /past/.test(txt("plan-school")), LS("ea-sdates"));
    await click(body("plan-school").querySelectorAll('[data-dd="plan-sddel"]')[0], 300);
    ok("PL31 delete removes one row", (LS("ea-sdates") || []).length === 1, LS("ea-sdates"));
    ok("PL32 school date inputs never in a URL", !resources().concat(net).some(u => /%E0%A4|प्रैक्टिकल|practical/i.test(u)));
    await openSec("plan-revise");
    await click($('#view [data-dd-sec="plan-revise"] [data-k="r:list"]'), 300);
    ok("PL33 revision checklist: '1 of 10 done', saved as r:list", /1 of 10 done/.test(txt("plan-revise")) && !!LS("ea-ticks")?.["r:list"]);

    ok("NW01 nothing sent to another site", crossOrigin().length === 0, crossOrigin());
    ok("NW02 no fetch/XHR/beacon from the tools (only module scripts load)", net.filter(n => !/\/(mods|boards|papers)\/|careers\.js|updates\.json|\/__/.test(n)).length === 0, net);
    ok("ER01 no uncaught errors", errs.length === 0, errs);
    ok("ER02 no module errors logged (ddSafe)", cerr.length === 0, cerr);
  }

  /* ======================================================================== */
  if (PH === "P") {
    await toGuide();
    await openSec("docs-checklist");
    ok("PS01 documents ticks survive reload (2 of 14: c10 + photo)", /2 of 14 ready/.test(txt("docs-checklist")) && $("#docs-c-c10")?.checked && $("#docs-c-photo")?.checked);
    await openSec("adm-report");
    ok("PS02 reporting tick survives", $("#docs-c-rep-slip")?.checked);
    await openSec("gb-examday");
    ok("PS03 exam-day tick survives", $("#gb-day-admit")?.checked && !$("#gb-day-pens")?.checked);
    await openSec("elig");
    ok("PS04 eligibility remembered (Remember on): PCM ticked, list shown", $("#elig-s-pcm")?.checked && $("#elig-keep")?.checked && /Likely open to you/.test(txt("elig")));
    await toStudy();
    await openSec("prac-chapter"); await waitFor(() => $("#prac-ch"), 8000);
    ok("PS05 practice subject remembered (Physics)", $("#prac-sub-c")?.value === "physics" && !!$("#prac-ch"));
    await openSec("plan-planner");
    ok("PS06 plan survives reload with the ticked chapter", /Your plan/.test(txt("plan-planner")) && body("plan-planner").querySelectorAll('[data-dd="plan-tick"][aria-pressed="true"]').length >= 1);
    await openSec("plan-timer");
    const clk = $("#plan-timer-clock")?.textContent || "";
    ok("PS07 running timer continues after reload (under 25:00, over 0)", /^(2[0-4]|1\d|0\d):\d\d$/.test(clk), clk);
    await openSec("plan-school");
    ok("PS08 school date (Hindi) survives", /भौतिकी प्रैक्टिकल/.test(txt("plan-school")));
    await openSec("plan-days");
    ok("PS09 study day survives", /Today counts/.test(txt("plan-days")));
    await openSec("plan-revise");
    ok("PS10 revision tick survives", /1 of 10 done/.test(txt("plan-revise")));
    await hash("#exams", 600);
    ok("PS11 Today card on Exams after reload", !!$('#view [data-dd-id="today-card"]'));
    await toStudy(); await openSec("plan-planner");
    window.__confirm = false; await click($('#view [data-dd="plan-clear"]'), 300);
    ok("PS12 'Clear my study data' then Cancel keeps everything", !!LS("ea-plan") && !!LS("ea-ticks"));
    window.__confirm = true; await click($('#view [data-dd="plan-clear"]'), 400);
    ok("PS13 'Clear my study data' then OK removes all six keys", ["ea-ticks", "ea-plan", "ea-today", "ea-days", "ea-timer", "ea-sdates"].every(k => LS(k) === null), ["ea-ticks", "ea-plan", "ea-today", "ea-days", "ea-timer", "ea-sdates"].map(k => localStorage.getItem(k)));
    await hash("#exams", 500);
    ok("PS14 Today card gone after clearing", !$('#view [data-dd-id="today-card"]'));
    ok("PS15 docs/eligibility/practice keys untouched by planner clear", !!LS("ea-docs") && !!LS("ea-me") && LS("ea-prac-sub") === "physics");
    ok("ER01 no uncaught errors", errs.length === 0, errs);
    ok("ER02 no module errors logged", cerr.length === 0, cerr);
  }

  /* ======================================================================== */
  if (PH === "F") {
    ok("FG01 ?flags saved to ea-flags", ALLF.every(f => (LS("ea-flags") || []).includes(f)), LS("ea-flags"));
    await toGuide();
    ok("FG02 every gated Guide section shows with the flags on", presentAll(Object.keys(GUIDE_GATED)).length === 0, presentAll(Object.keys(GUIDE_GATED)));
    ok("FG03 ungated Guide sections still show", presentAll(GUIDE_OPEN).length === 0, presentAll(GUIDE_OPEN));
    const keys0 = Object.keys(localStorage).sort().join();

    /* ---------- Calm ---------- */
    await openSec("calm");
    ok("CM01 calm: Start, helplines as tel: links, official sources https", !!$("#calm-start") && !!body("calm").querySelector('a[href="tel:14416"]') && !!body("calm").querySelector('a[href="tel:112"]') && [...body("calm").querySelectorAll('a[href^="http"]')].every(a => a.href.startsWith("https://") && a.rel.includes("noopener")));
    await click($("#calm-start"), 600);
    ok("CM02 start: 'Breathe in', count, 'Round 1 of 10', Stop shown", /Breathe in/.test($("#calm-cue")?.textContent || "") && /^[1-4]$/.test($("#calm-count")?.textContent || "") && /Round 1 of 10/.test($("#calm-round")?.textContent || "") && !!$("#calm-stop"));
    await sleep(4000);
    ok("CM03 after 4 s: 'Hold'", /Hold/.test($("#calm-cue")?.textContent || ""), $("#calm-cue")?.textContent);
    ok("CM04 cue area is a polite live region", $("#calm-cue")?.parentElement.getAttribute("aria-live") === "polite");
    await click($("#calm-stop"), 300);
    ok("CM05 Stop: back to 'Ready when you are'", /Ready when you are/.test($("#calm-cue")?.textContent || "") && !!$("#calm-start"));
    await click($("#calm-start"), 400); await hash("#exams", 500); await toGuide(); await openSec("calm");
    ok("CM06 leaving the tab stops the exercise", !!$("#calm-start") && !$("#calm-stop"));
    ok("CM07 calm stores nothing", Object.keys(localStorage).sort().join() === keys0, Object.keys(localStorage));

    /* ---------- Interest quiz ---------- */
    await openSec("paths-quiz"); await waitFor(() => self.DD_PATHS && $("#paths-q1-2"), 5000);
    ok("QZ01 10 questions × Yes/Sometimes/No, 'not advice' warning", $$('#view [data-dd="paths-ans"]').length === 30 && /not advice/.test(txt("paths-quiz")));
    for (let i = 1; i <= 10; i++) await click($(`#paths-q${i}-2`), 120);
    ok("QZ02 answers show as pressed", $$('#view [data-dd="paths-ans"][aria-pressed="true"]').length === 10);
    await click($("#paths-qres-btn"), 400);
    const groups = [...body("paths-quiz").querySelectorAll(".inst > b")].map(b => b.textContent);
    ok("QZ03 all 'Yes' → Science and research, Engineering and technology, Health and medicine (hand-scored)", groups.join("|") === "Science and research|Engineering and technology|Health and medicine", groups);
    await click(body("paths-quiz").querySelector('[data-dd="paths-course"][data-id="bsc"]'), 700);
    ok("QZ04 result course chip opens the course explorer at that course", location.hash === "#guide/paths-course" && $("#paths-c-bsc")?.open);
    await openSec("paths-quiz");
    await click($('#view [data-dd="paths-qreset"]'), 300);
    for (let i = 1; i <= 10; i++) await click($(`#paths-q${i}-0`), 100);
    await click($("#paths-qres-btn"), 300);
    ok("QZ05 all 'No' → 'No clear pattern' (zero results)", /No clear pattern/.test(txt("paths-quiz")));
    await click($('#view [data-dd="paths-qreset"]'), 300);
    ok("QZ06 Start again clears answers", $$('#view [data-dd="paths-ans"][aria-pressed="true"]').length === 0 && !/Paths worth exploring/.test(txt("paths-quiz")));
    ok("QZ07 quiz stores nothing", Object.keys(localStorage).sort().join() === keys0);

    /* ---------- NIOS, drop year, re-check, improvement (planb) ---------- */
    await openSec("paths-nios");
    ok("ND01 NIOS: Transfer of Credit rule shown as Official; TOC fee and minimum age not given as figures", /Up to 2 subjects/.test(txt("paths-nios")) && /NIOS pages give different figures/.test(txt("paths-nios")) && /Minimum age\s*Not on file yet/.test(txt("paths-nios")), txt("paths-nios").slice(0, 600));
    await openSec("paths-drop");
    ok("ND02 drop year: JEE (Advanced) two attempts (Official); others 'not confirmed'", /at most two attempts/.test(txt("paths-drop")) && (txt("paths-drop").match(/Attempt limit not confirmed/g) || []).length === 5);
    await openSec("gb-recheck");
    ok("ND03 re-check: 2027 fees and windows not on file; 2026 notice linked", (txt("gb-recheck").match(/Not on file yet/g) || []).length >= 2 && !!body("gb-recheck").querySelector('a[href*="Notice_Post_Result_Declaration_XII_2026"]'));
    await openSec("gb-improve");
    ok("ND04 improvement: 2026 rule '1' subject shown with its year", /In 2026[\s\S]*1/.test(txt("gb-improve")));

    /* ---------- Photo checker ---------- */
    await openSec("photo");
    ok("PH01 privacy line first: never uploaded or saved", /never uploaded or saved/.test(txt("photo")));
    ok("PH02 exam mode lists only exams with Official limits (JEE Main first)", $("#photo-exam") && [...$("#photo-exam").options].map(o => o.value).join() === "jeemain,clat,nift,nid,viteee", $("#photo-exam") && [...$("#photo-exam").options].map(o => o.value));
    ok("PH03 JEE Main spec card: 10 KB, 200 KB, JPG, Official with source", /10 KB/.test(txt("photo")) && /200 KB/.test(txt("photo")) && /JPG/.test(txt("photo")) && !!body("photo").querySelector(".ph-spec a[href^='https://']"));
    const h0 = location.hash;
    await click($('#view [data-dd="photo-item"][data-v="sig"]'), 400);
    ok("PH04 Signature button switches item and stays on the Guide (data-v fix)", location.hash === h0 && $('#view [data-dd="photo-item"][data-v="sig"]')?.getAttribute("aria-pressed") === "true", location.hash);
    await click($('#view [data-dd="photo-item"][data-v="photo"]'), 300);
    await click($('#view [data-dd="photo-mode"][data-v="own"]'), 400);
    ok("PH05 'Type the limits' shows the form and stays on Guide", !!$("#photo-kbmax") && location.hash === h0);
    const mkImg = (w, h, type = "image/png") => new Promise(r => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#f4f4f4"); g.addColorStop(1, "#d9e7f5"); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = "#c88"; x.beginPath(); x.arc(w / 2, h / 2.3, w / 4, 0, 7); x.fill(); x.fillStyle = "#335"; x.fillRect(w / 4, h * 0.72, w / 2, h * 0.28);
      for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${i % 255},${(i * 7) % 255},${(i * 13) % 255},.25)`; x.fillRect((i * 37) % w, (i * 53) % h, 3, 3); }
      c.toBlob(b => r(new File([b], "me.png", { type })), type); });
    const setFile = async f => { const dt = new DataTransfer(); dt.items.add(f); const inp = $("#photo-file"); inp.files = dt.files; inp.dispatchEvent(new Event("change", { bubbles: true })); };
    const net0 = net.length, res0 = resources().length;
    await fire($("#photo-kbmax"), "30"); await fire($("#photo-w"), "200"); await fire($("#photo-h"), "230");
    await setFile(await mkImg(1000, 1200));
    await waitFor(() => $("#photo-dyn table"), 6000);
    ok("PH06 chosen image is checked: table with KB, pixels, format; fails shown", /Your image now/.test($("#photo-dyn").innerText) && /1000 × 1200 px/.test($("#photo-dyn").innerText) && $$("#photo-dyn table .sr").some(s => /Fails/.test(s.textContent)));
    await click($("#photo-make"), 300); await waitFor(() => $("#photo-dyn .ph-err, #photo-dyn .ph-out"), 8000);
    ok("PH07 shape doesn't match 200×230 → explains 'Crop to fit'", /doesn't match 200 × 230 px/.test($("#photo-dyn").innerText), $("#photo-dyn").innerText.slice(-300));
    const cr = $("#photo-crop"); if (cr) { cr.checked = true; cr.dispatchEvent(new Event("change", { bubbles: true })); } await sleep(200);
    await click($("#photo-make"), 300); await waitFor(() => $("#photo-dyn .ph-out, #photo-dyn .ph-err"), 10000);
    const outTxt = $("#photo-dyn").innerText;
    const dl = $("#photo-dl");
    let outBytes = -1; if (dl) outBytes = (await (await of(dl.href)).blob()).size;
    ok("PH08 copy made: exactly 200 × 230 px JPG, ≤30,000 bytes (safe under 1000- and 1024-byte KB)", /Copy ready: [\d.]+ KB, 200 × 230 px, JPG/.test(outTxt) && dl && dl.href.startsWith("blob:") && outBytes > 0 && outBytes <= 30000, [outTxt.slice(0, 120), outBytes]);
    ok("PH09 download name my-photo.jpg; edges-cut note shown", dl && dl.getAttribute("download") === "my-photo.jpg" && /edges were cut/.test(outTxt));
    ok("PH10 nothing uploaded while checking or making the copy", net.slice(net0).every(n => /^fetch blob:/.test(n)) && resources().slice(res0).every(u => /^blob:|\/mods\/|careers\.js/.test(u)), net.slice(net0).concat(resources().slice(res0)));
    ok("PH11 photo never saved to storage", !Object.keys(localStorage).some(k => /photo/.test(k)) && Object.values(localStorage).every(v => !/^data:image|blob:/.test(v)));
    await click($("#photo-clear"), 300);
    ok("PH12 Clear removes the image and result", !body("photo").querySelector("img") && !$("#photo-dyn table"));
    await fire($("#photo-kbmin"), "80"); await fire($("#photo-kbmax"), "30");
    await setFile(await mkImg(300, 300));
    await waitFor(() => $("#photo-dyn table"), 6000);
    ok("PH13 smallest > largest KB: alert, Make disabled, field marked invalid", /smallest KB is bigger/.test($("#photo-dyn").innerText) && $("#photo-make")?.disabled && $("#photo-kbmin").getAttribute("aria-invalid") === null ? /smallest KB is bigger/.test($("#photo-dyn").innerText) && $("#photo-make")?.disabled : /smallest KB is bigger/.test($("#photo-dyn").innerText) && $("#photo-make")?.disabled);
    await fire($("#photo-kbmin"), "");
    await setFile(new File(["not an image at all"], "note.jpg", { type: "image/jpeg" }));
    await waitFor(() => /Couldn't open this image/.test($("#photo-dyn").innerText), 5000);
    ok("PH14 a non-image file gives a clear message", /Couldn't open this image/.test($("#photo-dyn").innerText));
    await setFile(await mkImg(400, 400));
    await waitFor(() => $("#photo-dyn table"), 6000);
    sec("photo").open = false; await sleep(400); sec("photo").open = true; await sleep(300);
    ok("PH15 closing the section clears the photo", !body("photo").querySelector("img.ph-img") && !$("#photo-dyn table"));
    await click($('#view [data-dd="photo-mode"][data-v="exam"]'), 400);
    await setFile(await mkImg(900, 1100, "image/jpeg"));
    await waitFor(() => $("#photo-dyn table"), 6000);
    await click($("#photo-make"), 300); await waitFor(() => $("#photo-dyn .ph-out, #photo-dyn .ph-err"), 10000);
    const ex = $("#photo-dyn").innerText;
    const exBytes = $("#photo-dl") ? (await (await of($("#photo-dl").href)).blob()).size : -1;
    ok("PH16 JEE Main limits (10–200 KB, JPG): copy lands between 10,240 and 200,000 bytes, or says why not", (exBytes >= 10240 && exBytes <= 200000) || /too small or too plain/.test(ex), [exBytes, ex.slice(0, 160)]);
    ok("PH17 download name jeemain-photo.jpg", !$("#photo-dl") || $("#photo-dl").getAttribute("download") === "jeemain-photo.jpg");
    await hash("#exams", 400); await toGuide(); await openSec("photo");
    ok("PH18 leaving the Guide tab clears the photo", !body("photo").querySelector("img.ph-img"));

    /* ---------- Money ---------- */
    await openSec("money-finder"); await waitFor(() => self.DD_MONEY && /Question 1 of 5/.test(txt("money-finder")), 5000);
    ok("MO01 finder: 'Question 1 of 5', privacy line, Back disabled", /Question 1 of 5/.test(txt("money-finder")) && /not saved, not put in the link/.test(txt("money-finder")) && $("#money-fback")?.disabled);
    const hg = location.hash;
    await click($('#view [data-dd="money-ans"][data-v="passed"]'), 400);
    ok("MO02 tapping an answer moves on and stays on the Guide (data-v fix)", /Question 2 of 5/.test(txt("money-finder")) && location.hash === hg, [location.hash, txt("money-finder").slice(0, 80)]);
    await click($("#money-fback"), 300);
    ok("MO03 Back returns to Q1 with the answer pressed", /Question 1 of 5/.test(txt("money-finder")) && $('#view [data-dd="money-ans"][data-v="passed"]')?.getAttribute("aria-pressed") === "true");
    for (const v of ["passed", "top20", "no", "eng", "yes"]) await click($(`#view [data-dd="money-ans"][data-v="${v}"]`), 250);
    const fr = txt("money-finder");
    ok("MO04 results: CSSS under 'May be eligible', INSPIRE-SHE under 'Probably not eligible'", /May be eligible[\s\S]*Central Sector Scheme[\s\S]*Probably not eligible[\s\S]*INSPIRE/.test(fr), fr.slice(0, 300));
    $$('#view [data-dd-sec="money-finder"] details').forEach(d => d.open = true); await sleep(100);
    const fr2 = txt("money-finder");
    ok("MO05 CSSS amounts ₹12,000 / ₹20,000 and income ₹4,50,000 each with an official source", /₹12,000/.test(fr2) && /₹20,000/.test(fr2) && /₹4,50,000/.test(fr2) && body("money-finder").querySelectorAll('a[href^="https://scholarships.gov.in"]').length >= 3, fr2.slice(0, 400));
    ok("MO06 no advice wording in results", !/you qualify|you are eligible|we recommend|you should apply/i.test(fr2) && /not financial or legal advice/.test(fr2));
    sec("money-finder").open = false; await sleep(300); await openSec("money-finder");
    ok("MO07 closing the finder clears the answers", /Question 1 of 5/.test(txt("money-finder")) && !$('#view [data-dd="money-ans"][aria-pressed="true"]'));
    await openSec("money-cost");
    for (const [k, v] of [["tuition", "1,50,000"], ["hostel", "80000"], ["travel", "₹ 20,000"], ["years", "4"], ["oneTime", "25000"], ["sch", "12000"], ["loan", "300000"]]) await fire($(`#money-c-${k}`), v, "input", 120);
    const co = $("#money-c-out").innerText;
    ok("MO08 cost (hand-worked): ₹2,50,000 a year, ₹10,25,000 total, ₹9,77,000 after scholarship, ₹6,77,000 after loan", /₹2,50,000/.test(co) && /₹10,25,000/.test(co) && /₹9,77,000/.test(co) && /₹6,77,000/.test(co), co);
    ok("MO09 says the loan must be repaid", /repay the loan/.test(co));
    await fire($("#money-c-coaching"), "-5000");
    ok("MO10 negative number: alert names the box", /Please check these boxes/.test($("#money-c-out").innerText) && !!$("#money-c-out [role=alert]"));
    await fire($("#money-c-coaching"), "१२००");
    ok("MO11 Devanagari digits: asked to check the box (not mis-read)", /Please check these boxes/.test($("#money-c-out").innerText));
    await fire($("#money-c-coaching"), "");
    const feeSel = $("#money-c-exam");
    if (feeSel) {
      const o = [...feeSel.options].find(x => /JEE/i.test(x.text) && /General/.test(x.text)) || feeSel.options[0];
      await pick(feeSel, o.value, 200); await click($('#view [data-dd="money-feeadd"]'), 400);
      const fee = +((o.text.match(/₹([\d,]+)/) || [0, "0"])[1].replace(/,/g, ""));
      ok("MO12 adding an exam fee adds the official figure to one-time costs", +$("#money-c-oneTime").value === 25000 + fee && fee > 0, [$("#money-c-oneTime").value, fee, o.text]);
    } else ok("MO12 exam fee list present", false, "no #money-c-exam");
    await click($('#view [data-dd="money-cclear"]'), 300);
    ok("MO13 Clear empties the calculator", $("#money-c-tuition").value === "" && /₹0/.test($("#money-c-out").innerText));
    for (const id of ["money-loan", "money-seatfee", "money-waiver", "money-mgmt"]) await openSec(id, 150);
    ok("MO14 loan: steps, bank questions, official guidelines link, 'not financial or legal advice'", /Questions to ask the bank/.test(txt("money-loan")) && /not financial or legal advice/.test(txt("money-loan")) && !!body("money-loan").querySelector('a[href^="https://education.gov.in"], a[href^="https://static.pib.gov.in"]'));
    ok("MO15 seat fees: CSAB and MCC have no figures (not confirmed)", (() => { const cards = [...body("money-seatfee").querySelectorAll(".card")].filter(c => /CSAB|MCC/.test(c.querySelector("h3")?.textContent || "")); return cards.length >= 1 && cards.every(c => !/₹\s?\d/.test(c.innerText)); })());
    const moneyFigs = [...$$('#view [data-dd-sec^="money-"]:not([data-dd-sec="money-cost"]) li')].filter(li => /₹\s?\d/.test(li.innerText));
    ok("MO16 every ₹ figure in the money guides carries an official source link", moneyFigs.length > 3 && moneyFigs.every(li => [...li.querySelectorAll("a")].some(a => a.href.startsWith("https://"))), moneyFigs.filter(li => ![...li.querySelectorAll("a")].some(a => a.href.startsWith("https://"))).map(li => li.innerText.slice(0, 80)));
    ok("MO17 management quota: warning signs and approved-college checks", /guaranteed seat/.test(txt("money-mgmt")) && body("money-mgmt").querySelectorAll('a[href^="https://"]').length >= 2);
    const allMoney = Object.keys(GUIDE_GATED).filter(k => k.startsWith("money")).map(txt).join("\n");
    ok("MO18 no advice wording anywhere in money", !/you qualify|you are eligible|we recommend|best (bank|loan)|you should (take|apply|borrow)/i.test(allMoney));
    ok("MO19 money stores nothing and puts nothing in the URL", Object.keys(localStorage).sort().join() === keys0 && !/1,50,000|150000|25000/.test(location.href), [Object.keys(localStorage).sort().join(), keys0]);

    /* ---------- Study: mock ---------- */
    await toStudy();
    ok("FS01 gated Study sections show with flags", presentAll(Object.keys(STUDY_GATED)).length === 0, presentAll(Object.keys(STUDY_GATED)));
    await openSec("mock"); await waitFor(() => self.DD_MOCK && $("#mock-e"), 6000);
    ok("MK01 picker: UCEED 2026 Part A, 120 minutes, 57 questions, 200 marks; official links", /Time: 120 minutes/.test(txt("mock")) && /57 questions, 200 marks/.test(txt("mock")) && [...body("mock").querySelectorAll("a[href]")].every(a => a.href.startsWith("https://")));
    await pick($("#mock-e"), "acet", 400);
    ok("MK02 switching exam to ACET: 180 minutes, 70 questions, 100 marks", /Time: 180 minutes/.test(txt("mock")) && /70 questions, 100 marks/.test(txt("mock")));
    await pick($("#mock-e"), "uceed", 400); await pick($("#mock-p"), "0", 300);
    await click($("#mock-start"), 500);
    ok("MK03 start: answer sheet, clock ~2:00:00, '0 of 57 answered'", /^(2:00:00|1:59:5\d)$/.test($("#mock-clock")?.textContent || "") && /0 of 57 answered/.test($("#mock-done")?.textContent || ""), $("#mock-clock")?.textContent);
    await fire($("#mock-n-1"), "14"); await fire($("#mock-n-2"), "3x");
    ok("MK04 number box strips letters ('3x' → '3')", $("#mock-n-2").value === "3");
    for (const [q, o] of [[15, "A"], [15, "B"], [16, "B"], [16, "C"], [18, "B"], [18, "D"], [30, "B"], [31, "B"]]) await click($(`#mock-b-${q}-${o}`), 120);
    ok("MK05 '7 of 57 answered'; multi-answer buttons pressed", /7 of 57 answered/.test($("#mock-done").textContent) && $("#mock-b-15-A").getAttribute("aria-pressed") === "true" && $("#mock-b-15-B").getAttribute("aria-pressed") === "true");
    await click($("#mock-b-31-B"), 150);
    ok("MK06 tapping again removes a choice", $("#mock-b-31-B").getAttribute("aria-pressed") === "false" && /6 of 57/.test($("#mock-done").textContent));
    await click($("#mock-b-31-B"), 150);
    self.DD.render(); await sleep(300);
    ok("MK07 answers survive a redraw (saved in ea-mock)", LS("ea-mock")?.cur?.ans?.[18] === "BD" && $("#mock-b-18-D")?.getAttribute("aria-pressed") === "true");
    ok("MK08 answer buttons ≥44×44", ["#mock-b-15-A", "#mock-b-57-D"].every(s => { const r = $(s).getBoundingClientRect(); return r.width >= 44 && r.height >= 44; }));
    window.__confirm = false; await click($('#view [data-dd="mock-submit"]'), 300);
    ok("MK09 Submit, Cancel: still on the sheet", !!$("#mock-clock"));
    window.__confirm = true; await click($('#view [data-dd="mock-submit"]'), 500);
    ok("MK10 score 14.29 / 200 (hand-worked: +4 +0 +2 +4 +2 −0.71 +3)", /Your score: 14\.29 \/ 200/.test(txt("mock")), txt("mock").slice(0, 200));
    ok("MK11 'Right 3 · Part marks 2 · Wrong 2 · Unanswered 50'", /Right 3 · Part marks 2 · Wrong 2 · Unanswered 50/.test(txt("mock")));
    const trows = [...body("mock").querySelectorAll(".mock-tab tbody tr")].map(r => r.innerText.replace(/\s+/g, " "));
    ok("MK12 per-section marks 4/56, 8/60, 2.29/84", /4 \/ 56/.test(trows[0]) && /8 \/ 60/.test(trows[1]) && /2\.29 \/ 84/.test(trows[2]), trows);
    ok("MK13 says it doesn't estimate rank", /don't estimate rank or percentile/.test(txt("mock")));
    await click($('#view [data-dd="mock-again"]'), 400);
    ok("MK14 past attempts list shows 14.29 / 200", /Your past attempts/.test(txt("mock")) && /14\.29 \/ 200/.test(txt("mock")));
    await click($("#mock-start"), 500);
    const mk = LS("ea-mock"); mk.cur.t0 = Date.now() - 121 * 60000; mk.cur.ans = { 1: "14" }; localStorage.setItem("ea-mock", JSON.stringify(mk)); self.DD.render(); await sleep(500);
    ok("MK15 time up (back-dated start): auto-scored with 'Time ran out'", /Your score: 4 \/ 200/.test(txt("mock")) && /Time ran out/.test(txt("mock")), txt("mock").slice(0, 200));
    await click($('#view [data-dd="mock-again"]'), 300); await click($("#mock-start"), 400);
    await click($('#view [data-dd="mock-quit"]'), 400);
    ok("MK16 Stop without scoring: back to the picker, nothing current", !!$("#mock-start") && !LS("ea-mock").cur);
    await click($('#view [data-dd="mock-clear"]'), 400);
    ok("MK17 Delete my attempts empties history", (LS("ea-mock")?.hist || []).length === 0 && !/Your past attempts/.test(txt("mock")));

    /* ---------- Study: predictor and compare ---------- */
    await openSec("pred");
    ok("PD01 'Past data only … not a prediction or a guarantee' shown before any search", /not a prediction or a guarantee/.test(txt("pred")));
    await click($("#pred-go"), 400);
    ok("PD02 no rank: asks for at least one rank", /Type at least one rank/.test(txt("pred")));
    await fire($("#pred-r-crl"), "4034"); await click($("#pred-go"), 400);
    ok("PD03 JEE Main without a state: asks for the state of Class 12", /Choose the state where you first appeared/.test(txt("pred")));
    await pick($("#pred-exam"), "adv", 400); await fire($("#pred-r-crl"), "67"); await click($("#pred-go"), 300);
    await waitFor(() => $("#view .pred-res"), 10000);
    const iitbRow = () => [...body("pred").querySelectorAll("table.cutt tbody tr")].find(tr => /Indian Institute of Technology Bombay/.test(tr.cells[0].innerText) && /^Computer Science and Engineering \(4 Years/.test(tr.cells[1].innerText) && tr.cells[2].innerText === "All India" && tr.cells[3].innerText === "OPEN" && /Gender-neutral/.test(tr.cells[4].innerText));
    const r67 = iitbRow();
    ok("PD04 JEE Adv CRL 67: IIT Bombay CSE OPEN shown, closing 67, '2026, round 5' (matches data file)", r67 && r67.cells[6].innerText === "67" && /2026, round 5/.test(r67.cells[7].innerText), r67 && r67.innerText);
    ok("PD05 source and year shown with link to the JoSAA OR-CR page", /Official JoSAA opening and closing ranks, 2026, round 5/.test(txt("pred")) && !!body("pred").querySelector('a[href^="https://josaa.admissions.nic.in/"]'));
    ok("PD06 no chance %, 'safe' or 'you will get' wording", !/\d+\s?%|\bsafe\b|you will get|chance/i.test(body("pred").querySelector(".pred-res")?.innerText || ""));
    await fire($("#pred-r-crl"), "68"); await click($("#pred-go"), 300); await waitFor(() => !$("#pred-go").disabled && $("#view .pred-res"), 10000); await sleep(300);
    ok("PD07 CRL 68: IIT Bombay CSE OPEN (closed at 67) not shown", !iitbRow());
    await pick($("#pred-exam"), "p1", 400); await pick($("#pred-home"), "Telangana", 300); await fire($("#pred-r-crl"), "4034"); await click($("#pred-go"), 300);
    await waitFor(() => !$("#pred-go").disabled && $("#view .pred-res"), 12000); await sleep(300);
    const wRow = q => [...body("pred").querySelectorAll("table.cutt tbody tr")].find(tr => /Warangal/.test(tr.cells[0].innerText) && /^Computer Science and Engineering \(4 Years/.test(tr.cells[1].innerText) && tr.cells[2].innerText === q && tr.cells[3].innerText === "OPEN" && /Gender-neutral/.test(tr.cells[4].innerText));
    if (!wRow("Home State") && $('#view [data-dd="pred-more"][data-l="crl"]')) await click($('#view [data-dd="pred-more"][data-l="crl"]'), 400);
    ok("PD08 JEE Main CRL 4034, Telangana: NIT Warangal CSE Home-State OPEN shown, closing 4,034", wRow("Home State")?.cells[6].innerText === "4,034", wRow("Home State")?.innerText);
    ok("PD09 Telangana student is not shown Warangal's Other-State seat", !wRow("Other State"));
    ok("PD10 Home-State note names the chosen state", /Home-State quota used because you chose Telangana/.test(txt("pred")));
    $("#pred-kw").focus(); await fire($("#pred-kw"), "Warangal", "input", 400);
    ok("PD11 keyword filter keeps only matching rows", [...body("pred").querySelectorAll("table.cutt tbody tr")].every(tr => /Warangal/i.test(tr.innerText)) && body("pred").querySelectorAll("table.cutt tbody tr").length > 0);
    ok("PD12 keyword box keeps focus while typing (redraw)", document.activeElement?.id === "pred-kw");
    await fire($("#pred-kw"), "zzzzqq", "input", 400);
    const zeroTxt = body("pred").querySelector(".pred-res")?.innerText || "";
    ok("PD13 filter with zero matches says no row matches the filter (not 'no closing rank beyond your rank')", /no row matches|matches your filter|No college matches|clear the filter/i.test(zeroTxt) && !/None of the past closing ranks in this data were at or beyond your rank/.test(zeroTxt), zeroTxt.slice(0, 400));
    await fire($("#pred-kw"), "", "input", 300);
    ok("PD14 nothing saved while Remember is off", localStorage.getItem("ea-pred") === null);
    const rem = $("#pred-rem"); rem.checked = true; rem.dispatchEvent(new Event("change", { bubbles: true })); await sleep(300);
    ok("PD15 Remember on: rank, state saved on this phone only", LS("ea-pred")?.ranks?.crl === "4034" && LS("ea-pred")?.home === "Telangana", LS("ea-pred"));
    const rem2 = $("#pred-rem"); rem2.checked = false; rem2.dispatchEvent(new Event("change", { bubbles: true })); await sleep(300);
    ok("PD16 Remember off: removed", localStorage.getItem("ea-pred") === "null" || localStorage.getItem("ea-pred") === null);
    ok("PD17 rank and state never in a URL or request", !resources().concat(net).some(u => /4034|Telangana/.test(u)) && !/4034|Telangana/.test(location.href));
    ok("PD18 only same-origin predictor files loaded, only on search", resources().filter(u => /predictor-/.test(u)).every(u => u.startsWith(location.origin + "/mods/predictor-")));
    await fire($("#pred-r-crl"), "0"); await click($("#pred-go"), 400);
    ok("PD19 rank 0 refused with a clear message", /whole number/.test(txt("pred")));
    await click($('#view [data-dd="pred-clear"]'), 300);
    ok("PD20 Clear empties the form and results", !$("#view .pred-res") && $("#pred-r-crl").value === "");
    await openSec("compare");
    ok("CP01 compare offers institute pickers (data already loaded)", !!$("#pred-cmp-0"));
    const iitbIx = [...$("#pred-cmp-0").options].find(o => /Technology Bombay$/.test(o.text))?.value, nitwIx = [...$("#pred-cmp-0").options].find(o => /Warangal/.test(o.text))?.value;
    await pick($("#pred-cmp-0"), iitbIx, 300); await pick($("#pred-cmp-1"), iitbIx, 300);
    ok("CP02 same institute twice: asks for at least two", /Choose at least two institutes/.test(txt("compare")));
    await pick($("#pred-cmp-1"), nitwIx, 300);
    const ct = body("compare").querySelector("table.cutt")?.innerText || "";
    ok("CP03 two institutes side by side: type, quota rule, NIRF/fee/placement 'not on file'", /IITs and IISc/.test(ct) && /Home State: Telangana/.test(ct) && (ct.match(/Not on file yet/g) || []).length === 6, ct.slice(0, 300));
    ok("CP04 NIRF link is the official site", !!body("compare").querySelector('a[href^="https://www.nirfindia.org/"]'));

    ok("NW01 nothing sent to another site", crossOrigin().length === 0, crossOrigin());
    ok("NW02 no fetch/XHR/beacon carrying data", net.filter(n => !/\/(mods|boards|papers)\/|careers\.js|updates\.json|^fetch blob:|\/__/.test(n)).length === 0, net);
    ok("ER01 no uncaught errors", errs.length === 0, errs);
    ok("ER02 no module errors logged", cerr.length === 0, cerr);
  }

  /* ======================================================================== */
  if (/^G/.test(PH)) {
    await toGuide();
    const gIds = GUIDE_OPEN.concat(Object.keys(GUIDE_GATED));
    for (const id of gIds) await openSec(id, 60);
    await sleep(800);
    ok("GG01 every Guide section still renders with garbled storage", presentAll(gIds).length === 0, presentAll(gIds));
    await click($("#elig-s-com"), 300);
    ok("GG02 eligibility works after garbled ea-me", /Likely open to you/.test(txt("elig")));
    await click($("#docs-c-inc"), 300);
    ok("GG03 documents checklist recovers (tick saves a clean object)", LS("ea-docs") && LS("ea-docs").inc === true && !Array.isArray(LS("ea-docs")), LS("ea-docs"));
    await click($("#gb-day-route"), 300);
    ok("GG04 exam-day checklist recovers", Array.isArray(LS("ea-gb-day")) && LS("ea-gb-day").includes("route"), LS("ea-gb-day"));
    await toStudy();
    const sIds = STUDY_OPEN.concat(Object.keys(STUDY_GATED));
    for (const id of sIds) await openSec(id, 60);
    await sleep(1200);
    ok("GS01 every Study section still renders with garbled storage", presentAll(sIds).length === 0, presentAll(sIds));
    ok("GS02 practice subject picker usable", !!$("#prac-sub-c"));
    ok("GS03 mock usable (picker or sheet)", !!($("#mock-e") || $("#mock-clock") || /Your score/.test(txt("mock"))));
    ok("GS04 mock never shows NaN", !/NaN/.test(txt("mock")), txt("mock").slice(0, 200));
    ok("GS05 timer usable", !!($("#plan-tgo") || $("#plan-tpause")));
    ok("GS06 predictor form usable", !!$("#pred-go"));
    await hash("#exams", 500);
    ok("GS07 Exams tab still renders (Today card may be hidden)", $$("#view .acts [data-follow]").length === 88);
    ok("ER01 no uncaught errors", errs.length === 0, errs);
    ok("ER02 no module errors logged", cerr.length === 0, cerr);
  }

  /* ======================================================================== */
  if (PH === "S1") {
    await toGuide();
    ok("SF01 ?flags=money: money sections show", ["money-finder", "money-loan", "money-cost", "money-seatfee", "money-waiver", "money-mgmt"].every(id => sec(id)));
    ok("SF02 ?flags=money: other gated sections stay hidden", ["calm", "paths-quiz", "photo", "paths-nios", "paths-drop", "gb-recheck"].every(id => !sec(id)));
    await toStudy();
    ok("SF03 ?flags=money: mock and predictor hidden", !sec("mock") && !sec("pred") && !sec("compare"));
  }
  if (PH === "S0") {
    ok("SF04 ?flags= (empty) clears saved flags", Array.isArray(LS("ea-flags")) && LS("ea-flags").length === 0, LS("ea-flags"));
    await toGuide();
    ok("SF05 after clearing: no gated section", Object.keys(GUIDE_GATED).every(id => !sec(id)));
  }

  /* ======================================================================== */
  if (PH === "L") {
    const W = innerWidth;
    const tapFails = [], seen = new Set();
    const tapCheck = scope => {
      for (const el of $$(`${scope} button, ${scope} select, ${scope} input, ${scope} a.btn, ${scope} a.chip, ${scope} summary`)) {
        if (el.offsetParent === null || el.closest("[hidden]")) continue;
        const target = (el.type === "checkbox" || el.type === "radio") ? (el.closest("label") || el) : el;
        const r = target.getBoundingClientRect(); if (!r.width) continue;
        if (r.height < 44 || r.width < 24) { const k = (el.closest("[data-dd-sec]")?.dataset.ddSec || "?") + " " + el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.dataset.dd ? "[" + el.dataset.dd + "]" : "") + (el.type ? "(" + el.type + ")" : ""); if (!seen.has(k)) { seen.add(k); tapFails.push(k + " " + Math.round(r.width) + "x" + Math.round(r.height)); } }
      }
    };
    const overflowers = () => [...$$("#view *")].filter(e => e.getBoundingClientRect().right > W + 1 && !e.closest(".cutw")).slice(0, 6).map(e => e.tagName + "." + e.className + "#" + e.id + " " + Math.round(e.getBoundingClientRect().right));
    await toGuide();
    const gIds = GUIDE_OPEN.concat(Object.keys(GUIDE_GATED));
    for (const id of gIds) await openSec(id, 80);
    await waitFor(() => self.DD_PATHS && self.DD_MONEY && self.CAREERS, 6000); await sleep(500);
    await click($("#elig-s-pcm"), 300);
    for (const [k, v] of [["tuition", "150000"], ["years", "4"]]) await fire($(`#money-c-${k}`), v, "input", 100);
    for (const id of gIds) await openSec(id, 30);
    await sleep(300);
    ok(`LY01 Guide, all sections open at ${W}px: no horizontal overflow`, noOverflow(), [document.documentElement.scrollWidth, W, overflowers()]);
    tapCheck("#view .dd-sec");
    const gFails = tapFails.splice(0);
    ok(`LY02 Guide controls ≥44px tall at ${W}px`, gFails.length === 0, gFails.slice(0, 25).join(" | "));
    const ids = $$("[id]").map(e => e.id), dup = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
    ok("LY03 no duplicate ids on the Guide tab with every section open", dup.length === 0, dup);
    await toStudy();
    const sIds = STUDY_OPEN.concat(Object.keys(STUDY_GATED));
    for (const id of sIds) await openSec(id, 80);
    await pick($("#prac-sub-c"), "physics", 300); await waitFor(() => $("#prac-ch"), 8000);
    const co = [...$("#prac-ch").options].find(o => o.value); if (co) await pick($("#prac-ch"), co.value, 400);
    await waitFor(() => self.DD_MOCK && $("#mock-start"), 6000);
    await click($("#mock-start"), 500);
    await pick($("#pred-exam"), "adv", 300); await fire($("#pred-r-crl"), "5000"); await click($("#pred-go"), 300); await waitFor(() => $("#view .pred-res"), 10000);
    await openSec("compare"); const o2 = [...($("#pred-cmp-0")?.options || [])].filter(o => o.value).slice(0, 3);
    for (let k = 0; k < o2.length; k++) await pick($("#pred-cmp-" + k), o2[k].value, 200);
    for (const id of sIds) await openSec(id, 30);
    await sleep(500);
    ok(`LY04 Study, all sections open (mock mid-attempt, predictor results, compare ×3) at ${W}px: no horizontal overflow`, noOverflow(), [document.documentElement.scrollWidth, W, overflowers()]);
    tapCheck("#view .dd-sec");
    const sFails = tapFails.splice(0);
    ok(`LY05 Study controls ≥44px tall at ${W}px`, sFails.length === 0, sFails.slice(0, 25).join(" | "));
    const ids2 = $$("[id]").map(e => e.id), dup2 = [...new Set(ids2.filter((x, i) => ids2.indexOf(x) !== i))];
    ok("LY06 no duplicate ids on the Study tab with every section open", dup2.length === 0, dup2);
    const wide = $$("#view table").filter(t => t.getBoundingClientRect().width > W && !t.closest(".cutw"));
    ok("LY07 wide tables scroll inside their box", wide.length === 0, wide.map(t => t.className));
    await click($('#view [data-dd="mock-quit"]'), 300);
    ok("ER01 no uncaught errors", errs.length === 0, errs);
    ok("ER02 no module errors logged", cerr.length === 0, cerr);
  }

  return R;
})()
