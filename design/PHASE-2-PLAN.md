# Phase 2 plan: Tools on the phone

Written 9 Dec 2026 after reading the current code (`exam-app/pwa`). Nothing here is built yet.
Line numbers are from today's files. `FEATURES-AND-TESTS.md` is partly stale: it says `ea-v13`, but `sw.js:2` is now `ea-v26`.

---

## 1. Goal and items covered

**Goal:** give the student small tools that run fully on the phone. Everything is worked out in the browser and saved in `localStorage`. Nothing is uploaded, and there is no login and no server change.

Items from Part 3 of `design/STUDENT-NEEDS-AND-FEATURE-IDEAS.md`:

| # | Tool | Short name used below |
|---|---|---|
| 3 | Chapter weightage bars | Weightage |
| 19 | Board and entrance week-by-week planner | Planner |
| 20 | "Today" card | Today |
| 26 | Marking scheme and negative marks on the exam page | Marking |
| 29 | Chapter tick-off with % done | Ticks |
| 30 | Gentle streak | Study days |
| 31 | Focus timer | Timer |
| 38 | "Which exams can I take?" | Eligibility |
| 57 | Fee table by category | Fees |
| 58 | Photo and signature checker and resizer | Photo |
| 65 | Clash warning for followed exams | Clash |
| 66 | Total fees of followed exams | Fee total |
| 95 | Parent summary to share | Parent summary |

---

## 2. What the code has today, and the gaps (checked)

**Already there**
- **Exams.** `data.js` holds 88 exams. Each has `id, n, c, st, by, f, el, d, r, w, u, ev`, plus `ag` on 27 of them. Events are `[key, start, end, text, status]` (`data.js:2-4`). Examples: `cbse12` (`data.js:7`), `jeemain` (`:10`), `neet` (`:26`), `cuet` (`:35`), `nda` (`:49`).
- **Dates.** Effective dates (data plus the feed) come from `events(x)` (`index.html:570-574`). The next dates come from `upcoming(ids)` (`:579`). `TODAY`, `parse` and `days` are at `:516-518`.
- **Follows and checklist.** These are kept in `S` (`:531`) and saved by `save()` into `ea-state` (`:537-542`). `save()` also **mirrors `ea-state` to Cache Storage for the service worker on every save**, so Phase 2 must not put its data there.
- **My exams.** The section is built by `myExams()` (`:690-697`). The application checklist is `STEPS` and `checklistHtml` (`:700-711`). The comment at `:699` reads "no streaks, nothing to lose".
- **Boards tab.** `viewBoards()` (`:935-987`) already draws unit bars from past papers (`B.units[].avg`). It also has a collapsed table of **official syllabus marks** (`B.groups[].marks`) and a chapter list (`B.chapters`, `B.chAvg`). Board files load on demand (`loadBoard`, `:908`). The 11 subjects are listed at `:903`.
- **Past papers.** 10 exams have them (`PAPER_EXAMS`, `:1325`; data in `papers/<id>.js`). Each file has `chapters`, `chSub`, `chAvg`, `neg`, and **`boards`, which maps an entrance chapter to a board chapter**: for example `jeemain` `"P12-1" → ["physics",1]`. This mapping is the key to the board and entrance overlap.
- **Syllabus.** `syllabus.js` has 87 entries with `pattern` (free text), `subjects[].t` (free-text topic list), `status` and `url`. It is shown by `sylHtml` (`:1264`). Only 40 patterns mention a negative mark, and `cbse12` has no entry.
- **Exam sheet.** `openExam` (`:1469`) holds the fields list (`:1485-1487`), the Dates table (`:1488`) and the checklist (`:1491`).
- **Share.** `shareExam` (`:1458-1465`) uses `navigator.share`, or falls back to a `wa.me` link.
- **Tabs and routing.** There are 5 bottom tabs (`:445-449`). The allowed views are listed in `go()` (`:1621`).
- **Service worker and headers.** `sw.js:4` pre-caches `data.js`, `syllabus.js`, `careers.js` and `cutoffs.js`. `boards/` and `papers/` are cached only after they are first fetched (cache-first, `sw.js:31-38`). `_headers`, `netlify.toml` and `index.html` set no Content-Security-Policy, so `blob:` image previews need no header change.

**Gaps that Phase 2 must fill, not hide**
1. **No fee data.** `data.js` has no fee field. A few fees appear only inside free-text syllabus notes (for example ACCA in GBP). Fees, Fee total and the money line of the Parent summary all need **new data. Every figure needs checking from the official notice.**
2. **No structured marking.** `pattern` is prose. A missing negative mark must read **"not stated here"**, never "no negative marking".
3. **Eligibility is prose.** `el` is free text and `ag` is messy (`"17–22/24"`, `"Varies by post"`, `"(verify)"`). The tool can never hide an exam on the strength of this text.
4. **Chapter IDs exist only for the 11 board subjects and the 10 past-paper exams.** NEET, CUET and the rest have only topic strings in `syllabus.js`.
5. **Board dates.** `cbse12` has one exam window (16 Feb – 9 Apr 2027, Reported) and no date for each paper.
6. **No photo specs anywhere.**

### New data file: `facts.js` (`self.FACTS`)
Fees, marking, structured eligibility and photo specs go in **one new hand-kept file**, `facts.js`. They do not go into `data.js`, which the service worker imports (`sw.js:3`) and which should stay small. `facts.js` is added to `SHELL` and the `VERSION` is bumped. Every block carries its own source, checked date and status, following the site's Official / Reported / Expected rule:

```js
self.FACTS = {
  jeemain: {
    fee:  { s:"o", u:"<official notice URL>", ck:"<YYYY-MM-DD read>", cur:"INR", per:"<as the notice says>",
            rows:[["<category group as worded in the notice>", null], ["<next group>", null]], note:"" },   // null = needs checking
    mark: { s:"o", u:"<bulletin URL>", ck:"<YYYY-MM-DD read>", parts:[{part:"MCQ", plus:4, minus:1}, {part:"Numerical", plus:4, minus:1}], note:"" },
    elig: { s:"o", u:"...", ck:"...", streams:["PCM"], needs:["Maths","Physics"], minPct:null, age:null, ageOn:"", only:"" },
    photo:{ s:"o", u:"...", ck:"...", items:[ /* see section 4 */ ] }
  }
};
```
Any block may be missing. A missing block means "not on file yet". **No figure goes in until someone has read it in the official notice.** The JEE Main marking above is copied only from `syllabus.js` (`pattern: "+4/−1"`, status `o`); the fee rows and category groups are placeholders on purpose.

