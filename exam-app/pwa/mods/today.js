// Today card at the top of the Exams tab (MODS group "boot"). Shows only when the student has made a study plan.
// Read-only: it reads ea-plan, ea-ticks and ea-today (and saves today's picks to ea-today with the same rule as
// mods/planner.js), and links to the full card at #boards/plan-today.
(() => {
  const DD = self.DD;
  if (!DD || typeof DD.section !== "function") return;
  const T = (k, fb, v) => DD.t("today." + k, fb, v), esc = v => DD.esc(v);
  const isD = v => typeof v === "string" && DD.isDate(v);
  const KEY = /^[bnpsr]:[A-Za-z0-9:_.-]{1,80}$/;
  function plan() {
    const p = DD.get("ea-plan", null);
    if (!p || p.v !== 1 || !isD(p.made) || !Array.isArray(p.weeks)) return null;
    const weeks = p.weeks.filter(w => w && isD(w.from) && isD(w.to)).map(w => ({
      from: w.from, to: w.to,
      rest: Array.isArray(w.rest) ? w.rest.filter(isD) : [],
      items: (Array.isArray(w.items) ? w.items : []).filter(i => i && typeof i.k === "string" && KEY.test(i.k)).map(i => ({ k: i.k, n: String(i.n || "").slice(0, 120) })),
    }));
    const dl = (Array.isArray(p.dl) ? p.dl : []).filter(x => x && isD(x.d)).map(x => x.d);
    const f = p.in && Array.isArray(p.in.f) ? p.in.f.filter(x => typeof x === "string") : [];
    return { made: p.made, weeks, dl, f };
  }
  function ticks() {
    const v = DD.get("ea-ticks", {}), o = {};
    if (v && typeof v === "object" && !Array.isArray(v)) for (const [k, d] of Object.entries(v)) if (KEY.test(k) && isD(d)) o[k] = d;
    return o;
  }
  DD.section("examsTop", {
    id: "today-card", order: 10,
    html() {
      const p = plan(), t = DD.TODAY;
      if (!p) return "";
      if (p.dl.length && p.dl.every(d => d < t)) return "";
      const f = DD.follows().filter(id => DD.byId[id]);
      const head = `<b>📝 ${esc(T("title", "Today"))}</b>`;
      const open = `<button class="btn" data-dd="today-open">${esc(T("open", "Open my plan"))}</button>`;
      const box = body => `<div class="card" style="border-top-width:1px">${head}${body}<div class="row" style="margin-top:6px">${open}</div></div>`;
      if (f.some(id => DD.events(DD.byId[id]).some(e => String(e.k).startsWith("exam") && e.a === t)))
        return box(`<p style="margin:4px 0">${esc(T("exam", "Exam today: all the best. Carry your admit card and photo ID."))}</p>`);
      const stale = DD.days(p.made) < -14 || f.slice().sort().join(",") !== p.f.slice().sort().join(",");
      const note = stale ? `<p class="meta" style="margin:4px 0">${esc(T("stale", "Your exams changed. Update plan?"))}</p>` : "";
      const wk = p.weeks.find(w => w.from <= t && t <= w.to);
      if (!wk) return box(note + `<p class="meta" style="margin:4px 0">${esc(T("none", "Nothing planned for this week."))}</p>`);
      if (wk.rest.includes(t)) return box(note + `<p style="margin:4px 0">${esc(T("rest", "Rest day. Rest is part of the plan."))}</p>`);
      // Same rule as planner.js: today's saved picks, else the first 3 unticked items of this week, in plan order.
      const tk = ticks(), rec = DD.get("ea-today", null);
      let keys;
      if (rec && rec.day === t && Array.isArray(rec.keys)) keys = rec.keys.filter(k => wk.items.some(i => i.k === k)).slice(0, 3);
      else { keys = wk.items.filter(i => !isD(tk[i.k])).slice(0, 3).map(i => i.k); DD.set("ea-today", { day: t, keys }); }
      const items = keys.map(k => wk.items.find(i => i.k === k)).filter(Boolean);
      if (!items.length) return box(note + `<p style="margin:4px 0">${esc(T("clear", "Nothing left for this week. Anything more is a bonus."))}</p>`);
      const done = items.filter(i => isD(tk[i.k])).length;
      return box(note + (done === items.length ? `<p style="margin:4px 0">${esc(T("alldone", "Done for today 🎉 Anything more is a bonus."))}</p>` : "") +
        `<ul style="margin:4px 0;padding-left:20px">${items.map(i => `<li>${isD(tk[i.k]) ? `✓ <s>${esc(i.n)}</s> <span class="meta">${esc(T("done", "done"))}</span>` : esc(i.n)}</li>`).join("")}</ul>
        <p class="meta" style="margin:0">${esc(T("count", "{a} of {b} done", { a: done, b: items.length }))}</p>`);
    },
  });
  DD.on("today-open", () => DD.go("boards/plan-today"));

  /* ---------- 129 Result-day plan card (FEATURE-PLAN-2 Phase 2), behind review gate f129 ----------
     Shows from BEFORE days before a followed exam's result date until AFTER days after it. Reads DD.events only; no storage.
     The fuller guide is the "calm-result" section in mods/calm.js (same gate). Helpline numbers are the ones calm.js uses
     (Tele-MANAS 14416, read on https://nimhans.ac.in/ on 2026-12-09; 112 is the national emergency number). */
  const BEFORE = 3, AFTER = 2;
  // follows: [ids]; evOf(id) → [{k, a, b, s}]. Returns [{id, a, s}] for result dates in the window, soonest first.
  function resultsSoon(follows, evOf, today) {
    const out = [];
    for (const id of follows || []) for (const e of evOf(id) || []) {
      if (!e || !String(e.k).startsWith("result") || !isD(e.a)) continue;
      const d = DD.days(e.a), endD = isD(e.b) && e.b >= e.a ? DD.days(e.b) : d;
      if (d <= BEFORE && endD >= -AFTER) out.push({ id, a: e.a, s: e.s });
    }
    return out.sort((p, q) => p.a.localeCompare(q.a));
  }
  self.DD_TODAY = { resultsSoon, BEFORE, AFTER };
  DD.section("examsTop", {
    id: "result-day", order: 5, gated: "f129",
    html() {
      const f = DD.follows().filter(id => DD.byId[id]);
      const soon = resultsSoon(f, id => DD.events(DD.byId[id]), DD.TODAY);
      if (!soon.length) return "";
      const when = r => { const d = DD.days(r.a); return d > 0 ? T("res.in", "result expected {d} (in {n} days)", { d: DD.fmt(r.a), n: d }) : d === 0 ? T("res.today", "result expected today") : T("res.was", "result expected {d}", { d: DD.fmt(r.a) }); };
      const site = id => { const u = DD.safeUrl(DD.byId[id].u); return u ? ` <a href="${esc(u)}" target="_blank" rel="noopener">${esc(T("res.site", "official site"))} ↗</a>` : ""; };
      return `<div class="card" style="border-top-width:1px"><b>📣 ${esc(T("res.title", "Result day plan"))}</b>
        <ul style="margin:4px 0;padding-left:20px">${soon.map(r => `<li>${esc(DD.byId[r.id].n)}: ${esc(when(r))} ${DD.stTag(r.s)}${site(r.id)}</li>`).join("")}</ul>
        <ol style="margin:4px 0;padding-left:20px">
          <li>${esc(T("res.s1", "Check only on the official site. Sites may be slow at first; wait and try again."))}</li>
          <li>${esc(T("res.s2", "Keep your application number and date of birth ready. No one needs your password or OTP."))}</li>
          <li>${esc(T("res.s3", "Save or print your scorecard."))}</li>
          <li>${esc(T("res.s4", "Whatever the result, you have options. Plan B is in each exam's details."))}</li>
        </ol>
        <div class="row" style="margin-top:6px;flex-wrap:wrap;gap:8px">
          ${soon.slice(0, 2).map(r => `<button class="btn" data-dd="today-planb" data-id="${esc(r.id)}">${esc(T("res.planb", "Plan B: {e}", { e: DD.byId[r.id].n }))}</button>`).join("")}
          <a class="btn" href="#guide/calm-result">${esc(T("res.more", "More on result day"))}</a>
        </div>
        <p style="margin:6px 0 0">${esc(T("res.talk", "Feeling low or worried? Talk to someone:"))}
          <a class="btn" href="tel:14416">📞 ${esc(T("res.tm", "Tele-MANAS 14416"))}</a> <a class="btn" href="tel:112">🚨 ${esc(T("res.112", "Emergency 112"))}</a></p></div>`;
    },
  });
  DD.on("today-planb", el => { const id = el.getAttribute("data-id"); if (id && DD.byId[id]) DD.openExam(id); });
})();
