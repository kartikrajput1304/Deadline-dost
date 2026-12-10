# Phase 3 plan: data-heavy features

Written 9 Dec 2026 after reading the current code (`exam-app/pwa`, `exam-app/tools`) and research files (`exam-app/research`). Nothing here is built yet.

**Rules for the whole phase**
- Build and test locally. Ship in **batches**: each production deploy costs Netlify credits.
- Every figure comes from an official notice, with its link and a "checked on" date. If it isn't official, it is labelled (o / r / e, as today).
- No new dependencies: Node built-ins for build scripts, plain JS in the app.
- No PDFs on our server, and no full question text. We link to official files and write short gists in our own words.
- Offline-first: each new data file is lazy-loaded and kept small (see budgets).

---

## 1. Goal and items covered

**Goal:** turn the research we already collect (papers, keys, ranks, notices) into tools a student uses after the date list: practise, check, compare, and plan admission. Each tool must be honest about where its data comes from.

| # | Item | Group |
|---|---|---|
| 1 | Board exam date sheets in the calendar | A. Calendar data |
| 78 | Counselling round calendar (JoSAA, CSAB, MCC, state, CUET) | A |
| 88 | Scholarship dates in the calendar | A |
| 5 | Board past papers, official links (beyond CBSE) | B. Boards |
| 17 | State board pages | B |
| 18 | CISCE / ISC pages | B |
| 21 | Syllabus overlap: board vs JEE / NEET / CUET | C. Study |
| 22, 23, 24 | Practice by chapter, most-asked topics (across exams) | C |
| 25 | Timed mock tests from past papers (official keys only) | C |
| 28 | Self-written formula sheets | C |
| 33 | Study-doubt mode in Ask Dost (later) | C |
| 79, 80 | College predictor from official past closing ranks | D. Admission |
| 84 | College compare: NIRF, fees, official placement links | D |
| 91 | Fee waivers by family income | E. Money and options |
| 92 | Free government coaching list | E |
| 47 | ITI / polytechnic / NSDC | E |
| 48 | Study abroad basics | E |
| 70 | State certificate portal links | E |

### What already exists (so we build only the gap)
- **Item 1:** `cbse12` is in `data.js` with **one** event (16 Feb – 9 Apr 2027, status `r`). There are no per-subject dates.
- **Item 5:** the Boards tab has official CBSE paper and marking-scheme links for 11 subjects (`boards/*.js`, field `files`). Nothing for CISCE or state boards.
- **Items 22–24:** each of the 10 exams with papers already has a chapter view (`papQs`) and a "Topics that keep coming back" list (`papBody`, from `topics.tsv`). What's missing: a view **across exams** (one chapter, every exam), and filters (year, type, marks).
- **Item 79:** `cutoffs.js` has past cut-offs, but only **one example college per exam** (e.g. NIT Trichy B.Arch for JEE Main Paper 2). There is no full closing-rank table.
- **Answer keys:** `research/papers/STATUS.md` shows keys only for ACET (15), UCEED (6), CMI (8 solution files), NEST (key printed with the paper) and NDA 2026-I (2). There are **0 keys** for JEE Advanced, JEE Main, WBJEE and CA Foundation.
- **Built paper data:** `make_papers.mjs` writes each question as `[year, paper, q_no, subject, marks, type, chapter, topic, gist]`. The **per-question negative mark is not written** (only an exam-level `neg` flag). Mocks will need it.
- **Event kinds:** `kindLabel` in `index.html` (line ~524) knows only `form`, `exam`, `admit` and `result`; anything else shows as "Notice". The alert logic (lines ~600–607) only nags on `form` and `exam`.

---

## 2. Feature by feature

**Size budget (all new files):** existing lazy files are 25–160 KB (`papers/*.js`, `boards/*.js`). Keep every new file **under 150 KB uncompressed**. Use compact arrays with lookup tables, like `q` in `papers/*.js`. Measure after the first extraction; if a file is bigger, split it (by year, counselling body or institute type). Nothing new goes into the service worker's install list (`SHELL` in `sw.js`); it is cached when first opened, like `papers/*.js` today.

