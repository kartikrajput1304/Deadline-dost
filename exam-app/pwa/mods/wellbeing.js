/* Wellbeing guides (FEATURE-PLAN-2 Phase 6). Guide tab, group "Wellbeing" (next to the Calm space). MODS group: "guide".
   Sections (each behind its own review gate, design/REVIEW-LOG.md):
     well-talk        130 Talk to someone: Tele-MANAS and Manodarpan                  gate f130
     well-trusted     131 My trusted people (names and numbers, on this phone only)   gate f131
     well-parents     179 Talking about results: a note for parents                   gate f179
     well-starters    137 Talking to parents: starter lines                           gate f137
   ⚠ REVIEW BEFORE ANY FLAG IS TURNED ON: a counsellor or psychologist must check every word here.
   131 also needs a privacy review (it stores names and phone numbers of people the student trusts).
   Rules: no diagnosis, no therapy or medical advice, no mood tracking or scores, nothing sent anywhere.
   Every distress-related section shows Tele-MANAS 14416 from its own fact below, so it never depends on another
   module having loaded.
   Storage: only 131, through the kit's opt-in store (K.mine, key "ea-trusted"): off until the student taps
   "Save on this phone"; "Delete and stop saving" removes the key. Nothing else is saved.
   Facts: read on 2026-12-11 on the official page named in src (see the comment on each). tel: links are built only
   from those facts, or from a number the student typed after it is reduced to digits and a leading +.
   Exports self.DD_WELL (facts, and DD_WELL.manodarpan for the Ask Dost safety reply). */