### New localStorage keys (checked: none of these exist today)
Keys in use today: `ea-state`, `ea-theme`, `ea-feed`, `ea-size`, `ea-dismiss`, `ea-chatn`, `ea-voice`, `ea-bsub`, `ea-calnudge`, `ea-vlang`, `ea-vnote`; plus `sessionStorage` `ea-chat` and the caches `ea-state` and `ea-v26`.

| Key | Holds | Notes |
|---|---|---|
| `ea-ticks` | `{ "<unit key>": "YYYY-MM-DD" }` (date ticked) | Ticks. The unit-key rules are in section 3.5 |
| `ea-plan` | `{ v:1, in:{…inputs}, made:"YYYY-MM-DD", weeks:[…] }` | Planner. Stores chapter **names** too, so Today works offline even if `boards/` and `papers/` files were never fetched |
| `ea-today` | `{ day, keys:[…] }` | Today's 3 picks stay the same for the whole day |
| `ea-days` | `["YYYY-MM-DD", …]` (last 400 days, sorted) | Study days |
| `ea-timer` | `{ end, len, kind:"focus"|"break", left }` | Timer. Stores the end time, not a ticking counter |
| `ea-me` | `{ cat, stream, subs, pct, dob, keep:true }` | Eligibility and Fee total. Saved only if "Remember on this phone" is ticked |

Each key gets its own small read/write wrapper around the existing `LS` (`index.html:535-536`), which already survives bad JSON and a `localStorage` that throws. Nothing is added to `ea-state`. A "Clear my study data" button removes all six keys.