**Pipeline pattern to reuse (from `research/boards/RUNBOOK.md` and `research/exam-papers/INSTRUCTIONS.md`):**
1. A one-page `INSTRUCTIONS.md` for agents: exact columns, the official sources allowed, and "never guess a URL".
2. Agents write only to `research/<area>/<id>/parts/<label>.*` with a `-notes.md`.
3. A Node build script in `exam-app/tools/` validates and **writes nothing if any check fails**.
4. A human spot-checks 10 random rows against the official file.
5. Switch on with a flag in `index.html` and bump `VERSION` in `sw.js`.

**Sources:** URLs marked *(to confirm)* were not seen in the repo. The extraction agent must open them and record what they hold; never write one as fact without checking. URLs seen in `research/cutoffs-*.json` are marked *(in repo)*.

### A. Calendar data (items 1, 78, 88)

| | Item 1: board date sheets | Item 78: counselling rounds | Item 88: scholarship dates |
|---|---|---|---|
| **Data** | Subject, date, time slot, per board | Body, round, start/end of choice filling, allotment, reporting | Scheme, portal, open/close dates, who can apply (1 line) |
| **Source** | CBSE date sheet PDF on cbse.gov.in (data.js says released 6 Nov 2026); CISCE (cisce.org) *(to confirm)*; state board sites | JoSAA, CSAB, MCC and state counselling notices; CUET via each university's own admission notice (e.g. DU CSAS) *(all to confirm)* | National Scholarship Portal (scholarships.gov.in) *(to confirm)*, state scholarship portals |
| **Extract** | One agent per board reads the official PDF and writes `datesheet.tsv` (board, subject code, subject, date, slot, src) | Agent reads each official schedule PDF. Before it's out, add last year's pattern as `e` (expected), as data.js does now | Agent lists central schemes first, then states one at a time |
| **Format** | Extra events on the board's entry in `data.js` (e.g. `["exam-042", <date>, "", "Physics", "o"]`), or a small `boards/dates.js` if data.js grows too much | New entries in `data.js` (category `cns`, type `step`, see below), one per counselling, events keyed `cnsl-r1`, `cnsl-r2`… | New entries in `data.js` (category `sch`, type `step`); events use the `form` key so the existing "form closes" alerts work |
| **Size** | ~2 KB per board | ~1 KB per counselling | ~0.5 KB per scheme |
| **UI** | Boards tab: "My subjects" picker; only picked subjects' papers show in Calendar and `.ics` | Calendar and Follow as for any exam; a "Counselling" chip in the Exams list | A "Scholarships" chip in the Exams list; Follow gives the usual alerts |

**Decision: counselling and scholarship entries are not exams.** Putting them in `EXAMS` as-is would raise the exam count, create `/exam/` pages for them and leave fields like difficulty empty. Proposal: add a third type in `CATS` (today `admission` and `job`), e.g. `["Counselling", "step"]` and `["Scholarships", "step"]`. Then the exam count, `make_pages.mjs` and the difficulty display skip type `step`. Calendar, Follow, alerts and `.ics` treat them like any entry.

**Item 1 before a student picks subjects:** a `cbse12` follower keeps seeing today's single window (16 Feb – 9 Apr 2027) and gets no per-subject alerts. A one-line prompt on the `cbse12` sheet says "Pick your subjects to get each paper's date".

**Knock-on changes to plan for:** new `EXAMS` entries flow into `make_pages.mjs` (static pages, sitemap, exam count in meta tags), `STREAMS` lists, and `chat.mjs` (Ask Dost facts). Add `cnsl` to `kindLabel` ("Counselling round") and decide whether it should nag like `exam` (suggest: yes, 3 days before). Scholarship windows reuse `form`, so no new alert logic.
⚠ **Scholarships:** eligibility and amounts are money claims; show only the official one-line summary plus link. Human review before go-live.

### B. Boards (items 5, 17, 18)

