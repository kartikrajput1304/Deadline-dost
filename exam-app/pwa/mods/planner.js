// Study tools for the Study tab (MODS group "study"): Today, Planner, Chapter ticks, Focus timer, Study days,
// My school dates and a last-30-days revision checklist. Everything is stored on this phone only.
// Storage keys: ea-ticks, ea-plan, ea-today, ea-days, ea-timer, ea-sdates. The pure planner maths lives on
// self.DD_PLAN so exam-app/tools/test_planner.mjs can test it in Node.
(() => {
  /* ================= pure functions (no DD, no Date.now, no DOM) ================= */
  const pad = n => String(n).padStart(2, "0");
  const isDate = v => {
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    const [y, m, d] = v.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  };
  const toN = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const fromN = n => { const t = new Date(n * 864e5); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };
  const addD = (s, n) => fromN(toN(s) + n);
  const diffD = (a, b) => toN(b) - toN(a);
  const dow = s => (new Date(toN(s) * 864e5).getUTCDay() + 6) % 7; // 0 = Monday
  const monday = s => addD(s, -dow(s));
  const clampI = (v, lo, hi, d) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  const hash = s => { let h = 5381; for (const c of String(s)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "x";
  const str = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
  const KEY_RE = /^[bnpsr]:[A-Za-z0-9:_.-]{1,80}$/;

  // Board subject: one unit per chapter. Weight = the chapter's share of its group's official marks
  // (split by the chapter's past-paper average, years >= rankFrom, as the Boards tab does), then a share of the paper.
  function boardUnits(B, sub) {
    if (!B || !B.chapters) return [];
    const ys = Object.keys(B.years || {}).map(Number).filter(y => y >= (B.rankFrom || 0));
    const avg = ch => { const o = (B.chAvg || {})[ch] || {}; return ys.length ? ys.reduce((s, y) => s + (+o[y] || 0), 0) / ys.length : 0; };
    const unitCh = Object.fromEntries((B.units || []).map(u => [u.id, (u.ch || []).map(String)]));
    const marks = {}; let total = 0;
    for (const g of B.groups || []) {
      const cs = [...new Set((g.units || []).flatMap(u => unitCh[u] || []))].filter(c => B.chapters[c]);
      if (!cs.length || !(g.marks > 0)) continue;
      const a = cs.map(avg), sum = a.reduce((x, y) => x + y, 0);
      cs.forEach((c, i) => { marks[c] = (marks[c] || 0) + g.marks * (sum > 0 ? a[i] / sum : 1 / cs.length); });
      total += g.marks;
    }
    const chs = Object.keys(B.chapters);
    return chs.map(c => ({ key: `b:${sub}:${c}`, name: String(B.chapters[c]), sub: String(B.name || sub), ch: c,
      share: total ? (marks[c] || 0) / total : 1 / chs.length }));
  }
  // Unit key for a papers chapter: board twin, else shared NCERT-style key, else per exam.
  const paperKey = (P, exam, k) => {
    const bj = P.boards && P.boards[k];
    if (Array.isArray(bj) && /^[a-z]+$/.test(bj[0]) && /^\d+$/.test(String(bj[1]))) return `b:${bj[0]}:${bj[1]}`;
    return /^[A-Z]1[12]-\d+$/.test(k) ? `n:${k}` : `p:${exam}:${k}`;
  };
  // Entrance exam with a papers file: weight = chapter's average marks / its subject's total (years that have the subject).
  function paperUnits(P, exam) {
    if (!P || !P.chapters) return [];
    const years = Array.isArray(P.years) ? P.years : [];
    const yrsFor = sub => { const s = (P.subjects || []).find(x => x.name === sub); const ys = s && s.of ? years.filter(y => s.of[y] > 0) : years; return ys.length ? ys : years; };
    const rows = Object.keys(P.chapters).map(k => {
      const sub = (P.chSub || {})[k] || "", ys = yrsFor(sub), o = (P.chAvg || {})[k] || {};
      return { k, sub, a: ys.length ? ys.reduce((s, y) => s + (+o[y] || 0), 0) / ys.length : 0 };
    });
    const tot = {}; for (const r of rows) tot[r.sub] = (tot[r.sub] || 0) + r.a;
    return rows.map(r => ({ key: paperKey(P, exam, r.k), name: String(P.chapters[r.k]), sub: String(r.sub), share: tot[r.sub] > 0 ? r.a / tot[r.sub] : 0 }));
  }
  // Exam with only syllabus.js: topics split on ";", equal weight, "no weightage on file".
  function sylUnits(Sy, exam) {
    const out = [];
    for (const s of (Sy && Array.isArray(Sy.subjects) ? Sy.subjects : [])) {
      for (const t of String(s.t || "").split(";").map(x => x.trim()).filter(Boolean))
        out.push({ key: `s:${exam}:${slug(s.n)}:${hash(t)}`, name: t.slice(0, 100), sub: String(s.n || ""), share: 0, nowt: true });
    }
    return out;
  }
  // Exam sessions that have not started yet (a > today), earliest first.
  const sessions = (evs, today) => (evs || []).filter(e => e && String(e.k).startsWith("exam") && isDate(e.a) && e.a > today).sort((p, q) => p.a.localeCompare(q.a));
  function deadline(evs, today, pick) {
    const ss = sessions(evs, today);
    return ss.find(e => e.k === pick) || ss[0] || null;
  }

  // The planner. o = { today, days (study days a week), per (chapters a day), srcs:[{id, date, board, given, units}],
  // boardWin:{a,b}|null, ticks:{} }. Returns { weeks, over, dl }.
  function build(o) {
    const today = o.today, days = clampI(o.days, 1, 7, 6), per = clampI(o.per, 1, 4, 2), ticks = o.ticks || {};
    const srcs = (o.srcs || []).filter(s => isDate(s.date) && s.date > today && Array.isArray(s.units) && s.units.length);
    const U = new Map();
    // Slots by weight tercile within each source (exam or board subject), before ticked units are dropped.
    for (const s of srcs) {
      const cut = addD(s.date, s.board ? -2 : -8); // boards: day before the paper is "Revise"; entrance: last 7 days revise
      const ranked = s.units.slice().sort((p, q) => p.share - q.share), n = ranked.length;
      const tier = new Map(ranked.map((u, i) => [u.key, u.nowt ? 1 : Math.min(3, 1 + Math.floor(3 * i / n))]));
      for (const u of s.units) {
        let e = U.get(u.key);
        if (!e) U.set(u.key, e = { k: u.key, n: u.name, sub: u.sub, ex: [], share: 0, cut, dl: s.date, board: false, entr: false, nowt: true, sl: 1 });
        if (!e.ex.includes(s.id)) e.ex.push(s.id);
        e.share = Math.max(e.share, u.share || 0);
        if (cut < e.cut) e.cut = cut;
        if (s.date < e.dl) e.dl = s.date;
        if (s.board) e.board = true; else e.entr = true;
        if (!u.nowt) e.nowt = false;
        e.sl = Math.max(e.sl, tier.get(u.key));
      }
    }
    const units = [...U.values()].filter(u => !isDate(ticks[u.k]));
    for (const u of units) if (u.board && u.entr) u.sl = Math.min(3, u.sl + 1);
    units.sort((p, q) => p.cut.localeCompare(q.cut) || (q.board && q.entr) - (p.board && p.entr) || q.share - p.share || p.n.localeCompare(q.n));

    // Day grid from today to the last deadline.
    const last = srcs.reduce((m, s) => s.date > m ? s.date : m, today);
    const rv = srcs.filter(s => !s.board).map(s => [addD(s.date, -7), addD(s.date, -1)]);
    const block = new Set(srcs.filter(s => s.board && s.given).flatMap(s => [s.date, addD(s.date, -1)]));
    const bw = o.boardWin && isDate(o.boardWin.a) && isDate(o.boardWin.b) ? o.boardWin : null;
    const grid = [];
    for (let d = today; d <= last; d = addD(d, 1)) {
      const rest = dow(d) >= days;
      grid.push({ d, rest, cap: rest || block.has(d) ? 0 : per, bo: !!bw && d >= bw.a && d <= bw.b, rv: rv.some(([a, b]) => d >= a && d <= b) });
    }
    const ok = (g, u) => g.cap > 0 && g.d <= u.cut && (!g.bo || u.board) && (!g.rv || (u.board && g.bo));
    const placed = [], over = [];
    for (const u of units) {
      let free = 0; for (const g of grid) { if (g.d > u.cut) break; if (ok(g, u)) free += g.cap; if (free >= u.sl) break; }
      if (free < u.sl) { over.push(u); continue; }
      let need = u.sl, first = "";
      for (const g of grid) { if (!need) break; if (!ok(g, u)) continue; const t = Math.min(g.cap, need); g.cap -= t; need -= t; if (!first) first = g.d; }
      placed.push({ ...u, d: first });
    }
    const item = u => ({ k: u.k, n: u.n, sub: u.sub, ex: u.ex.slice(), sl: u.sl, w: u.nowt ? null : Math.round(u.share * 100), d: u.d || "" });

    // Weeks: Monday to Sunday; the first one starts today.
    const weeks = [];
    for (let mon = monday(today); mon <= last; mon = addD(mon, 7)) {
      const sun = addD(mon, 6), from = mon < today ? today : mon;
      const revise = [];
      for (const s of srcs) {
        if (!s.board) { const a = addD(s.date, -7), b = addD(s.date, -1); if (a <= sun && b >= from) revise.push({ id: s.id, a: a < from ? from : a, b: b > sun ? sun : b }); }
        else { const d = addD(s.date, -1); if (d >= from && d <= sun) revise.push({ id: s.id, d, given: !!s.given }); }
      }
      weeks.push({
        mon, from, to: sun,
        items: placed.filter(u => u.d >= from && u.d <= sun).sort((p, q) => p.d.localeCompare(q.d)).map(item),
        revise,
        events: srcs.filter(s => s.date >= from && s.date <= sun).map(s => ({ id: s.id, d: s.date, given: s.board ? !!s.given : true })),
        rest: grid.filter(g => g.rest && g.d >= from && g.d <= sun).map(g => g.d),
        bo: grid.some(g => g.bo && g.d >= from && g.d <= sun),
      });
    }
    // "If you have time": grouped by the earliest exam the unit serves, highest weight first.
    const byEx = new Map();
    for (const u of over) { const id = u.ex.slice().sort((p, q) => (srcs.find(s => s.id === p) || {}).date?.localeCompare((srcs.find(s => s.id === q) || {}).date || "") || 0)[0]; if (!byEx.has(id)) byEx.set(id, []); byEx.get(id).push(u); }
    const overOut = [...byEx].map(([id, us]) => ({ id, items: us.sort((p, q) => q.share - p.share).map(item) }));
    return { weeks, over: overOut, dl: srcs.map(s => ({ id: s.id, d: s.date, board: !!s.board, given: !!s.given })) };
  }

  // Everything the Planner screen does, minus loading files. o = { today, exams:[{id, name, evs, pick}], cbse: {evs}|null,
  // subs:[ids], pd:{sub: date}, days, per, ticks, papers: self.PAPERS, boards: self.BOARDS, syl: self.SYLLABUS, paperIds:[…] }
  function assemble(o) {
    const today = o.today, notes = [], names = {}, srcs = [], exp = [];
    const papers = o.papers || {}, boards = o.boards || {}, syl = o.syl || {}, paperIds = o.paperIds || [];
    for (const e of o.exams || []) {
      names[e.id] = String(e.name || e.id);
      const dl = deadline(e.evs, today, e.pick);
      if (!dl) { notes.push({ id: e.id, why: "nodate" }); continue; }
      let units = [];
      if (papers[e.id]) units = paperUnits(papers[e.id], e.id);
      else if (syl[e.id] && Array.isArray(syl[e.id].subjects) && syl[e.id].subjects.length) {
        units = sylUnits(syl[e.id], e.id);
        notes.push({ id: e.id, why: paperIds.includes(e.id) ? "offline" : "nowt" });
      }
      if (!units.length) { notes.push({ id: e.id, why: paperIds.includes(e.id) ? "offline" : "nodata" }); continue; }
      if (dl.s !== "o") exp.push(e.id);
      srcs.push({ id: e.id, date: dl.a, board: false, given: true, units });
    }
    const subs = o.subs || [];
    let boardWin = null;
    if (subs.length) {
      const win = o.cbse ? (o.cbse.evs || []).find(e => String(e.k).startsWith("exam") && isDate(e.a)) : null;
      const dates = [];
      let allGiven = true;
      for (const sub of subs) {
        const B = boards[sub], id = "cbse12:" + sub;
        names[id] = B ? String(B.name || sub) : sub;
        if (!B) { notes.push({ id, why: "offline" }); continue; }
        const pd = o.pd && o.pd[sub], given = isDate(pd) && pd > today;
        const date = given ? pd : win && win.a > today ? win.a : null;
        if (!given) allGiven = false;
        if (!date) { notes.push({ id, why: "nodate" }); continue; }
        if (!given && win && win.s !== "o") exp.push("cbse12");
        dates.push(date);
        srcs.push({ id, date, board: true, given, units: boardUnits(B, sub) });
      }
      if (dates.length) {
        const mn = dates.reduce((a, b) => a < b ? a : b), mx = dates.reduce((a, b) => a > b ? a : b);
        boardWin = allGiven || !win ? { a: mn, b: mx } : { a: mn < win.a ? mn : win.a, b: isDate(win.b) && win.b > mx ? win.b : mx };
      }
    }
    const r = build({ today, days: o.days, per: o.per, srcs, boardWin: boardWin || null, ticks: o.ticks });
    return { v: 1, made: today, weeks: r.weeks, over: r.over, dl: r.dl, notes, names, bw: boardWin || null, exp: [...new Set(exp)] };
  }

  // Today: the saved picks if they are from today, else the first 3 unticked items of this week, in plan order.
  function todayPicks(plan, ticks, rec, today) {
    const wk = plan && plan.weeks.find(w => w.from <= today && today <= w.to);
    if (!wk) return { wk: null, keys: [] };
    if (rec && rec.day === today && Array.isArray(rec.keys)) return { wk, keys: rec.keys.filter(k => wk.items.some(i => i.k === k)).slice(0, 3) };
    return { wk, keys: wk.items.filter(i => !isDate(ticks[i.k])).slice(0, 3).map(i => i.k) };
  }
  // Study-day maths.
  function dayStats(list, today) {
    const set = new Set(list);
    const month = list.filter(d => d.slice(0, 7) === today.slice(0, 7) && d <= today).length;
    let run = 0, d = set.has(today) ? today : addD(today, -1);
    while (set.has(d)) { run++; d = addD(d, -1); }
    return { month, run, total: list.length };
  }

  // Validators for everything read back from storage.
  const V = {
    ticks(v) { const o = {}; if (v && typeof v === "object" && !Array.isArray(v)) for (const [k, d] of Object.entries(v)) if (KEY_RE.test(k) && isDate(d)) o[k] = d; return o; },
    days(v) { return Array.isArray(v) ? [...new Set(v.filter(isDate))].sort().slice(-400) : []; },
    sdates(v) { return Array.isArray(v) ? v.filter(r => r && isDate(r.d) && typeof r.t === "string" && r.t.trim()).slice(0, 30).map(r => ({ d: r.d, t: r.t.trim().slice(0, 80) })) : []; },
    today(v) { return v && isDate(v.day) && Array.isArray(v.keys) ? { day: v.day, keys: v.keys.filter(k => typeof k === "string" && KEY_RE.test(k)).slice(0, 3) } : null; },
    timer(v) {
      if (!v || typeof v !== "object") return null;
      const len = [15, 25, 50, 5, 10].includes(v.len) ? v.len : null, brk = [5, 10].includes(v.brk) ? v.brk : 5;
      if (!len || !["focus", "break"].includes(v.kind)) return null;
      const num = x => Number.isFinite(x) && x > 0 ? x : null;
      return { kind: v.kind, len, brk, start: num(v.start), left: num(v.left) && v.left <= len * 6e4 ? v.left : null, ended: num(v.ended), lab: str(v.lab, 100) };
    },
    item(i) { return i && typeof i.k === "string" && KEY_RE.test(i.k) ? { k: i.k, n: str(i.n, 120), sub: str(i.sub, 60), ex: Array.isArray(i.ex) ? i.ex.filter(x => typeof x === "string").slice(0, 8) : [], sl: clampI(i.sl, 1, 3, 1), w: Number.isFinite(i.w) ? i.w : null, d: isDate(i.d) ? i.d : "" } : null; },
    plan(v) {
      if (!v || v.v !== 1 || !isDate(v.made) || !Array.isArray(v.weeks)) return null;
      const items = a => Array.isArray(a) ? a.map(V.item).filter(Boolean) : [];
      const weeks = v.weeks.filter(w => w && isDate(w.from) && isDate(w.to)).map(w => ({
        mon: isDate(w.mon) ? w.mon : w.from, from: w.from, to: w.to, items: items(w.items), bo: !!w.bo,
        revise: (Array.isArray(w.revise) ? w.revise : []).filter(r => r && typeof r.id === "string").map(r => ({ id: r.id, a: isDate(r.a) ? r.a : "", b: isDate(r.b) ? r.b : "", d: isDate(r.d) ? r.d : "", given: !!r.given })),
        events: (Array.isArray(w.events) ? w.events : []).filter(e => e && typeof e.id === "string" && isDate(e.d)).map(e => ({ id: e.id, d: e.d, given: !!e.given })),
        rest: (Array.isArray(w.rest) ? w.rest : []).filter(isDate),
      }));
      const names = {}; if (v.names && typeof v.names === "object") for (const [k, n] of Object.entries(v.names)) if (typeof n === "string") names[String(k).slice(0, 40)] = n.slice(0, 80);
      const inp = v.in && typeof v.in === "object" ? v.in : {};
      return {
        v: 1, made: v.made, weeks, names,
        over: (Array.isArray(v.over) ? v.over : []).filter(g => g && typeof g.id === "string").map(g => ({ id: g.id, items: items(g.items) })),
        dl: (Array.isArray(v.dl) ? v.dl : []).filter(x => x && typeof x.id === "string" && isDate(x.d)).map(x => ({ id: x.id, d: x.d, board: !!x.board, given: !!x.given })),
        notes: (Array.isArray(v.notes) ? v.notes : []).filter(x => x && typeof x.id === "string" && ["nodate", "nodata", "nowt", "offline"].includes(x.why)),
        exp: Array.isArray(v.exp) ? v.exp.filter(x => typeof x === "string") : [],
        in: V.inp(inp),
      };
    },
    inp(v) {
      v = v && typeof v === "object" ? v : {};
      const ids = a => Array.isArray(a) ? a.filter(x => typeof x === "string" && /^[a-z0-9-]{1,30}$/.test(x)) : [];
      const pd = {}; if (v.pd && typeof v.pd === "object") for (const [k, d] of Object.entries(v.pd)) if (/^[a-z]{1,20}$/.test(k) && isDate(d)) pd[k] = d;
      const ses = {}; if (v.ses && typeof v.ses === "object") for (const [k, s] of Object.entries(v.ses)) if (/^[a-z0-9-]{1,30}$/.test(k) && /^exam[a-z0-9]{0,8}$/.test(s)) ses[k] = s;
      return { off: ids(v.off), subs: ids(v.subs), brd: !!v.brd, pd, ses, days: clampI(v.days, 1, 7, 6), per: clampI(v.per, 1, 4, 2), f: ids(v.f) };
    },
    // ea-revs: { chapterKey: { n: name, d: [days looked back] } }
    revs(v) {
      const o = {};
      if (v && typeof v === "object" && !Array.isArray(v)) for (const [k, r] of Object.entries(v)) {
        if (!KEY_RE.test(k) || !/^[bnps]:/.test(k) || !r || typeof r !== "object") continue;
        o[k] = { n: str(r.n, 120), d: Array.isArray(r.d) ? [...new Set(r.d.filter(isDate))].sort().slice(-3) : [] };
      }
      return o;
    },
    // ea-tlog: focus-session start hours, kept only while the f142 check is on: [{ d, h }], newest 40.
    tlog(v) { return Array.isArray(v) ? v.filter(x => x && isDate(x.d) && Number.isInteger(x.h) && x.h >= 0 && x.h <= 23).map(x => ({ d: x.d, h: x.h })).slice(-40) : []; },
    // ea-drop: { ex, y12, used, start }
    drop(v) {
      v = v && typeof v === "object" ? v : {};
      return { ex: ["jeemain", "jeeadv", "neet"].includes(v.ex) ? v.ex : "jeemain", y12: clampI(v.y12, 2000, 2100, 0), used: clampI(v.used, 0, 2, 0),
        start: typeof v.start === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v.start) ? v.start : "" };
    },
  };

  /* ---------- 110 spaced revision: look back at a ticked chapter after 3 days, then 1 week, then 3 weeks ---------- */
  const GAPS = [3, 7, 21];
  const REVK = /^[bnps]:/; // chapter keys only (not the "r:" checklist ticks)
  // ticks: V.ticks(); revs: V.revs() = { key: { n: name, d: [days looked back] } }. Returns { due, soon, finished }.
  // Only chapters with an ea-revs entry are scheduled (made when a chapter is ticked), so ticks from before this
  // feature don't all show up as overdue at once.
  function revDue(ticks, revs, today) {
    const due = [], soon = []; let finished = 0;
    for (const [k, t] of Object.entries(ticks || {})) {
      if (!REVK.test(k) || !isDate(t) || t > today) continue;
      const r = revs && Object.prototype.hasOwnProperty.call(revs, k) ? revs[k] : null;
      if (!r) continue;
      const done = (Array.isArray(r.d) ? r.d : []).filter(d => isDate(d) && d >= t && d <= today).sort();
      if (done.length >= GAPS.length) { finished++; continue; }
      const d = addD(done.length ? done[done.length - 1] : t, GAPS[done.length]);
      const it = { k, n: typeof r.n === "string" ? r.n : "", step: done.length + 1, d, t };
      if (d <= today) due.push(it); else if (diffD(today, d) <= 7) soon.push(it);
    }
    const by = (p, q) => p.d.localeCompare(q.d) || p.k.localeCompare(q.k);
    return { due: due.sort(by), soon: soon.sort(by), finished };
  }

  /* ---------- 142 gentle plan check (wording needs counsellor review; gated f142) ---------- */
  // o = { days: study days a week, log: [{ d: "YYYY-MM-DD", h: 0-23 }] focus-session start hours, today }.
  // Flags "norest" when there is no rest day, "late" when sessions started between 11 pm and 5 am on 3+ of the last 7 days.
  const LATE = h => h >= 23 || h < 5;
  function gentle(o) {
    o = o || {};
    const notes = [], t = o.today;
    if (clampI(o.days, 1, 7, 6) >= 7) notes.push("norest");
    const nights = isDate(t) ? new Set((Array.isArray(o.log) ? o.log : []).filter(x => x && isDate(x.d) && Number.isInteger(x.h) && LATE(x.h) && x.d <= t && diffD(x.d, t) < 7).map(x => x.d)).size : 0;
    if (nights >= 3) notes.push("late");
    return { notes, nights };
  }

  /* ---------- 113 low-energy list: no tracking, nothing saved ---------- */
  const LOW = ["formula", "example", "cards", "mistake", "recall", "pyq", "tidy", "diagram", "make"];
  function lowPick(today, shift) {
    const start = (parseInt(hash(today), 36) + 3 * clampI(shift, 0, 999, 0)) % LOW.length;
    return [0, 1, 2].map(i => LOW[(start + i) % LOW.length]);
  }

  /* ---------- 151 drop-year month plan with attempts left (wording needs review; gated f151) ---------- */
  // Rules read on the official pages on DROP_CK. y12: the Class 12 years that may sit the exam in `cycle`.
  // max: most attempts. A rule is only known for its own cycle; later years are shown as "if the rule stays the same".
  const DROP_CK = "2026-12-11";
  const JM_BUL = "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf"; // Information Bulletin JEE (Main) 2027
  const JA_ELIG = "https://jeeadv.ac.in/eligibility.html"; // JEE (Advanced) 2027 eligibility
  const NE_BUL = "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf"; // Information Bulletin NEET (UG) 2026
  const DROP = {
    jeemain: { name: "JEE Main", cycle: 2027,
      y12: { v: [2025, 2026, 2027], st: "o", src: JM_BUL, ck: DROP_CK }, // Bulletin 3.1: passed Class XII in 2025, 2026 or appearing in 2027
      max: null, // the bulletin sets years, not a number of attempts
      sessions: { v: 2, st: "o", src: JM_BUL, ck: DROP_CK }, // Bulletin 1.2: two sessions; the best NTA score counts
      age: { v: "No age limit to sit JEE Main 2027.", st: "o", src: JM_BUL, ck: DROP_CK } },
    jeeadv: { name: "JEE Advanced", cycle: 2027,
      y12: { v: [2026, 2027], st: "o", src: JA_ELIG, ck: DROP_CK }, // Criterion A4: Class XII first taken in 2026 or 2027
      max: { v: 2, st: "o", src: JA_ELIG, ck: DROP_CK }, // Criterion A3: at most two times in two consecutive years
      age: { v: "Born on or after 1 October 2002 (1 October 1997 for SC, ST and PwD candidates).", st: "o", src: JA_ELIG, ck: DROP_CK } },
    neet: { name: "NEET (UG)", cycle: 2026, // last year's bulletin (2027 one not checked): Reported, so no number is shown
      y12: null,
      max: { v: null, st: "r", src: NE_BUL, ck: DROP_CK }, // Chapter 6 (eligibility) does not mention any limit on the number of attempts
      age: { v: "At least 17 by 31 December of the exam year. No upper age limit.", st: "r", src: NE_BUL, ck: DROP_CK } },
  };
  // o = { y12: year Class 12 was first taken, used: attempts already taken (counts only where max is set), from: first exam year to plan for }.
  // Returns { kind: "years" | "attempts" | "nolimit" | "out" | "unknown", years: [{ y, sure }], left, cycle }.
  function attemptsLeft(R, o) {
    o = o || {};
    if (!R) return { kind: "unknown", years: [], left: null, cycle: 0 };
    const cyc = R.cycle, y12 = clampI(o.y12, 1990, 2100, cyc), from = Math.max(clampI(o.from, 1990, 2100, cyc), cyc), used = clampI(o.used, 0, 9, 0);
    const rule = R.y12 && R.y12.st === "o" && Array.isArray(R.y12.v) && R.y12.v.length ? R.y12.v : null;
    const cap = R.max && R.max.st === "o" && Number.isInteger(R.max.v) ? R.max.v : null;
    if (!rule) return { kind: R.max && R.max.v == null ? "nolimit" : "unknown", years: [], left: null, cycle: cyc };
    const span = rule.length, last = y12 + span - 1, lo = Math.min(...rule);
    if (y12 < lo) return { kind: "out", years: [], left: 0, cycle: cyc };
    const years = [];
    for (let y = Math.max(from, y12); y <= last; y++) years.push({ y, sure: y === cyc });
    const left = cap == null ? years.length : Math.min(Math.max(0, cap - used), years.length);
    return { kind: cap == null ? "years" : "attempts", years, left, cycle: cyc };
  }
  // 12 months from start ("YYYY-MM"). evs: [{ k, a, b, t, s }] for the exam (Official/Reported only are marked).
  const PHASES = ["plan", "learn", "learn", "learn", "practise", "practise", "practise", "test", "test", "revise", "revise", "exam"];
  const ym = s => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(s)) ? s : "";
  const addM = (s, n) => { const [y, m] = s.split("-").map(Number), t = y * 12 + m - 1 + n; return `${Math.floor(t / 12)}-${pad(t % 12 + 1)}`; };
  function dropMonths(start, evs) {
    if (!ym(start)) return [];
    const list = (Array.isArray(evs) ? evs : []).filter(e => e && isDate(e.a) && (e.s === "o" || e.s === "r"));
    return PHASES.map((ph, i) => {
      const m = addM(start, i), a = m + "-01", b = addD(addM(m, 1) + "-01", -1);
      const marks = list.filter(e => { const z = isDate(e.b) && e.b >= e.a ? e.b : e.a; return e.a <= b && z >= a; })
        .map(e => ({ k: String(e.k).startsWith("form") ? "form" : String(e.k).startsWith("exam") ? "exam" : String(e.k), a: e.a, b: isDate(e.b) ? e.b : "", t: String(e.t || ""), s: e.s }));
      return { m, i, ph, marks };
    });
  }

  /* ---------- 170 printable week: the plan's week that holds today (else the next one), one row per day ---------- */
  function weekSheet(plan, today, ticks) {
    if (!plan || !Array.isArray(plan.weeks) || !isDate(today)) return null;
    const w = plan.weeks.find(x => x && x.from <= today && today <= x.to) || plan.weeks.find(x => x && x.to >= today);
    if (!w || !isDate(w.from) || !isDate(w.to) || diffD(w.from, w.to) > 6 || diffD(w.from, w.to) < 0) return null;
    const t = ticks && typeof ticks === "object" ? ticks : {}, rest = Array.isArray(w.rest) ? w.rest : [], items = Array.isArray(w.items) ? w.items : [];
    const days = [];
    for (let d = w.from; d <= w.to; d = addD(d, 1))
      days.push({ d, rest: rest.includes(d), items: items.filter(i => i && i.d === d).map(i => ({ n: String(i.n || ""), sub: String(i.sub || ""), sl: Math.max(1, Math.round(Number(i.sl) || 1)), done: isDate(t[i.k]) })) });
    return { from: w.from, to: w.to, days, events: (Array.isArray(w.events) ? w.events : []).map(e => ({ d: e.d, id: String(e.id) })) };
  }

  self.DD_PLAN = Object.freeze({ isDate, addD, diffD, dow, monday, hash, boardUnits, paperUnits, sylUnits, paperKey, sessions, deadline, build, assemble, todayPicks, dayStats, V,
    GAPS, revDue, gentle, LOW, lowPick, DROP, attemptsLeft, dropMonths, addM, weekSheet });

  /* ================= app UI ================= */
  const DD = self.DD;
  if (!DD || typeof DD.section !== "function") return;
  const T = (k, fb, vars) => DD.t("plan." + k, fb, vars);
  const esc = v => DD.esc(v);
  // Not on DD, so kept here (they match BOARD_SUBJECTS and PAPER_EXAMS in index.html).
  const BSUB = [["physics", "Physics"], ["chemistry", "Chemistry"], ["maths", "Mathematics"], ["biology", "Biology"], ["english", "English Core"],
    ["accountancy", "Accountancy"], ["bst", "Business Studies"], ["economics", "Economics"], ["history", "History"], ["polsci", "Political Science"], ["geography", "Geography"]];
  const PAPER_IDS = ["jeeadv", "jeemain", "wbjee", "nest", "nda", "cmi", "acet", "cafnd", "uceed", "jeep2"];
  const subName = id => T("sub." + id, (BSUB.find(b => b[0] === id) || [0, id])[1]);

  const today = () => DD.TODAY;
  const localDay = ms => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const rd = {
    ticks: () => V.ticks(DD.get("ea-ticks", {})),
    plan: () => V.plan(DD.get("ea-plan", null)),
    days: () => V.days(DD.get("ea-days", [])),
    sdates: () => V.sdates(DD.get("ea-sdates", [])),
    timer: () => V.timer(DD.get("ea-timer", null)),
    today: () => V.today(DD.get("ea-today", null)),
    revs: () => V.revs(DD.get("ea-revs", null)),
    tlog: () => V.tlog(DD.get("ea-tlog", null)),
    drop: () => V.drop(DD.get("ea-drop", null)),
  };
  // Keys added for Phase 4 (ea-revs, ea-tlog, ea-drop) are listed in ea-kit-keys as the kit does, so its clearAll reaches them.
  const NEWKEYS = ["ea-revs", "ea-tlog", "ea-drop"];
  const reg = key => { const s = DD.get("ea-kit-keys", []), l = Array.isArray(s) ? s.filter(k => typeof k === "string") : []; if (!l.includes(key)) DD.set("ea-kit-keys", [...l, key]); };
  const put = (key, v) => { DD.set(key, v); reg(key); };
  const del = key => { const K = self.DD_KIT; if (K && typeof K.remove === "function") K.remove(key); else DD.set(key, null); };
  function addDay(d) { const l = rd.days(); if (!l.includes(d)) { l.push(d); DD.set("ea-days", V.days(l)); } }

  // Files this module loads itself (boards/*.js, papers/*.js). Retried only when the student taps.
  const LOAD = {};
  const have = (kind, id) => kind === "boards" ? !!(self.BOARDS && self.BOARDS[id]) : !!(self.PAPERS && self.PAPERS[id]);
  function need(kind, id) {
    if (have(kind, id)) { LOAD[kind + id] = "ok"; return Promise.resolve(true); }
    LOAD[kind + id] = "loading";
    return DD.load(`${kind}/${id}.js`).then(() => (LOAD[kind + id] = have(kind, id) ? "ok" : "fail") === "ok", () => { LOAD[kind + id] = "fail"; return false; });
  }

  const UI = { open: new Set(), busy: false, tsub: "", sd: { t: "", d: "" }, inp: null };
  const follows = () => DD.follows().filter(id => DD.byId[id]);
  const examName = (plan, id) => (plan && plan.names[id]) || (DD.byId[id] && DD.byId[id].n) || (id.startsWith("cbse12:") ? subName(id.slice(7)) : id);
  const inputs = () => {
    if (UI.inp) return UI.inp;
    const p = rd.plan();
    const v = p ? p.in : V.inp({});
    if (!p && follows().includes("cbse12")) v.brd = true;
    return (UI.inp = v);
  };
  const tickBtn = (sec, it, done) => `<button class="btn plan-tk" id="plan-${sec}-${hash(it.k)}" data-dd="plan-tick" data-k="${esc(it.k)}" data-n="${esc(it.n)}" aria-pressed="${done}"
    aria-label="${esc(done ? T("tick.undo", "Mark {n} as not done", { n: it.n }) : T("tick.do", "Mark {n} as done", { n: it.n }))}" style="min-width:44px;padding:6px 10px">${done ? "✓" : "○"}</button>`;
  const exTags = (plan, it) => it.ex.map(id => esc(id.startsWith("cbse12:") ? T("board", "Board") : examName(plan, id))).join(" · ");
  const rowCss = "display:flex;gap:10px;align-items:center;margin:6px 0;min-height:44px";
  const anyExamToday = () => follows().some(id => DD.events(DD.byId[id]).some(e => String(e.k).startsWith("exam") && e.a === today()));
  const stale = plan => diffD(plan.made, today()) > 14 || [...follows()].sort().join(",") !== [...plan.in.f].sort().join(",");

  /* ---------- Today ---------- */
  DD.section("study", {
    id: "plan-today", title: T("today.title", "Today"), order: 10,
    html() {
      const f = follows(), plan = rd.plan(), ticks = rd.ticks();
      if (!f.length) return `<p>${esc(T("today.nofollow", "Follow your exams, then make a study plan."))}</p><button class="btn pri" data-dd="plan-goexams">${esc(T("today.goexams", "Go to Exams"))}</button>`;
      if (anyExamToday()) return `<p><b>${esc(T("today.exam", "Exam today: all the best. Carry your admit card and photo ID."))}</b></p>`;
      if (!plan) return `<p>${esc(T("today.noplan", "No study plan yet."))}</p><button class="btn pri" data-dd="plan-goplanner">${esc(T("today.make", "Make a study plan"))}</button>`;
      if (plan.dl.length && plan.dl.every(x => x.d < today())) return `<p class="meta">${esc(T("today.past", "All the exams in your plan have started or passed. Make a new plan when you are ready."))}</p>`;
      const old = stale(plan) ? `<p class="meta">${esc(T("today.stale", "Your exams changed, or this plan is over 2 weeks old."))} <button class="clink" data-dd="plan-goplanner">${esc(T("today.update", "Update plan?"))}</button></p>` : "";
      const { wk, keys } = todayPicks(plan, ticks, rd.today(), today());
      if (!wk) return old + `<p class="meta">${esc(T("today.nowk", "Nothing planned for this week."))}</p>`;
      const rec = rd.today(); if (!rec || rec.day !== today()) DD.set("ea-today", { day: today(), keys });
      if (wk.rest.includes(today())) return old + `<p>${esc(T("today.rest", "Rest day. Rest is part of the plan."))}</p>`;
      if (!keys.length) return old + `<p>${esc(T("today.clear", "Nothing left for this week. Anything more is a bonus."))}</p>`;
      const items = keys.map(k => wk.items.find(i => i.k === k)).filter(Boolean);
      const done = items.filter(i => isDate(ticks[i.k])).length;
      return old + (done === items.length ? `<p><b>${esc(T("today.alldone", "Done for today 🎉 Anything more is a bonus."))}</b></p>` : "") +
        `<ul style="list-style:none;padding:0;margin:0">${items.map(i => { const d = isDate(ticks[i.k]); return `<li style="${rowCss}">${tickBtn("td", i, d)}
          <span style="flex:1;min-width:0">${d ? "✓ " : ""}${esc(i.n)}<br><small class="meta">${esc(i.sub)} · ${exTags(plan, i)}</small></span>
          <button class="btn" data-dd="plan-tstart" data-k="${esc(i.k)}" aria-label="${esc(T("today.timerfor", "Start a 25-minute timer for {n}", { n: i.n }))}">⏱</button></li>`; }).join("")}</ul>`;
    },
  });

  /* ---------- Planner ---------- */
  function sessionPicker(id, x, inp) {
    const ss = sessions(DD.events(x), today());
    if (ss.length < 2) return "";
    const cur = inp.ses[id] && ss.some(e => e.k === inp.ses[id]) ? inp.ses[id] : ss[0].k;
    return `<label for="plan-ses-${esc(id)}" class="meta" style="display:block;margin:4px 0 0 32px">${esc(T("plan.session", "Plan for"))}
      <select id="plan-ses-${esc(id)}" data-ses="${esc(id)}">${ss.map(e => `<option value="${esc(e.k)}"${e.k === cur ? " selected" : ""}>${esc(e.t || DD.fmt(e.a))}${e.s === "o" ? "" : " ~"}</option>`).join("")}</select></label>`;
  }
  function plannerForm(inp) {
    const f = follows();
    const ex = f.filter(id => id !== "cbse12" && DD.byId[id].c !== "brd");
    const S = self.SYLLABUS || {};
    const rows = ex.map(id => {
      const x = DD.byId[id], hasData = PAPER_IDS.includes(id) || (S[id] && Array.isArray(S[id].subjects) && S[id].subjects.length);
      const hasDate = sessions(DD.events(x), today()).length > 0;
      if (!hasData || !hasDate) return `<li style="margin:6px 0"><b>${esc(x.n)}</b>: <span class="meta">${esc(hasData ? T("plan.nodate", "No exam date on file yet, so not in the plan.") : T("plan.nodata", "No syllabus chapters on file, so not in the plan."))}</span></li>`;
      return `<li style="margin:6px 0"><label class="step" for="plan-ex-${esc(id)}"><input type="checkbox" id="plan-ex-${esc(id)}" data-ex="${esc(id)}"${inp.off.includes(id) ? "" : " checked"}> ${esc(x.n)}</label>${sessionPicker(id, x, inp)}</li>`;
    }).join("");
    const brd = inp.brd || f.includes("cbse12");
    const subs = brd ? `<h3>${esc(T("plan.s2", "2. Board subjects"))}</h3>
      <div class="chips2" role="group" aria-label="${esc(T("plan.s2", "2. Board subjects"))}">${BSUB.map(([id]) => `<button class="chip" id="plan-sub-${id}" data-dd="plan-sub" data-s="${id}" aria-pressed="${inp.subs.includes(id)}">${esc(subName(id))}</button>`).join("")}</div>
      ${inp.subs.length ? `<p class="meta">${esc(T("plan.pdhelp", "Board paper dates are not in our data. Type each date from your date sheet, if you have it. If you leave it empty, the plan uses the start of the board exam window."))}</p>` +
        inp.subs.map(id => `<p style="margin:6px 0"><label for="plan-pd-${id}">${esc(T("plan.pd", "{s} paper date (optional)", { s: subName(id) }))}</label><br><input type="date" id="plan-pd-${id}" data-pd="${id}" value="${esc(inp.pd[id] || "")}" min="${esc(today())}"></p>`).join("") : ""}`
      : `<p><label class="step" for="plan-brd"><input type="checkbox" id="plan-brd"> ${esc(T("plan.brd", "I'm writing CBSE Class 12 boards"))}</label></p>`;
    const opt = (n, cur, lab) => `<option value="${n}"${n === cur ? " selected" : ""}>${esc(lab(n))}</option>`;
    return `<h3>${esc(T("plan.s1", "1. Exams"))}</h3>
      ${ex.length ? `<ul style="list-style:none;padding:0;margin:0">${rows}</ul>` : `<p class="meta">${esc(T("plan.noex", "You follow no entrance exams yet. Follow them in the Exams tab."))}</p>`}
      ${subs}
      <h3>${esc(T("plan.s3", "3. Time"))}</h3>
      <p style="display:flex;gap:12px;flex-wrap:wrap"><label for="plan-days">${esc(T("plan.days", "Study days a week"))}<br><select id="plan-days">${[1, 2, 3, 4, 5, 6, 7].map(n => opt(n, inp.days, n => String(n))).join("")}</select></label>
      <label for="plan-per">${esc(T("plan.per", "Chapters a day"))}<br><select id="plan-per">${[1, 2, 3, 4].map(n => opt(n, inp.per, n => String(n))).join("")}</select></label></p>
      <p><button class="btn pri" id="plan-make" data-dd="plan-make"${UI.busy ? " disabled" : ""}>${esc(UI.busy ? T("plan.busy", "Making your plan…") : rd.plan() ? T("plan.update", "Update plan") : T("plan.make", "Make plan"))}</button></p>`;
  }
  function itemRow(plan, it, ticks) {
    const d = isDate(ticks[it.k]);
    return `<li style="${rowCss}">${tickBtn("pl", it, d)}<span style="flex:1;min-width:0">${esc(it.n)} <small class="meta">· ${esc(it.sub)} · ${exTags(plan, it)}${it.sl > 1 ? " · " + esc(T("plan.slots", "{n} chapter-days", { n: it.sl })) : ""}${it.w == null ? " · " + esc(T("plan.nowt", "no weightage on file")) : ""}</small></span></li>`;
  }
  function planView(plan) {
    const ticks = rd.ticks(), t = today();
    const noteTxt = n => {
      const nm = esc(examName(plan, n.id));
      return n.why === "nodate" ? T("note.nodate", "{e}: no future exam date on file, so not in the plan.", { e: nm })
        : n.why === "nodata" ? T("note.nodata", "{e}: no syllabus chapters on file, so not in the plan.", { e: nm })
        : n.why === "nowt" ? T("note.nowt", "{e}: planned from syllabus topics; no weightage on file.", { e: nm })
        : T("note.offline", "{e}: couldn't load its chapters, so it uses syllabus topics or is left out. Update the plan when you are online.", { e: nm });
    };
    const evTxt = e => e.id.startsWith("cbse12:") ? (e.given ? T("ev.paper", "{s} paper", { s: esc(examName(plan, e.id)) }) : T("ev.window", "Board papers start (window)")) : esc(examName(plan, e.id));
    const weeks = plan.weeks.filter(w => w.to >= t);
    const cur = weeks[0] ? weeks[0].from : "";
    const wk = w => {
      const open = UI.open.size ? UI.open.has(w.from) : w.from === cur;
      const evs = [...new Map(w.events.map(e => [e.id.startsWith("cbse12:") && !e.given ? "bw" : e.id, e])).values()];
      const rv = [...new Map(w.revise.map(r => [r.id.startsWith("cbse12:") && !r.given ? "bw" : r.id, r])).values()];
      return `<details class="syl plan-wk" data-wk="${esc(w.from)}"${open ? " open" : ""}><summary>${esc(T("plan.week", "{a} – {b}", { a: DD.short(w.from), b: DD.short(w.to) }))} <small class="meta">· ${esc((w.items.length === 1 ? T("plan.nitem1", "1 item") : T("plan.nitems", "{n} items", { n: w.items.length })))}</small></summary>
        ${w.bo ? `<p class="meta">${esc(T("plan.bo", "Board exam time: only board subjects this week."))}</p>` : ""}
        ${evs.map(e => `<p><b>📌 ${DD.short(e.d)}: ${evTxt(e)}</b></p>`).join("")}
        ${rv.map(r => `<p>🔁 ${r.id.startsWith("cbse12:") ? (r.given ? esc(T("rv.sub", "{d}: Revise {s}", { d: DD.short(r.d), s: examName(plan, r.id) })) : esc(T("rv.bw", "Revise each subject before its paper"))) : esc(T("rv.exam", "{a} – {b}: Revise + past papers: {e}", { a: DD.short(r.a), b: DD.short(r.b), e: examName(plan, r.id) }))}</p>`).join("")}
        ${w.items.length ? `<ul style="list-style:none;padding:0;margin:0">${w.items.map(i => itemRow(plan, i, ticks)).join("")}</ul>` : ""}
        ${w.rest.length ? `<p class="meta">${esc(T("plan.rest", "Rest: {d}", { d: w.rest.map(DD.short).join(", ") }))}</p>` : ""}</details>`;
    };
    const over = plan.over.filter(g => g.items.some(i => !isDate(ticks[i.k])));
    return `<p class="meta">${esc(T("plan.intro", "This is a starting plan. Change it to suit you. It is not a promise of marks."))} ${esc(T("plan.made", "Made {d}.", { d: DD.fmt(plan.made) }))}</p>
      ${plan.exp.length ? `<p class="meta">${esc(T("plan.exp", "~ Some dates are expected, not official. They may move; update the plan when they are out."))}</p>` : ""}
      ${stale(plan) ? `<p class="meta">${esc(T("plan.stale", "Your exams changed, or this plan is over 2 weeks old. Tap Update plan."))}</p>` : ""}
      ${plan.notes.map(n => `<p class="meta">${noteTxt(n)}</p>`).join("")}
      ${weeks.map(wk).join("") || `<p class="meta">${esc(T("plan.empty", "Nothing left to plan before your exams."))}</p>`}
      ${over.length ? `<h3>${esc(T("plan.ifTime", "If you have time"))}</h3>` + over.map(g => `<p class="meta">${esc(T("plan.notfit", "Not every chapter fits before {e}. The plan covers the chapters worth the most marks first.", { e: examName(plan, g.id) }))}</p>
        <details class="syl plan-wk" data-wk="over-${esc(g.id)}"${UI.open.has("over-" + g.id) ? " open" : ""}><summary>${esc(T("plan.more", "{n} more for {e}", { n: g.items.length, e: examName(plan, g.id) }))}</summary>
        <ul style="list-style:none;padding:0;margin:0">${g.items.filter(i => !isDate(ticks[i.k])).map(i => itemRow(plan, i, ticks)).join("")}</ul></details>`).join("") : ""}`;
  }
  // 170: this week as an A4 sheet (kit F4). Closed on screen; the kit opens every <details> inside the target in the printed
  // copy, so the print target is the wrapper <div>, not the <details> itself.
  function weekPrint(plan) {
    const K = self.DD_KIT, s = weekSheet(plan, today(), rd.ticks());
    if (!s || !K || typeof K.printButton !== "function") return "";
    const dayName = d => T("wp.dow" + dow(d), ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][dow(d)]);
    const cell = day => day.rest ? esc(T("wp.rest", "Rest day")) : day.items.length ? day.items.map(i => `${i.done ? "✓" : "☐"} ${esc(i.n)} <small>(${esc(i.sub)}${i.sl > 1 ? " · " + esc(T("plan.slots", "{n} chapter-days", { n: i.sl })) : ""})</small>`).join("<br>") : "";
    return `<div id="plan-wkprint"><details class="syl"><summary>${esc(T("wp.title", "This week, to print"))}</summary>
      <p class="meta">${esc(T("wp.range", "{a} – {b}. Tick the boxes by hand.", { a: DD.fmt(s.from), b: DD.fmt(s.to) }))}</p>
      <table class="cutt"><thead><tr><th scope="col">${esc(T("wp.day", "Day"))}</th><th scope="col">${esc(T("wp.plan", "Plan"))}</th></tr></thead>
      <tbody>${s.days.map(day => `<tr><th scope="row">${esc(dayName(day.d))} ${esc(DD.short(day.d))}</th><td>${cell(day)}</td></tr>`).join("")}</tbody></table>
      ${s.events.length ? `<p>${s.events.map(e => `📌 ${esc(DD.short(e.d))}: ${esc(examName(plan, e.id))}`).join(" · ")}</p>` : ""}</details></div>
      <p class="noprint">${K.printButton("plan-wkprint", T("wp.ptitle", "My study week"))}</p>`;
  }
  DD.section("study", {
    id: "plan-planner", title: T("planner.title", "Study planner"), order: 20,
    html() {
      const inp = inputs(), plan = rd.plan();
      return `<p class="meta">${esc(T("plan.help", "A week-by-week plan up to each exam you follow: chapters shared by boards and entrance exams first, then by marks, with a revision week before each exam. Saved only on this phone."))}</p>
        ${plannerForm(inp)}${plan ? `<h3>${esc(T("plan.yours", "Your plan"))}</h3>${planView(plan)}${weekPrint(plan)}` : ""}
        <p style="margin-top:18px"><button class="btn" data-dd="plan-clear">${esc(T("plan.clear", "Clear my study data"))}</button></p>`;
    },
    after(root) {
      const inp = inputs();
      root.addEventListener("toggle", e => { if (e.target.dataset && e.target.dataset.wk) UI.open = new Set(["none", ...[...root.querySelectorAll("details.plan-wk[open]")].map(d => d.dataset.wk)]); }, true);
      root.addEventListener("change", e => {
        const el = e.target;
        if (el.dataset.ex) { const id = el.dataset.ex; inp.off = inp.off.filter(x => x !== id); if (!el.checked) inp.off.push(id); }
        else if (el.dataset.ses) inp.ses[el.dataset.ses] = el.value;
        else if (el.dataset.pd) { if (isDate(el.value)) inp.pd[el.dataset.pd] = el.value; else delete inp.pd[el.dataset.pd]; }
        else if (el.id === "plan-days") inp.days = clampI(el.value, 1, 7, 6);
        else if (el.id === "plan-per") inp.per = clampI(el.value, 1, 4, 2);
        else if (el.id === "plan-brd") { inp.brd = el.checked; DD.render("#plan-brd"); }
      });
    },
  });

  async function makePlan() {
    if (UI.busy) return;
    const inp = inputs(), f = follows();
    const ex = f.filter(id => id !== "cbse12" && DD.byId[id].c !== "brd" && !inp.off.includes(id));
    const brd = inp.brd || f.includes("cbse12"), subs = brd ? inp.subs.slice() : [];
    if (!ex.length && !subs.length) { DD.toast(T("plan.nothing", "Pick at least one exam or board subject.")); return; }
    UI.busy = true; DD.render("#plan-make");
    try {
      await Promise.allSettled([...ex.filter(id => PAPER_IDS.includes(id)).map(id => need("papers", id)), ...subs.map(id => need("boards", id))]);
      const cb = DD.byId.cbse12;
      const plan = assemble({
        today: today(), exams: ex.map(id => ({ id, name: DD.byId[id].n, evs: DD.events(DD.byId[id]), pick: inp.ses[id] })),
        cbse: brd && cb ? { evs: DD.events(cb) } : null, subs, pd: inp.pd, days: inp.days, per: inp.per, ticks: rd.ticks(),
        papers: self.PAPERS || {}, boards: self.BOARDS || {}, syl: self.SYLLABUS || {}, paperIds: PAPER_IDS,
      });
      plan.in = { ...inp, brd, f: f.slice().sort() };
      DD.set("ea-plan", plan);
      DD.set("ea-today", null);
      UI.open = new Set();
      DD.toast(T("plan.saved", "Plan saved on this phone."));
    } catch (e) { console.error(e); DD.toast(T("plan.fail", "Couldn't make the plan. Try again.")); }
    UI.busy = false; DD.render("#plan-make");
  }
  DD.on("plan-make", () => { makePlan(); });
  DD.on("plan-sub", el => {
    const inp = inputs(), s = el.dataset.s; if (!BSUB.some(b => b[0] === s)) return;
    inp.subs = inp.subs.includes(s) ? inp.subs.filter(x => x !== s) : [...inp.subs, s];
    DD.render("#plan-sub-" + s);
  });
  DD.on("plan-goexams", () => DD.go("exams"));
  DD.on("plan-goplanner", () => DD.go("boards/plan-planner"));
  DD.on("plan-clear", () => {
    if (!confirm(T("plan.clearq", "Delete your plan, chapter ticks, revision reminders, study days, timer and school dates from this phone? This can't be undone."))) return;
    for (const k of ["ea-ticks", "ea-plan", "ea-today", "ea-days", "ea-timer", "ea-sdates"]) DD.set(k, null);
    for (const k of NEWKEYS) del(k);
    UI.inp = null; UI.open = new Set(); UI.drop = null;
    DD.toast(T("plan.cleared", "Study data cleared.")); DD.render();
  });
  DD.on("plan-tick", el => {
    const k = el.dataset.k; if (!KEY_RE.test(k || "")) return;
    const t = rd.ticks();
    const rv = rd.revs(), spaced = /^[bnps]:/.test(k);
    if (isDate(t[k])) { delete t[k]; if (spaced && rv[k]) { delete rv[k]; put("ea-revs", rv); } }
    else { t[k] = today(); addDay(today()); if (spaced) { rv[k] = { n: String(el.dataset.n || "").slice(0, 120), d: [] }; put("ea-revs", rv); } }
    DD.set("ea-ticks", t);
    DD.render(el.id ? "#" + el.id : "");
  });

  /* ---------- Chapter ticks ---------- */
  function tickList(rows, ticks, sec) {
    return `<ul style="list-style:none;padding:0;margin:0">${rows.map(r => `<li style="${rowCss}">${tickBtn(sec, { k: r.key, n: r.name }, isDate(ticks[r.key]))}<span style="flex:1;min-width:0">${esc(r.name)}${r.share > 0 ? ` <small class="meta">~${Math.round(r.share * 100)}%</small>` : ""}</span></li>`).join("")}</ul>`;
  }
  const progress = (rows, ticks) => {
    const done = rows.filter(r => isDate(ticks[r.key])), sh = rows.reduce((s, r) => s + r.share, 0);
    const pct = sh > 0 ? Math.round(done.reduce((s, r) => s + r.share, 0) / sh * 100) : 0;
    return `<p><b>${esc(T("ticks.prog", "{a} of {b} chapters · ~{p}% of marks", { a: done.length, b: rows.length, p: pct }))}</b></p>
      <div style="height:10px;border-radius:6px;background:var(--line,#8884);overflow:hidden" role="img" aria-label="${esc(T("ticks.pct", "{p}% of marks done", { p: pct }))}"><div style="height:100%;width:${pct}%;background:var(--o,#2a7)"></div></div>`;
  };
  DD.section("study", {
    id: "plan-ticks", title: T("ticks.title", "Chapter ticks"), order: 30,
    html() {
      const inp = inputs(), ticks = rd.ticks();
      const subs = inp.subs.length ? inp.subs : BSUB.map(b => b[0]);
      const exs = follows().filter(id => PAPER_IDS.includes(id));
      const opts = [...subs.map(id => "b-" + id), ...exs.map(id => "p-" + id)];
      if (!opts.includes(UI.tsub)) UI.tsub = opts[0];
      const [kind, id] = [UI.tsub.slice(0, 1), UI.tsub.slice(2)], src = kind === "b" ? "boards" : "papers";
      const chips = `<div class="chips2" role="group" aria-label="${esc(T("ticks.pick", "Subject or exam"))}">${opts.map(o => `<button class="chip" id="plan-ts-${esc(o)}" data-dd="plan-tsub" data-s="${esc(o)}" aria-pressed="${o === UI.tsub}">${esc(o[0] === "b" ? subName(o.slice(2)) : (DD.byId[o.slice(2)] || {}).n || o)}</button>`).join("")}</div>`;
      const help = `<p class="meta">${esc(T("ticks.help", "Tick a chapter when you have studied it. A tick counts everywhere the same chapter appears: board and entrance exams."))}</p>`;
      if (!have(src, id)) {
        const st = LOAD[src + id];
        if (!st) need(src, id).then(() => DD.view() === "boards" && DD.render());
        return help + chips + (st === "fail" ? `<p class="meta">${esc(T("ticks.fail", "Couldn't load the chapters. Check your internet."))}</p><button class="btn" data-dd="plan-tretry">${esc(T("ticks.retry", "Try again"))}</button>` : `<p class="meta">${esc(T("ticks.loading", "Loading chapters…"))}</p>`);
      }
      if (kind === "b") { const rows = boardUnits(self.BOARDS[id], id); return help + chips + progress(rows, ticks) + tickList(rows, ticks, "tb"); }
      const rows = paperUnits(self.PAPERS[id], id), subsP = [...new Set(rows.map(r => r.sub))];
      return help + chips + subsP.map(s => { const rs = rows.filter(r => r.sub === s).sort((p, q) => q.share - p.share); return `<h3>${esc(s)}</h3>${progress(rs, ticks)}${tickList(rs, ticks, "tp")}`; }).join("");
    },
  });
  DD.on("plan-tsub", el => { UI.tsub = String(el.dataset.s || ""); DD.render(el.id ? "#" + el.id : ""); });
  DD.on("plan-tretry", () => { const k = UI.tsub[0] === "b" ? "boards" : "papers", id = UI.tsub.slice(2); LOAD[k + id] = "loading"; DD.render(); need(k, id).then(() => DD.render()); });

  /* ---------- Focus timer ---------- */
  const PRE = { "25": [25, 5], "50": [50, 10], "15": [15, 5] };
  const TM = { h: 0, vis: false };
  const lenMs = s => (s.kind === "focus" ? s.len : s.brk) * 6e4;
  const leftMs = (s, now) => s.start ? s.start + lenMs(s) - now : s.left != null ? s.left : lenMs(s);
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
  const clock = ms => new Date(ms).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  function finish(s, end) {
    if (s.kind === "focus" && s.len >= 15) addDay(localDay(end));
    DD.set("ea-timer", { ...s, start: null, left: null, ended: end });
    const msg = s.kind === "focus" ? T("timer.donef", "Focus session done. Take a {n}-minute break.", { n: s.brk }) : T("timer.doneb", "Break over. Ready when you are.");
    DD.toast(msg);
    try { if (navigator.vibrate) navigator.vibrate(200); } catch {}
    try {
      if ("Notification" in self && Notification.permission === "granted") {
        const sw = navigator.serviceWorker;
        (sw ? sw.getRegistration() : Promise.resolve(null)).then(r => r ? r.showNotification("Deadline Dost", { body: msg, tag: "plan-timer", icon: "icons/icon-192.png" }) : new Notification("Deadline Dost", { body: msg, tag: "plan-timer" })).catch(() => {});
      }
    } catch {}
  }
  // Reads the stored timer; finishes it once if its time is up. Sessions that ended over 3 hours ago are cleared.
  function timerNow(quiet) {
    let s = rd.timer(); const now = Date.now();
    if (!s) return null;
    if (s.start && leftMs(s, now) <= 0) {
      const end = s.start + lenMs(s);
      if (now - end > 3 * 36e5) { if (s.kind === "focus" && s.len >= 15) addDay(localDay(end)); DD.set("ea-timer", null); return null; }
      if (quiet) { if (s.kind === "focus" && s.len >= 15) addDay(localDay(end)); DD.set("ea-timer", { ...s, start: null, left: null, ended: end }); }
      else finish(s, end);
      s = rd.timer();
    }
    if (s && s.ended && !s.start && s.left == null && now - s.ended > 3 * 36e5) { DD.set("ea-timer", null); return null; }
    return s;
  }
  function tick() {
    const s = rd.timer();
    if (!s || !s.start) { clearInterval(TM.h); TM.h = 0; return; }
    if (leftMs(s, Date.now()) <= 0) { clearInterval(TM.h); TM.h = 0; timerNow(false); if (DD.view() === "boards") DD.render(); return; }
    const el = document.getElementById("plan-timer-clock"); if (el) el.textContent = mmss(leftMs(s, Date.now()));
  }
  const runTick = () => { if (!TM.h) TM.h = setInterval(tick, 1000); };
  function startTimer(kind, preset, lab) {
    const [len, brk] = PRE[preset] || PRE["25"];
    const now = Date.now();
    DD.set("ea-timer", { kind, len, brk, start: now, left: null, ended: null, lab: str(lab, 100) });
    // 142: only while the gentle check is switched on, note the hour a focus session starts (this phone only).
    if (kind === "focus" && typeof DD.flag === "function" && DD.flag("f142")) put("ea-tlog", V.tlog([...rd.tlog(), { d: localDay(now), h: new Date(now).getHours() }]));
    runTick();
  }
  DD.section("study", {
    id: "plan-timer", title: T("timer.title", "Focus timer"), order: 40,
    html() {
      const s = timerNow(true), now = Date.now();
      const pre = s ? String(s.len) : UI.pre || "25";
      const chips = `<div class="chips2" role="group" aria-label="${esc(T("timer.len", "Session length"))}">${Object.entries(PRE).map(([k, [f, b]]) => `<button class="chip" id="plan-tp-${k}" data-dd="plan-tpre" data-p="${k}" aria-pressed="${k === pre}"${s && (s.start || s.left != null) ? " disabled" : ""}>${esc(T("timer.pre", "{f} / {b} min", { f, b }))}</button>`).join("")}</div>`;
      let body, status = "";
      if (s && (s.start || s.left != null)) {
        const running = !!s.start;
        body = `<p style="font-size:44px;font-weight:700;margin:6px 0;font-variant-numeric:tabular-nums" id="plan-timer-clock" aria-hidden="true">${mmss(leftMs(s, now))}</p>
          <p class="meta">${esc(s.kind === "focus" ? T("timer.focus", "Focus") : T("timer.break", "Break"))}${s.lab ? " · " + esc(s.lab) : ""}${running ? " · " + esc(T("timer.ends", "ends at {t}", { t: clock(s.start + lenMs(s)) })) : " · " + esc(T("timer.paused", "paused"))}</p>
          <p class="row"><button class="btn pri" id="plan-tpause" data-dd="plan-tpause">${esc(running ? T("timer.pause", "Pause") : T("timer.resume", "Resume"))}</button>
          <button class="btn" id="plan-treset" data-dd="plan-treset">${esc(T("timer.reset", "Reset"))}</button></p>`;
        status = running ? T("timer.started", "{k} started: {n} minutes.", { k: s.kind === "focus" ? T("timer.focus", "Focus") : T("timer.break", "Break"), n: lenMs(s) / 6e4 }) : T("timer.paused", "paused");
        if (running) setTimeout(runTick, 0);
      } else {
        const ended = s && s.ended ? `<p>${esc(s.kind === "focus" ? T("timer.endedf", "Your {n}-minute session ended at {t}.", { n: s.len, t: clock(s.ended) }) : T("timer.endedb", "Your break ended at {t}.", { t: clock(s.ended) }))}</p>` : "";
        if (s && s.ended) status = s.kind === "focus" ? T("timer.donef", "Focus session done. Take a {n}-minute break.", { n: s.brk }) : T("timer.doneb", "Break over. Ready when you are.");
        body = ended + `<p class="row"><button class="btn pri" id="plan-tgo" data-dd="plan-tgo" data-kind="focus">${esc(T("timer.start", "Start focus"))}</button>
          ${s && s.ended && s.kind === "focus" ? `<button class="btn" id="plan-tbrk" data-dd="plan-tgo" data-kind="break">${esc(T("timer.startb", "Start {n}-minute break", { n: s.brk }))}</button>` : ""}</p>`;
      }
      return `<p class="meta">${esc(T("timer.help", "Works even if you reload or lock the phone: it remembers when the session started. A session of 15 minutes or more counts as a study day."))}</p>${chips}${body}<p class="meta" id="plan-timer-st" aria-live="polite">${esc(status)}</p>`;
    },
    after() {
      if (!TM.vis && typeof document !== "undefined") { TM.vis = true; document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") tick(); }); }
    },
  });
  DD.on("plan-tpre", el => { if (PRE[el.dataset.p]) { UI.pre = el.dataset.p; DD.render(el.id ? "#" + el.id : ""); } });
  DD.on("plan-tgo", el => {
    const s = rd.timer(), kind = el.dataset.kind === "break" ? "break" : "focus";
    const preset = kind === "break" && s ? String(s.len) : UI.pre || "25";
    startTimer(kind, preset, "");
    DD.render("#plan-tpause");
  });
  DD.on("plan-tstart", el => {
    const plan = rd.plan(), k = el.dataset.k;
    let lab = ""; if (plan) for (const w of plan.weeks) { const i = w.items.find(x => x.k === k); if (i) { lab = i.n; break; } }
    const s = timerNow(true);
    if (s && (s.start || s.left != null)) { DD.toast(T("timer.busy", "A timer is already on.")); DD.go("boards/plan-timer"); return; }
    startTimer("focus", "25", lab); DD.toast(T("timer.on", "25-minute focus timer started.")); DD.go("boards/plan-timer");
  });
  DD.on("plan-tpause", () => {
    const s = timerNow(false); if (!s) return DD.render();
    const now = Date.now();
    if (s.start) DD.set("ea-timer", { ...s, start: null, left: Math.max(1000, leftMs(s, now)) });
    else if (s.left != null) { DD.set("ea-timer", { ...s, start: now - (lenMs(s) - s.left), left: null }); runTick(); }
    DD.render("#plan-tpause");
  });
  DD.on("plan-treset", () => { DD.set("ea-timer", null); DD.render("#plan-tgo"); });

  /* ---------- Study days ---------- */
  DD.section("study", {
    id: "plan-days", title: T("days.title", "Study days"), order: 50,
    html() {
      const list = rd.days(), t = today(), st = dayStats(list, t), set = new Set(list), plan = rd.plan();
      const rest = new Set(plan ? plan.weeks.flatMap(w => w.rest) : []);
      const start = addD(monday(t), -28), cells = [];
      for (let i = 0; i < 35; i++) {
        const d = addD(start, i), fut = d > t, on = set.has(d);
        const bg = on ? "background:var(--o,#2a7);border-color:var(--o,#2a7)" : rest.has(d) ? "background:transparent;border-style:dashed" : "background:transparent";
        cells.push(`<span title="${esc(DD.fmt(d))}" style="display:block;width:100%;aspect-ratio:1;max-width:28px;border-radius:50%;border:2px solid var(--line,#8886);${bg};${fut ? "opacity:.35" : ""}"></span>`);
      }
      const wd = ["M", "T", "W", "T", "F", "S", "S"].map(x => `<span class="meta" style="text-align:center;max-width:28px">${x}</span>`).join("");
      return `<p>${esc((st.month === 1 ? T("days.month1", "You studied on 1 day this month.") : T("days.month", "You studied on {n} days this month.", { n: st.month })))}${st.run >= 2 ? " " + esc(T("days.run", "{n} days in a row.", { n: st.run })) : ""}</p>
        <div role="img" aria-label="${esc(T("days.grid", "Last 5 weeks, study days: {n}", { n: cells.filter((c, i) => set.has(addD(start, i))).length }))}" style="display:grid;grid-template-columns:repeat(7,minmax(0,28px));gap:6px;margin:8px 0">${wd}${cells.join("")}</div>
        <p class="meta">${esc(T("days.help", "A day counts when you tick a chapter or finish a focus session of 15 minutes or more. Missed days don't erase anything; rest is part of studying."))}</p>
        ${set.has(t) ? `<p>✓ ${esc(T("days.today", "Today counts."))}</p>` : `<button class="btn" id="plan-dayadd" data-dd="plan-dayadd">${esc(T("days.add", "I studied today"))}</button>`}`;
    },
  });
  DD.on("plan-dayadd", () => { addDay(today()); DD.render(); });

  /* ---------- My school dates ---------- */
  DD.section("study", {
    id: "plan-school", title: T("sd.title", "My school dates"), order: 60,
    html() {
      const rows = rd.sdates().map((r, i) => ({ ...r, i })).sort((p, q) => p.d.localeCompare(q.d));
      const t = today();
      return `<p class="meta">${esc(T("sd.help", "Practicals, project submissions, pre-boards: type the dates your school gives you. Saved only on this phone, never sent anywhere."))}</p>
        <p style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
          <label for="plan-sd-t" style="flex:1 1 180px">${esc(T("sd.what", "What"))}<br><input type="text" id="plan-sd-t" maxlength="80" autocomplete="off" style="width:100%" value="${esc(UI.sd.t)}" placeholder="${esc(T("sd.ph", "e.g. Physics practical"))}"></label>
          <label for="plan-sd-d">${esc(T("sd.when", "Date"))}<br><input type="date" id="plan-sd-d" value="${esc(UI.sd.d)}"></label>
          <button class="btn pri" id="plan-sd-add" data-dd="plan-sdadd">${esc(T("sd.add", "Add"))}</button></p>
        ${rows.length ? `<ul style="list-style:none;padding:0;margin:0">${rows.map(r => { const n = diffD(t, r.d);
          return `<li style="${rowCss}"><span style="flex:1;min-width:0"><b>${esc(DD.fmt(r.d))}</b> · ${esc(r.t)} <small class="meta">· ${esc(n === 0 ? T("sd.today", "today") : n > 0 ? n === 1 ? T("sd.tomorrow", "tomorrow") : T("sd.in", "in {n} days", { n }) : T("sd.past", "past"))}</small></span>
          <button class="btn" data-dd="plan-sddel" data-i="${r.i}" aria-label="${esc(T("sd.del", "Delete {t}", { t: r.t }))}">✕</button></li>`; }).join("")}</ul>` : `<p class="meta">${esc(T("sd.none", "No school dates yet."))}</p>`}`;
    },
    after(root) {
      root.addEventListener("input", e => { if (e.target.id === "plan-sd-t") UI.sd.t = e.target.value.slice(0, 80); if (e.target.id === "plan-sd-d") UI.sd.d = e.target.value; });
    },
  });
  DD.on("plan-sdadd", () => {
    const t = UI.sd.t.trim().slice(0, 80), d = UI.sd.d, rows = rd.sdates();
    if (!t) return DD.toast(T("sd.not", "Type what the date is for."));
    if (!isDate(d)) return DD.toast(T("sd.nod", "Pick a valid date."));
    if (rows.length >= 30) return DD.toast(T("sd.max", "Up to 30 dates."));
    rows.push({ d, t }); DD.set("ea-sdates", rows); UI.sd = { t: "", d: "" };
    DD.toast(T("sd.added", "Added.")); DD.render("#plan-sd-t");
  });
  DD.on("plan-sddel", el => {
    const rows = rd.sdates(), i = Number(el.dataset.i);
    if (!Number.isInteger(i) || !rows[i]) return;
    rows.splice(i, 1); DD.set("ea-sdates", rows); DD.toast(T("sd.removed", "Removed.")); DD.render("#plan-sd-t");
  });

  /* ---------- Last 30 days: revision checklist (ticks saved in ea-ticks as "r:<id>") ---------- */
  const REV = [
    ["list", "List the chapters you find hardest and do those first."],
    ["papers", "Redo past papers from the official site, timed, at the real exam time of day."],
    ["mistakes", "Go through your mistakes from past papers and mocks; redo those questions."],
    ["notes", "Revise from your own short notes, formula sheets and key points."],
    ["diagrams", "Practise diagrams, maps, derivations and graphs once more."],
    ["pattern", "Re-read the exam pattern and marking from the official notice."],
    ["admit", "Download your admit card and check your name, photo and centre."],
    ["route", "Check the centre's route and how long it takes to reach."],
    ["kit", "The day before: admit card, photo ID, pens and anything else the notice asks for."],
    ["sleep", "Sleep well, eat on time and take short breaks."],
  ];
  DD.section("study", {
    id: "plan-revise", title: T("rev.title", "Last 30 days: revision checklist"), order: 70,
    html() {
      const ticks = rd.ticks(), t = today();
      const soon = follows().map(id => DD.byId[id]).map(x => ({ x, e: sessions(DD.events(x), addD(t, -1))[0] })).filter(o => o.e && diffD(t, o.e.a) <= 30);
      const done = REV.filter(([id]) => isDate(ticks["r:" + id])).length;
      return `<p class="meta">${esc(T("rev.help", "A general checklist for the last month before any exam. Tick what you have done."))}</p>
        ${soon.length ? `<p>${soon.map(o => esc((diffD(t, o.e.a) <= 0 ? T("rev.soon0", "{e}: today", { e: o.x.n }) : diffD(t, o.e.a) === 1 ? T("rev.soon1", "{e}: tomorrow", { e: o.x.n }) : T("rev.soon", "{e}: {n} days", { e: o.x.n, n: diffD(t, o.e.a) })))).join(" · ")}</p>` : ""}
        <p class="meta">${esc(T("rev.prog", "{a} of {b} done", { a: done, b: REV.length }))}</p>
        <ul style="list-style:none;padding:0;margin:0">${REV.map(([id, txt]) => { const k = "r:" + id, d = isDate(ticks[k]), n = T("rev." + id, txt);
          return `<li style="${rowCss}">${tickBtn("rv", { k, n }, d)}<span style="flex:1;min-width:0">${esc(n)}</span></li>`; }).join("")}</ul>`;
    },
  });

  /* ---------- 🔁 Revise again (idea 110): spaced look-backs after a chapter is ticked ---------- */
  const chName = (k, revs, plan) => {
    if (revs[k] && revs[k].n) return revs[k].n;
    if (plan) for (const w of plan.weeks) { const i = w.items.find(x => x.k === k); if (i) return i.n; }
    if (plan) for (const g of plan.over) { const i = g.items.find(x => x.k === k); if (i) return i.n; }
    return "";
  };
  DD.section("study", {
    id: "plan-spaced", title: T("sp.title", "🔁 Revise again"), order: 25,
    html() {
      const t = today(), revs = rd.revs(), plan = rd.plan(), r = revDue(rd.ticks(), revs, t);
      const help = `<p class="meta">${esc(T("sp.help", "Chapters done early can fade before the exam. When you tick a chapter, we suggest a quick look back after 3 days, then 1 week, then 3 weeks. Saved on this phone only."))}</p>`;
      const name = it => chName(it.k, revs, plan) || T("sp.noname", "A chapter you ticked on {d}", { d: DD.fmt(it.t) });
      const row = (it, btn) => `<li style="${rowCss}"><span style="flex:1;min-width:0">${esc(name(it))}<br><small class="meta">${esc(T("sp.step", "Look-back {s} of 3", { s: it.step }))} · ${esc(it.d < t ? T("sp.since", "due since {d}", { d: DD.short(it.d) }) : it.d === t ? T("sp.today", "due today") : DD.short(it.d))}</small></span>
        ${btn ? `<button class="btn" id="plan-rv-${hash(it.k)}" data-dd="plan-revd" data-k="${esc(it.k)}" aria-label="${esc(T("sp.doneq", "I looked back at {n}", { n: name(it) }))}">${esc(T("sp.done", "Done"))}</button>` : ""}</li>`;
      if (!r.due.length && !r.soon.length) return help + `<p>${esc(r.finished ? T("sp.allok", "Nothing to look back at right now.") : T("sp.none", "Tick chapters in Chapter ticks or your plan, and they will show up here when it's time to look back."))}</p>`;
      return help + (r.due.length ? `<h3>${esc(T("sp.now", "Look back now ({n})", { n: r.due.length }))}</h3><p class="meta">${esc(T("sp.how", "10–15 minutes each: your notes, the key formulas and two or three questions."))}</p><ul style="list-style:none;padding:0;margin:0">${r.due.slice(0, 12).map(it => row(it, true)).join("")}</ul>` : `<p>${esc(T("sp.nonenow", "Nothing due today."))}</p>`) +
        (r.soon.length ? `<h3>${esc(T("sp.soon", "Coming up this week"))}</h3><ul style="list-style:none;padding:0;margin:0">${r.soon.slice(0, 12).map(it => row(it, false)).join("")}</ul>` : "");
    },
  });
  DD.on("plan-revd", el => {
    const k = el.dataset.k; if (!KEY_RE.test(k || "") || !/^[bnps]:/.test(k)) return;
    const rv = rd.revs(), cur = rv[k] || { n: "", d: [] };
    if (!cur.d.includes(today())) cur.d = [...cur.d, today()].sort().slice(-3);
    rv[k] = cur; put("ea-revs", rv); addDay(today());
    DD.toast(T("sp.saved", "Nice. The next look-back is set.")); DD.render();
  });

  /* ---------- 🌙 Gentle plan check (idea 142; gated f142: wording needs a counsellor's review) ---------- */
  DD.section("study", {
    id: "plan-gentle", title: T("gc.title", "🌙 Gentle plan check"), order: 21, gated: "f142",
    html() {
      const plan = rd.plan(), days = plan ? plan.in.days : inputs().days, g = gentle({ days, log: rd.tlog(), today: today() });
      const say = {
        norest: T("gc.norest", "Your plan has no rest day. One day off a week can help you keep going for months, not just weeks. You could set Study days a week to 6 and tap Update plan."),
        late: T("gc.late", "You started focus sessions late at night on {n} of the last 7 days. If you can, try moving some study earlier in the day and keeping a regular sleep time.", { n: g.nights }),
      };
      return `${g.notes.length ? g.notes.map(n => `<p>${esc(say[n])}</p>`).join("") : `<p>${esc(T("gc.ok", "Nothing to flag: your plan has a rest day, and few focus sessions started late at night this week."))}</p>`}
        <p class="meta">${esc(T("gc.soft", "This is a gentle suggestion, not a rule. You know your day best."))}</p>
        <p class="meta">🔒 ${esc(T("gc.private", "While this check is on, we note only the hour each focus session starts, on this phone. Clear my study data removes it."))}</p>`;
    },
  });

  /* ---------- 🔋 Low-energy study list (idea 113; gated f113: wording needs a counsellor's review). Nothing is saved. ---------- */
  const LOWTXT = {
    formula: ["Read one formula sheet or summary page, slowly.", ""],
    example: ["Redo one solved example from your textbook.", ""],
    cards: ["Flip through 5 of your own flashcards.", "#boards/cards"],
    mistake: ["Look at one saved mistake and read your note on it.", "#boards/mistakes"],
    recall: ["Write down 3 things you remember from the last chapter you studied.", ""],
    pyq: ["Read one past question from a chapter you like, and its official answer.", "#boards/prac-chapter"],
    tidy: ["Tidy your notes for one topic.", ""],
    diagram: ["Go over one diagram, graph or derivation.", ""],
    make: ["Make 2 flashcards from a chapter you have finished.", "#boards/cards"],
  };
  DD.section("study", {
    id: "plan-low", title: T("lo.title", "🔋 Low-energy study list"), order: 22, gated: "f113",
    html() {
      const picks = lowPick(today(), UI.low || 0);
      return `<p>${esc(T("lo.intro", "Tired day? Pick one small task. Each takes about 10 minutes."))}</p>
        <ul>${picks.map(id => { const [txt, href] = LOWTXT[id]; return `<li style="margin:6px 0">${esc(T("lo." + id, txt))}${href ? ` <a href="${href}">${esc(T("lo.open", "Open"))}</a>` : ""}</li>`; }).join("")}</ul>
        <p><button class="btn" id="plan-lowmore" data-dd="plan-lowmore">${esc(T("lo.more", "Show other ideas"))}</button></p>
        <p class="meta">${esc(T("lo.soft", "A small task still counts, and resting is fine too. If you feel low for many days, talk to someone you trust."))}</p>
        <p class="meta">${esc(T("lo.notrack", "Nothing here is tracked or saved."))}</p>`;
    },
  });
  DD.on("plan-lowmore", () => { UI.low = ((UI.low || 0) + 1) % 3; DD.render("#plan-lowmore"); });

  /* ---------- 📅 Drop-year month plan with attempts left (idea 151; gated f151: wording needs review) ---------- */
  const PH = {
    plan: ["Look back and set up", "Read your last scorecard and list your weak chapters.", "Set a weekly routine you can keep, with one day off."],
    learn: ["Rebuild weak chapters", "Study 2 or 3 weak chapters a week from the textbook.", "One short chapter test a week; save mistakes in your notebook."],
    practise: ["Practise mixed questions", "Mixed questions from the chapters you have finished.", "One full timed mock this month; go through every mistake."],
    test: ["Full tests", "A full timed mock every week or two, at the real exam time.", "Revise from your mistake notebook and flashcards."],
    revise: ["Revise", "Revise every chapter from your notes and flashcards.", "Past papers from the official site, timed."],
    exam: ["Exam month", "Light revision only; no new chapters.", "Check the admit card, the centre and the route."],
  };
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monLabel = m => `${MON[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;
  const dropIn = () => { if (!UI.drop) { UI.drop = rd.drop(); if (!UI.drop.start) UI.drop.start = addM(today().slice(0, 7), 1); } return UI.drop; };
  function attemptsHtml(id, R, d) {
    const fact = f => DD.fact(f, v => esc(v));
    const src = f => f && f.src && DD.safeUrl(f.src) ? ` <a href="${esc(DD.safeUrl(f.src))}" target="_blank" rel="noopener">${esc(T("dr.src", "Official notice"))} ↗</a>` : "";
    if (id === "neet") return `<p><b>${esc(T("dr.neet", "NEET (UG): the 2026 bulletin's eligibility chapter says there is no upper age limit, and does not mention a limit on the number of attempts."))}</b>${src(R.max)}</p>
      <p class="meta">${esc(T("dr.neetr", "This is last year's bulletin, so we don't show a count. Check the 2027 bulletin when it is out."))}</p><p class="meta">${esc(T("dr.age", "Age rule:"))} ${fact(R.age)}</p>`;
    if (!d.y12) return `<p class="meta">${esc(T("dr.pick", "Pick the year you first took Class 12 to see the years you can still sit."))}</p>`;
    const a = attemptsLeft(R, { y12: d.y12, used: d.used, from: R.cycle });
    if (a.kind !== "out" && a.kind !== "attempts" && a.kind !== "years") return `<p class="meta">${esc(T("dr.unknown", "We don't have this rule on file. Check the official notice."))}</p>`;
    // The headline counts only the cycle whose rule we read; later years are "only if the rule stays the same".
    const sure = Math.min(a.left || 0, a.years.filter(x => x.sure).length), more = Math.max(0, (a.left || 0) - sure);
    const head = a.kind === "out" ? T("dr.out", "By the {c} rule, Class 12 in {y} may be too early to sit {e} {c}. Check the official notice.", { c: R.cycle, y: d.y12, e: R.name })
      : !a.left ? T("dr.none", "No attempts left by the {c} rule.", { c: R.cycle })
      : a.kind === "attempts" ? (sure ? T("dr.left", "Attempts left: {n} in {c}", { n: sure, c: R.cycle }) : T("dr.notc", "Not in {c}.", { c: R.cycle }))
      : (sure ? T("dr.ycan", "You can sit {e} {c}.", { e: R.name, c: R.cycle }) : T("dr.notc", "Not in {c}.", { c: R.cycle }));
    const later = a.kind !== "out" && more ? `<p>${esc(more === 1 ? T("dr.more1", "Up to 1 more later, only if the rule stays the same.") : T("dr.more", "Up to {n} more later, only if the rule stays the same.", { n: more }))}</p>` : "";
    const yrs = a.years.length && a.left > 0 ? `<ul>${a.years.slice(0, a.kind === "attempts" ? Math.max(a.left, 1) : a.years.length).map(x => `<li>${esc(x.y)}${x.sure ? ` <small class="meta">${esc(T("dr.sure", "(the {c} rule)", { c: R.cycle }))}</small>` : ` <small class="meta">${esc(T("dr.ifsame", "(only if the rule stays the same)"))}</small>`}</li>`).join("")}</ul>` : "";
    const rule = id === "jeemain" ? T("dr.jm", "JEE Main {c}: open to students who passed Class 12 in {a} or {b}, or are taking it in {c}. It has {s} sessions; your best score counts.", { c: R.cycle, a: R.y12.v[0], b: R.y12.v[1], s: R.sessions.v })
      : T("dr.ja", "JEE Advanced {c}: at most {m} attempts, in 2 years in a row, for students who first took Class 12 in {a} or {c}. You also need to qualify through JEE Main.", { c: R.cycle, m: R.max.v, a: R.y12.v[0] });
    return `<p><b>${esc(head)}</b></p>${later}${yrs}<p class="meta">${esc(rule)}${src(R.y12)}</p><p class="meta">${esc(T("dr.age", "Age rule:"))} ${fact(R.age)}</p>`;
  }
  DD.section("study", {
    id: "plan-drop", title: T("dr.title", "📅 Drop-year month plan"), order: 23, gated: "f151",
    html() {
      const d = dropIn(), R = DROP[d.ex], cy = Number(today().slice(0, 4));
      const opt = (v, cur, lab) => `<option value="${esc(v)}"${String(v) === String(cur) ? " selected" : ""}>${esc(lab)}</option>`;
      const x = DD.byId && DD.byId[d.ex], months = dropMonths(d.start, x ? DD.events(x) : []);
      const K = self.DD_KIT;
      return `<p class="meta">${esc(T("dr.intro", "A 12-month outline for a drop year: rebuild, practise, test, revise, with a day off every week. Change it to suit you; it is not a promise of marks."))}</p>
        <p style="display:flex;gap:12px;flex-wrap:wrap">
          <label for="plan-dr-ex">${esc(T("dr.exam", "Exam"))}<br><select id="plan-dr-ex">${Object.keys(DROP).map(k => opt(k, d.ex, DROP[k].name)).join("")}</select></label>
          <label for="plan-dr-y">${esc(T("dr.y12", "Year you first took Class 12"))}<br><select id="plan-dr-y">${opt(0, d.y12, T("dr.ypick", "Choose…"))}${[0, 1, 2, 3, 4, 5].map(i => cy + 1 - i).map(y => opt(y, d.y12, String(y))).join("")}</select></label>
          ${d.ex === "jeeadv" ? `<label for="plan-dr-used">${esc(T("dr.used", "JEE Advanced attempts already taken"))}<br><select id="plan-dr-used">${[0, 1, 2].map(n => opt(n, d.used, String(n))).join("")}</select></label>` : ""}
          <label for="plan-dr-start">${esc(T("dr.start", "Start month"))}<br><input type="month" id="plan-dr-start" value="${esc(d.start)}"></label></p>
        <div class="week" style="display:block">${attemptsHtml(d.ex, R, d)}</div>
        <div id="plan-dr-plan">${months.map(m => { const p = PH[m.ph];
          return `<details class="syl plan-wk"${m.i === 0 ? " open" : ""}><summary><b>${esc(monLabel(m.m))}</b> · ${esc(T("dr.ph." + m.ph, p[0]))}</summary>
            ${m.marks.map(e => `<p><b>📌 ${esc(e.k === "form" ? T("dr.form", "Form window") : e.k === "exam" ? T("dr.examd", "Exam") : DD.kindLabel(e.k))}: ${esc(e.b && e.b !== e.a ? DD.short(e.a) + " – " + DD.short(e.b) : DD.short(e.a))}</b>${e.s === "o" ? "" : ` <small class="meta">${esc(T("dr.rep", "(not yet official)"))}</small>`}</p>`).join("")}
            <ul><li>${esc(T("dr.ph." + m.ph + ".1", p[1]))}</li><li>${esc(T("dr.ph." + m.ph + ".2", p[2]))}</li><li>${esc(T("dr.rest", "Rest: one day off each week."))}</li></ul></details>`; }).join("")}</div>
        <p class="meta">${esc(T("dr.fit", "Pick a start month so that month 12 is your exam month."))} ${esc(T("dr.dates", "📌 dates come from our exam calendar; check the official website before you act."))}</p>
        ${K && typeof K.printButton === "function" ? `<p class="noprint">${K.printButton("plan-dr-plan", T("dr.title", "📅 Drop-year month plan"))}</p>` : ""}
        <p class="meta">${esc(T("dr.soft", "A drop year is hard work. Keep the weekly day off, and talk to someone you trust if it gets heavy."))}</p>`;
    },
    after(root) {
      const d = dropIn(), save = () => put("ea-drop", V.drop(d));
      const on = (id, fn) => { const el = root.querySelector("#" + id); if (el) el.addEventListener("change", () => { fn(el.value); save(); DD.render("#" + id); }); };
      on("plan-dr-ex", v => { d.ex = DROP[v] ? v : "jeemain"; });
      on("plan-dr-y", v => { d.y12 = clampI(v, 2000, 2100, 0); });
      on("plan-dr-used", v => { d.used = clampI(v, 0, 2, 0); });
      on("plan-dr-start", v => { if (/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) d.start = v; });
    },
  });
})();