### Where the tools live
There are already 5 bottom tabs. The recommendation (see open question Q1):
- **A new 6th tab, "📝 Plan"** (`#plan`, added to `go()`'s list): Today card, Planner, Ticks summary, Timer, Study days, and a link to Photo and Eligibility.
- **Exams tab:** the Today card (a compact copy) sits above My exams. A "✅ Which exams can I take?" button sits next to the filters. My exams gets Clash, Fee total and Parent summary.
- **Exam sheet:** a Marking row, a Fees table, a "📷 Photo & signature" section and a Clash line.
- **Boards tab:** Weightage toggle and Ticks.

---

## 3. Each tool

### 3.1 Weightage (item 3)
**Already there:** past-paper unit bars, plus a collapsed table of official syllabus marks (`index.html:964-967`).
**To add:**
- A chip pair above the bars: **"Syllabus marks"** (official `B.groups[].marks`) | **"Past papers"** (today's bars). Default to "Syllabus marks", since that is what students ask for first. Groups that join units, such as Physics I+II = 16, are drawn as **one bar per group**. A group's marks are not split across its units.
- A small "~N marks" weight next to each chapter in the tick-off list (from `B.chAvg`, which is already shown at `:974`).
- Entrance exams: the past-paper section already shows bars per subject and per chapter (`papBody`, `:1341`). No change is needed beyond Ticks.
- **Edge cases:** a subject file that fails to load keeps today's "Couldn't load" message. English has unit codes C1/C2/A/B/C3, so its labels come from the data, not from numbers. A group with 0 papers keeps the official marks bar and shows "no paper data".

### 3.2 Marking (item 26)
- **Placement:** a new `<dt>Marking</dt>` row in the sheet, after Eligibility (`:1486`). Example: "+4 correct · −1 wrong (MCQ and numerical) ✓ Official".
- **Reads:** `FACTS[id].mark` first. If that is missing, use `PAPERS[id].neg` / `negSome` (only once the papers file is loaded), as "Wrong answers lost marks in past papers" with Reported status. Otherwise show **"Not stated here: see Syllabus & exam pattern or the official bulletin"** with a link to `x.u`.
- **Never** parse `pattern` text live and show it as a fact. A one-off helper script may pre-fill `FACTS.mark` from `pattern`, but a person checks each entry against the bulletin before it is kept.
- **Edge cases:** exams with several parts (NDA has "−1/3 of question's marks", CHSL has Tier 1 −0.5 and Tier 2 −1). For these, `parts[]` holds one row per part, with an optional `text` for fractions. Board exams get "No negative marking in CBSE board papers". **Needs checking from the official notice** before this line is added.

### 3.3 Fees (item 57)
- **Placement:** a sheet section "💰 Application fee", after the checklist. It holds a table of category → amount, a status tag, "Checked <date>", an official link, and `note` (late fee, per-paper rule, GST).
- **Reads:** `FACTS[id].fee`. If it is missing: "Fee not on file yet. See the official notice ↗" (`x.u`).
- **Edge cases:**
  - Per-paper or per-subject fees (e.g. "per paper", "per test") are shown in `per`.
  - Non-INR fees (ACCA) show the currency. Nothing is converted.
  - An entry for a past cycle is labelled "2026 fee; the 2027 fee is not out yet", with status `e`.
  - `null` rows show "needs checking".
- **Static pages:** `tools/make_pages.mjs` can add the same fee and marking rows to `exam/<id>/` for search (optional step S11).

### 3.4 Clash (item 65)
- **Reads:** for each pair of followed exams, the `exam*` events from `events(x)`, so feed updates count. Only events whose end is today or later are compared.
- **Levels:**
  1. **Same day.** Both events are single-day (`b` empty or equal to `a`) on the same date: "⚠ NDA and IIM Kozhikode BMS are both on 11 Apr 2027". Real cases in today's data: `nda` / `iimkbms` / `aaccet` on 11 Apr 2027 (`data.js:49,91,104`), and `neet` (Expected) / `apunet` (Official) on 2 May 2027 (`:26,107`).
  2. **Windows overlap.** At least one event is a multi-day window, and 85 of 114 exam events are windows. The wording is softer: "JEE Main Session 2 (1–15 Apr, ~Expected) overlaps the CBSE board window (16 Feb – 9 Apr). Your exact day comes on the admit card, so check for a clash then."
- If either date is Expected, add "~ this date may move".
- **Placement:** in My exams, same-day clashes are listed one per line (tap to open the exam). Overlapping windows are **grouped into one expandable line** ("3 exam windows overlap. Check your admit cards"), because most exam events are windows and a student following 8 exams could get many. The sheet gets one line under Dates ("Same day as <exam> (you follow it)").
- **Edge cases:** fewer than 2 followed exams → nothing shown. Exams with no dated exam event are skipped. An exam's own sessions (exam1 and exam2) are never compared with each other. Each pair is listed once.
- **Not a clash:** two form deadlines on the same day. That case is out of scope here; the reminders cover it.

### 3.5 Ticks (item 29)
- **Placement:** each chapter row in the Boards tab gets a round tick button **next to** the `<summary>`, not inside it, so tapping the row still opens the questions. The past-papers chapter rows in the sheet get the same button. A progress bar per subject shows "7 of 14 chapters · ~52% of marks", where the weighted share uses `B.chAvg`.
- **Unit keys** (one tick counts everywhere):
  - Board chapter: `b:physics:1`.
  - Entrance chapter that has a board twin, via `PAPERS[id].boards`: use the **board key**. So ticking JEE Main "P12-1" also ticks CBSE Physics Ch 1.
  - Entrance chapter with no board twin but an NCERT-style key (for example Class 11 "P11-3"): `n:P11-3`, **with no exam id**. Checked: these keys mean the same chapter in every papers file (e.g. "P11-3" = "Motion in a Plane" in `jeemain`, `jeeadv`, `wbjee` and `nest`; no key has two names). So one tick covers JEE Main, JEE Advanced, WBJEE and NEST.
  - Other papers keys (topic slugs like `CX-metallurgy`, `MX-logarithms`, or exam-only keys like `CA-A1`, `UD-1`): `p:<exam>:<key>`. Whether the `CX-`/`MX-`/`PX-` slugs can also be shared across exams needs checking in `tools/make_papers.mjs`; until then they stay per exam.
  - Syllabus topic only (NEET, CUET…): `s:neet:<subject>:<short hash of topic text>`. If the topic text changes, the old tick is orphaned (risk R5).
- **Edge cases:** an untick deletes the key. Orphan keys are kept but not counted. A tick never changes the plan for past weeks.

### 3.6 Study days, the gentle streak (item 30)
- **Rule:** a day counts if the student ticked a chapter or finished one timer session of 15 minutes or more. `ea-days` gets that date added once.
- **Shown (Plan tab only):**
  - "You studied on **12 days** this month".
  - A small 5-week dot grid.
  - "3 days in a row" only when it is 2 or more.
- There is **no "streak lost" message, no reset, no reminder and no notification**. A missed day just has no dot. This keeps the spirit of `index.html:699` ("nothing to lose").
- **Edge cases:**
  - The phone clock goes backwards: the day is still added if it is new. Dates come from `localDate`.
  - The list is capped at 400 days.
  - Rest days in the plan show a hollow dot, not a gap.
- **⚠ Needs human review (wellbeing):** check that the wording does not add pressure. It may be worth a "Hide study days" switch.

### 3.7 Timer (item 31)
- **Placement:** Plan tab. Presets are 25 / 5, 50 / 10 and 15 / 5 (focus / break). Buttons: Start, Pause, Reset. An optional label lets the student pick a chapter from Today.
- **Logic:** Start saves `end = Date.now() + len` in `ea-timer`. The screen recomputes from `end` every second, when the tab becomes visible, and on reload. **No countdown is kept in a variable**, because phones slow down or freeze timers in background tabs. Pause saves `left`.
- **At the end:**
  - A toast and a short `navigator.vibrate` where it exists (Android; iPhone has no vibrate).
  - A notification through the existing `showNote` (`:622`), **only if permission is already granted**. The timer never asks for permission.
  - An optional beep made with WebAudio (no sound file).
  - If the app was closed, nothing fires. On the next open it says "Your 25-minute session ended at 4:35 pm".
- **Optional:** keep the screen on with `navigator.wakeLock` where supported, behind a switch. Support **needs checking on each phone**.
- **Edge cases:** a session over 3 hours old is cleared on load. Two tabs open at once both read the same `end`, so they show the same time.

### 3.8 Today card (item 20)
- **Placement:** top of the Plan tab, and a compact copy above My exams on the Exams tab.
- **Shows:** up to 3 undone items from this week's plan, in plan order. Each has a tick button, which writes `ea-ticks` and `ea-days`. A "Start timer" button sits on each item.
- The picks are fixed for the day in `ea-today`, so ticking one does not reshuffle the list. A ticked item stays visible as "✓ done".
- **States:**
  - **No followed exams:** "Follow your exams, then make a study plan" plus a button to Exams.
  - **Followed but no plan:** "Make a study plan" button.
  - **A followed exam is today:** "Exam today: all the best. Carry your admit card and photo ID." (reuses `TIPS.exam`). No study items.
  - **Rest day in the plan:** "Rest day. Rest is part of the plan."
  - **All 3 done:** "Done for today 🎉 Anything more is a bonus."
  - **Plan is old** (`made` more than 14 days ago, or follows changed): "Your exams changed. Update plan?"
  - **All deadlines past:** the card hides.

### 3.9 Planner (item 19)
The algorithm is in section 5.

**Flow** (one screen, 4 short steps, inputs saved in `ea-plan.in`):
1. **Exams:** the followed exams, pre-ticked. Exams with no chapter or topic data, such as most government job exams, are listed as "No syllabus chapters on file, so not in the plan".
2. **Board subjects:** chips from `BOARD_SUBJECTS`. Shown when `cbse12` is followed, or the student taps "I'm writing CBSE Class 12 boards". There is an optional date for each paper. If no date is given, the window start (16 Feb 2027) is used.
3. **Time:** study days a week (default 6) and chapters a day (1–4, default 2).
4. **Make plan.** The result is a list of weeks. The current week is expanded, and each later week shows its items and "Revise: <exam>" lines.

**Edge cases:**
- Every exam date is Expected: the plan still runs, with "~ dates may move; the plan will update when they're out".
- An exam window has already started: the end of its window is not used. If the start is past, the exam leaves the plan.
- Too little time before an exam: see step 7 in section 5.
- `boards/` or `papers/` files cannot load (offline, never fetched): those exams are planned from syllabus topics, with a note to retry online.

### 3.10 Eligibility (item 38)
- **Placement:** a "✅ Which exams can I take?" button on the Exams tab, which opens a short form in the sheet overlay.
- **Inputs:**
  - Stream: PCM / PCB / PCMB / Commerce / Arts.
  - Maths in Class 12: yes / no.
  - Expected Class 12 %: optional.
  - Date of birth: optional.
  - Category: optional, for relaxations.
- **"Remember on this phone"** is off by default. When it is on, the inputs go to `ea-me`.
- **Result, three groups:**
  - **"Looks open to you"**: the stream matches and the age (if `FACTS.elig.age` exists) is in range.
  - **"Check the notice"**: no structured data, within 1% or 3 months of a limit, or text such as `(verify)` or "Varies".
  - **"Probably not"**: a clear mismatch in structured data only, e.g. a PCB student for a PCM-only exam. This group is collapsed but **never hidden**.
- Each row shows `el` and `ag` as they are, with the status tag, and the button **"Show only these in Exams"** sets a filter.
- **Reads:** first the stream table below, then `FACTS[id].elig` where it exists: `streams`, `needs`, `minPct` by category, `age {min,max}`, `ageOn` (the cut-off date, which differs by exam) and `only` (e.g. "women", from `mns`). The Exams tab rule (`index.html:747`) is **not** reused as is: it has no PCMB case, and its `/science/` test lets a PCB student through for "PCM (science papers)".
- **Stream table.** `x.st` has only 13 values, so it counts as structured data. ✓ = Looks open, ? = Check the notice, ✗ = Probably not. "Maths: yes" upgrades a ? that depends on Maths to ✓.

| `x.st` value | PCM | PCB | PCMB | Commerce | Arts |
|---|---|---|---|---|---|
| Any | ✓ | ✓ | ✓ | ✓ | ✓ |
| Any (English needed) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Any (Maths in Class 10) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Any (DEO: Sci+Maths) | ✓ | ✓ (note: DEO posts) | ✓ | ✓ (note) | ✓ (note) |
| Some posts need Science | ✓ | ✓ | ✓ | ✓ (note) | ✓ (note) |
| Any (PCM for Navy/AF) | ✓ | ? (Army wing only) | ✓ | ? | ? |
| Any (English + Maths/Accounts) | ✓ | ? (Maths) | ✓ | ✓ | ? (Maths) |
| PCM | ✓ | ✗ | ✓ | ✗ | ✗ |
| PCM (science papers) | ✓ | ? | ✓ | ? | ? |
| PCM / PCB | ✓ | ✓ | ✓ | ✗ | ✗ |
| PCB | ✗ | ✓ | ✓ | ✗ | ✗ |
| Science | ✓ | ✓ | ✓ | ✗ | ✗ |
| Diploma/ITI route | ? | ? | ? | ? | ? |

  A new `st` value that is not in this table counts as ?. The table itself **⚠ needs human review** against each notice (for example, whether "PCM (science papers)" exams also take other streams for other papers).
- **Age** is worked out on `ageOn`, never on today. Without `ageOn` the result is "Check the notice".
- **Edge cases:** no date of birth means the age is not checked. `%` is always "Check the notice" unless `minPct` is on file. Boards (`cbse12`) are always open.
- **⚠ Needs human review:** the wording must never sound like a final ruling, e.g. "Based on what's on file. The official notice decides."

### 3.11 Fee total (item 66)
- **Placement:** My exams, one line: "Application fees for your 5 exams: **₹X known** · 2 not on file yet · ACCA in GBP". Tapping it opens a breakdown.
- **Reads:** `FACTS[id].fee` and the category from `ea-me.cat`. If the category is not set, a chip row asks "Your category (for fees)", or it shows the General figure labelled "General".
- **Rules:**
  - **Never call a partial sum the total.** Exams with no fee are counted and named.
  - A per-paper fee counts **1 paper**, with the note "more papers cost more".
  - Other currencies are listed apart and not converted.
  - `cbse12` is left out.
  - Expected or old-cycle fees carry the "~" mark.
- **Edge cases:** no follows means no line. All fees missing gives "Fees for your exams aren't on file yet".

### 3.12 Parent summary (item 95)
- **Placement:** a "👪 Share with family" button in My exams.
- **Builds plain text:**
  - Each followed exam with its next date, status word (Official / Reported / Expected) and checklist progress ("form submitted ✓").
  - Clashes.
  - The known fee total with its "not on file" count.
  - Optionally (a switch, off by default) "Study plan: 34% of chapters done".
- It ends with "Dates can change. Check the official site. Made with Deadline Dost" and the site URL.
- **Sends:** the same path as `shareExam` (`:1458-1465`): `navigator.share({title, text})`, else `wa.me`, plus a "Copy" button using `navigator.clipboard` (a toast confirms).
- **Nothing personal** goes in: no name, no date of birth, no marks, no category. It is capped at about 1,500 characters; after 8 exams it shows "+N more".
- **Edge cases:** no follows means the button is hidden. All dates past gives "No upcoming dates".
- A Hindi version is later work (Q6).

### 3.13 Photo (item 58)
The full detail is in section 4. **Placement:** a "📷 Photo & signature" section in the sheet for exams that have `FACTS[id].photo`, and an entry in the Plan tab with an exam picker plus "Type the limits from your notice".

---

## 4. Photo and signature checker

### 4.1 Spec data shape (`FACTS[id].photo`)
```js
photo: {
  s:"o", u:"<official notice / bulletin URL>", ck:"YYYY-MM-DD", cycle:"2027",
  items: [
    { k:"photo", label:"Photograph",
      fmt:["jpg"],              // allowed formats, lower-case
      kb:[min, max],            // file size limits in KB, as the notice says
      kbBase:1024,              // 1024 or 1000 if the notice says; unknown -> aim inside both
      px:{ w:[min,max], h:[min,max] } | null,   // null when the notice gives none
      ratio:"3.5:4.5" | null,   // from cm sizes, if given
      cm:"3.5 cm x 4.5 cm" | "",// shown as text only
      bg:"white" | "light" | "",// shown as advice; not enforced
      rules:["face covers about 80%", "name and date on photo"], // shown as a checklist the student ticks
      note:"" },
    { k:"sig", label:"Signature", ... },
    { k:"thumb", label:"Left thumb impression", ... }   // only if the notice asks
  ]
}
```
**No values are filled in yet.** Every number **needs checking from the official notice** for the current cycle. Old-cycle specs carry `s:"e"` and "2026 rules; the 2027 notice is not out yet".

### 4.2 Where to take the specs from (priority order, by likely use)
Each one is taken from the exam's own information bulletin or notice, linked from `x.u`:

| Exam | Source |
|---|---|
| `jeemain`, `neet`, `cuet`, `ncet`, `nchm`, `nift`, `jipmat` | NTA information bulletins |
| `nda` | UPSC NDA & NA notice (UPSC online application instructions) |
| `jeeadv` | JEE Advanced information brochure |
| `bitsat`, `viteee`, `comedk` | Their own admission brochures |
| `clat` | Consortium of NLUs notification |
| `chsl`, `sscgd`, `sscmts` | SSC notices (SSC also issued a separate photo and signature advisory, per the research file; open the official one) |
| `ntpc`, `rrbd` | RRB CEN notices |

**Never copy specs from coaching or aggregator blogs.** If a notice is not out yet, use "Type the limits from your notice" and do not show a guess.

### 4.3 Flow
1. **Pick the exam and item** (photo, signature or thumb). The tool shows the spec card from the data, with its status and an official link. Or the student picks **"Type the limits from your notice"**: format, KB min/max, and optional width and height in px. This mode works with zero verified specs, so it can ship first.
2. **Choose an image:** `<input type="file" accept="image/jpeg,image/png,image/*">`. Do **not** use `capture`, so the student can pick from the gallery as well as the camera.
3. **Check the original:**
   - Format, from the first bytes (`FF D8 FF` = JPEG, `89 50 4E 47` = PNG), not just `file.type`, which is sometimes empty or wrong.
   - KB size (`file.size / kbBase`).
   - Width × height.
   - Each line shows ✓ or ✗ against the spec.
4. **Fix it:**
   - Crop to the ratio with a frame the student can drag and zoom. The default is a centre crop.
   - Optional "add white border instead of cropping".
   - For signatures: an optional "clean background" (lift the light greys to white, darken ink) and trim the margins.
5. **Export:**
   - Fill the canvas **white first** (PNG transparency would otherwise turn black in JPEG).
   - Draw the cropped image at the target pixel size.
   - `canvas.toBlob(cb, "image/jpeg", q)`.
   - **Search the quality** (binary search, q from 0.95 down to 0.4, about 7 tries) to land inside `[min, max]` KB, aiming for the middle of the range.
   - If the file is still too big at 0.4 and the spec allows a pixel range, step the pixel size down by 10% and search again.
   - If the file is **below the minimum** even at q 0.95 and the largest allowed size: say so plainly ("This image is too small or too plain to reach X KB. Try a clearer photo in good light."). **Never pad the file with junk bytes.**
6. **Show the result:** a preview, the new KB, px and format, every check ✓, and the rules checklist (background, face size, name and date) for the student to confirm by eye.
7. **Save:** see 4.6. The file name is `<exam>-photo.jpg` or `<exam>-signature.jpg`.

### 4.4 Canvas limits to state honestly
- **DPI is not set.** Canvas output carries no DPI setting the tool can set. If a notice asks for DPI, show: "We can't set DPI. Portals usually check KB and pixels. Needs checking from the official notice."
- **Background colour is advice, not a check.** At most, a hint: "The edges look dark. Most notices ask for a light background", based on the average brightness of the border pixels. It is labelled as a hint.
- **The tool cannot add or check "name and date on photo".** It only shows the rule if the notice has one.
- **Very large photos.** 12–50 MP camera photos can exceed the canvas size or memory limits on phones (iPhone Safari is strict). So:
  - downscale first, with `createImageBitmap(file, {resizeWidth})` where supported, or by drawing in two steps;
  - refuse files over 25 MB with a clear message;
  - revoke object URLs and clear the canvases after use.
- **Rotation.** Modern browsers apply the phone's EXIF rotation when they decode the image, so portrait photos should come out upright. **Test on real devices**, because older browsers may not.

### 4.5 Privacy wording (shown above the picker)
> **Your photo stays on this phone.** It is checked and resized inside your browser. It is never uploaded, never sent to Ask Dost, and never saved by us. Close this and it's gone.

**To make the wording true:**
- The code makes no `fetch` and no `XMLHttpRequest` with the image.
- The image is not stored in `localStorage`, IndexedDB or Cache Storage, and the service worker never sees `blob:` URLs.
- Only the spec choice may be remembered; this is optional and needs no key in v1.
- Tests PH12 and PH13 check this in DevTools and in airplane mode.

### 4.6 iOS and Android file quirks (all are "test on a real device" items, not promises)
- **iPhone Safari, HEIC.** Photos from the iPhone camera are often HEIC. Whether the picker hands over JPEG or HEIC depends on the iOS version and the `accept` value. **Test.** If HEIC arrives and the browser can't decode it, say: "This photo is in HEIC format. In Settings → Camera → Formats choose 'Most Compatible', or take a screenshot of it and use that."
- **iPhone, installed app (home screen).** `<a download>` may open the image instead of saving it. Plan: offer `navigator.share({files:[file]})` when `navigator.canShare({files})` is true ("Save Image" / "Save to Files"). Otherwise open the image in a new view with "Press and hold the image, then Save". **Test both.**
- **Android Chrome.** `<a download>` saves to Downloads. Some gallery apps return an empty `file.type`, so the byte check covers it. Some Google Photos picks are cloud copies and may load slowly, so show "Loading photo…".
- **Android in-app browsers** (WhatsApp, Instagram links). File input and downloads can be limited there. Show "Open in Chrome" advice if the download fails. **Test.**
- **Both platforms.** The browser's file chooser resizes nothing. The original is never changed; we only make a new copy.

---

## 5. Planner algorithm (plain steps)

**Inputs:** followed exams, their dates (`events(x)`), board subjects and paper dates, chapter lists (`boards/<sub>.js`, `papers/<id>.js`, `syllabus.js`), weightage (`B.groups`, `B.chAvg`, `P.chAvg`), ticks (`ea-ticks`), study days a week, chapters a day.
**Output:** `weeks: [{ from, to, items:[{key, name, sub, exams:[ids], w, slots}], revise:[examId], events:[…] }]` saved in `ea-plan`.

1. **Deadline for each exam.**
   - Entrance: the start `a` of the `exam*` event the student plans for, so we plan to the earliest possible day. The default is the first one that has not started yet. Exams with several sessions (JEE Main `exam1`/`exam2`, NDA, CSEET, CA Foundation) get a session picker in planner step 1, saved in `ea-plan.in`. If no dated exam event exists, the exam is left out with a note.
   - Board subject: its paper date if the student gave one, else the `cbse12` window start.
2. **Build the unit list.**
   - Board subject: one unit per chapter (`b:sub:ch`). Its weight `w` is the chapter's share of its group's **official marks** (`B.groups[].marks` split by the chapters' `chAvg` share). If `chAvg` is all zero, the split is even.
   - Entrance exam with a papers file: one unit per chapter, with `w` from `P.chAvg` (average marks). **If `P.boards` maps the chapter to a board chapter, merge it into that board unit.** NCERT-style keys shared by several entrance exams merge the same way (`n:P11-3`, section 3.5). The unit then serves all those exams, and its deadline is the earliest one.
   - **Weight of a merged unit.** Board marks (out of 70 or 80) and `P.chAvg` (out of a 300-mark paper, say) are on different scales. So each exam's weight is first turned into a **share within that exam's subject** (unit marks ÷ subject total), and the merged unit takes the **highest** share.
   - Entrance exam with only `syllabus.js`: split each `subjects[].t` on ";" into topic units with equal weight, marked "no weightage on file".
   - Exams with neither are left out and listed.
3. **Drop units already ticked.**
4. **Size each unit.** `slots` = 1, 2 or 3 "chapter-days": 1 for weight in the bottom third of its exam, 2 for the middle, 3 for the top. Shared board and entrance units get +1 (max 3), because they need board-style writing and entrance-style problems.
5. **Reserve revision time.**
   - Entrance exam: the last 7 days before it are "Revise + past papers: <exam>". No new chapters for it.
   - Boards: the student's actual board paper dates (or the whole board window if dates are unknown) are **board-only time**. During it only board revision is planned, plus a "Revise <subject>" item before each paper.
6. **Fill the weeks, earliest deadline first.**
   - Weeks start this Monday; a part week is used if today is mid-week.
   - Capacity per week = study days × chapters a day.
   - Order the units by deadline, then by shared (board + entrance) first, then by weight (high first).
   - Put each unit in the earliest week that still has room and ends before its deadline minus the reserve.
   - Entrance-only units are not placed in board-only weeks, so they wait for the week after the last board paper.
7. **When time runs out.** If units cannot fit before their deadline, keep the higher-weight ones in the plan and put the rest in an "If you have time" list for that exam.
   - The message is plain and kind: "Not every chapter fits before JEE Main Session 1. The plan covers the chapters worth the most marks first."
   - There is no red "behind" label and no blame.
8. **Rest.** One rest day a week is implied by study days < 7. The Today card shows it.
9. **Re-plan.** Nothing re-plans silently. The plan is rebuilt only on "Update plan". That button is offered when follows change, a date changes in the feed, or the plan is over 14 days old.
   - Undone items from past weeks roll into the next build, because they are still unticked.
   - Ticks are never deleted.

**How board and entrance overlap is handled, in short:** one tick and one unit per shared chapter (via `P.boards`). Shared chapters come first. Board-only time during the board papers. Entrance-only work after the last board paper, and in any spare room before the boards.

**Known limits:**
- NEET and CUET have no chapter IDs or weightage on file. A NEET → NCERT chapter mapping would let NEET share board ticks; that is later work and needs review (Q4).
- CBSE paper dates are not in the data (Q3).

---

## 6. Build order (small shippable steps)

Effort is rough coding time for one person. **Data research is separate and is the slow part:** about 15–20 minutes per exam per block, read from the official notice.

| Step | What | Depends on | Effort |
|---|---|---|---|
| S1 | `facts.js` file, loader, `SHELL` entry, `VERSION` bump; Marking row and Fees table with the "not on file" fallbacks | – | S · 0.5 day |
| S2 | Clash in My exams and the sheet (no new data needed) | – | S · 0.5 day |
| S3 | Fee total + category chip (`ea-me.cat`) | S1 + fees for followed top exams | S · 0.5 day |
| S4 | Parent summary | S2, S3 | S · 0.5 day |
| S5 | Ticks on Boards and past papers + progress bars (`ea-ticks`, unit keys) | – | S–M · 1 day |
| S6 | Weightage chip (Syllabus marks / Past papers) + weight per chapter | S5 | S · 0.5 day |
| S7 | Plan tab shell (`#plan`, `go()` list), Timer, Study days | S5 | S · 1 day |
| S8 | Planner v1 (board + papers exams + syllabus fallback) and Today card | S5, S7 | M · 2–3 days |
| S9 | Eligibility (stream rule first, then `FACTS.elig` as it is checked) | S1 | S–M · 1 day |
| S10 | Photo: "type your limits" mode, then per-exam specs as each is verified | S1 | M · 2 days + real-device testing |
| S11 | Optional: fee and marking rows on the static `exam/<id>/` pages (`tools/make_pages.mjs`); update `FEATURES-AND-TESTS.md` | S1 | S · 0.5 day |

**Shipping:** build and test locally. Each production deploy costs Netlify credits (15 per the earlier plan), so batch them: **Push A** = S1–S7, **Push B** = S8–S11. The alternative is one push for everything (Q7).

---

## 7. Test cases

The style follows `FEATURES-AND-TESTS.md`. The default clock is **9 Dec 2026**, as in the existing suite. "Auto" means it can run in a headless browser; "Real device" means a real phone is needed.

### P-A. Fees and Marking (items 26, 57)
| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| PA01 (auto) | 26 | Open JEE Main with `FACTS.jeemain.mark` = +4/−1. | Row "Marking: +4 correct · −1 wrong …" with "✓ Official". | Both |
| PA02 (auto) | 26 | Open an exam with no `FACTS` entry and no papers file (e.g. KCET). | "Not stated here: see Syllabus & exam pattern or the official bulletin"; **never** "No negative marking". | Both |
| PA03 (auto) | 26 | Open NDA with `parts` holding a fraction `text`. | "−1/3 of the question's marks" shown as text. | Both |
| PA04 (auto) | 57 | Open an exam with `fee.rows` where one row is `null`. | That row reads "needs checking"; status tag; "Checked <date>"; official link opens in a new tab. | Both |
| PA05 (auto) | 57 | Open an exam with no fee block. | "Fee not on file yet. See the official notice ↗" linking `x.u`. | Both |
| PA06 (auto) | 57 | Open ACCA with `cur:"GBP"`. | Amounts shown with £, no ₹ conversion. | Both |

### P-B. Clash (item 65)
| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| PB01 (auto) | 65 | Follow NDA and IIM Kozhikode BMS. | My exams: "⚠ … both on 11 Apr 2027"; the NDA sheet: "Same day as IIM Kozhikode BMS Aptitude Test (you follow it)". | Both |
| PB02 (auto) | 65 | Follow NEET-UG and Azim Premji UG. | Same-day clash on 2 May 2027, with "~ this date may move" (NEET is Expected). | Both |
| PB03 (auto) | 65 | Follow CBSE 12 and JEE Main. | Soft "overlaps" line (Session 2 window 1–15 Apr vs board window to 9 Apr) with "check for a clash on the admit card". | Both |
| PB04 (auto) | 65 | Follow one exam only. | No clash line. | Both |
| PB05 (auto) | 65 | Clock 12 Apr 2027, follow NDA + IIM-K BMS. | No clash shown (both dates past). | Both |
| PB06 (auto) | 65 | Feed update moves IIM-K BMS to 18 Apr 2027, then reload. | The clash disappears (dates read through `events()`). | Both |
| PB07 (auto) | 65 | Follow 3 exams on the same day. | 3 pairs listed once each, or grouped "NDA, IIM-K BMS and MAH-AAC-CET are all on 11 Apr 2027". | Both |

### P-C. Fee total and Parent summary (items 66, 95)
| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| PC01 (auto) | 66 | Follow 3 exams with fees and 2 without; category not set. | "₹X known (General) · 2 not on file yet"; a category chip row is shown. | Both |
| PC02 (auto) | 66 | Pick category SC. | The total uses the SC rows; `ea-me.cat` is saved only if "Remember" is on. | Both |
| PC03 (auto) | 66 | Follow ACCA + JEE Main. | GBP listed separately; not added to ₹. | Both |
| PC04 (auto) | 66 | Follow CBSE 12 only. | No fee line. | Both |
| PC05 (auto) | 95 | Follow 2 exams, tap "Share with family" with `navigator.share` stubbed. | Text has both exams, next dates with status words, checklist progress, clash and fee lines, the closing line and URL; no name, DOB or category. | Both |
| PC06 (auto) | 95 | No `navigator.share`. | Opens `wa.me/?text=…`; "Copy" puts the same text on the clipboard with a toast. | Desktop |
| PC07 | 95 | Real phone: share to WhatsApp. | The message is readable and ₹ and ~ show correctly. | Real device only |

### P-D. Ticks, Weightage, Study days (items 3, 29, 30)
| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| PD01 (auto) | 29 | Boards → Physics, tick Ch 1. | `ea-ticks["b:physics:1"]` = today; the bar reads "1 of 14 chapters · ~N% of marks"; the `details` did not open or close. | Both |
| PD02 (auto) | 29 | Open the JEE Main sheet → Past papers → Physics. | "Electric Charges & Fields" (P12-1) shows ticked. | Both |
| PD03 (auto) | 29 | Tick JEE Main P11-3 ("Motion in a Plane"), then open JEE Advanced → Past papers. | Key `n:P11-3`; it shows ticked in JEE Advanced too; no board subject changes. | Both |
| PD04 (auto) | 3 | Boards → Physics, chip "Syllabus marks". | 5 bars: I+II 16, III+IV 17, V+VI 18, VII+VIII 12, IX 7 (from `B.groups`). "Past papers" restores today's bars. | Both |
| PD05 (auto) | 30 | Tick one chapter. | `ea-days` gets today once; ticking again the same day adds nothing. | Both |
| PD06 (auto) | 30 | Set `ea-days` with a 3-day gap. | No "lost" message anywhere; the month count is right; "in a row" is shown only when it is 2 or more. | Both |
| PD07 (auto) | 30 | Put invalid JSON in `ea-days`, reload. | Loads with 0 days, no error. | Desktop |

### P-E. Timer (item 31)
| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| PE01 (auto) | 31 | Start 25/5, reload after 1 minute (faked clock). | Shows about 24:00 left (from `ea-timer.end`). | Both |
| PE02 (auto) | 31 | Pause, wait, resume. | Time left unchanged while paused. | Both |
| PE03 | 31 | Phone: start 15 min, lock the screen for 16 min, unlock. | It says the session ended; `ea-days` has today; no notification permission prompt ever appears. | Real device only |
| PE04 | 31 | Android, permission already granted, app in background. | A notification at the end (if the browser keeps the page alive); otherwise "ended at …" on return. Record what happens. | Real device only |

### P-F. Planner and Today (items 19, 20)
| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| PF01 (auto) | 19 | Follow JEE Main (session 1) + CBSE 12, subjects P/C/M, no paper dates, 6 days × 2. | Weeks from Mon 7 Dec 2026; shared chapters (e.g. Physics Ch 1) come before JEE-only Class 11 chapters; 13–19 Jan 2027 is "Revise + past papers: JEE Main" (7 days before 20 Jan). | Both |
| PF01b (auto) | 19 | Follow WBJEE (exam ~20 Apr 2027) + CBSE 12, P/C/M, no paper dates. | No WBJEE-only chapter is placed between 16 Feb and 9 Apr (board-only time); WBJEE-only chapters resume the week after 9 Apr; 13–19 Apr is "Revise + past papers: WBJEE". | Both |
| PF01c (auto) | 19 | Follow JEE Main, JEE Advanced and WBJEE. | Each NCERT chapter appears once in the plan (e.g. "Motion in a Plane" once, serving all three). | Both |
| PF01d (auto) | 19 | Follow JEE Main, pick Session 2 in the planner. | Deadline 1 Apr 2027 (~Expected); `ea-plan.in` keeps the choice. | Both |
| PF02 (auto) | 19 | Same, with Physics paper date 16 Feb. | A "Revise Physics" item before 16 Feb; board-only time on paper days. | Both |
| PF03 (auto) | 19 | Follow NEET only. | Topic units from `syllabus.js` marked "no weightage on file". | Both |
| PF04 (auto) | 19 | Follow SSC CHSL only. | "No syllabus chapters on file, so not in the plan"; no crash. | Both |
| PF05 (auto) | 19 | 1 day a week × 1 chapter. | An "If you have time" list with a kind message; no red or "behind" words. | Both |
| PF06 (auto) | 19 | Tick 3 chapters, then "Update plan". | Those 3 are gone from all weeks; the ticks are kept. | Both |
| PF07 (auto) | 19 | Go offline with no boards or papers cached, make a plan. | The syllabus fallback with a "retry online" note. | Desktop |
| PF08 (auto) | 20 | With a plan, open the Exams tab. | The Today card shows 3 items; tick one: it stays as "✓ done" and the others don't shuffle (`ea-today`). | Both |
| PF09 (auto) | 20 | No follows. | "Follow your exams, then make a study plan". | Both |
| PF10 (auto) | 20 | Clock 2 May 2027, follow NEET. | "Exam today: all the best…" with no study items. | Both |
| PF11 (auto) | 20 | Follow a new exam after making the plan. | "Your exams changed. Update plan?" | Both |
| PF12 (auto) | 20 | Clock past every followed exam. | The Today card is hidden. | Both |

### P-G. Eligibility (item 38)
| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| PG01 (auto) | 38 | Stream PCB, Maths no, no DOB. | NEET-UG (`PCB`) in "Looks open"; JEE Main (`PCM`) in "Probably not" (collapsed, visible on tap); NDA (`Any (PCM for Navy/AF)`) and Agniveervayu (`PCM (science papers)`) in "Check the notice". | Both |
| PG01b (auto) | 38 | Stream Arts, Maths yes. | ACCA (`Any (English + Maths/Accounts)`) moves from "Check the notice" to "Looks open". | Both |
| PG02 (auto) | 38 | Arts. | The exams listed in `self.STREAMS.hum` show; none hidden outright. | Both |
| PG03 (auto) | 38 | DOB given, exam with `age` but no `ageOn`. | "Check the notice", never "Probably not". | Both |
| PG04 (auto) | 38 | "Remember" off, reload. | Inputs are empty; `ea-me` is not written. | Both |
| PG05 (auto) | 38 | "Show only these in Exams". | The Exams list is filtered; a chip shows the filter and clears it. | Both |

### P-H. Photo (item 58)
| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| PH01 (auto) | 58 | Custom limits JPG, 10–200 KB, input a 4000×3000 4 MB JPEG. | Output JPEG within 10–200 KB, aimed near the middle; px within limits; all ✓. | Both |
| PH02 (auto) | 58 | Input a PNG with a transparent background. | Output has a white background, not black. | Both |
| PH03 (auto) | 58 | Input a 3 KB tiny image, minimum 10 KB. | The plain "too small" message; no padded file is offered. | Both |
| PH04 (auto) | 58 | Rename a PNG to `.jpg`. | Detected as PNG by its bytes; ✗ on format before fixing. | Both |
| PH05 (auto) | 58 | Input a 30 MB file. | Refused with a size message; no crash. | Both |
| PH06 (auto) | 58 | Spec with `px:null`. | Pixel line "No pixel size in the notice"; only KB and format are enforced. | Both |
| PH07 | 58 | iPhone: pick a camera photo (HEIC setting on). | Record: decoded or the HEIC message shown. Either is fine; no blank or broken image. | Real device only |
| PH08 | 58 | iPhone, installed from the home screen: Save. | The share sheet with "Save Image" or the press-and-hold view works; record which. | Real device only |
| PH09 | 58 | Android Chrome: Save. | The file lands in Downloads as `<exam>-photo.jpg`. | Real device only |
| PH10 | 58 | Portrait photo taken on a phone. | The preview and output are upright. | Real device only |
| PH11 | 58 | Open from an Instagram link (in-app browser). | Record the behaviour; the "Open in Chrome" tip shows if the save fails. | Real device only |
| PH12 (auto) | 58 | DevTools Network during the whole flow. | **Zero** requests carrying image data; no new Cache Storage or IndexedDB entries; `localStorage` unchanged. | Desktop |
| PH13 | 58 | Airplane mode (app installed and loaded once). | The whole flow works offline. | Real device only |

### P-I. Storage, offline, phone feel
| ID | Item | Steps | Expected result | Where |
|---|---|---|---|---|
| PI01 (auto) | all | Use every tool, then read `ea-state`. | Unchanged shape (`follows, seen, lastRead, reminded, check`); the Cache Storage mirror is not grown by tool data. | Desktop |
| PI02 (auto) | all | Make `localStorage` throw (stub). | All tools work for the session; no uncaught errors. | Desktop |
| PI03 (auto) | all | "Clear my study data". | All 6 new keys removed; follows and checklist kept. | Both |
| PI04 (auto) | all | Inspect `ea-v27` (or whatever the next version is). | `facts.js` is pre-cached. | Desktop |
| PI05 | all | 360 px wide Android phone, 6 bottom tabs. | Labels readable, nothing cut off, tap targets ≥ 44 px; Text size "Extra large" still fits. | Real device only |
| PI06 | 31, 20 | iPhone Safari (not installed): use for a day, come back after 8+ days. | Record whether ticks and the plan survived (see R2). | Real device only |
| PI07 (auto) | all | Doomsday and Dark themes. | Every new bar and card is readable; status colours as today. | Both |
| PI08 (auto) | all | Keyboard and screen reader: tick buttons, timer, chips. | Buttons have labels ("Mark Ch 1 Electric Charges & Fields as done"); the timer has `aria-live="polite"` only at start and end, not every second. | Desktop |

---

## 8. Risks and open questions

### Risks
- **R1. Wrong figures.** This is the biggest risk. Fees, marks, age limits and photo specs change every cycle. Mitigations:
  - every block has a source, checked date and status;
  - "not on file" instead of guessing;
  - "type the limits from your notice" mode;
  - **⚠ a person reads each figure against the official notice before it goes in (human review).**
- **R2. Lost progress.** `localStorage` can be cleared by the user, and Safari may delete site data after about 7 days without a visit when the site is not installed. **Needs checking against current WebKit behaviour.** Options: urge "Add to Home Screen", or add a "Copy my progress" text backup later.
- **R3. Eligibility read as a ruling.** A student could skip an exam they qualify for. That is why exams are never hidden, and the result is "Check the notice" by default. **⚠ Needs human review of the wording.**
- **R4. Streak pressure.** **⚠ Wellbeing: human review of the Study days wording.** Consider an option to hide it.
- **R5. Orphaned ticks.** Syllabus-topic ticks are keyed by a hash of the topic text, which breaks if `syllabus.js` changes. Board and papers keys are stable (they are built by scripts from chapter numbers).
- **R6. Phone memory** in the photo tool on low-end Android and older iPhones. Downscale early, and test on a cheap phone.
- **R7. Planner over-promise.** The plan is a schedule, not a promise of marks. Keep "This is a starting plan. Change it to suit you."
- **R8. Bottom bar crowding** with 6 tabs at 360 px and large text.
- **R9. Privacy.** `ea-me` can hold date of birth and category. It is off by default, stays on the device, and can be cleared. **⚠ Flag for review as personal data, even though it is local only.**

### Open questions
- **Q1. Placement.** A new 6th "Plan" tab (recommended), or put the study tools inside the Boards tab renamed "Study"?
- **Q2. Which exams get verified fee, marking, eligibility and photo data first?** Suggestion: JEE Main, NEET-UG, CUET-UG, NDA, JEE Advanced, BITSAT, CLAT, SSC CHSL, SSC GD, RRB NTPC.
- **Q3. CBSE paper dates.** `data.js:7` says the date sheet came out on 6 Nov 2026. Should the per-subject dates go into `facts.js` (Reported, then Official)? Then the planner would not need the student to type them. This needs checking from the official CBSE date sheet.
- **Q4. NEET → NCERT chapter mapping**, so NEET shares board ticks. It is useful, but it is a hand-made mapping and needs review.
- **Q5. Should Ask Dost (`netlify/functions/chat.mjs`) read `facts.js` fees and marking?** That is out of Phase 2 scope (it is a server change).
- **Q6. Parent summary in Hindi?** The Ask Dost Hindi strings exist, but the summary text would need a reviewed translation.
- **Q7. One push or two** (Push A and Push B)?
- **Q8. Timer sound.** Beep on by default or off? Some students study in shared rooms at night.

### Needs human review before go-live (summary)
- Every fee, marking, eligibility and photo figure in `facts.js`, checked against the official notice.
- The wording of Eligibility (R3) and Study days (R4).
- Personal data held locally in `ea-me` (R9).
- Parent summary text: it is shared by the student, not sent by us, but check the tone. No message is ever sent on the student's behalf.