| | Item 5: board past papers (links) | Item 17: state board pages | Item 18: CISCE / ISC pages |
|---|---|---|---|
| **Data** | Per board, per year: official question-paper / marking-scheme / sample-paper links | Board name, official site, result site, date sheet, syllabus link, past papers if the board publishes them, compartment/re-evaluation page | Same as a state board, plus ISC specimen papers if published |
| **Source** | Board's own site only | Each board's official site *(to confirm per board)* | cisce.org *(to confirm)* |
| **Extract** | New `research/boards-other/<board>/meta.json` (copy the shape of `research/boards/physics/meta.json`: `files`, `syllabus`, `pages`). Validator: every link https and on the board's own domain | Same folder; one agent per board. Start with the largest boards (to decide: e.g. UP, Bihar, Maharashtra, Rajasthan, MP, West Bengal, Tamil Nadu, Karnataka, AP, Telangana, Gujarat). Record when a board publishes no papers | Same |
| **Format** | `boards/<board>-links.js` | `boards/state/<board>.js` | `boards/state/cisce.js` |
| **Size** | ~5–15 KB each | ~5–15 KB each | ~10 KB |
| **UI** | Boards tab: a "Board" picker (CBSE / ISC / state) above the subject chips. For non-CBSE boards, start with "Links only" (no question analysis) | One card per board: dates, result link, papers list, "last checked" | Same card |

- Full question analysis for ISC or state boards (like CBSE today) is **not** in this phase. It's a later per-subject run of the same `RUNBOOK.md`, only where the board publishes papers.
- Each state board entry also gets a `data.js` exam entry (category `brd`) for date-sheet reminders, as `cbse12` has.

### C. Study (items 21, 22–24, 25, 28, 33)

**Item 21: syllabus overlap**
- **Data:** for each NCERT chapter key in `research/exam-papers/chapters.json` (`P12-11` etc.): in CBSE syllabus (and unit marks), in JEE Main, in NEET, in CUET domain subject: `Y`, `part` or `N`, with a short note for `part`. Plus a list of entrance topics outside NCERT (the `X:` topics already used in the paper data).
- **Source:** official syllabus PDFs. JEE Main 2027 is already linked in `syllabus.js`; CBSE from cbseacademic.nic.in (in `boards/*.js`); NEET and CUET from the NTA bulletins *(to confirm)*.
- **Extract:** one agent per entrance exam maps each syllabus unit to chapter keys into `research/overlap/<exam>.tsv` (`chapter, status, note, src_page`). A second agent checks 10 random rows.
- **Format:** `overlap.js`, about 10–15 KB.
- **UI:** in the Boards chapter view and in each exam's Past papers chapter list, a small tag row ("JEE Main ✓ · NEET ✓ · CUET part"). Plus an "Overlap" table for each subject in the Boards tab. Labelled "from the official syllabus documents of 2027" with links.

**Items 22–24: practice by chapter, most-asked topics, across exams**
- **Data:** already extracted (10 exams in `papers/*.js`, 11 CBSE subjects in `boards/*.js`, all keyed to `chapters.json` or NCERT chapter numbers).
- **Build:** extend `make_papers.mjs` to also write `papers/index.js` (~10 KB): for each chapter key, which exams asked it, how many questions, and average marks. Map CBSE chapter numbers to the same keys (the `boards` field in `papers/*.js` already links `P12-1` → `physics:1`).
- **UI:** a "Practice by chapter" screen. Pick a subject and chapter, see counts per exam, then tap an exam to load just that exam's file and list its gists. Add filters (year, type, marks) to the existing per-exam chapter list. Add a "Done" tick per question, saved on device. "Most-asked across exams" is a bar list from `index.js`, labelled "past papers only, not a prediction" as today.
- **Effort:** small to medium; no new research.

