/* Colleges from past closing ranks (JoSAA) + Compare colleges. Study tab, behind review flag "predictor".
   Data: mods/predictor-data.js (self.DD_PRED) and mods/predictor-r<round>-<type>.js (self.DD_PRED_ROWS), built by
   exam-app/tools/make_predictor.mjs from the official JoSAA opening/closing rank pages only. Loaded only on "Show".
   Privacy: rank, category, PwD, gender and home state stay in this file's memory. They are never sent anywhere, never
   put in the URL, and saved (key ea-pred) only if the student turns on "Remember on this phone".
   Method (JoSAA Business Rules 2026, clauses 10, 11, 12, 16, 19, 21): each seat type closes on its own rank list, so
   every row is compared only with the student's rank on that same list. No chance %, no marks-to-rank, no trends. */
(() => {
  const DD = self.DD;
  const T = (k, fb, v) => DD.t("pred." + k, fb, v);

  /* ---------- pure method (tested by exam-app/tools/test_predictor.mjs) ---------- */
  const CATS = ["GEN", "GEN-EWS", "OBC-NCL", "SC", "ST"];
  const CAT_SEAT = { "GEN-EWS": 1, "OBC-NCL": 2, "SC": 3, "ST": 4 }; // index in DD_PRED.seats; PwD version = +5
  const LISTS = ["crl", "cat", "crlPwd", "catPwd"];
  const STATES = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
    "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli", "Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh",
    "Lakshadweep", "Puducherry"];

  // Which of the student's rank lists a seat type is filled from, or null if the student can't take that seat type.
  function listOfSeat(si, cat, pwd) {
    if (si === 0) return "crl";                       // OPEN <- CRL
    if (si === 5) return pwd ? "crlPwd" : null;       // OPEN (PwD) <- CRL-PwD
    const cs = CAT_SEAT[cat]; if (!cs) return null;
    if (si === cs) return "cat";                      // e.g. OBC-NCL <- OBC-NCL rank list
    if (si === cs + 5) return pwd ? "catPwd" : null;  // e.g. OBC-NCL (PwD) <- OBC-NCL-PwD rank list
    return null;
  }
  function homeSet(D, i) {
    const s = new Set(D.inst[i][2] || []);
    for (const [ut, ix] of Object.entries(D.ut || {})) if (ix === i) s.add(ut);
    return s;
  }
  // true / false, "nohome" (no state chosen), "unknown" (institute prints HS rows but its rule is not on file)
  function quotaOK(D, i, q, home) {
    if (q === "AI") return true;
    if (!home) return "nohome";
    const I = D.inst[i], sp = I[4] || {};
    if (q === "GO" || q === "JK" || q === "LA") return sp[q] === home;
    if (I[3]) return "unknown";
    if (q === "HS") return homeSet(D, i).has(home);
    if (q === "OS") return !homeSet(D, i).has(home) && !Object.values(sp).includes(home);
    return false;
  }
  // "i,p:code,open,close;…|…" -> [[inst, prog, quota, seat, gender, open, close, round]]
  function unpack(str, round) {
    const out = [];
    if (!str) return out;
    for (const grp of str.split("|")) {
      const k = grp.indexOf(":"), [i, p] = grp.slice(0, k).split(",").map(Number);
      for (const r of grp.slice(k + 1).split(";")) {
        const [code, o, c] = r.split(","), n = Number(code);
        out.push([i, p, Math.floor(n / 20), Math.floor((n % 20) / 2), n % 2, o, c, round]);
      }
    }
    return out;
  }
  const examOfRow = (D, i, p) => D.inst[i][1] === "iit" ? "adv" : D.prog[p][1];
  // inp: {exam: "adv"|"p1"|"p2a"|"p2b", cat, pwd, female, home, ranks: {crl, cat, crlPwd, catPwd} (numbers or null)}
  function match(D, rows, inp) {
    const out = { crl: [], cat: [], crlPwd: [], catPwd: [] }, need = { crl: 0, cat: 0, crlPwd: 0, catPwd: 0 };
    let prep = 0, hsUnknown = 0, noHome = 0, homeUsed = false, femaleUsed = false;
    for (const row of rows) {
      const [i, p, q, s, g, , c] = row;
      if (examOfRow(D, i, p) !== inp.exam) continue;
      if (g === 1 && !inp.female) continue;
      const L = listOfSeat(s, inp.cat, inp.pwd); if (!L) continue;
      const qk = quotaOK(D, i, D.quotas[q], inp.home);
      if (qk === "unknown") { hsUnknown++; continue; }
      if (qk === "nohome") { noHome++; continue; }
      if (!qk) continue;
      const mine = inp.ranks[L];
      if (!mine) { need[L]++; continue; }
      if (!/^\d+$/.test(c)) { prep++; continue; } // preparatory-course rank list: never compared with ordinary ranks
      if (Number(c) >= mine) {
        out[L].push(row);
        if (D.quotas[q] !== "AI" && D.quotas[q] !== "OS") homeUsed = true;
        if (g === 1) femaleUsed = true;
      }
    }
    for (const L of LISTS) out[L].sort((a, b) => Number(a[6]) - Number(b[6]) || b[7] - a[7] || a[0] - b[0]);
    return { out, need, prep, hsUnknown, noHome, homeUsed, femaleUsed };
  }
  const parseRank = v => { const t = String(v == null ? "" : v).replace(/[\s,]/g, ""); if (!/^\d{1,7}$/.test(t)) return null; const n = Number(t); return n >= 1 && n <= 3000000 ? n : null; };
  const typesFor = exam => exam === "adv" ? ["iit"] : ["nit", "iiit", "gfti"];

  if (self.DD_PRED_TEST) self.DD_PRED_TEST = { listOfSeat, quotaOK, homeSet, unpack, match, parseRank, typesFor, CATS, STATES };
  if (!DD || !DD.section) return;

  /* ---------- state (memory only unless "Remember" is on) ---------- */
  const blank = () => ({ exam: "p1", cat: "GEN", pwd: false, female: false, home: "", ranks: { crl: "", cat: "", crlPwd: "", catPwd: "" }, r1: false });
  let F = blank(), remember = false;
  const saved = DD.get("ea-pred", null);
  if (saved && typeof saved === "object") {
    remember = true;
    F = Object.assign(blank(), {
      exam: ["adv", "p1", "p2a", "p2b"].includes(saved.exam) ? saved.exam : "p1",
      cat: CATS.includes(saved.cat) ? saved.cat : "GEN", pwd: !!saved.pwd, female: !!saved.female,
      home: STATES.includes(saved.home) ? saved.home : "", r1: !!saved.r1,
    });
    for (const L of LISTS) F.ranks[L] = parseRank(saved.ranks && saved.ranks[L]) ? String(parseRank(saved.ranks[L])) : "";
  }
  const persist = () => { if (remember) DD.set("ea-pred", F); };
  const addOn = () => { const K = self.DD_KIT; return !!(K && K.gate && K.gate("f145")); }; // "add to my choice list" (idea 145)
  let res = null, stale = false, busy = false, err = "", showAll = {};
  const filt = { types: { iit: true, nit: true, iiit: true, gfti: true }, kw: "" };
  const cache = {};

  const EXAMS = {
    adv: [T("ex.adv", "JEE (Advanced) ranks: IITs and IISc"), "JEE (Advanced)"],
    p1: [T("ex.p1", "JEE (Main) Paper 1 (B.E./B.Tech.) ranks: NITs, IIITs and other GFTIs"), "JEE (Main) Paper 1"],
    p2a: [T("ex.p2a", "JEE (Main) Paper 2A (B.Arch.) ranks: B.Arch. at NITs and GFTIs"), "JEE (Main) Paper 2A"],
    p2b: [T("ex.p2b", "JEE (Main) Paper 2B (B.Plan.) ranks: B.Plan. at NITs and GFTIs"), "JEE (Main) Paper 2B"],
  };
  const TYPE_NAME = { iit: T("type.iit", "IITs and IISc"), nit: T("type.nit", "NITs and IIEST"), iiit: T("type.iiit", "IIITs"), gfti: T("type.gfti", "Other GFTIs") };
  const QNAME = { AI: T("q.ai", "All India"), HS: T("q.hs", "Home State"), OS: T("q.os", "Other State"), GO: T("q.go", "Goa"), JK: T("q.jk", "J&K"), LA: T("q.la", "Ladakh") };
  const catName = c => c === "GEN" ? T("cat.gen", "General (GEN)") : c;
  const listName = L => L === "crl" ? T("list.crl", "CRL (Common Rank List)") : L === "crlPwd" ? T("list.crlpwd", "CRL-PwD") : L === "cat" ? T("list.cat", "{c} rank list", { c: F.cat }) : T("list.catpwd", "{c}-PwD rank list", { c: F.cat });
  const lists = () => LISTS.filter(L => L === "crl" || (L === "cat" && F.cat !== "GEN") || (L === "crlPwd" && F.pwd) || (L === "catPwd" && F.pwd && F.cat !== "GEN"));
  const esc = DD.esc;
  const sel = (id, opts, val) => `<select id="${id}">${opts.map(([v, t]) => `<option value="${esc(v)}"${v === val ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  const chk = (id, on, label) => `<label class="row"><input type="checkbox" id="${id}"${on ? " checked" : ""}> ${esc(label)}</label>`;
  const rankTxt = v => /P$/.test(v) ? T("prepr", "{n} (preparatory)", { n: Number(v.slice(0, -1)).toLocaleString("en-IN") }) : Number(v).toLocaleString("en-IN");

  async function run() {
    err = ""; stale = false; showAll = {};
    const ranks = {};
    for (const L of lists()) { const raw = F.ranks[L]; if (raw === "") { ranks[L] = null; continue; } const n = parseRank(raw); if (!n) { err = T("err.rank", "Please type your {l} rank as a whole number, like 12345.", { l: listName(L) }); DD.render(); return; } ranks[L] = n; }
    if (!lists().some(L => ranks[L])) { err = T("err.none", "Type at least one rank to search."); DD.render(); return; }
    if (F.exam !== "adv" && !F.home) { err = T("err.home", "Choose the state where you first appeared for Class 12. NITs keep many seats for each state."); DD.render(); return; }
    busy = true; DD.render();
    try {
      await DD.load("mods/predictor-data.js");
      const D = self.DD_PRED; if (!D) throw new Error("no data");
      const rounds = [D.final].concat(F.r1 && D.rounds.includes(1) && D.final !== 1 ? [1] : []);
      let rows = [];
      for (const r of rounds) for (const t of typesFor(F.exam)) {
        const key = `${r}-${t}`; if (!D.files[key]) continue;
        if (!cache[key]) { await DD.load(D.files[key]); cache[key] = unpack((self.DD_PRED_ROWS || {})[key], r); }
        rows = rows.concat(cache[key]);
      }
      const inp = { exam: F.exam, cat: F.cat, pwd: F.pwd, female: F.female, home: F.home, ranks };
      res = Object.assign(match(D, rows, inp), { inp, rounds, D });
    } catch (e) { err = T("err.load", "Couldn't load the past closing ranks. Check your internet and try again."); res = null; }
    busy = false; DD.render("#pred-go");
  }

  function resultsHtml() {
    if (!res) return "";
    const D = res.D, kw = filt.kw.trim().toLowerCase();
    const okRow = r => filt.types[D.inst[r[0]][1]] && (!kw || D.prog[r[1]][0].toLowerCase().includes(kw) || D.inst[r[0]][0].toLowerCase().includes(kw));
    const head = `<div class="note"><p><b>${esc(T("label", "Past data only. Next year's closing ranks will differ. This is not a prediction or a guarantee."))}</b></p>
      <p class="meta">${esc(T("src", "Official JoSAA opening and closing ranks, {y}, round {r} (the last JoSAA round){r1}. CSAB special rounds are not included.", { y: D.year, r: D.final, r1: res.rounds.includes(1) && D.final !== 1 ? T("src.r1", ", and round 1") : "" }))}
      <a href="${esc(DD.safeUrl(D.src.orcr))}" target="_blank" rel="noopener">${esc(T("src.link", "JoSAA OR-CR page"))} ↗</a> · <a href="${esc(DD.safeUrl(D.src.br))}" target="_blank" rel="noopener">${esc(T("src.br", "Business Rules {y}", { y: D.year }))} ↗</a></p></div>`;
    const notes = [];
    if (res.inp.female) notes.push(T("n.female", "Female-only seats included, because you chose female."));
    if (res.inp.home && res.inp.exam !== "adv") notes.push(T("n.home", "Home-State quota used because you chose {s}. Other-State seats are shown for all other states' institutes.", { s: res.inp.home }));
    for (const L of LISTS) if (res.need[L]) notes.push(T("n.need", "Enter your {l} rank to see {n} more rows that use that list.", { l: listName(L), n: res.need[L] }));
    if (res.prep) notes.push(T("n.prep", "{n} rows closed on a preparatory-course rank list, which is separate from these ranks. They are not shown.", { n: res.prep }));
    if (res.hsUnknown) notes.push(T("n.hsx", "{n} Home-State quota rows at a few institutes are not shown, because their home-state rule is not on file. Check those institutes' seat matrix.", { n: res.hsUnknown }));
    const types = typesFor(res.inp.exam);
    const filters = `<div class="filters">${types.length > 1 ? types.map(t => chk("pred-t-" + t, filt.types[t], TYPE_NAME[t])).join("") : ""}
      <label class="row">${esc(T("f.kw", "Branch or institute contains"))} <input id="pred-kw" type="search" value="${esc(filt.kw)}" maxlength="40" autocomplete="off" placeholder="${esc(T("f.kwph", "e.g. computer, civil, Warangal"))}"></label></div>`;
    let total = 0, unfiltered = 0;
    const tables = LISTS.filter(L => res.inp.ranks[L]).map(L => {
      const all = res.out[L].filter(okRow); total += all.length; unfiltered += res.out[L].length;
      const rows = showAll[L] ? all : all.slice(0, 60);
      const title = T("g.title", "Past closing rank at or beyond your {l} rank ({r}): {n}", { l: listName(L), r: res.inp.ranks[L].toLocaleString("en-IN"), n: all.length });
      if (!all.length) return `<h3>${esc(title)}</h3><p class="meta">${esc(res.out[L].length ? T("g.nofilt", "No row matches your filter. Clear the filter to see all rows.") : T("g.none", "No row in this data closed at or beyond this rank."))}</p>`;
      return `<h3>${esc(title)}</h3><div class="cutw"><table class="cutt"><thead><tr><th scope="col">${esc(T("c.inst", "Institute"))}</th><th scope="col">${esc(T("c.prog", "Programme"))}</th><th scope="col">${esc(T("c.quota", "Quota"))}</th><th scope="col">${esc(T("c.seat", "Seat type"))}</th><th scope="col">${esc(T("c.gender", "Pool"))}</th><th scope="col">${esc(T("c.open", "Opening rank"))}</th><th scope="col">${esc(T("c.close", "Closing rank"))}</th><th scope="col">${esc(T("c.when", "Year, round"))}</th>${addOn() ? `<th scope="col">${esc(T("c.add", "My choice list"))}</th>` : ""}</tr></thead><tbody>${rows.map(r => `<tr><td>${esc(D.inst[r[0]][0])}</td><td>${esc(D.prog[r[1]][0])}</td><td>${esc(QNAME[D.quotas[r[2]]] || D.quotas[r[2]])}</td><td>${esc(D.seats[r[3]])}</td><td>${esc(r[4] ? T("g.f", "Female-only") : T("g.n", "Gender-neutral"))}</td><td class="n">${esc(rankTxt(r[5]))}</td><td class="n">${esc(rankTxt(r[6]))}</td><td>${esc(T("when", "{y}, round {r}", { y: D.year, r: r[7] }))}</td>${addOn() ? `<td><button class="btn" data-dd="pred-add" data-i="${r[0]}" data-p="${r[1]}" aria-label="${esc(T("add.l", "Add {p} at {i} to my choice list", { p: D.prog[r[1]][0], i: D.inst[r[0]][0] }))}">＋</button></td>` : ""}</tr>`).join("")}</tbody></table></div>${all.length > rows.length ? `<button class="btn" data-dd="pred-more" data-l="${L}">${esc(T("more", "Show all {n} rows", { n: all.length }))}</button>` : ""}`;
    }).join("");
    const none = total === 0 && unfiltered ? `<p>${esc(T("nofilt", "No row matches your filter. Clear the filter to see all rows."))}</p>` : total === 0 ? `<p>${esc(T("none", "None of the past closing ranks in this data were at or beyond your rank. This data covers JoSAA seats only; many other admission routes exist."))}</p>` : "";
    return `<div class="pred-res" aria-live="polite">${head}${notes.length ? `<ul class="meta">${notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}${filters}${none}${tables}${head}</div>`;
  }

  DD.section("study", {
    id: "pred", title: T("title", "🎓 Colleges from past closing ranks"), gated: "predictor", order: 60,
    html() {
      const ex = EXAMS[F.exam][1];
      const fields = lists().map(L => `<label class="row">${esc(T("f.rank", "Your {e} {l} rank", { e: ex, l: listName(L) }))} <input id="pred-r-${L}" inputmode="numeric" autocomplete="off" maxlength="9" value="${esc(F.ranks[L])}"></label>`).join("");
      return `<p class="meta">${esc(T("intro", "Type the ranks printed on your official scorecard. We show the JoSAA seats whose closing rank last year was at or beyond your rank on the same rank list. Everything stays on this phone."))}</p>
        <p class="note"><b>${esc(T("label", "Past data only. Next year's closing ranks will differ. This is not a prediction or a guarantee."))}</b></p>
        <div class="form">
          <label class="row">${esc(T("f.exam", "Which rank do you have?"))} ${sel("pred-exam", Object.entries(EXAMS).map(([k, v]) => [k, v[0]]), F.exam)}</label>
          <label class="row">${esc(T("f.cat", "Category (as on your scorecard)"))} ${sel("pred-cat", CATS.map(c => [c, catName(c)]), F.cat)}</label>
          ${chk("pred-pwd", F.pwd, T("f.pwd", "I am a PwD candidate"))}
          ${chk("pred-female", F.female, T("f.female", "I am female (adds female-only seats)"))}
          <label class="row">${esc(T("f.home", "State where you first appeared for Class 12 (JoSAA's 'State Code of Eligibility', not where you live)"))} ${sel("pred-home", [["", T("f.homeph", "Choose…")]].concat(STATES.map(s => [s, s])), F.home)}</label>
          ${fields}
          <p class="meta">${esc(T("f.help", "Each seat type closes on its own rank list (JoSAA Business Rules, clause 21), so fill every rank you have. Leave a box empty if you don't have that rank."))}</p>
          ${chk("pred-r1", F.r1, T("f.r1", "Also show round 1"))}
          ${chk("pred-rem", remember, T("f.rem", "Remember on this phone"))}
          <div class="acts"><button class="btn pri" id="pred-go" data-dd="pred-go"${busy ? " disabled" : ""}>${esc(busy ? T("busy", "Loading…") : T("go", "Show colleges"))}</button> <button class="btn" data-dd="pred-clear">${esc(T("clear", "Clear"))}</button></div>
        </div>
        ${err ? `<p class="note" role="alert">${esc(err)}</p>` : ""}
        ${stale && res ? `<p class="meta">${esc(T("stale", "You changed your details. Tap Show colleges again to update the list."))}</p>` : ""}
        ${resultsHtml()}`;
    },
    after(root) {
      const on = (id, ev, fn) => { const el = root.querySelector("#" + id); if (el) el.addEventListener(ev, () => fn(el)); };
      const changed = redraw => { stale = !!res; persist(); if (redraw) DD.render(); };
      on("pred-exam", "change", el => { F.exam = EXAMS[el.value] ? el.value : "p1"; changed(true); });
      on("pred-cat", "change", el => { F.cat = CATS.includes(el.value) ? el.value : "GEN"; changed(true); });
      on("pred-pwd", "change", el => { F.pwd = el.checked; changed(true); });
      on("pred-female", "change", el => { F.female = el.checked; changed(false); });
      on("pred-home", "change", el => { F.home = STATES.includes(el.value) ? el.value : ""; changed(false); });
      on("pred-r1", "change", el => { F.r1 = el.checked; changed(false); });
      for (const L of LISTS) on("pred-r-" + L, "input", el => { F.ranks[L] = el.value.replace(/[^\d,\s]/g, "").slice(0, 9); changed(false); });
      on("pred-rem", "change", el => { remember = el.checked; if (remember) persist(); else DD.set("ea-pred", null); DD.toast(remember ? T("rem.on", "Saved on this phone only.") : T("rem.off", "Removed from this phone.")); });
      on("pred-kw", "input", el => { filt.kw = el.value.slice(0, 40); DD.render(); });
      for (const t of ["iit", "nit", "iiit", "gfti"]) on("pred-t-" + t, "change", el => { filt.types[t] = el.checked; DD.render(); });
    },
  });
  DD.on("pred-go", () => { if (!busy) run(); });
  // Idea 145 (gate f145): add a row to the choice-list draft in mods/admission.js (Guide group, loaded on demand).
  // admission.js keeps it in memory unless the student has turned saving on there; nothing is sent.
  DD.on("pred-add", el => {
    const D = res && res.D, i = Number(el.dataset.i), p = Number(el.dataset.p);
    if (!addOn() || !D || !D.inst[i] || !D.prog[p]) return;
    const text = `${D.inst[i][0]}, ${D.prog[p][0]}`;
    DD.load("mods/admission.js").then(() => {
      const A = self.DD_ADMISSION, r = A && A.addChoice ? A.addChoice(text) : "";
      DD.toast(r === "saved" ? T("add.saved", "Added to your choice list (saved on this phone).") : r === "memory" ? T("add.mem", "Added to your choice list. It is not saved until you turn saving on in Guide → My choice list.")
        : r === "dup" ? T("add.dup", "Already in your choice list.") : r === "full" ? T("add.full", "Your choice list is full.") : T("add.err", "Couldn't add it. Try again."));
    }, () => DD.toast(T("add.err", "Couldn't add it. Try again.")));
  });
  DD.on("pred-more", el => { if (LISTS.includes(el.dataset.l)) { showAll[el.dataset.l] = true; DD.render(); } });
  DD.on("pred-clear", () => { F = blank(); res = null; err = ""; stale = false; remember = false; DD.set("ea-pred", null); DD.render(); DD.toast(T("cleared", "Cleared.")); });

  /* ---------- Compare colleges ---------- */
  const NIRF_PAGE = "https://www.nirfindia.org/Rankings/2025/Ranking.html";
  let cmp = ["", "", ""], cmpBusy = false, cmpErr = "";
  DD.section("study", {
    id: "compare", title: T("cmp.title", "⚖️ Compare colleges"), gated: "predictor", order: 61,
    html() {
      const D = self.DD_PRED;
      if (!D) return `<p class="meta">${esc(T("cmp.intro", "Pick 2 or 3 JoSAA institutes to see them side by side. Only facts from official pages are shown."))}</p>
        <button class="btn" data-dd="pred-cmp-load"${cmpBusy ? " disabled" : ""}>${esc(cmpBusy ? T("busy", "Loading…") : T("cmp.load", "Load the institute list"))}</button>${cmpErr ? `<p class="note">${esc(cmpErr)}</p>` : ""}`;
      const order = ["iit", "nit", "iiit", "gfti"];
      const opts = v => `<option value="">${esc(T("cmp.pick", "Choose an institute…"))}</option>` + order.map(t => `<optgroup label="${esc(TYPE_NAME[t])}">${D.inst.map((x, i) => [x, i]).filter(([x]) => x[1] === t).sort((a, b) => a[0][0].localeCompare(b[0][0])).map(([x, i]) => `<option value="${i}"${String(i) === v ? " selected" : ""}>${esc(x[0])}</option>`).join("")}</optgroup>`).join("");
      const picks = cmp.filter(v => v !== "" && D.inst[v]).map(Number).filter((v, k, a) => a.indexOf(v) === k);
      const pickers = [0, 1, 2].map(k => `<label class="row">${esc(T("cmp.n", "College {n}", { n: k + 1 }))} <select id="pred-cmp-${k}">${opts(cmp[k])}</select></label>`).join("");
      let table = "";
      if (picks.length >= 2) {
        const homeTxt = i => { const I = D.inst[i], sp = I[4] || {}, hs = [...homeSet(D, i)];
          if (I[3]) return T("cmp.hsx", "Has Home-State seats; rule not on file. Check its seat matrix.");
          const parts = []; if (hs.length) parts.push(T("cmp.hs", "Home State: {s}", { s: hs.join(", ") })); for (const [q, s] of Object.entries(sp)) parts.push(`${QNAME[q] || q}: ${s}`);
          return parts.length ? parts.join("; ") : T("cmp.ai", "All India seats only"); };
        const row = (label, f) => `<tr><th scope="row">${esc(label)}</th>${picks.map(i => `<td>${f(i)}</td>`).join("")}</tr>`;
        table = `<div class="cutw"><table class="cutt"><thead><tr><th scope="col"></th>${picks.map(i => `<th scope="col">${esc(D.inst[i][0])}</th>`).join("")}</tr></thead><tbody>
          ${row(T("cmp.type", "Type"), i => esc(TYPE_NAME[D.inst[i][1]]))}
          ${row(T("cmp.rank", "Admits on"), i => esc(D.inst[i][1] === "iit" ? "JEE (Advanced)" : T("cmp.main", "JEE (Main): Paper 1; B.Arch. Paper 2A; B.Plan. Paper 2B")))}
          ${row(T("cmp.quota", "State quotas (JoSAA rules)"), i => esc(homeTxt(i)))}
          ${row(T("cmp.progs", "Programmes in JoSAA {y} round {r}", { y: D.year, r: D.final }), i => esc(String(D.inst[i][5] || "–")))}
          ${row(T("cmp.nirf", "NIRF rank"), () => DD.fact(null))}
          ${row(T("cmp.fee", "Official fee page"), () => DD.fact(null))}
          ${row(T("cmp.place", "Official placement report"), () => DD.fact(null))}
        </tbody></table></div>
        <p class="meta">${esc(T("cmp.note", "NIRF ranks, fee and placement links are not on file yet: we only add them after reading the official page ourselves. Look them up on the official NIRF site and each institute's own website."))} <a href="${esc(NIRF_PAGE)}" target="_blank" rel="noopener">${esc(T("cmp.nirflink", "NIRF rankings (official)"))} ↗</a> · <a href="${esc(DD.safeUrl(D.src.orcr))}" target="_blank" rel="noopener">${esc(T("src.link", "JoSAA OR-CR page"))} ↗</a></p>`;
      } else table = `<p class="meta">${esc(T("cmp.two", "Choose at least two institutes."))}</p>`;
      return `<p class="meta">${esc(T("cmp.intro", "Pick 2 or 3 JoSAA institutes to see them side by side. Only facts from official pages are shown."))}</p><div class="form">${pickers}</div>${table}`;
    },
    after(root) {
      for (const k of [0, 1, 2]) { const el = root.querySelector("#pred-cmp-" + k); if (el) el.addEventListener("change", () => { cmp[k] = /^\d+$/.test(el.value) ? el.value : ""; DD.render("#pred-cmp-" + k); }); }
    },
  });
  DD.on("pred-cmp-load", () => {
    if (cmpBusy) return; cmpBusy = true; cmpErr = ""; DD.render();
    DD.load("mods/predictor-data.js").catch(() => { cmpErr = T("err.load", "Couldn't load the past closing ranks. Check your internet and try again."); }).finally(() => { cmpBusy = false; DD.render(); });
  });
})();
