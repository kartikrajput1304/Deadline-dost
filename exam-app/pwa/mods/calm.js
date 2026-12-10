/* Calm space (Guide tab, group "Wellbeing"). MODS group: guide. Gated: "calm".
   Plan: design/PHASE-4-PLAN.md section 4.
   ⚠ REVIEW BEFORE THE FLAG IS TURNED ON: a qualified mental-health professional must review every word on this
   screen, the breathing pacing below, and the tips. Record the reviewer and date here: Reviewer: ______  Date: ______
   Rules: no mood tracking, no scores, no storage (no DD.get/DD.set here), nothing sent, no diagnosis, no medical advice.
   The help card reuses phrases from SAFE_REPLY in index.html (checked by exam-app/tools/test_eligibility.mjs).
   tel: links are the one exception to the https-only link rule; they are fixed literals here.
   Numbers 14416 and 1800 891 4416 for Tele-MANAS: read on https://nimhans.ac.in/ on 2026-12-09. */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const t = (k, fb, vars) => DD.t("calm." + k, fb, vars);
  const esc = s => DD.esc(String(s == null ? "" : s));

  // ---- Breathing pacing (to be confirmed by the reviewer) ----
  const PHASES = [
    { k: "in",   s: 4, label: ["in", "Breathe in"],   scale: 1.0 },
    { k: "hold", s: 4, label: ["hold", "Hold"],       scale: 1.0 },
    { k: "out",  s: 6, label: ["out", "Breathe out"], scale: 0.55 },
  ];
  const ROUNDS = 10;                                    // 10 × 14 s ≈ 2 min 20 s, then it stops by itself
  const CYCLE = PHASES.reduce((a, p) => a + p.s, 0);
  const TOTAL = ROUNDS * CYCLE;

  // ---- Phrases shared with SAFE_REPLY (index.html). Keep byte-exact; the test checks they appear there. ----
  const SAFE = {
    free: "free, 24×7, many Indian languages",
    danger: "or 112 if you are in danger",
    trust: "A parent, teacher or friend you trust can help too.",
    matter: "Exams matter, but you matter much more.",
  };

  // ---- Official sources. Tips: none added yet; we could not open an official page with sleep/break tips
  // (CBSE helpline PDFs and Tele-MANAS pages refused automated reading on 2026-12-09). The reviewer adds tips here,
  // each read on an official page: { text: "…", src: "https://…", ck: "YYYY-MM-DD" }. Tips without an https src never show.
  const TIPS = [];
  const SOURCES = [
    { label: ["src.telemanas", "Tele-MANAS (Ministry of Health and Family Welfare)"], url: "https://telemanas.mohfw.gov.in/home" },
    { label: ["src.nimhans", "NIMHANS"], url: "https://nimhans.ac.in/" },
  ];

  // ---- Timer state: memory only. Phase is worked out from the start time, so redraws never break it. ----
  let startedAt = 0, timer = 0;
  const reduced = () => { try { return !!(self.matchMedia && self.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } };
  function stop(redraw) {
    if (timer) clearInterval(timer);
    timer = 0; startedAt = 0;
    if (redraw) DD.render();
  }
  function phaseAt(sec) {
    let r = sec % CYCLE;
    for (const p of PHASES) { if (r < p.s) return { p, left: p.s - r }; r -= p.s; }
    return { p: PHASES[0], left: PHASES[0].s };
  }
  function tick() {
    const cue = document.getElementById("calm-cue");
    if (!cue) return stop(false);                        // left the Guide tab: stop quietly
    const sec = Math.floor((Date.now() - startedAt) / 1000);
    if (sec >= TOTAL) { stop(true); DD.toast(t("done", "Well done. Take a moment before you go back.")); return; }
    const { p, left } = phaseAt(sec);
    cue.textContent = t(p.label[0], p.label[1]);
    const cnt = document.getElementById("calm-count"); if (cnt) cnt.textContent = String(left);
    const round = document.getElementById("calm-round"); if (round) round.textContent = t("round", "Round {n} of {m}", { n: Math.floor(sec / CYCLE) + 1, m: ROUNDS });
    const c = document.getElementById("calm-circle");
    if (c) {
      // Grow during "in", stay during "hold", shrink during "out". Transition length = the phase length.
      const first = left === p.s;
      if (first) { c.style.transition = `transform ${p.s}s ease-in-out`; c.style.transform = `scale(${p.scale})`; }
    }
  }
  function start() {
    stop(false);
    startedAt = Date.now();
    DD.render();
    // Start the circle small so the first "Breathe in" grows it.
    const c = document.getElementById("calm-circle"); if (c) { c.style.transition = "none"; c.style.transform = "scale(0.55)"; void c.offsetWidth; }
    tick();
    timer = setInterval(tick, 250);
  }

  function html() {
    const rm = reduced(), on = !!startedAt;
    const ring = rm ? "" : `<div aria-hidden="true" style="display:flex;justify-content:center;margin:16px 0">
        <div id="calm-circle" style="width:160px;height:160px;border-radius:50%;background:var(--mint,#bfe8d6);border:2px solid var(--line,#8883);transform:scale(0.55)"></div></div>`;
    const tipRows = TIPS.filter(x => x && x.text && DD.safeUrl(x.src));
    return `<p>${esc(t("intro", "A quiet corner for a short break. Nothing here is saved or sent."))}</p>
      <h3>${esc(t("breathe.h", "Slow breathing"))}</h3>
      <p class="meta">${esc(t("breathe.how", "Breathe in for 4, hold for 4, breathe out for 6. It stops by itself after about 2 minutes. Stop any time."))}</p>
      ${ring}
      <div role="status" aria-live="polite" style="text-align:center;margin:8px 0">
        <div id="calm-cue" style="font-size:22px;font-weight:600">${on ? "" : esc(t("ready", "Ready when you are"))}</div>
        <div id="calm-count" style="font-size:${rm ? "40px" : "18px"};font-variant-numeric:tabular-nums"></div>
        <div id="calm-round" class="meta"></div>
      </div>
      <div style="display:flex;justify-content:center;gap:8px;margin:8px 0">
        ${on ? `<button class="btn" id="calm-stop" data-dd="calm-stop">${esc(t("stop", "Stop"))}</button>`
             : `<button class="btn pri" id="calm-start" data-dd="calm-start">${esc(t("start", "Start"))}</button>`}
      </div>
      <h3>${esc(t("tips.h", "Sleep and breaks"))}</h3>
      ${tipRows.length ? `<ul>${tipRows.map(x => `<li>${esc(x.text)} <a href="${esc(DD.safeUrl(x.src))}" target="_blank" rel="noopener">${esc(t("source", "Source"))} ↗</a></li>`).join("")}</ul>`
        : `<p class="meta">${esc(t("tips.none", "Tips from official sources will be added here after review."))}</p>`}
      <p class="meta">${esc(t("tips.more", "Official mental-health support:"))} ${SOURCES.map(s => `<a href="${esc(DD.safeUrl(s.url))}" target="_blank" rel="noopener">${esc(t(s.label[0], s.label[1]))} ↗</a>`).join(" · ")}</p>
      ${helpCard()}`;
  }

  // Help card, shared by the Calm space and the result-day plan. Same phrases as SAFE_REPLY (test_eligibility.mjs checks).
  function helpCard() {
    return `<div style="border:1.5px solid var(--line,#8883);border-radius:12px;padding:12px;margin:12px 0">
        <h3 style="margin-top:0">${esc(t("help.h", "Want to talk to someone?"))}</h3>
        <p>${esc(t("help.trust", SAFE.trust))}</p>
        <p>${esc(t("help.tm", "Call Tele-MANAS on 14416 ({free}), {danger}.", { free: t("help.free", SAFE.free), danger: t("help.danger", SAFE.danger) }))}</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <a class="btn pri" href="tel:14416">📞 ${esc(t("call.tm", "Call Tele-MANAS 14416"))}</a>
          <a class="btn" href="tel:1800-891-4416">📞 ${esc(t("call.tm2", "Or 1800-891-4416"))}</a>
          <a class="btn" href="tel:112">🚨 ${esc(t("call.112", "Emergency 112"))}</a>
        </div>
        <p class="meta">${esc(t("help.matter", SAFE.matter))}</p>
      </div>`;
  }

  function after() {
    if (startedAt) {
      // Redrawn mid-session: put the circle back at the current phase size without animating.
      const c = document.getElementById("calm-circle");
      if (c) { const { p, left } = phaseAt(Math.floor((Date.now() - startedAt) / 1000)); c.style.transition = left === p.s ? "none" : `transform ${left}s ease-in-out`; c.style.transform = `scale(${p.scale})`; }
      tick();
    }
  }

  DD.section("guide", { id: "calm", group: t("group", "Wellbeing"), title: t("title", "🌿 Calm space"), gated: "calm", order: 90, html, after });

  // ---- 129 Result-day plan (FEATURE-PLAN-2 Phase 2). Gate f129: a counsellor or psychologist must review every word.
  // The Exams-tab card in mods/today.js links here. Same rules as above: no storage, nothing sent, no diagnosis.
  const li = a => `<ul>${a.map(([k, fb]) => `<li>${esc(t(k, fb))}</li>`).join("")}</ul>`;
  DD.section("guide", {
    id: "calm-result", group: t("group", "Wellbeing"), title: t("res.title", "📣 Result day plan"), gated: "f129", order: 91,
    html: () => `<p>${esc(t("res.intro", "A plan for result day, so you know what to do whatever the result."))}</p>
      <h3>${esc(t("res.before", "The day before"))}</h3>
      ${li([["res.b1", "Note the official result website and keep your application number and date of birth ready."], ["res.b2", "Decide who you want with you when you check: a parent, a friend or a teacher."], ["res.b3", "Sleep and eat as usual."]])}
      <h3>${esc(t("res.on", "On the day"))}</h3>
      ${li([["res.o1", "Check only on the official site. Never pay anyone to see or change a result."], ["res.o2", "Sites can be slow at first; wait and try again."], ["res.o3", "Save or print your scorecard."]])}
      <h3>${esc(t("res.after", "If it's not what you hoped"))}</h3>
      ${li([["res.a1", "Take a break before deciding anything. One result does not decide your life."], ["res.a2", "Every exam's details show other exams you could look at (\"If not this…\")."], ["res.a3", "Boards such as CBSE let you ask for a re-check of marks, and hold a supplementary exam some weeks after the result."]])}
      <p><a class="btn" href="#guide/pg-lesser">${esc(t("res.paths", "Paths you may not know"))}</a> <a class="btn" href="#guide/gb-results">${esc(t("res.board", "Board results and marksheets"))}</a></p>
      ${helpCard()}`,
  });
  DD.on("calm-start", () => start());
  DD.on("calm-stop", () => stop(true));
  self.DD_CALM = Object.freeze({ SAFE, PHASES, ROUNDS });
})();