**Item 25: timed mock tests (see section 4 for the rules)**
- **Data:** official answer keys per question, plus per-question marks and negative marks (already in the TSVs, but not yet in the built file).
- **Source:** the key PDFs already listed in `research/papers/MANIFEST.csv` (ACET, UCEED, CMI, NEST, NDA 2026-I). JEE Main and JEE Advanced keys need a new search of the official sites first.
- **Extract:** new step in `research/exam-papers/INSTRUCTIONS.md`: `<label>-keys.tsv` with `year, paper, q_no, answer, status, note, key_url`. `status` is `ok`, `bonus`, `dropped` or `multi`. `answer` is a letter set (`A`, `AC`), a number, or a range (`2.50-2.60`) exactly as the key prints it.
- **Format:** `papers/mock-<exam>.js`, one per exam: papers, per-question `[q_no, type, marks, neg, answer, status]`, duration, and official paper URL. About 5–20 KB per exam.
- **UI:** see section 4.

**Item 28: self-written formula sheets**
- **Data:** per chapter, 5–20 key formulas or facts, written by us from the NCERT textbook. Each sheet cites its NCERT chapter link. (`research/board-resources/INSTRUCTIONS.md` asks agents to verify NCERT chapter links in `resources.json`, but no `resources.json` exists yet, only `input.json`; reuse those links once that run is done.)
- **How:** an agent drafts one subject per run into `research/formulas/<subject>.json`. Rule: our own wording and layout, no copied text, tables or figures from any book or coaching site. A human (subject teacher if possible) checks every sheet.
- **Format:** `formulas/<subject>.js`, ~10–30 KB. Use plain text with simple Unicode (x², √, π, Δ). **No maths library** (a new dependency).
- **UI:** a "Formula sheet" button on each Boards chapter. Printable (CSS print styles).
- ⚠ A wrong formula is worse than none: human review per subject before go-live.

**Item 33: study-doubt mode in Ask Dost (later, design only)**
- `netlify/functions/chat.mjs` today answers exam-info questions with facts from `data.js`, cut-offs, syllabus and Boards data, and has rate limits.
- Later idea: a separate "Study doubt" toggle that sends the chapter key and our gists (never full question text) as context, answers in steps, and always ends with "check with your teacher or NCERT".
- **Not in this phase's build.** ⚠ Needs review first: cost per call against the daily cap, users are minors, and answers can be wrong.

### D. Admission (items 79–80 predictor, 84 compare)

**Item 79–80:** see section 3.

**Item 84: college compare**
- **Data:** per institute: NIRF category, rank, score and year; official site; official fee page link (and the fee figure only if the official page states it, with date); official placement report link (and NIRF data-PDF link).
- **Source:** NIRF portal (nirfindia.org) *(to confirm the exact pages and fields)*; each institute's own fee and placement pages.
- **Extract:** agent per NIRF category (the list of categories to be confirmed from the portal; we need the ones Class 12 students apply to, e.g. engineering, medical, law, architecture) for the latest year, top N (to decide). Second pass adds fee and placement links per institute. Same "open every link" rule as `board-resources/INSTRUCTIONS.md`.
- **Format:** `colleges.js`, ~50–100 KB (split per NIRF category if bigger). Shares institute ids with the predictor.
- **UI:** "Compare" from the predictor results or a college search: pick 2–3, see a side-by-side table. Placement shows **links only** in v1, no salary figures. ⚠ Fees are money claims: show the source and date on each figure.

### E. Money and options (items 91, 92, 47, 48, 70)

All five are mostly **link lists and short explainers**, so they share one file: `guides.js` (~30–60 KB, lazy). It is split by section if it grows.

| # | Data | Source (to confirm) | Notes |
|---|---|---|---|
| 91 Fee waivers | Per institute or system: who qualifies (income band, category), what is waived, link | Each institute's fee notice; JoSAA / MCC information bulletins | ⚠ Money. Quote the official rule briefly, with link and year. Human review. |
| 92 Free coaching | Scheme name, who runs it, who can join, link | Ministry of Education (e.g. SATHEE), state govt schemes, central social-justice coaching schemes | Only government or government-run schemes. No private coaching. |
| 47 ITI / polytechnic / NSDC | What each route is, entry after 10th/12th, official portals | NCVT / Skill India / state technical-education boards | Link to the state's own polytechnic admission site. |
| 48 Study abroad | What SAT, IELTS and TOEFL are; passport steps; funds proof; NMC rules for MBBS abroad | College Board, British Council / IDP (IELTS), ETS (TOEFL), passportindia.gov.in, NMC | Use official sources, not the education blogs in the needs doc. ⚠ MBBS-abroad rules are legal/regulatory: human review. No agent or loan recommendations. |
| 70 Certificate portals | Per state: e-district / service portal for caste, income, domicile, EWS | Each state's official portal; also DigiLocker | One agent per few states. Every link opened and checked. |

