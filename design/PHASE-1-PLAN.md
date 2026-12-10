# Phase 1 plan: Content and dates

Written 9 Dec 2026 after reading `exam-app/pwa/index.html` (1,838 lines), `data.js` (88 exams), `sw.js`, `tools/make_pages.mjs`, `tools/make_boards.mjs`, `netlify/functions/chat.mjs`, and `design/STUDENT-NEEDS-AND-FEATURE-IDEAS.md` (Part 3). **Nothing here is built yet. No app code was changed.**

Ground rule for the whole phase: **no date, fee, rule or URL goes live unless it comes from an official notice.** If it isn't checked, it ships marked Expected with no date, or it is left out. Where this plan says "needs checking", nobody has checked it yet.

Note on status letters: the brief says o / r / x, but the code uses **o / r / e** (Official / Reported / Expected), at `data.js:3` and `index.html:522`. This plan uses the code's letters.

---

## 1. Goal and items covered

**Goal:** help students with everything around an exam, not only the form and exam dates. That means the extra dates (correction window, admit card, answer key, result), the paperwork (documents, certificates, DigiLocker) and the "how does this work" questions (board rules, counselling, Plan B). It is mostly content: no server, no login and no new dependencies.

**Items (43):** 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 27, 32, 42, 45, 46, 50, 53, 54, 55, 56, 59, 60, 61, 62, 63, 64, 67, 68, 69, 71, 72, 73, 74, 75, 76, 77, 81, 83, 85, 96, 97, 100.

They fall into three kinds (by main kind; some event items also get a guide):
- **Dated events** (8 items: 9, 11, 13, 14, 53, 54, 55, 56): new event kinds in `data.js` and `updates.json`.
- **Explainers and checklists** (29 items): one new content file, `guides.js`, shown in a new **Guides** area and, where it fits an exam, inside that exam's sheet.
- **Small UI additions** (6 items): 4 (sample-paper links in Boards), 6 (my school dates), 42 and 45 (path list and Integrated filter), 50 (Plan B on each exam), 100 (last checked and source on every fact).

---

## 2. Where each item lives in the UI

### 2.1 What is there today
- Phone: a 5-tab bottom bar, `index.html:224-226` (Exams, Calendar, Alerts, Careers, Boards), plus Admin with `?admin` (`:444-450`).
- Views are picked by `go()` (`:1621`, a fixed list of names) and `route()` (`:1538`, `#exam/<id>`, `#chat`).
- The exam sheet (`openExam`, `:1469-1519`) is a stack: facts → Dates table → "Dates checked on" line (`:1489`) → calendar nudge → checklist (`checklistHtml`, `:703`) → Syllabus → Past papers → Cut-offs → Careers. The `<details>` sections stay open on redraw through the `keep` object (`:1480`, `:1504-1507`).

### 2.2 Keeping it tidy: one Guides area, plus one new sheet section
1. **A Guides area**, at `#guides` with one guide at `#guide/<id>`. It shows a short list of guides in 6 groups (below). Each guide is one screen: a summary, steps or a checklist, official links, and "checked on" with a status tag.
   - **Owner decision (Q1):** make it a 6th tab, or open it from buttons?
     - A 6th tab makes each bottom tab about 62 px wide on a 375 px phone, instead of 75 px. That probably fits, but needs testing.
     - Otherwise there is no new tab. Guides opens from a "📖 Guides" button on the Exams tab (next to the "Looking for pay and careers?" strip, `:755`), from the Boards tab, from each exam sheet and from the footer.
     - **Recommendation:** the 6th tab, if a 375 px screenshot shows readable labels. Otherwise use buttons.
