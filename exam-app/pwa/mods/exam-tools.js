/* Exam tools (items 3, 26, 57, 65, 66, 95): marking & fees, weightage bars, clash warning + fee total,
   and a plain-text summary to share with parents. Contract: design/MODULE-CONTRACT.md.
   Also idea 136 (FEATURE-PLAN-2): a "No official notice yet" line in rumour weeks, from a "rumours" list in updates.json.
   Storage: only "ea-cat" (the fee category the student picks; saved on this phone only).
   Facts come from self.DD_FACTS (mods/facts-data.js), read at render time; it may be missing or partial. */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const T = (k, f, v) => DD.t("tools." + k, f, v);
  const E = s => DD.esc(s);

  /* ---------- pure logic (no DOM; tested by exam-app/tools/test_exam_tools.mjs) ---------- */
  const CATS = ["gen", "obc", "ews", "sc", "st", "pwd", "female"];
  const CAT_EN = { gen: "General", obc: "OBC-NCL", ews: "EWS", sc: "SC", st: "ST", pwd: "PwD", female: "Female" };
  const isFact = f => !!f && typeof f === "object" && !Array.isArray(f) && typeof f.st === "string" && "v" in f; // a fee group's "st" key is Scheduled Tribe
  const isDay = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const endOf = e => (isDay(e.b) ? e.b : e.a);
  const num = v => typeof v === "number" ? (isFinite(v) ? v : null)
    : typeof v === "string" && /^\s*\d+(\.\d+)?\s*$/.test(v) ? Number(v) : null;

  // Exam-day events still to come (end today or later).
  function examEvents(evs, today) {
    return (evs || []).filter(e => e && String(e.k || "").startsWith("exam") && isDay(e.a) && endOf(e) >= today)
      .map(e => ({ k: e.k, a: e.a, b: endOf(e), s: e.s, one: endOf(e) === e.a }));
  }

  // list: [{id, n, ev:[{k,a,b,t,s}]}] (followed exams with their effective events).
  // Returns { same:[{day, ids:[…], maybe}], overlap:[{p:{id,a,b,s}, q:{id,a,b,s}, maybe}] }.
  // Same day = both single-day on the same date. Overlap = any other intersection (at least one is a window).
  // An exam's own sessions are never compared; each pair of events is listed once.
  function clashes(list, today) {
    const xs = (list || []).filter(x => x && x.id).map(x => ({ id: x.id, ev: examEvents(x.ev, today) })).filter(x => x.ev.length);
    const sameMap = new Map(), overlap = [], seen = new Set();
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) {
      if (xs[i].id === xs[j].id) continue;
      for (const p of xs[i].ev) for (const q of xs[j].ev) {
        if (p.a > q.b || q.a > p.b) continue;
        const maybe = p.s === "e" || q.s === "e";
        if (p.one && q.one) {
          const g = sameMap.get(p.a) || { day: p.a, ids: [], maybe: false };
          for (const id of [xs[i].id, xs[j].id]) if (!g.ids.includes(id)) g.ids.push(id);
          g.maybe = g.maybe || maybe; sameMap.set(p.a, g);
        } else {
          const key = [xs[i].id, p.k, xs[j].id, q.k].join("|");
          if (seen.has(key)) continue; seen.add(key);
          overlap.push({ p: { id: xs[i].id, a: p.a, b: p.b, s: p.s }, q: { id: xs[j].id, a: q.a, b: q.b, s: q.s }, maybe });
        }
      }
    }
    return { same: [...sameMap.values()].sort((a, b) => a.day.localeCompare(b.day)), overlap };
  }

  // ids: followed exam ids; facts: DD_FACTS-like object; cat: one of CATS (or anything else → no category).
  // Sums only Official (st "o") fee facts with a finite number, for INR (or no currency stated).
  // Returns { cat, sum, known:[ids], missing:[ids], other:[{id, cur, v}] }.
  function feeTotal(ids, facts, cat, skip) {
    const out = { cat: CATS.includes(cat) ? cat : "", sum: 0, known: [], missing: [], other: [] };
    for (const id of ids || []) {
      if (skip && skip(id)) continue;
      const fee = facts && facts[id] && facts[id].fee;
      const f = out.cat && fee ? fee[out.cat] : null;
      const v = isFact(f) && f.st === "o" ? num(f.v) : null;
      if (v == null) { out.missing.push(id); continue; }
      const c = fee.cur, cur = String(isFact(c) ? (c.st === "o" ? c.v : "") : (c || "")).trim().toUpperCase();
      if (cur && cur !== "INR") out.other.push({ id, cur, v });
      else { out.sum += v; out.known.push(id); }
    }
    return out;
  }

  // Next dates for one exam: up to n events whose end is today or later, soonest first.
  function nextDates(evs, today, n) {
    const day = e => (e.a >= today ? e.a : endOf(e));
    return (evs || []).filter(e => e && isDay(e.a) && endOf(e) >= today)
      .sort((p, q) => day(p).localeCompare(day(q))).slice(0, n || 2)
      .map(e => ({ k: String(e.k || ""), day: day(e), a: e.a, b: endOf(e), started: e.a < today, s: e.s }));
  }

  /* ---------- small view helpers ---------- */
  const stWord = s => T("st." + (DD.ST[s] ? s : "e"), DD.ST[s] || "Expected");
  const money = (v, cur) => {
    const n = num(v);
    if (n == null) return E(v);
    const c = String(cur || "INR").toUpperCase();
    const s = n.toLocaleString("en-IN");
    return E(c === "INR" ? "₹" + s : c === "GBP" ? "£" + s : c === "USD" ? "$" + s : c + " " + s);
  };
  const facts = () => (self.DD_FACTS && typeof self.DD_FACTS === "object" ? self.DD_FACTS : {});
  const getCat = () => { const c = DD.get("ea-cat", ""); return CATS.includes(c) ? c : ""; };
  const catName = c => T("cat." + c, CAT_EN[c] || c);
  const followed = () => DD.follows().filter(id => DD.byId[id]);
  const examName = id => (DD.byId[id] ? DD.byId[id].n : id);
  const noFee = id => { const x = DD.byId[id]; return !x || x.c === "brd"; }; // board exams have no application fee here
  const evLabel = d => d.k.startsWith("form") ? (d.started ? T("form.closes", "Form closes") : T("form.opens", "Form opens"))
    : DD.kindLabel(d.k) + (d.started ? " " + T("ends", "ends") : "");
  const range = (a, b) => (a === b ? DD.fmt(a) : `${DD.short(a)} – ${DD.fmt(b)}`);

  /* ---------- 0. Rumour weeks: "No official notice yet" (idea 136, exam sheet, not gated) ---------- */
  // Shown ONLY when the site owner adds an entry for this exam to a top-level "rumours" list in updates.json:
  //   "rumours": [{ "exam": "neet", "topic": "re-exam", "from": "2026-12-10", "until": "2026-12-20", "link": "https://…" }]
  // topic: what people are talking about (≤ 80 chars). from/until: when to show it (until defaults to from + 14 days,
  // and the line never shows for more than 31 days). link (optional): the official notice, accepted only on a government
  // or academic domain or the exam's own website; without it the line says "No official notice yet".
  // A top-level key is used on purpose: entries in "updates" become dates and notifications, these must not.
  const isGovHost = h => /(^|\.)(gov\.in|nic\.in|ac\.in|edu\.in)$/.test(h);
  const hostOf = u => { try { return typeof u === "string" && /^https:\/\//.test(u) ? new URL(u).hostname.toLowerCase().replace(/^www\./, "") : ""; } catch { return ""; } };
  const plusDays = (s, n) => { const [y, m, d] = s.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); };
  // feed: parsed updates.json (or anything). x: {id, u}. → { topic, link, from, until } or null.
  function rumourFor(feed, x, today) {
    const list = feed && typeof feed === "object" && Array.isArray(feed.rumours) ? feed.rumours : [];
    const site = x ? hostOf(x.u) : "";
    const ok = list.filter(r => r && typeof r === "object" && x && r.exam === x.id && isDay(r.from) && typeof r.topic === "string").map(r => {
      const topic = r.topic.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
      const max = plusDays(r.from, 31), until = isDay(r.until) && r.until >= r.from ? (r.until < max ? r.until : max) : plusDays(r.from, 14);
      const h = hostOf(r.link), link = h && (isGovHost(h) || (site && (h === site || h.endsWith("." + site)))) ? r.link : "";
      return { topic, link, from: r.from, until };
    }).filter(r => r.topic && r.from <= today && today <= r.until);
    return ok.sort((a, b) => b.from.localeCompare(a.from))[0] || null;
  }
  let RUMOURS = null; // the feed, read once per visit (same file the app reads; the service worker serves a saved copy offline)
  if (typeof self.fetch === "function") self.fetch("updates.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : null)).then(j => { RUMOURS = j; }, () => {});
  DD.section("sheet", {
    id: "tools-rumour",
    title: "📢 " + T("rum.title", "Heard a rumour? Official news only"),
    order: 5,
    logic: { rumourFor },
    html(ctx) {
      const x = ctx.x, r = rumourFor(RUMOURS, x, DD.TODAY);
      if (!r) return "";
      const u = DD.safeUrl(x.u);
      if (r.link) return `<p><b>${E(T("rum.about", "About: {t}.", { t: r.topic }))}</b> <a href="${E(r.link)}" target="_blank" rel="noopener">${E(T("rum.notice", "Read the official notice"))} ↗</a></p>
        <p class="meta">${E(T("rum.ignore", "Go by the notice, not by forwards or videos that say something else."))}</p>`;
      return `<p><b>${E(T("rum.heard", "People are talking about: {t}.", { t: r.topic }))}</b> ${E(T("rum.none", "No official notice yet."))}</p>
        <p>${E(T("rum.wait", "Until there is one, trust only the official website."))}${u ? ` <a href="${E(u)}" target="_blank" rel="noopener">${E(T("sheet.site", "Official site"))} ↗</a>` : ""}</p>
        <p class="meta">${E(T("rum.pay", "Don't pay for \"leaked\" papers or results, and don't forward rumours."))}</p>`;
    },
  });

  /* ---------- 1. Marking & fees (exam sheet) ---------- */
  const signed = (v, sign) => {
    const n = num(v);
    if (n == null) return E(v);
    if (n === 0) return E(T("mark.zero", "0"));
    return E((sign === "-" ? "−" : "+") + Math.abs(n));
  };
  DD.section("sheet", {
    id: "tools-marking",
    title: "✍️ " + T("marking.title", "Marking & fees"),
    order: 40,
    html(ctx) {
      const x = ctx.x, F = facts()[x.id] || {};
      const m = F.marking && typeof F.marking === "object" ? F.marking : null;
      const fee = F.fee && typeof F.fee === "object" ? F.fee : null;
      const mKeys = m ? ["correct", "wrong", "unanswered", "text"].filter(k => isFact(m[k])) : [];
      const fKeys = fee ? CATS.filter(k => isFact(fee[k])) : [];
      const hasNote = fee && isFact(fee.note);
      if (!mKeys.length && !fKeys.length && !hasNote) return "";
      let h = "";
      if (mKeys.length) {
        const lab = { correct: T("mark.correct", "Correct answer"), wrong: T("mark.wrong", "Wrong answer"),
          unanswered: T("mark.unanswered", "Not answered"), text: T("mark.text", "Rule") };
        const fmtK = { correct: v => signed(v, "+"), wrong: v => signed(v, "-"), unanswered: v => signed(v, "+"), text: v => E(v) };
        h += `<h4>${E(T("mark.head", "Marking scheme"))}</h4><dl class="dd-kv">${mKeys.map(k =>
          `<dt>${E(lab[k])}</dt><dd>${DD.fact(m[k], fmtK[k])}</dd>`).join("")}</dl>`;
        if (!(isFact(m.wrong) && m.wrong.st === "o" && m.wrong.v != null) && !(isFact(m.text) && m.text.st === "o" && m.text.v != null)) h += `<p class="meta">${E(T("mark.nowrong", "Negative marking is not stated here. Don't assume there is none: check the official bulletin."))}</p>`;
      }
      if (fKeys.length || hasNote) {
        const cur = isFact(fee.cur) ? (fee.cur.st === "o" ? fee.cur.v : "") : fee.cur;
        h += `<h4>${E(T("fee.head", "Application fee"))}</h4>`;
        if (fKeys.length) h += `<div class="cutw"><table class="cutt"><thead><tr><th scope="col">${E(T("fee.cat", "Category"))}</th><th scope="col">${E(T("fee.amt", "Fee"))}</th></tr></thead><tbody>${
          fKeys.map(k => `<tr><th scope="row">${E(catName(k))}</th><td>${DD.fact(fee[k], v => money(v, cur))}</td></tr>`).join("")}</tbody></table></div>`;
        if (hasNote) h += `<p class="meta">${DD.fact(fee.note, v => E(v))}</p>`;
      }
      const u = DD.safeUrl(x.u);
      h += `<p class="meta">${E(T("sheet.check", "Fees and rules can change each year. Check the official notice before you pay."))}${u ? ` <a href="${E(u)}" target="_blank" rel="noopener">${E(T("sheet.site", "Official site"))} ↗</a>` : ""}</p>`;
      return h;
    },
  });

  /* ---------- 2. Where the marks come from (exam sheet) ---------- */
  // Same lists as PAPER_EXAMS and BOARD_SUBJECTS in index.html (html() is synchronous, so they are listed here).
  const PAPER_IDS = ["jeeadv", "jeemain", "wbjee", "nest", "nda", "cmi", "acet", "cafnd", "uceed", "jeep2"];
  const BOARD_SUBS = [["physics", "Physics"], ["chemistry", "Chemistry"], ["maths", "Mathematics"], ["biology", "Biology"], ["english", "English Core"],
    ["accountancy", "Accountancy"], ["bst", "Business Studies"], ["economics", "Economics"], ["history", "History"], ["polsci", "Political Science"], ["geography", "Geography"]];
  const BOARD_EXAM = "cbse12";
  let wSub = ""; // board subject picked in this session (not saved)
  const r1 = v => Math.round(v * 10) / 10;
  const bars = rows => { const mx = Math.max(1, ...rows.map(r => r.v));
    return `<ul class="bars bunits">${rows.map(r => `<li><span class="bl">${E(r.label)}</span><span class="bt"><span class="bf" style="width:${(r.v / mx * 100).toFixed(1)}%" aria-hidden="true"></span><b>${E(r.v)}</b>${r.of ? `<small>${E(r.of)}</small>` : ""}</span></li>`).join("")}</ul>`; };

  function paperBody(P) {
    if (!P || !Array.isArray(P.years) || !P.years.length || !Array.isArray(P.subjects)) return "";
    const yrs = sub => { const s = P.subjects.find(x => x.name === sub); const ys = s && s.of ? P.years.filter(y => s.of[y] > 0) : P.years; return ys.length ? ys : P.years; };
    const avg = (obj, sub) => { obj = obj || {}; const ys = yrs(sub); return r1(ys.reduce((t, y) => t + (obj[y] || 0), 0) / ys.length); };
    const first = P.years[0], last = P.years[P.years.length - 1], span = first === last ? String(first) : `${first}–${last}`;
    const chs = Object.keys(P.chapters || {});
    const subs = P.subjects.map(s => {
      const list = chs.filter(k => (P.chSub || {})[k] === s.name).map(k => ({ label: P.chapters[k], v: avg((P.chAvg || {})[k], s.name) }))
        .filter(r => r.v > 0).sort((a, b) => b.v - a.v);
      if (!list.length) return "";
      const top = list.slice(0, 6), rest = list.slice(6);
      return `<h4>${E(s.name)}</h4>${bars(top)}${rest.length ? `<details class="syl"><summary>${E(T("w.more", "{n} more chapters", { n: rest.length }))}</summary>${bars(rest)}</details>` : ""}`;
    }).join("");
    if (!subs) return "";
    const pg = DD.safeUrl(P.page);
    return `<p class="meta">${E(T("w.papers", "Average marks per paper by chapter, {span}, from {n} official papers (checked {ck}). Past papers only, not a prediction: study the full syllabus.",
      { span, n: (P.papers || []).length, ck: P.checked || "" }))}${P.note ? " " + E(P.note) : ""}${pg ? ` <a href="${E(pg)}" target="_blank" rel="noopener">${E(T("w.src", "Official papers"))} ↗</a>` : ""}</p>${subs}`;
  }
  function boardBody(B) {
    if (!B || !Array.isArray(B.groups) || !B.groups.length) return "";
    const units = B.units || [], ys = Object.keys(B.years || {}).map(Number).sort().filter(y => y >= (B.rankFrom || 0));
    const uName = id => (units.find(u => u.id === id) || {}).name || id;
    const uAvg = id => { const u = units.find(x => x.id === id); if (!u || !ys.length) return 0; return ys.reduce((t, y) => t + ((u.avg || {})[y] || 0), 0) / ys.length; };
    const rows = B.groups.map(g => ({ label: g.units.map(uName).join(" + "), v: g.marks,
      of: ys.length ? T("w.pastavg", "papers avg {v}", { v: r1(g.units.reduce((t, id) => t + uAvg(id), 0)) }) : "" }));
    const su = B.syllabus || {}, u = DD.safeUrl(su.url);
    const span = ys.length ? `${ys[0]}–${ys[ys.length - 1]}` : "";
    return `<p class="meta">${E(T("w.board", "Official syllabus marks for each unit group (out of {max}). The small number is the average in past CBSE papers{span}.",
      { max: B.max || "", span: span ? " " + span : "" }))}${u ? ` <a href="${E(u)}" target="_blank" rel="noopener">${E(su.label || T("w.syl", "Official syllabus"))} ↗</a>` : ""}</p>${bars(rows)}`;
  }
  const boardChips = cur => `<div class="chips2">${BOARD_SUBS.map(([id, n]) =>
    `<button class="chip" data-dd="tools-wsub" data-sub="${id}" aria-pressed="${id === cur}">${E(T("sub." + id, n))}</button>`).join("")}</div>`;
  const curSub = () => { if (!wSub) { const b = DD.get("ea-bsub", "physics"); wSub = BOARD_SUBS.some(([id]) => id === b) ? b : "physics"; } return wSub; };
  const loading = () => `<p class="meta">${E(T("w.loading", "Loading…"))}</p>`;
  const failed = () => `<p class="meta">${E(T("w.failed", "Couldn't load this right now. Check your internet and try again."))}</p>`;
  function weightInner(id) {
    if (PAPER_IDS.includes(id)) { const P = self.PAPERS && self.PAPERS[id]; return P ? paperBody(P) || failed() : loading(); }
    const s = curSub(), B = self.BOARDS && self.BOARDS[s];
    return boardChips(s) + `<div class="tools-wb">${B ? boardBody(B) || failed() : loading()}</div>`;
  }
  function fillWeight(root, id) {
    if (!root || !root.isConnected) return;
    if (PAPER_IDS.includes(id)) {
      if (self.PAPERS && self.PAPERS[id]) { root.innerHTML = weightInner(id); return; }
      DD.load(`papers/${id}.js`).then(() => { if (root.isConnected) root.innerHTML = self.PAPERS && self.PAPERS[id] ? weightInner(id) : failed(); }, () => { if (root.isConnected) root.innerHTML = failed(); });
      return;
    }
    const s = curSub();
    root.innerHTML = weightInner(id);
    if (!(self.BOARDS && self.BOARDS[s])) DD.load(`boards/${s}.js`).then(
      () => { if (!root.isConnected || curSub() !== s) return; if (self.BOARDS && self.BOARDS[s]) root.innerHTML = weightInner(id); else { const b = root.querySelector(".tools-wb"); if (b) b.innerHTML = failed(); } },
      () => { const b = root.isConnected && root.querySelector(".tools-wb"); if (b && curSub() === s) b.innerHTML = failed(); });
  }
  DD.section("sheet", {
    id: "tools-weight",
    title: "📊 " + T("weight.title", "Where the marks come from"),
    order: 45,
    html(ctx) {
      const id = ctx.x.id;
      if (PAPER_IDS.includes(id)) { const P = self.PAPERS && self.PAPERS[id]; return P ? (paperBody(P) || "") : loading(); }
      if (id === BOARD_EXAM) return weightInner(id);
      return "";
    },
    after(root, ctx) {
      const id = ctx.x.id, d = root.closest("details");
      if (!d) return;
      const go = () => { if (d.open) fillWeight(root, id); };
      d.addEventListener("toggle", go);
      go();
    },
  });
  DD.on("tools-wsub", el => {
    const s = el.dataset.sub; if (!BOARD_SUBS.some(([id]) => id === s)) return;
    wSub = s;
    const root = el.closest(".dd-body"); if (root) fillWeight(root, BOARD_EXAM);
  });

  /* ---------- 3. My exams: clash warning + fee total (Exams tab, one card) ---------- */
  DD.section("examsTop", {
    id: "tools-mine",
    order: 30,
    logic: { clashes, feeTotal, nextDates, parentText, CATS }, // pure functions, for exam-app/tools/test_exam_tools.mjs
    html() {
      const ids = followed();
      if (ids.length < 2) return "";
      const today = DD.TODAY;
      const c = clashes(ids.map(id => ({ id, ev: DD.events(DD.byId[id]) })), today);
      const openBtn = id => `<button class="clink" data-dd="tools-open" data-id="${E(id)}">${E(examName(id))}</button>`;
      const may = T("clash.maybe", "~ this date may move");
      let h = `<div class="week tools-mine" style="display:block"><b>${E(T("mine.head", "Your {n} exams", { n: ids.length }))}</b>`;
      if (c.same.length) h += c.same.map(g => `<p>⚠ ${E(T("clash.same", "Same day, {day}:", { day: DD.fmt(g.day) }))} ${g.ids.map(openBtn).join(", ")}${g.maybe ? ` <span class="meta">${E(may)}</span>` : ""}</p>`).join("");
      if (c.overlap.length) {
        h += `<details class="syl"><summary>${E(c.overlap.length === 1 ? T("clash.ov1", "1 pair of exam windows overlaps. Check your admit cards.")
          : T("clash.ovn", "{n} pairs of exam windows overlap. Check your admit cards.", { n: c.overlap.length }))}</summary><ul>${c.overlap.map(o =>
          `<li>${openBtn(o.p.id)} (${E(range(o.p.a, o.p.b))}) · ${openBtn(o.q.id)} (${E(range(o.q.a, o.q.b))})${o.maybe ? ` <span class="meta">${E(may)}</span>` : ""}</li>`).join("")}</ul>
          <p class="meta">${E(T("clash.ovnote", "Your exact day comes on the admit card, so check for a clash then."))}</p></details>`;
      }
      if (!c.same.length && !c.overlap.length) h += `<p class="meta">${E(T("clash.none", "No exam dates clash among the exams you follow (from the dates we have)."))}</p>`;
      const cat = getCat();
      h += `<p class="meta">${E(T("fee.pick", "Your category, for fees (saved on this phone only):"))}</p><div class="chips2">${CATS.map(k =>
        `<button class="chip" data-dd="tools-cat" data-cat="${k}" aria-pressed="${k === cat}">${E(catName(k))}</button>`).join("")}${cat ? `<button class="chip" data-dd="tools-cat" data-cat="">${E(T("fee.clear", "Clear"))}</button>` : ""}</div>`;
      if (!cat) h += `<p>${E(T("fee.pickfirst", "Pick your category to add up the application fees we have on file."))}</p>`;
      else {
        const f = feeTotal(ids, facts(), cat, noFee), n = f.known.length + f.missing.length + f.other.length;
        if (!f.known.length && !f.other.length) h += `<p>${E(T("fee.nonefile", "Fees for your {m} exams aren't on file yet. Check each official notice.", { m: f.missing.length }))}</p>`;
        else {
          h += `<p>${E(T("fee.known", "Application fees on file ({cat}): {sum} for {k} of {n} exams.", { cat: catName(cat), sum: "₹" + f.sum.toLocaleString("en-IN"), k: f.known.length, n }))}`;
          if (f.missing.length) h += ` ${E(T("fee.missing", "{m} not on file yet, so this is not the full total.", { m: f.missing.length }))}`;
          h += `</p>`;
          if (f.other.length) h += `<p class="meta">${E(T("fee.other", "Not added (other currency):"))} ${f.other.map(o => `${E(examName(o.id))} ${money(o.v, o.cur)}`).join(", ")}</p>`;
        }
        if (f.missing.length && (f.known.length || f.other.length)) h += `<details class="syl"><summary>${E(T("fee.which", "Which exams have no fee on file"))}</summary><p>${f.missing.map(openBtn).join(", ")}</p></details>`;
      }
      return h + `</div>`;
    },
  });
  DD.on("tools-cat", el => {
    const c = el.dataset.cat;
    DD.set("ea-cat", CATS.includes(c) ? c : "");
    DD.render();
  });
  DD.on("tools-open", el => { const id = el.dataset.id; if (DD.byId[id]) DD.openExam(id); });

  /* ---------- 4. Share with parents (Study tab) ---------- */
  function parentText(ids, today, getEv, F, cat, site) {
    const lines = [T("par.head", "My exam plan (from Deadline Dost)"), ""];
    if (!ids.length) return "";
    const shown = ids.slice(0, 8);
    for (const id of shown) {
      lines.push("• " + examName(id));
      const nd = nextDates(getEv(id), today, 2);
      if (!nd.length) lines.push("   " + T("par.nodates", "No upcoming dates"));
      for (const d of nd) lines.push(`   ${evLabel(d)}: ${!d.started && d.b > d.a ? range(d.a, d.b) : DD.fmt(d.day)} (${stWord(d.s)})`);
    }
    if (ids.length > shown.length) lines.push(T("par.more", "+{n} more", { n: ids.length - shown.length }));
    const c = clashes(ids.map(id => ({ id, ev: getEv(id) })), today);
    if (c.same.length) {
      lines.push("");
      for (const g of c.same) lines.push("⚠ " + T("par.same", "Same day, {day}: {names}", { day: DD.fmt(g.day), names: g.ids.map(examName).join(", ") }) + (g.maybe ? " (" + T("clash.maybe", "~ this date may move") + ")" : ""));
    }
    if (c.overlap.length) lines.push(c.overlap.length === 1 ? T("par.ov1", "1 pair of exam windows overlaps; exact days come on the admit cards.")
      : T("par.ovn", "{n} pairs of exam windows overlap; exact days come on the admit cards.", { n: c.overlap.length }));
    lines.push("");
    if (!CATS.includes(cat)) lines.push(T("par.nocat", "Application fees: pick your category on the Exams tab to add them up."));
    else {
      const f = feeTotal(ids, F, cat, noFee);
      if (f.known.length) lines.push(T("par.fee", "Application fees on file: ₹{sum} for {k} of {n} exams.", { sum: f.sum.toLocaleString("en-IN"), k: f.known.length, n: f.known.length + f.missing.length + f.other.length })
        + (f.missing.length ? " " + T("par.feemiss", "{m} not on file yet, so this is not the full total.", { m: f.missing.length }) : ""));
      else if (!f.other.length) lines.push(T("par.nofee", "Application fees: not on file yet for these {m} exams. See each official notice.", { m: f.missing.length }));
      for (const o of f.other) lines.push(`${examName(o.id)}: ${o.cur} ${o.v}`);
    }
    lines.push("", T("par.end", "Dates can change. Check the official site. Made with Deadline Dost") + (site ? " " + site : ""));
    return lines.join("\n");
  }
  const siteUrl = () => { try { const o = self.location && self.location.origin; return typeof o === "string" && o.startsWith("https://") ? o + "/" : ""; } catch { return ""; } };
  DD.section("study", {
    id: "tools-parent",
    title: "👪 " + T("parent.title", "Share with parents"),
    order: 60,
    html() {
      const ids = followed();
      if (!ids.length) return `<p class="meta">${E(T("par.empty", "Follow some exams (tap ☆ on an exam) and a summary for your family will show here."))}</p>`;
      const text = parentText(ids, DD.TODAY, id => DD.events(DD.byId[id]), facts(), getCat(), siteUrl());
      const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
      return `<p class="meta">${E(T("par.intro", "A plain summary of the exams you follow. It has no name or marks. Nothing is sent until you copy or share it yourself."))}</p>
        <textarea id="tools-parent-text" class="tools-par" readonly rows="10" style="width:100%;box-sizing:border-box" aria-label="${E(T("par.label", "Summary for parents"))}">${E(text)}</textarea>
        <div class="chips2"><button class="btn pri" data-dd="tools-copy">${E(T("par.copy", "📋 Copy"))}</button>${canShare ? `<button class="btn" data-dd="tools-share">${E(T("par.share", "📤 Share"))}</button>` : ""}</div>`;
    },
  });
  const parBox = el => { const r = el.closest(".dd-body"); return r && r.querySelector("#tools-parent-text"); };
  const selectBox = ta => { if (!ta) return; ta.focus(); ta.select(); DD.toast(T("par.selected", "Text selected. Copy it from here.")); };
  DD.on("tools-copy", el => {
    const ta = parBox(el); if (!ta) return;
    const text = ta.value;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => DD.toast(T("par.copied", "Copied. Paste it in a message to your family.")), () => selectBox(ta));
    else selectBox(ta);
  });
  DD.on("tools-share", el => {
    const ta = parBox(el); if (!ta || typeof navigator.share !== "function") return;
    navigator.share({ title: T("par.head", "My exam plan (from Deadline Dost)"), text: ta.value }).catch(() => {});
  });

})();