**UI:** a "Guides" section (in Careers or a new "More" menu; to decide) with one card per topic. Each item shows its official link and "checked on" date.

---

## 3. College predictor (items 79, 80)

### Data needed
Scope lines below (which institutes each body covers) are *to confirm* from each body's own bulletin.
- **JoSAA** (IITs, NITs, IIITs, GFTIs): opening and closing rank per institute, programme, quota, seat type, gender pool, round and year. Official archive: `josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx` *(in repo)*; current year: `.../SeatAllotmentResult/CurrentORCR.aspx` *(in repo)*.
- **CSAB** (special rounds for NIT+ seats): its own closing ranks *(to confirm)*.
- **MCC** (NEET-UG all-India quota, deemed, central universities, AIIMS, JIPMER): round-wise allotment result PDFs on mcc.nic.in *(to confirm)*. If MCC publishes no closing-rank table, the closing rank is **derived**: the highest rank allotted per institute + course + quota + category in that round. Label it "worked out from the official allotment list".
- **State counselling** (later): only where the state publishes official closing ranks. `cutoffs.js` already has official one-college examples for WBJEE, KCET, MHT CET and COMEDK; reuse those sources.
- **Institute table** (shared with Compare): id, name, institute type, **state** (needed for home-state quota) and **which exam's rank it admits on** (e.g. JEE Advanced vs JEE Main), each with a source (the body's bulletin or seat matrix).
- Years: the last 3, final round plus round 1. Measure size first, then decide.

### Step one of the runbook: confirm the rank basis
Before extracting anything, the agent records for **each source and year**, in `research/predictor/<body>/BASIS.md`, quoting the official text:
- which rank the closing rank is (common rank list, category rank, or something else; whether it differs by seat type or institute type);
- the quota codes and what they mean;
- the seat-type codes and gender pools;
- how preparatory or special ranks are marked;
- how many rounds there were.

The app's input form is then built to ask for **exactly that rank**. We do not decide these rules from memory.

### Extraction
- Agent per body and year writes `research/predictor/<body>/<year>-r<round>.tsv`: `inst, program, quota, seat, gender, open, close, flag, src`.
- The ASP.NET archive pages may need a browser rather than curl. The agent records how it got the data in `-notes.md`.
- Build script `tools/make_predictor.mjs` (Node built-ins). It refuses to write if: any rank isn't a number (or a recorded special form, e.g. a prep-rank suffix); `open > close`; unknown quota or seat code; a row has no `src`; or a year's row count changed by more than 20% from the previous year without a note.
- **Format:** `predict/<body>-<year>.js`: lookup tables (institutes, programmes, codes) plus compact rows `[inst, prog, quota, seat, gender, round, open, close]`. Under 150 KB each; split by institute type if bigger. Loaded only when the student runs the predictor.

### Method (exact)
**Input:** every rank that `BASIS.md` says is needed (this may be more than one, e.g. a common rank and a category rank, or ranks from two exams), category, gender, home state, PwD yes/no. Each rank field is labelled with the exact name used on the official scorecard.

**Steps:**
1. Work out the seat types the student may compete for: their own category, plus OPEN, plus the PwD version of each when PwD is yes.
2. Work out the gender pools: gender-neutral always, and female-only if female.
3. Work out the quotas per institute from the home state, the institute's state (institute table) and the rules in `BASIS.md` (e.g. home-state vs other-state, where they apply).
4. For each matching row, take the rank that applies to that institute (exam, from the institute table) and seat type (from `BASIS.md`). Keep the row if **closing rank ≥ that rank**. If that rank wasn't entered, skip the row and say "enter your <rank name> to see these".
5. Group the results by institute and programme. For each one, show every year and round that matched, e.g. (made-up numbers) "Closed at 12,340 (round 6, 2026); 11,900 (round 6, 2025)".

