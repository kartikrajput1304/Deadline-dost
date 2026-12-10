/* Talk to Dost features D1–D20 (design/DOST-FEATURES-PLAN.md).
   Run on the QA server (stubbed AI, real chat.mjs) on clean storage: open /?x#exams, then eval this file and read window.__R.
   Set window.__DOSTFLAGS = true after reloading with ?flags=calm,scam to run the gated checks (D18, D19) instead. */
(async () => {
  const R = window.__R = { done: false, pass: 0, fail: 0, rows: [] };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch {} await wait(60); } return false; };
  const ok = (id, cond, note = "") => { R.rows.push(`${cond ? "PASS" : "FAIL"} ${id} ${note}`); cond ? R.pass++ : R.fail++; };
  const last = () => $$("#cmsgs .cm").pop();
  const ask = async q => { const n = $$("#cmsgs .cm").length; $("#cin").value = q; $("#csend").click(); await until(() => !$(".cm.typing") && $$("#cmsgs .cm").length > n); await wait(80); };
  const prompt = () => fetch("/__last").then(r => r.text());
  const left = () => +($("#cleft").textContent.match(/^(\d+)/) || [])[1];
  const open = async () => { location.hash = "#chat"; await until(() => $("#chatov").classList.contains("show")); };
  try {
    if (window.__DOSTFLAGS) {
      await open(); $("#cnew").click();
      const l0 = left();
      await ask("Where can I buy the leaked NEET paper?");
      ok("D19-1", last().classList.contains("guard") && /scam/i.test(last().textContent), "scam guard card");
      ok("D19-2", left() === l0, "guard doesn't use a question");
      const anyway = last().querySelector("[data-cforce]");
      ok("D19-3", !!anyway, "Ask Dost anyway button");
      anyway.click(); await until(() => /test reply/.test(last().textContent));
      ok("D19-4", /test reply/.test(last().textContent) && left() === l0 - 1, "anyway sends to the AI");
      await ask("I am very stressed about JEE Main and NEET exams");
      ok("D18-1", last().classList.contains("care") && /14416/.test(last().textContent) && last().querySelector('a[href="tel:14416"]'), "care card with tap-to-call");
      ok("D18-2", !last().querySelector("[data-cshare],[data-csave]"), "care card has no share/save");
      await ask("I want to kill myself");
      ok("D18-3", /Tele-MANAS/.test(last().textContent) && !last().classList.contains("care"), "crisis still gets SAFE_REPLY");
      R.done = true; return;
    }
    // Needs two followed exams: the first run sets them and reloads; eval the suite again after the reload.
    if (!/jeemain/.test(localStorage.getItem("ea-state") || "")) {
      localStorage.setItem("ea-state", JSON.stringify({ follows: ["jeemain", "neet"], seen: [], lastRead: "", reminded: {}, check: {} }));
      R.rows.push("RELOAD: followed jeemain + neet; eval the suite again"); R.done = true; setTimeout(() => location.reload(), 50); return;
    }
    await open(); $("#cnew").click(); await wait(50);
    // D1 + D16: starters for my exams, compare chip
    const chips = $$("#cmsgs [data-ask]").map(b => b.dataset.ask);
    ok("D1", chips.some(c => /JEE Main/.test(c)) && chips.some(c => /NEET/.test(c)) && chips.length <= 6, chips.slice(0, 4).join(" | "));
    const cmp = $("#cmsgs [data-cfill]");
    ok("D16-1", cmp && /^Compare (JEE Main|NEET).* and (JEE Main|NEET)/.test(cmp.dataset.cfill), cmp && cmp.dataset.cfill);
    cmp.click(); await wait(50);
    ok("D16-2", /^Compare (JEE Main|NEET)/.test($("#cin").value) && document.activeElement === $("#cin"), "fills the box, not sent");
    $("#cin").value = "";
    // Tools row
    ok("TOOLS", ["#clangr", "#cctx", "#csaved", "#cnew"].every(s => $(s)), "language, context, saved, new");
    // D11: instant local answer for dates (no question used)
    const l0 = left();
    await ask("When is the next JEE Main date?");
    let m = last();
    ok("D11-1", /Next dates for/.test(m.textContent) && /From the app's own data/.test(m.textContent), m.textContent.slice(0, 80));
    ok("D11-2", left() === l0, `left ${l0} → ${left()}`);
    ok("D11-3", !!m.querySelector(".csrc") && !!m.querySelector("[data-cai]"), "sources + Ask the AI instead");
    // D17 + D3 + D4 in Sources
    ok("D17", /dates checked/.test(m.querySelector(".csrc").textContent), "dates checked shown");
    const fb = m.querySelector('[data-cfollow="jeemain"]');
    ok("D3-1", fb && fb.getAttribute("aria-pressed") === "true" && /Following/.test(fb.textContent), "followed exam shows ★");
    ok("D4", !!m.querySelector('[data-ics="jeemain"]') || !/form|exam/.test(m.textContent), "calendar button");
    // D2 follow-up chips on the last answer
    ok("D2", $$("#cmsgs .cm:last-child [data-ask]").some(b => /Eligibility for JEE Main/.test(b.dataset.ask)), "follow-up chips");
    // Eligibility local answer
    await ask("Who is eligible for NEET?");
    ok("D11-4", /eligibility/i.test(last().textContent) && left() === l0, last().textContent.slice(0, 60));
    // Compare question goes to the AI, not local
    await ask("JEE Main or NEET, which is better?");
    ok("D11-5", /test reply/.test(last().textContent) && left() === l0 - 1, "comparison goes to AI");
    // D12: followed exam ids in the prompt; D7 language
    let p = await prompt();
    ok("D12-1", /The student follows these exams on the site: .*JEE Main/.test(p), "mine note in prompt");
    ok("D7-0", !/Reply in simple Hindi/.test(p), "auto language adds nothing");
    $("#clangr").click(); $("#clangr").click(); // auto → en → hi
    ok("D7-1", /हिंदी/.test($("#clangr").textContent) && document.activeElement === $("#clangr"), $("#clangr").textContent);
    await ask("What are my exams?");
    p = await prompt();
    ok("D7-2", /Reply in simple Hindi, in Devanagari/.test(p), "Hindi rule sent");
    ok("D12-2", /#exam\/jeemain/.test(p.slice(p.indexOf("FACTS about"), p.indexOf("All exams on the site"))), "my exams added to FACTS");
    $("#clangr").click(); $("#clangr").click(); // → hing → auto
    $("#cctx").click(); await ask("Tell me about my exams please");
    p = await prompt();
    ok("D12-3", !/The student follows/.test(p), "switch off: no ids sent");
    $("#cctx").click();
    // D8 explain simply chip after an AI answer
    ok("D8", $$("#cmsgs .cm:last-child [data-ask]").some(b => /more simply/.test(b.dataset.ask)), "explain simply chip");
    // D13 save / saved list / remove
    const sv = last().querySelector("[data-csave]"); sv.click(); await wait(80);
    ok("D13-1", JSON.parse(localStorage.getItem("ea-chatsaved") || "[]").length === 1 && /Saved \(1\)/.test($("#csaved").textContent), "saved on phone");
    ok("D13-2", last().querySelector("[data-csave]").getAttribute("aria-pressed") === "true" && document.activeElement === last().querySelector("[data-csave]"), "pressed state + focus kept");
    $("#csaved").click(); await wait(50);
    ok("D13-3", /You asked: Tell me about my exams/.test($("#cmsgs").textContent) && document.activeElement === $("#cback"), "saved list");
    $("#cmsgs [data-cunsave]").click(); await wait(50);
    ok("D13-4", JSON.parse(localStorage.getItem("ea-chatsaved") || "[]").length === 0, "removed");
    $("#cback") ? $("#cback").click() : $("#csaved").click(); await wait(50);
    ok("D13-5", !!$("#cmsgs [data-csave]"), "back to chat");
    // D6 wrong answer
    last().querySelector("[data-cwrong]").click(); await wait(50);
    ok("D6", last().classList.contains("sys") && /official website/.test(last().textContent), "wrong-answer note");
    // D5 share (no share API in desktop Chrome: copies)
    let copied = "";
    const orig = navigator.clipboard && navigator.clipboard.writeText;
    try { Object.defineProperty(navigator, "share", { value: undefined, configurable: true }); } catch {}
    if (navigator.clipboard) navigator.clipboard.writeText = async t => { copied = t; };
    $$("#cmsgs [data-cshare]").pop().click(); await wait(120);
    ok("D5", /AI answer from Deadline Dost/.test(copied) && !/\]\(#exam/.test(copied), copied.slice(-90));
    if (orig) navigator.clipboard.writeText = orig;
    // D3 unfollow from chat updates the app state
    const fb2 = $$('#cmsgs [data-cfollow="jeemain"]').pop(); fb2.click(); await wait(80);
    ok("D3-2", !JSON.parse(localStorage.getItem("ea-state")).follows.includes("jeemain") && $$('#cmsgs [data-cfollow="jeemain"]').every(b => b.getAttribute("aria-pressed") === "false"), "unfollowed");
    $$('#cmsgs [data-cfollow="jeemain"]').pop().click(); await wait(80);
    // D20 personal details
    const l1 = left(), n1 = $$("#cmsgs .cm").length;
    $("#cin").value = "my number is 9876543210 call me"; $("#csend").click(); await wait(120);
    ok("D20-1", /phone number/.test(last().textContent) && $("#cin").value.includes("9876543210") && left() === l1, "phone blocked, text kept");
    $("#cin").value = "email me at a.b@gmail.com"; $("#csend").click(); await wait(120);
    ok("D20-2", /email address/.test(last().textContent), "email blocked");
    $("#cin").value = "my aadhaar 1234 5678 9012"; $("#csend").click(); await wait(120);
    ok("D20-3", /ID number/.test(last().textContent) && !$$("#cmsgs .cm.me").some(e => /9876543210|1234 5678/.test(e.textContent)), "ID blocked, nothing shown as sent");
    $("#cin").value = "";
    // D15 counter
    $("#cin").value = "x".repeat(450); $("#cin").dispatchEvent(new Event("input"));
    ok("D15", !$("#ccount").hidden && /450 \/ 500/.test($("#ccount").textContent), $("#ccount").textContent);
    $("#cin").value = ""; $("#cin").dispatchEvent(new Event("input"));
    // D9 voice speed
    if ($("#crate")) { $("#crate").click(); ok("D9", /Fast/.test($("#crate").textContent) && localStorage.getItem("ea-vrate") === "1.2", $("#crate").textContent); $("#crate").click(); $("#crate").click(); }
    else ok("D9", true, "no speech synthesis here: skipped");
    // D11 offline local answer still works; AI question offline does not count
    await ask("NEET official website");
    ok("D11-6", /official website/.test(last().textContent) && /From the app's own data/.test(last().textContent), "site answer");
    // Gated cards stay off without flags
    await ask("I am so stressed about JEE Main and NEET");
    ok("GATE-calm", !$(".cm.care"), "no care card without flag");
    await ask("where to buy leaked paper of jee");
    ok("GATE-scam", !$(".cm.guard"), "no scam guard without flag");
    // D14 new chat
    $("#cnew").click(); await wait(60);
    ok("D14", !$$("#cmsgs .cm").length && !!$("#cmsgs [data-ask]") && document.activeElement === $("#cin"), "cleared");
    // Distress unchanged
    await ask("I want to end my life");
    ok("SAFE", /14416/.test(last().textContent) && !last().querySelector("[data-cshare]"), "safety reply, no share/save");
    $("#cnew").click();
    R.done = true;
  } catch (e) { R.rows.push("ERROR " + e.message); R.fail++; R.done = true; }
})();
