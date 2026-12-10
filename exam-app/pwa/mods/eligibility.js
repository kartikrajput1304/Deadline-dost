/* Eligibility: "Which exams can I take?" (Guide tab, group "Choosing a path"). MODS group: guide.
   Contract: design/MODULE-CONTRACT.md. Plan: design/PHASE-2-PLAN.md section 3.10.
   - Answers stay in memory. They are saved to ea-me only if "Remember on this phone" is ticked (off by default).
     ea-me is shared with Fee total, so we merge our fields in and remove only our fields on untick.
   - Nothing is sent anywhere or put in a URL.
   - Results are never a ruling: "may be eligible; confirm in the official notice".
   Bucket rule (pure function match()):
     "open"  = stream table (or Official DD_FACTS elig stream) says yes, and nothing below applies.
     "check" = stream unclear (?), unknown st value, Official minPct on file (we don't ask marks), an age limit
               (structured or the x.ag text) that we cannot work out (no date of birth, or no ageOn cut-off date),
               an age near/outside the limit, or an attempts limit when the student has already passed Class 12.
     "no"    = only a clear mismatch in the stream table or an Official structured stream list.
   x.el and x.ag text is shown as it is and never used to decide.
   ⚠ The stream table needs human review against each notice. */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const t = (k, fb, vars) => DD.t("elig." + k, fb, vars);
  const esc = s => DD.esc(String(s == null ? "" : s));

  // ---- Stream table (PHASE-2-PLAN 3.10). Cells: "y" open, "?" check, "n" not; "m" = ? that Maths turns into y.
  // Order of cells: PCM, PCB, PCMB, COM, ARTS.  Notes are keys into NOTE.
  const STREAMS = ["PCM", "PCB", "PCMB", "COM", "ARTS"];
  const TABLE = {
    "Any":                            ["y", "y", "y", "y", "y"],
    "Any (English needed)":           ["y", "y", "y", "y", "y"],
    "Any (Maths in Class 10)":        ["y", "y", "y", "y", "y"],
    "Any (DEO: Sci+Maths)":           ["y", "y*deo", "y", "y*deo", "y*deo"],
    "Some posts need Science":        ["y", "y", "y", "y*sci", "y*sci"],
    "Any (PCM for Navy/AF)":          ["y", "?*army", "y", "?*army", "?*army"],
    "Any (English + Maths/Accounts)": ["y", "m*maths", "y", "y", "m*maths"],
    "PCM":                            ["y", "n", "y", "n", "n"],
    "PCM (science papers)":           ["y", "?*scip", "y", "?*scip", "?*scip"],
    "PCM / PCB":                      ["y", "y", "y", "n", "n"],
    "PCB":                            ["n", "y", "y", "n", "n"],
    "Science":                        ["y", "y", "y", "n", "n"],
    "Diploma/ITI route":              ["?*dip", "?*dip", "?*dip", "?*dip", "?*dip"],
  };
  const NOTE = {
    deo: ["note.deo", "Some posts (DEO) need Science with Maths."],
    sci: ["note.sci", "Some posts need Science in Class 12."],
    army: ["note.army", "Without Physics and Maths, likely only the Army wing; check the notice."],
    maths: ["note.maths", "Needs Maths or Accounts in Class 12."],
    scip: ["note.scip", "Science papers need PCM; check whether other papers are open to your stream."],
    dip: ["note.dip", "This is a Diploma/ITI route; check the notice."],
    unknown: ["note.unknown", "Stream rules not on file; check the notice."],
    nomatch: ["note.nomatch", "Your stream does not match this exam's stream rule."],
    verify: ["note.verify", "The details on file are marked to verify; check the notice."],
    minpct: ["note.minpct", "Needs at least {p}% in Class 12 (as on file); confirm in the notice."],
    nodob: ["note.nodob", "Has an age limit ({a}). Add your date of birth, or check the notice."],
    noageon: ["note.noageon", "Has an age limit ({a}); the cut-off date is not on file, so check the notice."],
    agenear: ["note.agenear", "Your age is close to or outside the limit ({a}); check the notice."],
    attempts: ["note.attempts", "Has an attempts limit ({n}); check the notice."],
    board: ["note.board", "Your Class 12 board exam."],
  };

  // ---- Official facts reader. Accepts either shape and returns only Official values:
  //  A) elig = { stream:{v,st,src,ck}, minPct:{…}, ageMin:{…}, ageMax:{…}, ageOn:{…}, attempts:{…}, text:{…} }
  //  B) elig = { v:{stream, minPct, ageMin, ageMax, ageOn, attempts, text}, st, src, ck }
  const isObj = o => o && typeof o === "object" && !Array.isArray(o);
  const FIELDS = ["stream", "minPct", "ageMin", "ageMax", "ageOn", "attempts", "text"];
  function readElig(raw) {
    if (!isObj(raw)) return null;
    const out = {}; let any = false, src = "";
    if ("st" in raw && isObj(raw.v)) {                 // shape B
      if (raw.st !== "o") return null;
      for (const k of FIELDS) if (raw.v[k] != null && raw.v[k] !== "") { out[k] = raw.v[k]; any = true; }
      src = raw.src;
    } else {                                           // shape A
      for (const k of FIELDS) {
        const f = raw[k];
        if (isObj(f) && f.st === "o" && f.v != null && f.v !== "") { out[k] = f.v; any = true; if (!src) src = f.src; }
      }
    }
    if (!any) return null;
    out.src = typeof src === "string" && src.startsWith("https://") ? src : "";
    return out;
  }

  // Official stream value → "y" | "n" | "?" for this student stream.
  const CODE = { pcm: "PCM", pcb: "PCB", pcmb: "PCMB", commerce: "COM", com: "COM", arts: "ARTS", humanities: "ARTS", hum: "ARTS" };
  function factStream(v, s) {
    if (Array.isArray(v)) {
      const codes = v.map(x => String(x).trim().toLowerCase());
      if (codes.includes("any")) return "y";
      const mapped = codes.map(c => CODE[c]).filter(Boolean);
      if (mapped.length !== codes.length) return "?";          // something we don't understand: be careful
      if (mapped.includes(s)) return "y";
      if (s === "PCMB" && (mapped.includes("PCM") || mapped.includes("PCB"))) return "y";
      return "n";
    }
    if (typeof v === "string" && TABLE[v]) return null;       // same as a table value: let the table decide
    return "?";
  }

  // Age in whole months on a date (both YYYY-MM-DD).
  function monthsOn(dob, on) {
    const [y1, m1, d1] = dob.split("-").map(Number), [y2, m2, d2] = on.split("-").map(Number);
    return (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  }
  const okDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v + "T00:00:00Z"));

  /* Pure matching. me = { stream: "PCM"|"PCB"|"PCMB"|"COM"|"ARTS", maths: bool, cls: "appearing"|"passed"|"", dob: "YYYY-MM-DD"|"" }
     exams = data.js list; facts = self.DD_FACTS (or {}).
     Returns { open:[r], check:[r], no:[r] }, r = { id, why:[[noteKey, vars]], src } */
  function match(me, exams, facts) {
    const res = { open: [], check: [], no: [] };
    let s = STREAMS.includes(me && me.stream) ? me.stream : "";
    if (!s) return res;
    const maths = s === "PCM" || s === "PCMB" || !!me.maths;
    if (s === "PCB" && maths) s = "PCMB";             // PCB + Maths = Physics, Chemistry, Maths, Biology
    const col = STREAMS.indexOf(s);
    const dob = okDate(me.dob) ? me.dob : "";
    for (const x of exams || []) {
      if (!x || !x.id) continue;
      const why = [];
      const F = readElig(((facts || {})[x.id] || {}).elig);
      if (x.id === "cbse12") { res.open.push({ id: x.id, why: [["board"]], src: "" }); continue; }
      // 1. stream
      let cell = F && F.stream != null ? factStream(F.stream, s) : null;
      let note = "";
      if (cell == null) {
        const row = TABLE[x.st];
        if (!row) { cell = "?"; note = "unknown"; }
        else {
          const [c, n] = row[col].split("*"); cell = c; note = n || "";
          if (cell === "m") cell = maths ? "y" : "?";
        }
      } else if (cell === "?") note = "unknown";
      if (cell === "n") { res.no.push({ id: x.id, why: [["nomatch"]], src: F ? F.src : "" }); continue; }
      let bucket = cell === "y" ? "open" : "check";
      if (note) why.push([note]);
      // 2. "(verify)" / "Varies" markers in the text on file
      if (/\(verify\)|\bvaries\b/i.test(`${x.el || ""} ${x.ag || ""}`)) { bucket = "check"; why.push(["verify"]); }
      // 3. marks: we never ask for them
      if (F && F.minPct != null) { bucket = "check"; why.push(["minpct", { p: F.minPct }]); }
      // 4. age
      const hasStructAge = F && (typeof F.ageMin === "number" || typeof F.ageMax === "number");
      const ageText = x.ag || (hasStructAge ? [F.ageMin, F.ageMax].filter(v => v != null).join("–") : "");
      if (hasStructAge || x.ag) {
        if (!dob) { bucket = "check"; why.push(["nodob", { a: ageText }]); }
        else if (!hasStructAge || !okDate(F.ageOn)) { bucket = "check"; why.push(["noageon", { a: ageText }]); }
        else {
          const m = monthsOn(dob, F.ageOn), lo = typeof F.ageMin === "number" ? F.ageMin * 12 : -Infinity,
                hi = typeof F.ageMax === "number" ? F.ageMax * 12 : Infinity;
          if (!(m >= lo + 3 && m <= hi - 3)) { bucket = "check"; why.push(["agenear", { a: ageText }]); }
        }
      }
      // 5. attempts (only meaningful if already passed)
      if (F && F.attempts != null && me.cls === "passed") { bucket = "check"; why.push(["attempts", { n: F.attempts }]); }
      res[bucket].push({ id: x.id, why, src: F ? F.src : "" });
    }
    return res;
  }
  self.DD_ELIG = Object.freeze({ match, readElig, TABLE, STREAMS });

  // ---- UI state (memory only unless "Remember" is ticked) ----
  let me = null;            // { stream, maths, cls, dob, keep }
  let showNo = false;
  const MINE = ["stream", "maths", "cls", "dob"];
  function loadMe() {
    if (me) return me;
    me = { stream: "", maths: false, cls: "", dob: "", keep: false };
    const saved = DD.get("ea-me", null);
    if (isObj(saved) && saved.keep === true) {
      if (STREAMS.includes(saved.stream)) me.stream = saved.stream;
      me.maths = saved.maths === true;
      if (saved.cls === "appearing" || saved.cls === "passed") me.cls = saved.cls;
      if (okDate(saved.dob)) me.dob = saved.dob;
      me.keep = true;
    }
    return me;
  }
  function persist() {
    const prev = DD.get("ea-me", null), base = isObj(prev) ? { ...prev } : {};
    if (me.keep) {
      for (const k of MINE) base[k] = me[k];
      base.keep = true;
      DD.set("ea-me", base);
    } else if (isObj(prev) && MINE.some(k => k in prev)) {
      for (const k of MINE) delete base[k];
      const rest = Object.keys(base).filter(k => k !== "keep");
      DD.set("ea-me", rest.length ? base : null);
    }
  }

  const SLABEL = { PCM: ["s.pcm", "PCM (Physics, Chemistry, Maths)"], PCB: ["s.pcb", "PCB (Physics, Chemistry, Biology)"],
    PCMB: ["s.pcmb", "PCMB (all four)"], COM: ["s.com", "Commerce"], ARTS: ["s.arts", "Arts / Humanities"] };
  const radio = (name, val, cur, label, id) =>
    `<label style="display:flex;align-items:center;gap:8px;min-height:44px"><input type="radio" id="${id}" name="${name}" value="${esc(val)}"${cur === val ? " checked" : ""}> ${esc(label)}</label>`;

  function row(r) {
    const x = DD.byId[r.id]; if (!x) return "";
    const notes = r.why.map(([k, v]) => NOTE[k] ? t(NOTE[k][0], NOTE[k][1], v) : "").filter(Boolean);
    const off = DD.safeUrl(x.u), fsrc = DD.safeUrl(r.src);
    return `<li style="margin:0 0 12px">
      <b>${esc(x.n)}</b>
      ${x.el ? `<div class="meta">${esc(t("on.file", "On file:"))} ${esc(x.el)}${x.ag ? ` · ${esc(t("age", "Age:"))} ${esc(x.ag)}` : ""}</div>` : ""}
      ${notes.map(n => `<div class="meta">• ${esc(n)}</div>`).join("")}
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">
        <button class="btn" data-dd="elig-open" data-id="${esc(x.id)}">${esc(t("open", "Open exam"))}</button>
        ${off ? `<a class="btn" href="${esc(off)}" target="_blank" rel="noopener">${esc(t("official", "Official site"))} ↗</a>` : ""}
        ${fsrc && fsrc !== off ? `<a class="btn" href="${esc(fsrc)}" target="_blank" rel="noopener">${esc(t("source", "Eligibility source"))} ↗</a>` : ""}
      </div></li>`;
  }

  function html() {
    loadMe();
    const m = me;
    const mathsFixed = m.stream === "PCM" || m.stream === "PCMB";
    let out = `<p class="meta">${esc(t("intro", "Answer a few questions to see which exams you may be eligible for. Your answers stay on this phone and are not sent anywhere."))}</p>
      <fieldset style="border:0;padding:0;margin:8px 0"><legend><b>${esc(t("q.stream", "Your Class 12 stream"))}</b></legend>
      ${STREAMS.map(s => radio("elig-stream", s, m.stream, t(SLABEL[s][0], SLABEL[s][1]), "elig-s-" + s.toLowerCase())).join("")}</fieldset>`;
    if (m.stream && !mathsFixed) out += `<fieldset style="border:0;padding:0;margin:8px 0"><legend><b>${esc(t("q.maths", "Do you have Maths in Class 12?"))}</b></legend>
      ${radio("elig-maths", "yes", m.maths ? "yes" : "no", t("yes", "Yes"), "elig-m-yes")}${radio("elig-maths", "no", m.maths ? "yes" : "no", t("no", "No"), "elig-m-no")}</fieldset>`;
    out += `<fieldset style="border:0;padding:0;margin:8px 0"><legend><b>${esc(t("q.cls", "Class 12 status"))}</b></legend>
      ${radio("elig-cls", "appearing", m.cls, t("cls.appearing", "Appearing this year"), "elig-c-app")}${radio("elig-cls", "passed", m.cls, t("cls.passed", "Already passed"), "elig-c-pass")}</fieldset>
      <label style="display:block;margin:8px 0"><b>${esc(t("q.dob", "Date of birth (optional, for age limits)"))}</b><br>
        <input type="date" id="elig-dob" value="${esc(m.dob)}" max="${esc(DD.TODAY)}" style="min-height:44px;font-size:16px"></label>
      <label style="display:flex;align-items:center;gap:8px;min-height:44px"><input type="checkbox" id="elig-keep"${m.keep ? " checked" : ""}> ${esc(t("keep", "Remember on this phone"))}</label>
      <p class="meta">${esc(t("keep.note", "Off by default. If ticked, your answers are saved only on this phone. Untick to forget them."))}</p>`;
    if (!m.stream) return out + `<p class="meta">${esc(t("pick", "Pick your stream to see the list."))}</p>`;

    const r = match(m, DD.exams, self.DD_FACTS || {});
    out += `<p><b>${esc(t("rule", "Based on what's on file, you may be eligible for these. The official notice decides; always confirm there."))}</b></p>`;
    if (m.cls === "appearing") out += `<p class="meta">${esc(t("cls.appearing.note", "You said you're appearing in Class 12. Check that each notice allows students who are still appearing."))}</p>`;
    if (m.cls === "passed") out += `<p class="meta">${esc(t("cls.passed.note", "You said you've passed Class 12. Some exams limit the year you passed or the number of attempts; check the notice."))}</p>`;
    const list = a => `<ul style="padding-left:18px">${a.map(row).join("")}</ul>`;
    out += `<h3>${esc(t("g.open", "Likely open to you"))} (${r.open.length})</h3>
      <p class="meta">${esc(t("g.open.note", "You may be eligible; confirm in the official notice."))}</p>${r.open.length ? list(r.open) : `<p class="meta">${esc(t("none", "None."))}</p>`}
      <h3>${esc(t("g.check", "Check the notice"))} (${r.check.length})</h3>
      <p class="meta">${esc(t("g.check.note", "The rules are unclear, or need marks or age details you didn't give. You may be eligible; read the official notice."))}</p>${r.check.length ? list(r.check) : `<p class="meta">${esc(t("none", "None."))}</p>`}
      <details id="elig-no"${showNo ? " open" : ""}><summary style="min-height:44px;cursor:pointer"><b>${esc(t("g.no", "Not for your stream"))} (${r.no.length})</b></summary>
      <p class="meta">${esc(t("g.no.note", "On file, these ask for a different stream. Rules can change; if you're unsure, check the official notice."))}</p>${r.no.length ? list(r.no) : `<p class="meta">${esc(t("none", "None."))}</p>`}</details>`;
    return out;
  }

  function after(root) {
    loadMe();
    const on = (sel, ev, fn) => root.querySelectorAll(sel).forEach(el => el.addEventListener(ev, () => fn(el)));
    on('input[name="elig-stream"]', "change", el => { if (STREAMS.includes(el.value)) { me.stream = el.value; persist(); DD.render("#" + el.id); } });
    on('input[name="elig-maths"]', "change", el => { me.maths = el.value === "yes"; persist(); DD.render("#" + el.id); });
    on('input[name="elig-cls"]', "change", el => { if (el.value === "appearing" || el.value === "passed") { me.cls = el.value; persist(); DD.render("#" + el.id); } });
    on("#elig-dob", "change", el => { const v = el.value; me.dob = okDate(v) && v <= DD.TODAY ? v : ""; persist(); DD.render("#elig-dob"); });
    on("#elig-keep", "change", el => { me.keep = !!el.checked; persist(); DD.render("#elig-keep"); });
    const no = root.querySelector("#elig-no"); if (no) no.addEventListener("toggle", () => { showNo = no.open; });
  }

  DD.section("guide", { id: "elig", group: t("group", "Choosing a path"), title: t("title", "✅ Which exams can I take?"), order: 20, html, after });
  DD.on("elig-open", el => { const id = el.dataset.id; if (id && DD.byId[id]) DD.openExam(id); });

  /* ---------- 150 Compartment and entrance eligibility (FEATURE-PLAN-2 Phase 2), gate f150 ----------
     Board and exam rules check needed before the flag is turned on. Read on 2026-12-11 in the official documents below.
     Only JEE (Main) 2027's bulletin is this cycle's ("o"); the rest are 2026 documents ("r"), shown with their year. */
  const CK = "2026-12-11";
  const SUPP_SRC = {
    jm: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",   // JEE (Main) 2027 bulletin, 3.3
    neet: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf", // NEET (UG) 2026 bulletin, qualifying code 01
    cuet: "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf", // CUET (UG) 2026 bulletin, 3.1
    josaa: "https://cdnbbsr.s3waas.gov.in/s313111c20aee51aeb480ecbd988cd8cc9/uploads/2026/06/20260601632081678.pdf", // JoSAA Business Rules 2026
  };
  const fx = (v, st, src) => ({ v, st, src, ck: CK });
  const SUPP = {
    jmYear: fx("You can sit JEE (Main) 2027 if you passed Class 12 in 2025 or 2026, or are appearing in 2027. Your passing year is the year your result first said 'pass'. Example from the bulletin: passed with PCB in 2025 and passed Maths in 2026 means 2025 is the passing year.", "o", SUPP_SRC.jm),
    jmImprove: fx("An improvement attempt is not counted as your first attempt.", "o", SUPP_SRC.jm),
    neet: fx("2026 notice: if your Class 12 result is awaited you may apply and sit NEET (UG), but you are not eligible for admission if you have not passed by the first round of counselling.", "r", SUPP_SRC.neet),
    cuet: fx("2026 notice: you can sit CUET (UG) if you have passed Class 12 or are appearing that year. Each university's own admission rules still apply.", "r", SUPP_SRC.cuet),
    josaaRule: fx("2026 rules for NITs, IIITs and GFTIs: pass Class 12 with at least five subjects, and score 75% overall (65% for SC, ST and PwD) or be in your board's top 20 percentile. All marks must come from one board.", "r", SUPP_SRC.josaa), // Annexure 2(b)
    josaaImprove: fx("2026 rules: if you improve some subjects, the better mark in each subject counts for the 75% rule. For the top-20-percentile rule you must reappear in all subjects.", "r", SUPP_SRC.josaa), // Annexure 2(b), 2(b).1, 2(b).2
    josaaRevised: fx("2026 rules (IITs and NIT+): if your Class 12 result is revised after choice locking (for example after re-evaluation) and you now meet the Class 12 rule, you had to email the organising institute with the revised certificate by 15 July 2026. You are then considered only in later rounds, and only if you had registered and filled choices in time.", "r", SUPP_SRC.josaa), // clause 72 (B)
    josaaLoss: fx("2026 rules (IITs and NIT+): if a revised result means you no longer meet the Class 12 rule, your seat is cancelled, even at a later stage.", "r", SUPP_SRC.josaa), // clause 72 (A)
  };
  self.DD_ELIGSUPP = { facts: SUPP, src: SUPP_SRC };
  const showR = f => !f || f.v == null ? DD.fact(null) : f.st === "o" ? DD.fact(f) : `${esc(f.v)} <span class="meta">${DD.stTag(f.st)} <a href="${esc(DD.safeUrl(f.src))}" target="_blank" rel="noopener">${esc(t("supp.src", "Source"))} ↗</a></span>`;
  DD.section("guide", {
    id: "elig-supp", group: t("group", "Choosing a path"), title: t("supp.title", "🔄 Supplementary exam: can I still apply?"), order: 21, gated: "f150",
    html: () => `<p>${esc(t("supp.intro", "A supplementary (compartment) exam does not always shut you out. Here is what each official notice says. Rules change every year, so read the current notice for your exam and college."))}</p>
      <h3>JEE (Main)</h3><ul><li>${showR(SUPP.jmYear)}</li><li>${showR(SUPP.jmImprove)}</li></ul>
      <h3>${esc(t("supp.josaa", "Admission through JoSAA (NITs, IIITs, GFTIs)"))}</h3><ul><li>${showR(SUPP.josaaRule)}</li><li>${showR(SUPP.josaaImprove)}</li><li>${showR(SUPP.josaaRevised)}</li><li>${showR(SUPP.josaaLoss)}</li></ul>
      <h3>NEET (UG)</h3><ul><li>${showR(SUPP.neet)}</li></ul>
      <h3>CUET (UG)</h3><ul><li>${showR(SUPP.cuet)}</li></ul>
      <p class="meta">${esc(t("supp.other", "Other exams and colleges: check the bulletin's eligibility section for students whose result is pending or who are appearing in a supplementary exam."))}</p>
      <p class="meta">${esc(t("supp.checked", "Read in the official documents on {d}. Not legal advice.", { d: DD.fmt(CK) }))}</p>`,
  });
})();