**Privacy:** rank, category, PwD status and home state of a minor are sensitive. Matching runs **on the device** only. Inputs are never sent to a server or to Ask Dost, never put in the URL or hash, and are not saved unless the student taps "Remember on this phone" (then localStorage only, with a "Clear" button).

**Sort and bands (no percentages):**
- **"Your rank was within the closing rank in all N years"**
- **"In some years"** (show which)
- **"Close: within 10% beyond your rank in the latest year"**: shown separately, labelled "these closed before your rank last year".

### Honest labelling (on every result screen)
- "Estimate from past official closing ranks. Closing ranks change every year with seats, candidates and choices. This is not a prediction or a promise."
- Each row shows its source (JoSAA / CSAB / MCC), year, round, and a link to the official page.
- Shown when it applies: "Female-only seats included", "Home-state quota used because you chose <state>".

### What NOT to claim
- No "chance %", "safe", "sure" or "guaranteed" words.
- No converting marks or percentiles to rank. The student types the rank they have.
- No predicting next year's closing rank, no trend arithmetic.
- Never mix rank types (e.g. a common-rank closing vs a category rank) in one comparison.
- No private or management-quota seats, and no state 85% medical quota unless that state's official data is loaded.
- No advice on which college to choose. Link to the choice-filling explainer (item 81) instead.

⚠ **Human review:** this feeds admission and money decisions. Before go-live, a person should check the method against each body's business rules and test it on 20 known past allotments.

---

## 4. Mock tests (item 25)

### Copyright and licence check (a process, not a legal opinion)
- We **do not host** papers or show question text. The student opens the official PDF from the official site; we already do this in Past papers.
- We store only: question numbers, type, marks, negative marks, the official key answer (a letter or number), and our own one-line gist.
- **Before go-live, for each exam body** (IAI for ACET, IIT Bombay for UCEED, CMI, NEST, UPSC for NDA, and later NTA / JEE Advanced), the agent:
  - finds and reads the site's copyright / terms / reuse page;
  - copies the relevant wording and URL into `research/papers/SOURCES.md` under that exam;
  - notes "no policy found" if there is none.
- ⚠ **A human (the lawyer already involved for DPDP) decides** whether storing key answers is fine for each body. We give no legal view in this plan. Private bodies (IAI, CMI) may need a permission email.

### Which exams (only where an official key exists)
| Exam | Key status (from STATUS.md) | Mock in v1? |
|---|---|---|
| ACET | 15 papers, 15 keys | Yes |
| UCEED | 6 papers, 6 keys | Yes for MCQ1, MCQM and NUM rows; the 9 `DRAW` rows can't be scored and are left out, with a note |
| NEST | key printed with the paper | Yes |
| NDA | keys for 2026-I only | 2026-I only |
| CMI | solutions, written answers | No auto-score; timer only |
| JEE Advanced, JEE Main, WBJEE, CA Foundation | 0 keys | No, until official keys are found |

Also link each exam body's **own official mock test** where one exists (item 67).

### How it works
1. The student picks an exam and paper. The app shows the official duration, marking scheme and number of questions (from our data), and says "You need internet to open the paper".
2. **Start** opens the official PDF in a new tab and starts the timer. The timer uses a stored start time (`Date.now()`), so it is right after a reload or a phone lock. The state is saved on the device only.
3. The answer sheet lists each question by number with an input that fits its type: option buttons (single or multiple), a number box, or "skip". No question text. The gist can be shown **after** the test.
4. When the time ends (or the student taps Submit), score it.