2. **One new sheet section per exam: "📝 Before you apply".** It is a `<details>` with its own class `gd`, not a bare `.syl`. A bare `.syl` would be caught by the selector `.syl:not(.car):not(.cut):not(.pap)` at `:1480` and `:1504`, so it needs its own `keep.gd` entry. It holds the per-exam parts of items 59–64 and 67, and links out to the full guides.
3. **Plan B (item 50)** is one short line in the sheet, under Careers: "Other routes to similar courses:" followed by exam chips. The chips use plain `data-open` (the handler opens that exam's sheet). Don't use `data-opencar`: its handler (`:1643`) opens the exam scrolled to Careers. It adds no new facts.

### 2.3 Guide groups and placement of every item

| # | Item | Where it appears | Kind |
|---|---|---|---|
| 4 | Sample papers and marking scheme | Boards tab, "Official papers" block (`:976-979`): add a "Sample paper 2026–27" row per subject | Link |
| 6 | Practical and project deadlines | Calendar tab: "My school dates" box, the student adds rows (saved on the phone) | UI |
| 7 | Practical file and viva tips | Guides › Board exams › "Practicals and viva" (one section per subject) | Guide |
| 8 | Internal assessment rules | Guides › Board exams › "Internal assessment (CBSE)" | Guide |
| 9 | Collect admit card from school | `cbse12` event `admit` and a reminder; also Guides › Board exams › "Exam day" | Event + guide |
| 10 | Exam-day rules | Guides › Board exams › "Exam day checklist" (tick-off) | Guide |
| 11 | Result date and where to check | `cbse12` event `result`; the result guide links to the official result pages and DigiLocker | Event + guide |
| 12 | Marksheet download | Guides › Documents › "DigiLocker and APAAR" (shared with 77) | Guide |
| 13 | Verification, photocopy, re-evaluation | `cbse12` event `rchk`; Guides › Board exams › "After the result" | Event + guide ⚠ |
| 14 | Compartment / supplementary | `cbse12` event `supp`; Guides › Board exams › "Failed a subject?" | Event + guide ⚠ |
| 15 | Improvement exam | Guides › Board exams › "Improvement exam" | Guide ⚠ |
| 27 | Last-30-days revision | Guides › Study › "Last 30 days" checklist (general); the sheet links to it when the exam is ≤ 30 days away | Guide |
| 32 | Free official resources | Guides › Study › "Free official resources" | Guide |
| 42 | Lesser-known options | Careers tab: new "Paths you may not know" block, chips to existing exams | UI |
| 45 | Integrated courses | Exams tab: an "Integrated" filter chip driven by a new `tg` tag in `data.js` | UI + data |
| 46 | Distance and online degrees | Guides › Choosing a path › "IGNOU, SWAYAM and online degrees" | Guide |
| 50 | Plan B for every exam | Exam sheet, one line under Careers (see 2.2) | UI |
| 53 | Correction window | New event kind `corr` | Event |
| 54 | Admit card date | Event kind `admit` (the label already exists, `:524`) | Event |
| 55 | Answer key and objections | New event kind `ans` | Event |
| 56 | Result date | Event kind `result` (the label already exists, `:524`) | Event |
| 59 | Documents to upload | Sheet › Before you apply (per exam); Guides › Applying › "What to upload" | Sheet + guide |
| 60 | Common form mistakes | Sheet › Before you apply; Guides › Applying › "Form mistakes" | Sheet + guide |
| 61 | Name and DOB matching | Guides › Applying › "Name and date of birth must match" (tick-off) | Guide |
| 62 | Category certificate format | Sheet › Before you apply (format named in the bulletin); Guides › Documents › "Category certificates" | Sheet + guide ⚠ |
| 63 | Choosing an exam city | Sheet › Before you apply (tip) | Sheet |
| 64 | Save the confirmation page | A hint under the checklist's "Application fee paid" step. `STEPS` (`:700`) is not changed, so "n of 4" stays | UI text |
| 67 | Official mock tests | Sheet › Before you apply: "Official mock test ↗" link when one exists | Sheet |
| 68 | Full documents list | Guides › Documents › "Documents checklist" (tick-off, saved on the phone) | Guide |
| 69 | Time each certificate takes | Same guide: a "Start early" line per document. No day counts unless a state source gives them (see §4) | Guide |
| 71 | Caste / OBC-NCL / EWS validity | Guides › Documents › "Category certificates" | Guide ⚠ |
| 72 | Domicile | Guides › Documents › "Domicile certificate" | Guide ⚠ |
| 73 | Income certificate | Guides › Documents › "Income certificate" | Guide |
| 74 | Migration and transfer certificates | Guides › Documents › "Migration and TC" | Guide |
| 75 | Gap certificate | Guides › Documents › "Gap year certificate" | Guide ⚠ |
| 76 | PwD certificate (UDID) | Guides › Documents › "Disability certificate (UDID)" | Guide |
| 77 | DigiLocker and APAAR | Guides › Documents › "DigiLocker and APAAR" (shared with 12) | Guide |
| 81 | Choice filling | Guides › Counselling › "Choice filling: order, float, slide, freeze" | Guide |
| 83 | Reporting to the college | Guides › Counselling › "Reporting checklist" (tick-off) | Guide |
| 85 | Fake colleges and agents | Guides › Counselling › "Check a college is approved" | Guide ⚠ |
| 96 | Moving to college | Guides › Life after 12th › "Moving to college" checklist | Guide ⚠ (safety wording) |
| 97 | Bank account, Aadhaar-linked phone | Guides › Life after 12th › "Before admission" checklist | Guide ⚠ |
| 100 | Trusting the information | `ck` per exam (read already at `:1489`, but no exam has it); a source link per event; "checked on" and source on every guide | Data + UI |

That is 43 rows.

**Guides groups (6):** Board exams · Study · Applying for exams · Documents · Counselling and admission · Choosing a path and life after 12th. In the table above, "Choosing a path" and "Life after 12th" are sub-headings of that one group. There are about 25 guides in total, because some items share one guide.

---

## 3. Data model changes

### 3.1 New event kinds (items 9, 11, 13, 14, 53–56)

Event format today: `[key, start, end, text, status]` (`data.js:2-4`). Keys are matched **by prefix** in many places, so the new keys:
- **must not start with `form` or `exam`**. `form…` is treated as an application window at `:594`, `:602-607`, `:682`, `:740`, `:1394` and `:1422`, and `exam…` as an exam at `:607`, `:662` and `:682`;
- keep a session number when the exam has sessions, e.g. `admit1` pairs with `exam1`. That way a feed update (`updates.json`) with the same key replaces it (`events()`, `:570-574`).

| Prefix | Label | Window or single day | Used for |
|---|---|---|---|
| `corr` | Correction window | window (`a`–`b`) | 53 |
| `admit` | Admit card (exists) | single day or window | 9, 54 |
| `ans` | Answer key | window: objection period | 55 |
| `result` | Result (exists) | single day | 11, 56 |
| `rchk` | Re-check window | window | 13 (board verification / re-evaluation) |
| `supp` | Supplementary exam | window | 14 |

**Sample entry.** The existing JEE Main events are unchanged. The new ones are placeholders with **no date**, because none of these dates has been checked:
```js
{id:"jeemain", /* …existing fields unchanged… */ ck:"YYYY-MM-DD",
 ev:[["form1","2026-10-24","2026-11-22","Session 1: 24 Oct – 22 Nov 2026","r"],
     ["corr1","","","Session 1 correction window: date to be confirmed","e"],
     ["exam1","2027-01-20","2027-01-30","Session 1: ~20–30 Jan 2027 (tentative)","r"],
     ["admit1","","","Session 1 admit card: date to be confirmed","e"],
     ["ans1","","","Session 1 answer key and objections: date to be confirmed","e"],
     ["result1","","","Session 1 result: date to be confirmed","e"],
     /* …form2 / exam2 as today… */ ]}
```
- `ck` replaces "YYYY-MM-DD" with the day someone actually checked the official site.
- An event goes from `""` to a real date only when an Official or Reported source gives one. Then `src` (below) is set.
- **Undated events are safe.** `upcoming()` skips them (`:581`, `if (e.a && …)`), so they don't change the ticket, This week, the Calendar, the "Next 30 days" chip or `.ics`. They show only as rows in the sheet's Dates table. The repo already has undated events, e.g. `ntpc` and `cisffire` (`data.js:68, 72`).
- **Recommendation (Q2):** add undated placeholders only where the official bulletin says the step exists. Otherwise leave them out. Don't give Expected *dates* to admit card, answer key or result: across 88 exams that would fill the ticket and the "Next 30 days" filter with guesses.

**Optional 6th element: a source link per event** (item 100). Example: `["corr1","2027-…","2027-…","…","o","https://<official notice>"]`.
- `events()` (`:570-574`) must carry it as `l: e[5] || ""`, and use the feed's `u.link` for feed updates. `clean()` (`:545-548`) already keeps `link` but `events()` drops it.
- The sheet's Dates table (`:1488`) shows a small "Notice ↗" link when `safeUrl(l)` is set.
- `make_pages.mjs:56` builds its own event map; give it the same change.

### 3.2 Code that must learn the new kinds (one small change, step 1)

| Where | Today | Change |
|---|---|---|
| `index.html:524` `kindLabel` | form / exam / admit / result, else "Notice" | Add corr, ans, rchk and supp labels |
| `make_pages.mjs:50` `kindLabel` | same copy | Same change |
| `chat.mjs:42` `KIND`, used at `:121` | Unknown prefixes fall back to **"exam"**, so Ask Dost would call a correction window an exam date | Add the 4 prefixes. ⚠ `chat.mjs` carries a "needs human security review" header. This is a data-only change, but flag it |
| `:599-611` `reminders()` | Only form and exam; the tip falls back to the exam tip (`:608`) | Add branches, each with its own `TIPS` entry (`:585`) in calm wording. **`corr`:** "opens in ≤ 1 day" when `a ≥ TODAY`; "closes in ≤ 3 days" only while open (`a ≤ TODAY`, `b` set), like forms at `:605`. **`ans`:** "objections close in ≤ 2 days" while open. **`admit`:** "admit card out" when `a` is today or tomorrow. **`result`:** "result today". **Board admit card (item 9):** a rule tied to the exam date, not to an `admit` event. When a followed `c:"brd"` exam's first `exam` event is 7 days away or less, show "Collect your admit card from your school". The 7 days and the wording need checking against the CBSE circular. This works even while `admit` is undated. **`supp`:** no reminder in this phase (Q9) |
| `:578` `rowLabel`, `:648` `renderTicket`, `:663` `cdOf` verb | All build "`<Kind>` window ends" from `kindLabel` | Without a change, "Correction window" becomes "Correction window **window** ends". Add a small `KIND_WIN` map for the running-window text: `corr` → "Correction window closes", `ans` → "Objections close", `rchk` → "Re-check window closes", `supp` → "Supplementary exams end". Before a window opens, the text is "Correction window opens", "Answer key out", "Re-check window opens" or "Supplementary exams start". Exact strings to be signed off with the tests below |
| `:660-668` `cdOf` | `deadline` = open form or exam | Also count an open `corr`, `ans` or `rchk` window as a deadline, so "closes" urgency colours apply. Add a helper `isWin = k => /^(form\|corr\|ans\|rchk)/.test(k)` for "window that closes", and keep the form-only logic (`formNow`, `submitted`, `thisWeek`, `formOpen`) form-only |
| `:682` `urgentBanner` | form closing or exam, today or tomorrow | Add a `corr` closing today or tomorrow. Leave admit and result out |
| `:642` `renderTicket` | soonest event of any kind | **Q3:** a "Next deadline" ticket that shows "Result" reads oddly. Recommendation: the ticket skips `admit` and `result`; the Calendar tab still lists them |
| `:1416-1425` `icsEvents` | Non-form events get one entry with an alarm before the **start** | For `corr`, `ans` and `rchk`: same as forms (an "opens" entry without alarm, a "closes" entry with alarms). `admit` and `result`: one entry, 1-day alarm only |
| `:811-815` `fillKeys` (Admin) | New: admit, result, notice | Add New: correction window, answer key, re-check window, supplementary exam. To replace a placeholder, the admin picks the existing key from the list (it is already listed via `events(x)`) |

`.ics` keeps its rule: only Official and Reported dates are exported (`:1419`).

### 3.3 New exam fields in `data.js`

| Field | Example | Item | Read by |
|---|---|---|---|
| `ck` | `ck:"2026-12-09"` | 100 | Already read at `:1489`; also show it on the static page |
| `tg` | `tg:["int"]` | 45 | The new "Integrated" chip in `viewExams()` (`:743`). Tag only exams whose official site says the programme is integrated (e.g. IPMAT, NEST, IAT, NCET, CLAT for 5-year LLB). **Each one needs checking** |

Everything text-heavy goes in `guides.js`, not `data.js`. `data.js` is in the app shell and the service worker imports it (`sw.js:3`), so it should stay small.

### 3.4 New content file: `guides.js` (lazy-loaded)

Same pattern as `careers.js` (`loadCareers`, `:832-843`) and the Boards files (`loadBoard`, `:908-917`): a `<script>` is added only when Guides or an exam's "Before you apply" section is first opened.

**Source → build → app**, like Boards (`research/boards/<subject>/meta.json` → `tools/make_boards.mjs` → `pwa/boards/<subject>.js`):
- research files: `exam-app/research/guides/<id>.json` (one per guide) and `exam-app/research/guides/exams.json` (per-exam extras);
- build script: `exam-app/tools/make_guides.mjs` (Node built-ins only), which writes `exam-app/pwa/guides.js`.

The build **refuses to write** (like `make_boards.mjs:65-66`) if:
- any link is not `https://`, or its host is not on an allow-list of official domains kept in the script;
- any guide lacks `ck`, `st` or at least one `src`;
- a guide flagged `rv` (review) has no `ok` field recording who reviewed it and when;
- a per-exam entry names an exam id that isn't in `data.js`.

Shape:
```js
self.GUIDES = {
  checked: "Dec 2026",
  groups: [["board","Board exams"],["study","Study"],["apply","Applying for exams"],
           ["docs","Documents"],["coun","Counselling and admission"],["life","Choosing a path and life after 12th"]],
  g: {
    digilocker: {
      grp: "docs", t: "DigiLocker and APAAR", items: [12, 77],
      sum: "One line, plain English.",
      blocks: [
        {p: "Short paragraph."},
        {steps: ["Step one", "Step two"]},
        {check: [["dl-acc", "Made a DigiLocker account"], ["dl-12", "Saved my Class 12 marksheet"]]}, // ticks saved on the phone
        {warn: "Only use the official app or website."}
      ],
      src: [["Label of the official page", "https://<official URL, needs checking>"]],
      st: "o", ck: "YYYY-MM-DD",
      rv: "",   // "", or "legal" / "money" / "health": needs a human sign-off before going live
      ok: ""    // who reviewed it and when (required when rv is set)
    }
  },
  // Per exam ("Before you apply" and Plan B). "by" defaults cover every exam from one body.
  by: { NTA: {up: ["…from the bulletin…"], mock: "https://<needs checking>", tips: ["…"]} },
  x:  { jeemain: {by: "NTA", up: [], cat: "", city: "", mock: "", pb: ["bitsat","statecet","comedk"], src: [["Information Bulletin", "https://…"]], ck: ""} }
};
```
- Fields are either strings shown through `esc()` (`:512`) or links through `safeUrl()` (`:513`). Content is never inserted as raw HTML.
- `pb` (Plan B) is a list of **existing exam ids** only. That keeps it to facts already in `data.js`.
- Per-exam fields fall back to `by[x.by]`. Where `x.by` is not a clean key (e.g. "IITs (rotating)"), the build maps exam id → body.

### 3.5 Saved on the phone

| Key | What | Rules |
|---|---|---|
| `ea-guide` | Guide tick-offs: `{ "<guideId>": ["dl-acc", …] }` | Only known ids are kept. Separate from `ea-state` |
| `ea-school` | Item 6: `[{d:"YYYY-MM-DD", t:"Physics practical file"}]` | Free text, so: at most 30 rows, `t` cut to 80 characters, `d` must pass `isDate` (`:529`), and it is always shown through `esc()`. **Never inside `ea-state`.** `ea-state` is copied into the service worker cache (`save()`, `:537-542`), and free text has no reason to be there. No reminders in step 1: it is just a list in the Calendar tab, plus an optional `.ics` export of it |

### 3.6 Other files touched
- `sw.js`: bump `VERSION` (`:2`) on every ship. Add `guides.js` to `SHELL` (`:4`) so the documents checklist works offline, like `careers.js`. If the file grows past about 100 KB, leave it out of `SHELL` and rely on the runtime cache.
- `make_pages.mjs`: the new labels and per-event source (see 3.2). Optional later step: static `/guide/<id>/` pages and sitemap entries.
- `make_boards.mjs` and the board `meta.json` files (item 4): add an optional `sqp: {year, qp, ms}`. It must be a cbse.gov.in or cbseacademic.nic.in https link, checked the same way as `files` at `:65-66`, and passed through in the output object at `:91-93`.

---

## 4. Content sourcing (official only)

Rules:
- Name the **body** below. A URL is written here only if it already appears in the repo or the needs doc on an official domain; every other URL says **needs checking**. The writer opens each link and records it in the guide's `src` with a `ck` date.
- Many sources in the needs doc are aggregators (Careers360, Collegedunia, PW, findurcollege). **They are not official** and must not be cited as sources. Use them only as a hint of where to look.
- No lead times, fees, validity periods or age limits unless an official page states them. Where the rule varies by state or exam, say exactly that and link the body.

| # | Official source to use | Notes / what not to say |
|---|---|---|
| 4 | CBSE Academic website (sample question papers and marking schemes): URL needs checking | One link per subject for the current session only |
| 6 | None (the student's own dates) | No facts shipped |
| 7 | CBSE curriculum document for each subject (practical marks split): from the `syllabus` link already in each `boards/<subject>.js` meta | Tips (neat file, know your experiments) are general study advice: keep them generic |
| 8 | CBSE curriculum / scheme of studies for the current session (cbseacademic site, needs checking) | Marks split only as stated there |
| 9 | CBSE circular on admit cards for regular students (needs checking) | "Collect from your school" only if the circular says so |
| 10 | Instructions printed on the CBSE admit card, and CBSE exam circulars | Only what CBSE lists; no "carry X" items invented |
| 11 | CBSE results page and DigiLocker (URLs need checking); CBSE press note for the date | Result date: Reported or Official only. Before that, undated |
| 12, 77 | DigiLocker (official site and app) and the APAAR / ABC portal (URLs need checking); CBSE notices on DigiLocker issue | The needs doc's DigiLocker/APAAR source is Careers360: not official, replace it |
| 13 | CBSE re-check page `https://www.cbse.gov.in/cbsenew/rchk/rchk.html` (from the needs doc) and the CBSE post-result scheme notice for the year | ⚠ Fees and windows change every year: show them only from that year's notice, otherwise link only |
| 14 | CBSE supplementary exam notice for the year; CBSE guidance PDF `https://www.cbse.gov.in/cbsenew/documents/GUIDANCE_STUDENTS_PARENTS_21062026.pdf` (from the needs doc, needs opening to confirm content) | ⚠ Who is eligible and how many subjects: quote CBSE only |
| 15 | Same CBSE notices (improvement / second board exam rules) | ⚠ The needs doc's sources here are Careers360 and PW: not official. "When it helps admission" depends on each exam's bulletin, so say "check the bulletin" |
| 27 | None needed: general revision checklist | No claims about scores; keep it to tasks ("redo past papers", "sleep") |
| 32 | NCERT, CBSE Academic, DIKSHA, ePathshala, SWAYAM, NTA, SATHEE (URLs need checking) | `research/board-resources/INSTRUCTIONS.md` sets the source rules (official first, no pirated or paid links, verify every URL). It names NCERT, CBSE Academic, DIKSHA, ePathshala and SWAYAM, but not SATHEE or NTA. Follow those rules; SATHEE and NTA links need checking |
| 42 | No new facts: links to exams already in `data.js` (design, law, hotel management, pilot, merchant navy, actuary, etc.) | Wording from existing `f` / `w` fields only |
| 45 | Each exam's own site, to confirm "integrated" | Tag only after checking |
| 46 | IGNOU, SWAYAM and the UGC Distance Education Bureau list of recognised programmes (URLs need checking) | Recognition is the key fact: link the UGC list, don't state it ourselves |
| 50 | Existing `data.js` exams only | ⚠ Wording near failure and distress (see §7) |
| 53–56 | The exam body's official notice: NTA exam sites (e.g. `https://jeemain.nta.nic.in`, `https://neet.nta.nic.in`, `https://cuet.nta.nic.in`, already in `data.js`), UPSC (`https://upsc.gov.in`), each board or council's site | Official / Reported only for dates. Record the notice link as the event's 6th element |
| 59 | The exam's Information Bulletin / notice (upload list section) | Per exam. Sizes and formats only from the bulletin |
| 60 | Bulletins and the exam body's own "important instructions" pages | Don't use the "31% of corrections" figure: the needs doc marks it unverified and aggregator-sourced |
| 61 | Bulletins (they say which document's name and date of birth is used); UIDAI for Aadhaar updates (URL needs checking) | Don't say Aadhaar "must" match unless the bulletin says so |
| 62, 71 | The exam's bulletin (format and "issued on or after" date) and the Government of India DoPT office memoranda on the EWS and OBC-NCL formats (URLs need checking) | ⚠ Validity rules differ by exam and state. State them only per exam, quoted from the bulletin |
| 63 | The bulletin's city choice rules | A tip only: "pick cities you can actually reach" |
| 64 | None (general good practice) | — |
| 67 | NTA mock test page or app, and other bodies' own mock links (URLs need checking) | Official links only; no coaching sites |
| 68, 69 | Document lists in official counselling brochures (JoSAA, MCC, CUET university portals, state CET cells: URLs need checking) | ⚠ "Takes about X weeks" is **not** in any central source. Say "can take weeks; apply early" unless a state's service-guarantee page gives a timeline |
| 72 | State counselling brochures (domicile rules) | ⚠ Varies by state. Explain the idea, then link your state's brochure; no blanket rules |
| 73 | State e-district / service portals; National Scholarship Portal `https://scholarships.gov.in` (domain from the needs doc) for why it's needed | No income limits unless quoted from a scheme's official page |
| 74 | CBSE (migration certificate process: needs checking); your school for the TC | — |
| 75 | The admitting university's or counselling body's own instructions | ⚠ Often an affidavit, which is a legal document: say "follow the format your college asks for", and give no template |
| 76 | The UDID portal of the Department of Empowerment of Persons with Disabilities (URL needs checking) | No percentage rules unless quoted |
| 81 | JoSAA business rules, MCC counselling scheme, CSAB rules (URLs need checking) | Float, slide and freeze are JoSAA terms. Whether MCC and state bodies use the same words **needs checking**, so the guide names the body each time |
| 83 | The same brochures' "documents at reporting" lists | — |
| 85 | UGC fake-universities list; AICTE approved-institutes search; NMC college list; Bar Council of India, INC, PCI, Council of Architecture and NCTE approval lists (URLs need checking) | ⚠ **Never name a college as fake ourselves.** Only link the regulator's list |
| 96 | None official; general checklist | ⚠ Safety wording (PG agreements, money) reviewed |
| 97 | RBI and the student's bank for accounts; UIDAI for linking a mobile number to Aadhaar (URLs need checking) | ⚠ Minors, bank KYC and Aadhaar: no advice beyond "ask your bank / UIDAI"; reviewed |
| 100 | The official notice per exam | Fill `ck` exam by exam, only after an actual check |

**How dates get added:** use the existing route, the Admin form (`viewAdmin`, `:783`) → `updates.json`, for anything announced after a release. Edit `data.js` only for the yearly refresh. That keeps the "Updated" badge and notifications working (`updBadge`, `:672`).

---

## 5. Build order (each step can ship on its own)

Each production deploy costs Netlify credits (15 per deploy, per `PLAN-SEO-TRUST-REMINDERS.md`), so bundle steps into **3 pushes**. Effort is rough, in working sessions.

| Step | What | Items | Effort | Push |
|---|---|---|---|---|
| 0 | Record today's baseline: "Next 30 days" count, ticket, This week, `.ics` counts. New tests compare against it | — | 0.1 | — |
| 1 | **Event kinds plumbing:** labels in 3 places, window wording, `reminders`, `cdOf`, `urgentBanner`, ticket rule, `.ics`, Admin keys, per-event source link. **No data change yet.** Tested with a stubbed `updates.json`. ⚠ **Gate:** the `chat.mjs:42` label change goes into push A only after a security look | 53–56, 100 (link) | 0.5 | A |
| 2 | **Guides frame:** `make_guides.mjs` with checks, `guides.js` loader, `#guides` / `#guide/<id>` routes (`go()` `:1621`, `route()` `:1538`), list and guide screens, tick-offs in `ea-guide`, tab-or-button per Q1, `sw.js` bump | — | 1 | A |
| 3 | **First 4 guides** (low risk, high use): DigiLocker and APAAR, Documents checklist, Name and DOB match, Form mistakes; plus the "save your proof" hint | 12, 77, 68, 69, 61, 60, 64 | 0.5 + research | A |
| 4 | **"Before you apply" sheet section** with NTA and UPSC defaults first, then other bodies. ⚠ **Gate:** the item 62 category-certificate lines ship only after review; until then the section links to the bulletin | 59, 60, 62, 63, 67 | 0.5 + research per body | B |
| 5 | **Board block:** `cbse12` events (`admit`, `result`, `rchk`, `supp`: undated until checked), admit-card reminder, board guides, Boards tab sample-paper links. ⚠ **Gate:** the 13, 14 and 15 guides ship only after review; the others need not wait | 4, 7, 8, 9, 10, 11, 13, 14, 15 | 1 + research | B |
| 6 | **My school dates** in the Calendar tab | 6 | 0.3 | B |
| 7 | **Dates data pass:** for each exam, check the official site, fill `ck`, and add `corr` / `admit` / `ans` / `result` where the bulletin gives them | 53–56, 100 | Ongoing, about 10 exams per session | B, then feed updates |
| 8 | **Documents explainers** (after review) | 71, 72, 73, 74, 75, 76 | 0.5 + review | C |
| 9 | **Counselling guides** (after review) | 81, 83, 85 | 0.5 + review | C |
| 10 | **Paths:** "Paths you may not know" block, Integrated chip and `tg`, distance-degree guide, Plan B line. ⚠ **Gate:** the Plan B wording (item 50) needs review | 42, 45, 46, 50 | 0.5 | C |
| 11 | **Study and life:** last-30-days, free resources, moving to college, before admission | 27, 32, 96, 97 | 0.5 + review for 96 and 97 | C |
| 12 | Optional: static `/guide/<id>/` pages and sitemap; Ask Dost reads guide titles and links | — | 0.5 | Later |

**Review gates.** Any item marked ⚠ in §7 ships only when its guide has `ok` filled in, and `make_guides.mjs` enforces this. Items without a guide (62 in the sheet, 50, the `chat.mjs` change) are gated by hand, as noted in their rows.

**Done when** (whole phase):
- all 43 items are reachable;
- every guide shows "Checked on" with a status tag and at least one official link;
- `make_guides.mjs` refuses bad data;
- no new event carries an Expected *date*;
- the existing browser suite still passes, plus the new tests in §6.

---

## 6. Test cases

Same style as `FEATURES-AND-TESTS.md` Part 2. `FEATURES-AND-TESTS.md` is out of date (62 exams, 6 Dec clock). `TESTS-NEW-FEATURES.md` covers the 8 Dec features but does not restate those counts, so the old counts must be recomputed for 88 exams (step 0). New rows use **clock 9 Dec 2026, 10:00**, a fresh profile and an empty feed, unless the row says otherwise. Dated cases use a **stubbed `updates.json`**: `clean()` (`:545`) accepts any key, so tests don't depend on real dates.

### V. New event kinds (step 1)

| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| V01 (auto) | 53 | Feed: `{exam:"jeemain", key:"corr1", a:"2026-12-10", b:"2026-12-12", text:"Session 1 correction", status:"o"}`. Open JEE Main | Dates table has a row "Correction window · Session 1 correction · ✓ Official"; no row says "Notice" | Both |
| V02 (auto) | 53 | Same feed; follow JEE Main; open Alerts (clock 9 Dec) | Reminder "Correction window opens tomorrow" with the correction tip, not the exam tip | Both |
| V03 (auto) | 53 | Clock 11 Dec, same feed, followed | Countdown "Correction window closes tomorrow" (never "window window") in the urgent colour; a "closes" reminder in Alerts; urgent banner shown; ✕ hides it for the day | Both |
| V03b (auto) | 53 | Clock 11 Dec, follow JEE Main, look at the ticket | Ticket: "JEE Main (B.E./B.Tech): correction window closes", big "1 day" | Both |
| V04 (auto) | 53 | Tick "Form submitted" for JEE Main, clock 11 Dec | The correction reminder **still** shows (the form tick must not silence it) | Both |
| V05 (auto) | 55 | Feed `ans1`, window 2–4 Feb 2027, Reported; clock 3 Feb; followed | Label "Answer key"; reminder about objections closing; countdown is a deadline | Both |
| V06 (auto) | 54, 56 | Feed `admit1` a = b = "2027-01-10" and `result1` a = b = "2027-02-12", both Official (test values only); follow JEE Main | Labels "Admit card" and "Result"; the ticket does **not** show them as "Next deadline" (if Q3 = skip); the Calendar tab lists both | Both |
| V07 (auto) | 53–56 | Download `.ics` for JEE Main with V01 + V05 + V06 feed | `corr1` gives "opens" (no alarm) and "closes" (alarms −P3D, −P1D); `admit1` / `result1` give one entry with −P1D only; nothing Expected is exported | Desktop |
| V08 (auto) | 53 | Same feed with `status:"e"` | Tag "~ Expected"; the countdown shows "~"; not in `.ics` | Both |
| V09 (auto) | 53–56 | `data.js` with undated `corr1`, `admit1`, `ans1`, `result1` placeholders for jeemain | They appear only in the sheet's Dates table; the ticket, This week, the "Next 30 days" count and the `.ics` count all match the step-0 baseline | Both |
| V10 (auto) | 100 | Event with a 6th element `https://…`, and a feed update with `link` | Dates row shows "Notice ↗" linking there, `target=_blank rel=noopener`; a `javascript:` or `http:` link shows nothing | Desktop |
| V11 (auto) | 100 | Exam with `ck:"2026-12-09"` | Sheet line "Dates checked on 9 Dec 2026."; the static page shows the same | Both |
| V12 (auto) | 53 | Admin (`?admin`): pick JEE Main | "Which date" list includes "New: correction window", "New: answer key", "New: re-check window", "New: supplementary exam", and the existing `corr1` placeholder | Desktop |
| V13 | 53 | Ask Dost (live or `netlify dev`): "When is the JEE Main correction window?" with the V01 feed | The reply calls it a correction window, not an exam date | Server |
| V14 (auto) | — | Run `make_pages.mjs` with the V01 data in `data.js` | `/exam/jeemain/` shows a "Correction window" row with its status tag | Desktop |

### W. Guides area (steps 2, 3, 8–11)

| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| W01 (auto) | — | Open `#guides` | 6 group headings, guides listed under each; hash stays `#guides`; with Q1 = tab, the Guides tab is `aria-current` | Both |
| W02 (auto) | 77 | Tap "DigiLocker and APAAR" | Hash `#guide/digilocker`; title, summary, steps, official link(s) with ↗, "Checked on …" and a status tag | Both |
| W03 (auto) | 68 | Tick 2 items in the Documents checklist; reload | Ticks kept; `localStorage["ea-guide"].docs` holds 2 ids; `ea-state` unchanged | Both |
| W04 (auto) | — | Open `#guide/nope` | Falls back to `#guides`; no error | Both |
| W05 (auto) | — | Open Guides offline after one online visit | Guides load from cache | Desktop |
| W06 (auto) | — | Open Guides offline on a fresh profile (never online) | "Guides aren't saved on this phone yet…" with Try again (same as `carFail`, `:847`) | Desktop |
| W07 (auto) | — | Back button from `#guide/x` | Returns to `#guides`; focus goes back to the guide's link | Both |
| W08 | — | 375 px phone, Q1 = 6th tab | All 6 tab labels readable, none cut off, each at least 44 px tall | Phone |
| W09 (auto) | 85 | Open "Check a college is approved" | Only regulator links; no college named as fake in our own text | Both |
| W10 | all | Build: a guide with an `http://` link, one with no `ck`, one with `rv:"legal"` and empty `ok` | `make_guides.mjs` exits non-zero and names all three; `guides.js` not rewritten | Desktop |
| W11 (auto) | — | Guide text containing `<img src=x onerror=…>` in research JSON | Shown as plain text | Desktop |

### X. Exam sheet: "Before you apply" and Plan B (steps 4, 10)

| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| X01 (auto) | 59–63 | Open JEE Main, open "📝 Before you apply" | Upload list, mistakes, category note, city tip from the NTA defaults or per-exam data, each with "From the official bulletin ↗" | Both |
| X02 (auto) | 67 | Same | "Official mock test ↗" link only if `mock` is set; none for an exam without it | Both |
| X03 (auto) | — | Open "Before you apply", then tap Follow in the sheet | The section stays open (its `keep.gd`); Syllabus open/closed state unchanged | Both |
| X04 (auto) | — | Exam with no guides entry and no body default (e.g. `statepol`) | Section hidden, or one line "Check the official notice", per decision | Both |
| X05 (auto) | 64 | Follow NDA, look at the checklist | Still "0 of 4"; a hint under "Application fee paid" about saving the confirmation page | Both |
| X06 (auto) | 50 | Open JEE Advanced | "Other routes to similar courses:" with chips for existing exams; tapping one opens that exam | Both |
| X07 (auto) | 45 | Exams tab, tap "Integrated" | Only exams with `tg` containing "int"; count matches `data.js` | Both |
| X08 (auto) | 42 | Careers tab, "Paths you may not know" | Chips only for exams that exist in `data.js`; tapping one opens that exam's sheet | Both |
| X09 (auto) | 27 | Feed: an exam event for CUET-UG 20 days from the clock; open CUET-UG | A "Last 30 days: revision checklist" link opens `#guide/<id>`. With the exam 40 days away, no link | Both |

### Y. Boards and school dates (steps 5, 6)

| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| Y01 (auto) | 4 | Boards › Physics › Official papers | A "Sample paper" row with links to the cbseacademic / cbse.gov.in files | Both |
| Y02 (auto) | 9 | Follow CBSE Class 12 (its `exam` starts 16 Feb 2027 in `data.js`, Reported). Clock 9 Feb 2027, then 8 Feb | 9 Feb: reminder "Collect your admit card from your school" (wording per the CBSE circular), with no `admit` event needed. 8 Feb: no such reminder | Both |
| Y03 (auto) | 11, 13, 14 | Open CBSE Class 12 | Rows for Result, Re-check window and Supplementary exam (undated "to be confirmed" until checked) | Both |
| Y04 (auto) | 6 | Calendar › My school dates: add "Physics practical", 2027-01-15 | Row shown with the date; kept after reload; stored in `ea-school`, not `ea-state` | Both |
| Y05 (auto) | 6 | Add a row with 200 characters of text, a bad date "2027-02-30", and `<b>x</b>` | Text cut to 80; bad date refused with a message; tags shown as text | Both |
| Y06 (auto) | 6 | Add 31 rows | The 31st is refused with "Up to 30 dates" | Desktop |
| Y07 (auto) | 6 | Delete a row | Removed; toast confirms | Both |

### Z. Regression

| ID | Steps | Expected result | Where |
|---|---|---|---|
| Z01 (auto) | Run the existing browser suite after each push | All previously passing cases still pass | Desktop |
| Z02 (auto) | After step 7 (real dates), recompute "Next 30 days", This week and ticket expectations | Update the counts in the tests; record the diff in `TESTS-NEW-FEATURES.md` | Desktop |
| Z03 (auto) | `sw.js` `VERSION` bumped; old cache deleted on activate | Only the new cache and `ea-state` remain | Desktop |
| Z04 (auto) | NDA with two form windows, "Form submitted" ticked for `form1` | NDA-II reminders unchanged (the `isWin` helper didn't break `formNow`) | Desktop |

---

## 7. Risks, open questions, human review

### ⚠ Needs human review before going live
| Item(s) | Why | Who |
|---|---|---|
| 13 | Re-evaluation fees and money | Owner checks against the year's CBSE notice |
| 14, 15 | Rules about failing, supplementary and improvement exams; a mistake could cost a student a year | Owner + someone who knows CBSE rules |
| 50 | Plan B is shown near failure. Wording must be calm, with no "you failed" framing; if it shows next to results, add the Tele-MANAS 14416 line used in Ask Dost | Owner; ⚠ health wording |
| 62, 71, 72 | Certificate formats and validity are legal and admin rules that vary by state and exam | Owner; ⚠ legal |
| 75 | Gap certificate is usually an affidavit, a legal document | ⚠ Legal review; no template |
| 85 | Calling a college fake can be defamatory. Only link regulators' lists | ⚠ Legal |
| 96 | Rent, PG agreements and safety advice | ⚠ Review wording |
| 97 | Bank accounts and Aadhaar for minors (KYC, consent) | ⚠ Legal / money; no advice, links only |
| `chat.mjs` change | The file has a security-review header; even a label-list change needs a look | ⚠ Security review |
| Item 6 storage | Free text typed by minors, stored only on the phone, never sent. Mention it in the About page's "what is stored" section | ⚠ Owner / DPDP check of the About wording |

### Risks
- **Stale content.** Guides go out of date every year. `ck` on each guide, plus a quiet "may be out of date, check the official site" line after 180 days (suggested; owner to pick the number). The yearly refresh becomes part of the update routine.
- **Calendar flooded with guesses** if Expected dates are added for every exam's admit card or result. Mitigation: placeholders without dates (Q2).
- **Prefix collisions.** A new key starting with `form` or `exam` would silently change reminders and the checklist. `make_guides.mjs` doesn't check `data.js`, so add a small check in `make_pages.mjs`: refuse unknown prefixes and keys starting with `form`/`exam` that aren't real forms or exams.
- **Ask Dost mislabels** new kinds until `chat.mjs:42` is updated. Ship the label change with or before the first new event.
- **Bigger app shell** if `guides.js` grows. Keep it lazy and watch its size.
- **Research load.** About 25 guides plus per-exam bulletins for 88 exams. Start with NTA and UPSC defaults (they cover many exams), then go body by body.

### Open questions for the owner
1. **Q1:** Guides as a 6th bottom tab, or buttons from Exams, Boards, the sheet and the footer?
2. **Q2:** Undated placeholders for new steps, or leave them out until dated?
3. **Q3:** Should the "Next deadline" ticket skip admit-card and result dates?
4. Which state boards and counselling bodies come first after CBSE / JoSAA / MCC? This phase covers CBSE only for board content.
5. How many days before a guide shows "may be out of date"?
6. Is it OK for "My school dates" to have its own `.ics` export?
7. Who signs off the ⚠ guides (name and date go in the guide's `ok` field)?
8. Push budget: are 3 pushes (A, B, C) acceptable?
9. A supplementary exam (`supp`) is an exam the student sits. Should it get the same "exam in ≤ 3 days" reminder and urgent banner as `exam`? This plan leaves it out of this phase.

Nothing in this plan needs a new dependency, a server change (apart from the label list in `chat.mjs`), or any personal data leaving the phone.