(() => {
  const CK = "2026-12-11";
  const SRC = {
    // DGHS (Ministry of Health and Family Welfare), National Mental Health Programme page: "The public can access the
    // Tele MANAS helpline by dialing toll-free helpline number 1800-89-14416 or short code 14416." and "a 24x7
    // tele-mental health facility in each of the States and UTs".
    dghs: "https://dghs.mohfw.gov.in/national-mental-health-programme.php",
    // NCERT Manodarpan page: "National Toll-free Helpline (8448440632)", "to provide tele-counselling to students across
    // schools, colleges and universities and their parents and teachers", an initiative of the "Ministry of Education
    // (MOE), Government of India (GOI)", website manodarpan.education.gov.in. No hours are given there, so none are shown.
    // (manodarpan.education.gov.in itself refused the connection on 2026-12-11.)
    ncert: "https://ncert.nic.in/manodarpan.php?ln=en",
    telemanas: "https://telemanas.mohfw.gov.in/home",
  };
  const o = (v, src) => ({ v, st: "o", src, ck: CK });
  const FACTS = {
    tmShort: o("14416", SRC.dghs),
    tmTollFree: o("1800-89-14416", SRC.dghs),
    tm247: o("A 24x7 tele-mental health service in every State and UT.", SRC.dghs),
    mdNumber: o("8448440632", SRC.ncert),
    mdWho: o("Tele-counselling for students in schools, colleges and universities, and for their parents and teachers.", SRC.ncert),
    mdBy: o("Ministry of Education, Government of India", SRC.ncert),
    mdSite: o("https://manodarpan.education.gov.in/", SRC.ncert),
  };
  const MANODARPAN = Object.freeze({ number: FACTS.mdNumber, who: FACTS.mdWho, by: FACTS.mdBy, site: FACTS.mdSite });

  /* ---------- pure helpers (also used by tools/test_wellbeing.mjs) ---------- */
  // A number the student typed → digits with an optional leading +, or "" if it doesn't look like a phone number.
  function telOf(raw) {
    const s = String(raw == null ? "" : raw).trim();
    if (!s || /[^0-9+\-\s()]/.test(s)) return "";
    const plus = s.startsWith("+"), d = s.replace(/\D/g, "");
    if (d.length < 3 || d.length > 15) return "";
    return (plus ? "+" : "") + d;
  }
  const PEOPLE = [1, 2, 3];
  const FIELDS = PEOPLE.flatMap(n => [
    { id: `p${n}-name`, label: `Person ${n}: name`, type: "text", max: 40 },
    { id: `p${n}-phone`, label: `Person ${n}: phone number`, type: "text", max: 20 },
  ]);
  // Saved values → [{ name, tel, shown }] for the people that have a usable number.
  function people(values) {
    const v = values && typeof values === "object" ? values : {};
    return PEOPLE.map(n => ({ name: String(v[`p${n}-name`] || "").trim(), shown: String(v[`p${n}-phone`] || "").trim(), tel: telOf(v[`p${n}-phone`]) }))
      .filter(p => p.tel);
  }

  self.DD_WELL = Object.freeze({ facts: FACTS, src: SRC, manodarpan: MANODARPAN, logic: { telOf, people, FIELDS } });

  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("well." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const GROUP = T("group", "Wellbeing");
  const ext = (url, text) => { const u = DD.safeUrl(url); return u ? `<a href="${E(u)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : E(text); };
  const tel = v => /^\+?[0-9-]{3,16}$/.test(String(v)) ? `<a href="tel:${E(String(v).replace(/-/g, ""))}">${E(v)}</a>` : E(v);
  const callBtn = (f, label, pri) => f && f.st === "o" && f.v ? `<a class="btn${pri ? " pri" : ""}" href="tel:${E(String(f.v).replace(/-/g, ""))}">📞 ${E(label)}</a>` : "";
  const p = s => `<p>${s}</p>`;
  const ul = items => `<ul>${items.map(s => `<li>${s}</li>`).join("")}</ul>`;
  const checked = () => `<p class="meta">${E(T("checked", "Numbers checked on {d} on the official pages linked. They can change: check there too.", { d: DD.fmt(CK) }))}</p>`;

  // Help box: Tele-MANAS always; Manodarpan when asked. Built from this file's own facts only.
  function helpBox(withManodarpan) {
    return `<div class="well-help" style="border:1.5px solid var(--line,#8883);border-radius:12px;padding:12px;margin:12px 0">
      <h3 style="margin-top:0">${E(T("help.h", "Want to talk to someone?"))}</h3>
      <p>${E(T("help.tm", "Tele-MANAS (Government of India) is free:"))} ${DD.fact(FACTS.tmShort, tel)} ${E(T("help.or", "or"))} ${DD.fact(FACTS.tmTollFree, tel)}. ${DD.fact(FACTS.tm247)}</p>
      ${withManodarpan ? `<p>${E(T("help.md", "Manodarpan (Ministry of Education) helpline:"))} ${DD.fact(FACTS.mdNumber, tel)}. ${DD.fact(FACTS.mdWho)}</p>` : ""}
      <div style="display:flex;flex-wrap:wrap;gap:8px">${callBtn(FACTS.tmShort, T("call.tm", "Call Tele-MANAS 14416"), true)}${withManodarpan ? callBtn(FACTS.mdNumber, T("call.md", "Call Manodarpan")) : ""}</div>
    </div>`;
  }

  /* ---------- 130 Tele-MANAS and Manodarpan ---------- */
  DD.section("guide", {
    id: "well-talk",
    title: "☎️ " + T("talk.title", "Talk to someone: Tele-MANAS and Manodarpan"),
    group: GROUP, order: 92, gated: "f130",
    html() {
      return p(E(T("talk.intro", "Feeling stressed, low or alone is common, especially around exams and results. Talking helps. These are free government helplines; you don't need to be in a crisis to call.")))
        + `<h3>${E(T("talk.tm.h", "Tele-MANAS"))}</h3>`
        + p(`${E(T("talk.tm", "Ministry of Health and Family Welfare. Call"))} ${DD.fact(FACTS.tmShort, tel)} ${E(T("talk.or", "or"))} ${DD.fact(FACTS.tmTollFree, tel)}. ${DD.fact(FACTS.tm247)} ${ext(SRC.telemanas, "telemanas.mohfw.gov.in")}`)
        + `<h3>${E(T("talk.md.h", "Manodarpan"))}</h3>`
        + p(`${DD.fact(FACTS.mdBy)}. ${DD.fact(FACTS.mdWho)}`)
        + p(`${E(T("talk.md.call", "National helpline:"))} ${DD.fact(FACTS.mdNumber, tel)} · ${DD.fact(FACTS.mdSite, v => ext(v, "manodarpan.education.gov.in"))}`)
        + p(E(T("talk.who", "Parents and teachers can call Manodarpan too, if they are worried about a student.")))
        + p(`<b>${E(T("talk.now", "If things feel too heavy right now, please call 14416 now. You don't have to handle it alone."))}</b>`)
        + `<div style="display:flex;flex-wrap:wrap;gap:8px">${callBtn(FACTS.tmShort, T("call.tm", "Call Tele-MANAS 14416"), true)}${callBtn(FACTS.mdNumber, T("call.md", "Call Manodarpan"))}</div>`
        + `<p class="meta">🔒 ${E(T("talk.private", "This page doesn't record whether you call. The call goes from your phone, not through this app."))}</p>`
        + checked();
    },
  });

  /* ---------- 131 My trusted people (F2, opt-in, on this phone only) ---------- */
  // Call buttons for [{ name, tel, shown }] from people(); tel is already reduced to digits and a leading +.
  const callsHtml = all => {
    const list = (all || []).filter(x => x && telOf(x.tel));
    return list.length ? `<h3>${E(T("tr.call.h", "Call someone you trust"))}</h3><div style="display:flex;flex-wrap:wrap;gap:8px">${list.map(x =>
      `<a class="btn" href="tel:${E(telOf(x.tel))}">📞 ${E(x.name || x.shown)}</a>`).join("")}</div>` : "";
  };
  let store = null;
  const getStore = () => {
    const K = self.DD_KIT;
    if (!store && K && K.mine) store = K.mine({ id: "well-trusted", key: "ea-trusted",
      title: T("tr.store", "Your trusted people"),
      why: T("tr.why", "Save up to three people you can call when things feel heavy: a parent, relative, friend, teacher or anyone you trust. Then they are one tap away."),
      fields: FIELDS.map(f => ({ ...f, label: T("tr." + f.id, f.label) })) });
    return store;
  };
  DD.section("guide", {
    id: "well-trusted",
    title: "🤝 " + T("tr.title", "My trusted people"),
    group: GROUP, order: 93, gated: "f131",
    logic: { telOf, people, callsHtml },
    html() {
      const s = getStore();
      return p(E(T("tr.intro", "In a bad moment it is easier to tap a name than to search for a number.")))
        + `<div id="well-tr-calls">${callsHtml(s && s.on() ? people(s.values()) : [])}</div>`
        + (s ? s.html() : `<p class="meta">${E(T("tr.loading", "Loading…"))}</p>`)
        + `<p class="meta">${E(T("tr.note", "Only names and numbers. Nothing here is sent to anyone or shown to anyone else. Anyone who can open this phone can see it."))}</p>`
        + helpBox(false);
    },
    after(root) {
      // The kit saves as the student types, without redrawing (a redraw would move focus). Refill only the call
      // buttons, in place, from the fields' current values.
      const fields = [...root.querySelectorAll("[data-kit-store=\"well-trusted\"][data-kit-field]")];
      const refill = () => {
        const out = root.querySelector("#well-tr-calls"); if (!out) return;
        out.innerHTML = callsHtml(people(Object.fromEntries(fields.map(el => [el.getAttribute("data-kit-field"), el.value]))));
      };
      fields.forEach(el => el.addEventListener("change", refill));
    },
  });

  /* ---------- 179 Talking about results: a note for parents ---------- */
  DD.section("guide", {
    id: "well-parents",
    title: "👪 " + T("par.title", "Talking about results: a note for parents"),
    group: GROUP, order: 94, gated: "f179",
    html() {
      const K = self.DD_KIT;
      return `<div id="well-par-card">`
        + p(E(T("par.intro", "Your first words after a result stay with your child for a long time. A few things that help:")))
        + ul([
          T("par.l1", "Ask how they are before you ask about marks."),
          T("par.l2", "Listen first. Let them say how they feel without being corrected."),
          T("par.l3", "Avoid comparing them with siblings, cousins or other students."),
          T("par.l4", "Say it out loud: one exam does not decide their life, and you are on their side."),
          T("par.l5", "Leave big decisions (another attempt, a different course) for a calmer day, and make them together."),
          T("par.l6", "Keep an eye on them in the days after the result, not just on the day."),
        ].map(E))
        + p(E(T("par.worry", "If your child seems very low, stops eating or sleeping, or talks about not wanting to live, don't wait. Stay with them and call for help.")))
        + helpBox(true)
        + `</div>`
        + (K && K.printButton ? `<p class="noprint">${K.printButton("well-par-card", T("par.title", "Talking about results: a note for parents"))}</p>` : "")
        + checked();
    },
  });

  /* ---------- 137 Talking to parents: starter lines ---------- */
  const STARTERS = [
    ["st.stream", "I want a different stream or course", [
      ["st.stream1", "\"Can we talk about my plans? I've been thinking about it seriously, and I want you to hear my reasons.\""],
      ["st.stream2", "\"I know you want the best for me. I want that too. Can I show you what I've found out about this path?\""]]],
    ["st.low", "My result is low", [
      ["st.low1", "\"My result isn't what we hoped. I feel bad about it. Can we talk about what to do next?\""],
      ["st.low2", "\"I need you with me on this. I'm already upset, and I want us to make a plan together.\""]]],
    ["st.break", "I need a break", [
      ["st.break1", "\"I'm feeling very tired and stressed. I'm not giving up, I just need a short break to feel better.\""],
      ["st.break2", "\"Can we find a study plan that leaves me time to rest? I think I'll do better that way.\""]]],
  ];
  DD.section("guide", {
    id: "well-starters",
    title: "💬 " + T("st.title", "Talking to parents: starter lines"),
    group: GROUP, order: 95, gated: "f137",
    html() {
      return p(E(T("st.intro", "The first sentence of a hard talk is often the hardest. Use these as they are, or change them to sound like you.")))
        + STARTERS.map(([k, h, lines]) => `<h3>${E(T(k, h))}</h3>${ul(lines.map(([lk, fb]) => E(T(lk, fb))))}`).join("")
        + `<h3>${E(T("st.tips.h", "A few tips"))}</h3>`
        + ul([
          T("st.tip1", "Pick a calm moment, not during an argument or late at night."),
          T("st.tip2", "If it's hard to say, you can write it as a message or a letter first."),
          T("st.tip3", "A teacher, school counsellor or relative you trust can be there with you."),
        ].map(E))
        + p(E(T("st.unsafe", "If talking at home feels too hard or unsafe, talk to someone else you trust, or call a helpline.")))
        + helpBox(true) + checked();
    },
  });
})();