### Scoring
- **Correct:** +marks. **Wrong:** −neg (per question; the build must start writing `neg` per question). **Unanswered:** 0.
- **Multiple-correct:** score with partial marks only if that paper's printed instructions give the rule (store it in the paper's meta). Otherwise mark those questions "not auto-scored" and leave them out of the total, saying so.
- **Number answers:** match exactly, or within the range the key prints.
- **Bonus or dropped:** follow the official key notice (e.g. full marks to all) and show the note.
- **Papers with a choice or "best of" rule:** none of the five v1 exams has `offer: true` in its built file today. But if a paper's printed instructions limit how many questions or sections count, store that rule in the paper's meta and apply it, or leave the paper out of v1 and say why.
- **Key matches the paper:** the build checks that each key's set / series / shift label matches the linked PDF's label, and refuses to write if not.
- **Result screen:** total; per subject; per chapter, with a link to "Practice by chapter"; time used. Labelled "Scored against the official final key of <date>. We don't estimate rank or percentile."
- Past attempts are kept on the device only, with no upload.

---

## 5. Build order, effort, parallel work

Each step is shippable on its own. **Deploy** marks when to push; steps between deploys are batched.

| Step | What | Research needed | Effort | Parallel agents? |
|---|---|---|---|---|
| 1 | Practice by chapter across exams, filters, "most-asked across exams" (22–24) | None | 1 session | No |
| 2 | Board date sheet per subject (1, CBSE first), `cnsl` kind added to `kindLabel` | 1 agent | 0.5 session | No |
| 3 | Syllabus overlap (21) | 3 agents (JEE Main, NEET, CUET) | 1 session | **Yes**, one per exam |
| | **Deploy 1** (steps 1–3) | | | |
| 4 | Counselling calendar (78) and scholarship dates (88) | 2 agents | 1 session | **Yes** |
| 5 | Guides: 92, 47, 48, 70 (link lists) | 4 agents | 1 session | **Yes**, one per topic; item 70 split by state |
| | **Deploy 2** (steps 4–5), after human review of the scholarship and study-abroad text | | | |
| 6 | Mock tests v1: key extraction, `neg` per question in the build, answer sheet, scoring (25) | 1 agent per exam (5) plus the licence check | 2 sessions | **Yes**, one per exam |
| 7 | CISCE and state board link pages (5, 17, 18) | 1 agent per board | 1–2 sessions | **Yes**, one per board |
| | **Deploy 3** (steps 6–7), after the licence check | | | |
| 8 | Predictor: JoSAA first (BASIS.md, extraction, build, UI) (79–80) | 1 agent per year | 2 sessions | **Yes**, one per year |
| 9 | College compare (84) and fee waivers (91) | 1 agent per NIRF category | 1–2 sessions | **Yes** |
| | **Deploy 4** (steps 8–9), after human review of the predictor and fee data | | | |
| 10 | Predictor: CSAB, MCC (derived), then states | 1 agent per body | 1–2 sessions | **Yes** |
| 11 | Formula sheets (28), one subject per run | 1 agent per subject + teacher review | 0.5 session per subject | **Yes**, one per subject |
| 12 | Study-doubt mode (33): design review only | — | — | No |
| | **Deploy 5** (steps 10–11) | | | |

**Rule for parallel agents:** each writes only to its own `research/<area>/<id>/parts/` folder (as `exam-papers` does now), so they never clash. One build script per area merges and validates.

---

## 6. Test cases

**Data and build (run with each build script)**
- T1 The build refuses to write when: a link isn't https on the allowed domain; a key row's `q_no` has no matching question; a closing rank is below its opening rank; an unknown quota or seat code appears; a row has no source.
- T2 Each new `.js` file is under 150 KB, and none is in `SHELL` in `sw.js`.
- T3 Ten random rows per new dataset match the official file (manual, logged in `-notes.md`).

**Calendar**
- T4 Picking Physics and Chemistry adds exactly those two board dates to Calendar and `.ics`; unpicking removes them.
- T5 A counselling round shows as "Counselling round", not "Notice", and alerts 3 days before.
- T6 A scholarship window behaves like a form: "closes in N days" and "Mark submitted" stop the alerts.
- T7 Static pages and the sitemap include the new entries, and the exam count in the meta tags is right.

**Study**
- T8 Practice by chapter for `P12-11` lists every exam that asked it, with counts matching each `papers/*.js`.
- T9 Filters (year, type, marks) narrow the list correctly; clearing them restores it.
- T10 The overlap tag for a chapter matches `overlap.js`, and its link opens the official syllabus.
- T11 Formula sheet prints on one or two A4 pages with no cut-off lines.

**Mock tests**
- T12 All answers equal to the key gives the printed maximum (excluding questions marked not auto-scored).
- T13 All wrong gives −(sum of neg); all blank gives 0.
- T14 A bonus question gives what the official notice says, whatever the answer.
- T15 A number answer inside the key's range scores; just outside it doesn't.
- T16 Reload or lock the phone mid-test: time left is correct, answers are kept.
- T17 An exam with no official key shows no mock option.

**Predictor**
- T18 Worked example from a real past allotment (taken from an official result): the allotted programme appears in the results for that rank and category.
- T19 A rank better than every closing rank lists every matching programme; a rank worse than all lists none, and says so kindly.
- T20 Female-only seats appear only when female is chosen.
- T21 The home-state quota changes with the chosen state, as in `BASIS.md`.
- T22 Every result row shows source, year, round and link; the estimate notice is always visible.
- T23 Inputs: blank, zero, negative, non-numeric or huge rank values are rejected with a clear message (no crash).
- T23a PwD yes adds PwD seat types; a missing second rank skips those rows with the "enter your rank" note.
- T23b No network request is made when the predictor runs, the URL doesn't change, and nothing is in localStorage unless "Remember" was tapped.

**General**
- T24 Offline: once opened, each feature works offline except opening official PDFs and links, which say "needs internet".
- T25 All four themes and 320 px width: no overflow on the new tables (predictor, compare, overlap).
- T26 The existing browser test suite still passes.

---

## 7. Risks, open questions, human-review flags

### Risks
| Risk | What we do |
|---|---|
| **Data accuracy** (a wrong rank, key or date) | Official sources only; validators; 10-row spot checks; source link and "checked on" date on every item; "Report a mistake" link (from the trust plan). |
| **Copyright** (papers, keys, formula sheets) | No hosting, no question text, own-words gists and formulas; per-body licence check recorded in SOURCES.md; human decision before mocks go live. |
| **Size** (offline app gets heavy) | 150 KB per file cap, lazy-load, nothing added to the install cache, split when measured bigger. |
| **Staleness** (last year's ranks or dates shown as current) | Year and round on every row; "expected" (`e`) status kept for unannounced dates; a yearly refresh step in each runbook; data older than one cycle shows "may be out of date". |
| **Over-trust in the predictor** | Labels and banned words in section 3; no percentages; human review. |
| **Archive pages hard to scrape** (ASP.NET, JS-rendered, as seen for several sites in STATUS.md) | The agent records the method; if the data can't be got from the official site, the feature waits. No third-party copies. |
| **Research cost** | Parallel agents only per independent folder; one area at a time. |

### Open questions
1. `website-improvement-plan.md` (line 45) says **not** to add predictors, mock tests or forums, as they add data load and clutter. This phase includes both. Do you still want them? If yes, keep them in their own screens so the main list stays simple.
2. Which state boards first, and how many?
3. Predictor scope for v1: JoSAA only, or JoSAA + MCC?
4. How many NIRF institutes per category in Compare (e.g. top 100)?
5. Where do Guides live: inside Careers, or a new menu?
6. Should JEE Main / JEE Advanced keys be searched for again (a new research run), so mocks can cover them?
7. Who checks the formula sheets (a subject teacher)?

### Needs human review before go-live (⚠)
- **Predictor (79–80):** admission decisions; also the privacy handling of rank, category, PwD and home state (on-device only).
- **Fee waivers (91), college fees (84), scholarships (88):** money claims.
- **Study abroad (48):** NMC rules for MBBS abroad (regulatory).
- **Mock tests (25):** reuse of keys, per exam body (licence).
- **Formula sheets (28):** correctness.
- **Study-doubt mode (33):** changes `chat.mjs`; cost, rate limits, minors, wrong answers.
