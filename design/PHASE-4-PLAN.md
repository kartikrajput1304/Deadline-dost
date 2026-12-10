# Phase 4 plan: Money, guidance and reach

Written 9 Dec 2026 after reading the current code (`exam-app/pwa`, `netlify/functions/chat.mjs`, `exam-app/tools/make_pages.mjs`) and `design/STUDENT-NEEDS-AND-FEATURE-IDEAS.md`. Nothing here is built yet.

**Rules for this whole phase:**
- No new dependencies. We use plain JS in the page, and Node with no packages for the build scripts, as today.
- **No figures from memory.** Every amount, income limit, fee, refund rule and attempt limit in this plan is an empty field. Each one gets filled from a named official document, and it is not shown until it has been filled.
- Build and test locally. Then ship each batch in **one push** (each production deploy costs 15 Netlify credits).
- ⚠ marks anything that touches money, health, law or minors' data. Those items need human review before they go live (full list in section 7).

---

## 1. Goal and items covered

**Goal:** help a student answer four questions:
- What can I study, and which exam gets me there?
- What will it cost, and what help exists?
- What if it doesn't go to plan?
- Can I use the site in Hindi?

We answer from official sources, never promise an outcome, and never give financial or medical advice.

| # | Item | Size | ⚠ |
|---|---|---|---|
| 16 | NIOS / repeat Class 12: Plan B explainer | S | ⚠ |
| 35 | Course explorer by stream | M | |
| 36 | Exam → courses → colleges map | M | |
| 40 | Job outlook, official sources only | M | |
| 41 | Interest quiz, labelled "a starting point" | M | ⚠ |
| 49 | Drop-year decision help and attempt limits | S | ⚠ |
| 82 | Seat acceptance fee and refund explainer | S | ⚠ |
| 86 | Management quota warnings | S | ⚠ |
| 87 | Scholarship finder (central first, then states) | M | ⚠ |
| 89 | PM-Vidyalaxmi education loan explainer | S | ⚠ |
| 90 | Total cost calculator | M | ⚠ |
| 94 | Calm space: breathing timer, sleep tips, one-tap helpline | S | ⚠ |
| 99 | Whole site in Hindi, then regional languages | M / L | (translation review) |

---

## What the code has today (checked)

- **Tabs:** the nav has 5 tabs: Exams, Calendar, Alerts, Careers and Boards, plus Admin with `?admin` (`index.html:445–450`).
  - Routing goes through `go(v)`, which only allows views on a fixed list (`index.html:1621`).
  - Exam sheets use `#exam/<id>` and the chat uses `#chat` (`index.html:1473`, `:1068`). The `hashchange` listener is at `:1744`.
- **Storage:** `LS.get/LS.set` wrap localStorage, and every key starts with `ea-` (`index.html:535–536`).
  - Keys in use: `ea-state`, `ea-theme`, `ea-size`, `ea-vlang`. `ea-vlang` is the **voice** language only (`:1106`, `:1179`).
  - The chat history is kept in sessionStorage as `ea-chat`.
- **Theme script:** a small inline script on line 5 sets the theme before the page paints. A language setting can be applied the same way.
- **UI text:** all of it is hard-coded English inside `index.html` (1,838 lines), as HTML and in JS template strings. `<html lang="en">` is fixed (`:2`).
- **Data:** `data.js` holds **88 exams**. Note that `FEATURES-AND-TESTS.md` still says 62, so it is out of date.
  - Each exam has `f` (leads to), `el` (eligibility), `ag` (age), `st` (stream) and `u` (official site).
  - There is no field for attempt limits, Plan B, counselling fees or courses.
- **Careers:** `careers.js` already has paths, pay with "~", `after`, `odds`, `conf`, a `src` list per exam and `checked: "Dec 2026"`. It has no "job outlook" field.
- **Safety reply:** `DISTRESS` and `SAFE_REPLY` are **duplicated** in `index.html:1007–1008` and `chat.mjs:159–160`.
  - The reply is English only, with `tel:` links added for 14416 and 112 (`index.html:1027`).
  - The server answers distress before any other check, even when the chat is switched off (`chat.mjs:219`).
- **Ask Dost:** `chat.mjs` `loadData()` fetches the site's own data files (`get(file, false)` means the file is optional) and runs them in `vm`.
  - Per question, it picks the top 5 exams and adds short "facts" with length caps.
  - Extra facts are added only when the question needs them (`PAPER_Q`, `wantAll`). The answer rules are in `RULES` (`chat.mjs:189–203`).
- **Service worker:** `sw.js` caches `SHELL` cache-first under `VERSION = "ea-v26"`.
  - `/exam/` and `/about/` pages are never cached (regex `^\/(exam|about)\//`). A new data file must be added to `SHELL`, with a `VERSION` bump.
- **Static pages:** `tools/make_pages.mjs` builds `/exam/<id>/`, `/about/`, `sitemap.xml` and `robots.txt`, each with a canonical link. There is **no hreflang** and no Hindi page.

---

## 2. The items: UI, data, sources, wording

### Where it lives in the app
- **One new tab only:** more would crowd small phones. Add **🧭 Guide**, with these sections:
  - Courses & paths (35, 36, 40, 41)
  - Money (87, 89, 90, 82)
  - If things don't go to plan (16, 49, 86)
  - Calm space (94)
- **Routes:** `#guide`, `#guide/courses`, `#guide/money`, `#guide/planb`, `#guide/calm`. Add `"guide"` to the list in `go()`.
- **Exam sheet links:** each exam sheet gets short links into the Guide: "Courses this leads to", "Attempts allowed", "Seat fees and refunds" and "If not this, then…".
- **Calm button:** a small 💙 **Calm** button in the header opens `#guide/calm` from anywhere.

### New data files (same style as `data.js`: `self.X = {...}`, our own files only)
- **`money.js` → `self.MONEY`:** schemes, loan, seat fees, management quota.
- **`paths.js` → `self.PATHS`:** courses, Plan B, drop year, attempts, quiz.
- **`i18n.js` → `self.I18N`:** UI strings (section 5).
- **Shared fields:** every fact that can change carries `src: [[title, url]]`, `checked: "YYYY-MM-DD"` and `status: "official" | "unverified" | "conflict"`.
- **Display rule:** only `"official"` figures are shown as numbers. The others show "Not confirmed yet: check the official notice" plus the link.
- **New check script, `tools/check_money.mjs`** (Node, no packages). The build fails if any of these is true:
  - a shown figure has no `src` or no `checked`;
  - a shown figure has `status` other than `official`;
  - `checked` is more than 180 days old. Rule to confirm: the app says "may be out of date" after 90 days.

### 16. NIOS / repeat Class 12 (Plan B explainer) ⚠
- **UI:** "Failed a subject or scored low?" is a list of routes, each a card. The routes are the board's supplementary or compartment exam, the improvement exam, repeating Class 12 as a private candidate, and NIOS.
  - Each card says what the route is, who can use it, when it happens and the official link.
  - The card ends with: "Check whether the exam you want accepts this route."
- **Data:**
  ```
  PATHS.planB = [{ id, title, who, when, note, src, checked, status }]
  ```
  Per exam, there is also an optional `nios: {accepted: true|false|null, src}`, filled only from that exam's information bulletin.
- **Sources:** the CBSE pages already listed in the research doc (re-evaluation page, guidance PDF of 21 Jun 2026), the NIOS official site (**confirm URL**) and each exam's bulletin (`u` in `data.js`).
  - The Careers360 and Career Plan B pages in the research doc are leads only and are not cited.
- **Wording:**
  - Lead line: "There is more than one way forward. These are the official routes. Rules change every year, so check the official notice."
  - Never write "NIOS is accepted everywhere" or "same value as CBSE".
  - Where we don't know: "We have not confirmed whether <exam> accepts NIOS. Check its information bulletin."

### 35. Course explorer by stream
- **UI:** pick a stream (PCM / PCB / Commerce / Arts / Any). This shows a list of courses, e.g. B.Tech, MBBS, B.Sc, BBA, BA LLB, B.Des, integrated BS-MS.
  - Tap a course to see its length, what it leads to (link to Careers), the exams that admit to it (links to exam sheets) and the regulator.
- **Data:**
  ```
  PATHS.courses = [{ id, n, streams: ["PCM",…], yrs, type: "degree"|"integrated"|"diploma", exams: [examIds], careers: pathId, reg, src, checked }]
  ```
  - `exams` comes from `data.js` (`f` and `st`) and is checked by hand. The course's length (`yrs`) and regulator (`reg`) come from the regulator or university page.
- **Sources:** official exam bulletins (`u`), and the regulators' own sites (UGC / AICTE / NMC / BCI / CoA, **confirm URLs**).
- **Wording:** "Course lengths and rules can differ by college. Check the college's admission page."

### 36. Exam → courses → colleges map
- **UI:** this is a list, not a drawing (no graph library). It has three linked columns that stack on phones:
  - **Exam:** courses it admits to.
  - **Course:** exams that lead to it.
  - **Colleges:** only the institutes already named in `data.js` `f` or `careers.js` `inst`, each with its official site.
  - The exam sheet gets a "Leads to" line built from the same data.
- **Data:** no new store. Build an index at runtime from `PATHS.courses[].exams` and `data.js`.
  - Add an optional `PATHS.colleges = [{ n, u, via: [examIds], courses: [courseIds] }]` only where an official site exists.
- **Wording:** "Not a full list. Seats, cut-offs and courses change every year: see the counselling body's official seat matrix."

### 40. Job outlook (official sources only)
- **UI:** a "Job outlook" line on each career path in the Careers tab. If no official data exists, it says so.
- **Data:** add to `careers.js` per path:
  ```
  outlook: { text, src: [[title, url]], year, status }
  ```
  - Allowed sources: MoSPI PLFS reports (**confirm URL**), official government vacancy notices (posts advertised, from the exam body's own notice) and pay commission or level tables (already used for pay).
  - Not allowed: aggregator "top jobs" lists or forecasts.
- **Wording:**
  - "What official data says for <year>. This is not a forecast."
  - "Vacancies change every year."
  - No "high demand" or "guaranteed job" claims unless an official source says so, and then quoted with its year.

### 41. Interest quiz, "a starting point" ⚠
- **UI:** 8–10 short questions about likes, e.g. "I enjoy fixing things", "I like helping people", "I like numbers", "I like writing or arguing a point", "I like drawing or design", "I like being outdoors and active".
  - Each question takes Yes / Sometimes / No.
  - The result shows the top 3 path groups as **"worth exploring"**, each linking to the course explorer.
- **Data:**
  ```
  PATHS.quiz = { qs: [{ id, t, tags: {pathTag: weight} }], groups: [{ tag, title, courses: [ids] }] }
  ```
  - Scoring is a plain sum, with no hidden weights. The scoring code is short and lives in `index.html`.
- **Privacy:** answers stay in memory only. They are not saved, not sent to Ask Dost and not put in the URL.
- **Wording:**
  - Above the quiz and above the result: "This is a starting point to explore, not a test of your ability or a career decision. Talk to a teacher, a parent or a career counsellor."
  - Never write "you are suited to" or "your aptitude is". Never use a score out of 100. Never call it psychometric.
- ⚠ **Review:** a qualified career counsellor reviews the questions and groups before launch.

### 49. Drop-year help and attempt limits ⚠
- **UI:**
  - **"Thinking of a drop year?"** A neutral list of things to weigh, each a question to ask oneself, not advice:
    - attempts left;
    - age limit;
    - whether the exam allows a gap (e.g. INSPIRE-SHE does not, per the research notes);
    - the cost of a year of coaching (link to the calculator);
    - a back-up plan for the same year;
    - how you are feeling (link to Calm space).
  - **"Attempts and age"** on each exam sheet.
- **Data:** add to each exam in `data.js` an optional field:
  ```
  att: { text, src, checked, status }
  ```
  `text` is copied word for word from the bulletin; we write no example figure here. When the field is empty, the sheet shows "Attempt limit not confirmed. Check the information bulletin." The existing `ag` field stays.
- **Sources:** each exam's own information bulletin (`u`). No coaching sites.
- **Wording:** "A drop year is a personal decision. Talk to your parents and teachers. We only list the official rules."

### 82. Seat acceptance fee and refunds ⚠
- **UI:** in Money and on each counselling-linked exam sheet. One card per counselling body (JoSAA, CSAB, MCC, and state bodies later). Each card shows:
  - the fee by category;
  - what is refunded if you withdraw, and by when;
  - what is forfeited;
  - the official business-rules link.
- **Data:**
  ```
  MONEY.seatFees = [{ body, year, exams: [ids], fee: [{cat, amount}], refund, withdrawBy, forfeit, src, checked, status }]
  ```
  All values stay `null` until copied from that year's official business rules or information brochure.
- **Sources:** the JoSAA, CSAB and MCC official sites (**confirm URLs**). Use the current year's document only: last year's numbers are not shown as this year's.
- **Wording:**
  - "From the <year> official rules. <Body> can change them each year: read the current business rules before you pay."
  - Never "you will get a refund".

### 86. Management quota warnings ⚠
- **UI:** an honest one-screen explainer.
  - **What it is:** the definition is taken from an official source, e.g. a state fee-regulatory or counselling notice (draft, to verify). We don't write our own definition.
  - **How to check a college is approved:** links to the UGC, AICTE and NMC official lists (item 85).
  - **Warning signs:** someone promises a "guaranteed seat", asks for cash, gives no official receipt, or wants to be paid before allotment. These are written as things to watch for, not as legal statements.
- **Data:**
  ```
  MONEY.mgmtQuota = { points: [text], checks: [[title, url]], checked }
  ```
- **Wording:**
  - "Pay only through the college's or counselling body's official channel, and keep the receipt."
  - Don't call anything "illegal" unless an official notice says so, and then quote it with its link.
  - No naming of colleges or agents.
- ⚠ **Review:** a lawyer reviews it (legal claims).

### 87. Scholarship finder ⚠ (full flow in section 3)
- **UI:** in Money, "Find scholarships you may be eligible for", with up to 7 questions. The results come in three groups:
  - **May be eligible**
  - **Not sure: check**
  - **Probably not eligible** (with the reason)
- Each result shows the scheme name, who runs it, the key rules, the amount (only if `official`), the apply window, the official link and the date it was checked.

### 89. PM-Vidyalaxmi loan explainer ⚠
- **UI:** one card, "Education loan: PM-Vidyalaxmi". It covers:
  - **What it is:** per the research notes, collateral-free and guarantor-free loans for merit admission to listed institutions, plus interest help below an income limit. This must be confirmed against the guidelines.
  - **Who can apply, and how:** the portal steps.
  - The loan cap and the income limit, **only** once verified.
  - **"Questions to ask the bank":** interest rate, moratorium, total repayment. These are written as questions, not numbers.
- **Data:**
  ```
  MONEY.loan = { name, what, who, how: [steps], cap: {value, status, src}, incomeLimit: {value, status, src}, interestHelp: {text, status, src}, portal: {url, status:"confirm"}, src, checked }
  ```
- **Sources:**
  - PM-Vidyalaxmi guidelines PDF (education.gov.in, listed in the research doc)
  - PIB note, Jul 2026 (listed)
  - myScheme `pmvs` page (listed)
  - PM-Vidyalaxmi portal (**confirm URL** from the guidelines PDF; don't guess the domain)
- **Wording:**
  - "This is general information, not financial advice. Loan terms are set by the bank. Read the official guidelines and the bank's sanction letter before you sign."
  - No "best loan" ranking. No EMI calculator in this phase: an EMI figure would look like a bank quote.

### 90. Total cost calculator ⚠
- **UI:** "Rough cost of a course".
  - The student types their **own** numbers per year: tuition (with a link to the college's official fee page), hostel and mess, coaching, books and travel, other. They also enter the number of years.
  - Optional minus lines: a scholarship amount, or a loan amount they already know.
  - **Shows:** cost per year, total for the course, and total after scholarship.
  - **Clear** button. Optional "Save on this phone" (`ea-cost`), off by default.
- **Data:** no default figures. Where `careers.js` `inst` already has an "approx." fee, show it as a hint next to the field, still marked "approx., from <source>". It is never pre-filled.
- **Wording:**
  - A heading line: "Estimate only, from the numbers you enter. Real fees change: check the college's official fee notice."
  - The loan line is not counted as "money saved". The total says "You will still need to repay the loan".
  - No interest maths.
- **Privacy:** nothing is sent anywhere, and nothing goes in the URL.

### 94. Calm space ⚠ (section 4)

### 99. Hindi, then regional languages (section 5)

---

## 3. Scholarship finder in detail ⚠

### Question flow (one question per screen, Back always works; "Don't know" is allowed everywhere)
1. **Where are you now?** In Class 12 now / Passed Class 12 this year / Passed earlier (gap year). The gap year matters for INSPIRE-SHE.
2. **Board and stream:** a board list plus Science / Commerce / Arts.
3. **Your Class 12 result**, graded because the schemes use different thresholds:
   - "Where are you in your board and stream?" Top 1% (`top1`) / Above the 80th percentile (`top20`) / Below that (`below`) / Don't know yet (`dk`).
   - Both thresholds are from the research notes, to verify. Each option links to where the board publishes its cut-offs.
   - We do **not** ask for marks, and we do not work out percentiles ourselves.
4. **Course you plan:** B.Sc / BS / Int. M.Sc in natural sciences / B.Tech / MBBS / other degree / diploma; full-time regular, yes or no.
5. **Family income:** "Is your family's yearly income below the scheme's limit?" Yes / No / Don't know.
   - The limit is shown only if `official`. Otherwise: "limit being confirmed: see the guidelines".
   - We never ask for the income figure itself.
6. **Category (optional):** General / EWS / OBC-NCL / SC / ST / Prefer not to say. Used later for state and other schemes.
7. **State (optional):** used when state schemes are added.

**Privacy:** answers live in memory only. They are cleared when you leave the finder, and are never put in the URL or hash, never saved and never sent to Ask Dost or any server. ⚠ DPDP check (users are minors).

### Matching rules, written as data

```js
MONEY.schemes = [{
  id: "csss", name: "Central Sector Scheme of Scholarships (PM-USP CSSS)",
  by: null,                                  // copy the ministry / department name from the guidelines PDF
  apply: { url: "https://scholarships.gov.in", window: null, status: "unverified" },
  rules: [                                   // every rule must pass for "may be eligible"
    { q: "pct",    ok: ["top1", "top20"],    why: "Above the 80th percentile of your board and stream (to verify)" },
    { q: "now",    ok: ["in12", "passed"],   why: "Fresh Class 12 pass-outs (to verify)" },
    { q: "course", ok: ["degree","bsc","btech","mbbs","intmsc"], why: "Regular degree course (to verify)" },
    { q: "income", ok: ["yes"],              why: "Family income below the scheme limit" }
  ],
  amount:      { value: null, status: "conflict", sources: [["CSSS guidelines PDF (06-02-2024)", "https://scholarships.gov.in/public/schemeGuidelines/CSSS_GUIDLINES_06022024.pdf"], ["CSSS FAQ", "https://Scholarships.Gov.In/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf"], ["myScheme", "https://myscheme.gov.in/schemes/csss-cus"]] },
  incomeLimit: { value: null, status: "conflict", sources: [/* same three */] },
  checked: null
}, {
  id: "inspire-she", name: "INSPIRE Scholarship for Higher Education (SHE)",
  by: null,                                  // copy from the official INSPIRE page
  apply: { url: "https://online-inspire.gov.in", window: null, status: "unverified" },
  rules: [
    { q: "pct",    ok: ["top1"],             why: "Top 1% of your board, or a top JEE / NEET rank (to verify)" },
    { q: "course", ok: ["bsc","intmsc"],     why: "B.Sc / BS / Int. M.Sc in natural sciences" },
    { q: "now",    ok: ["in12","passed"],    why: "Same year as passing Class 12; no gap year allowed (per research notes)" }
  ],
  amount: { value: null, status: "unverified", sources: [["myScheme INSPIRE-SHE", "https://myscheme.gov.in/schemes/inspire-she"]] },
  checked: null
}]
```

- **How matching works:**
  - All rules answered with an `ok` value → **May be eligible**.
  - Any rule answered outside `ok` → **Probably not eligible**, showing that rule's `why`.
  - Any "Don't know" and no failures → **Not sure: check**.
- **INSPIRE-SHE note:** the research notes treat the rank route ("top JEE / NEET rank") as a second route. Model it as `{ any: [rule, rule] }` once the official rule text is confirmed.
- **Gap-year answer:** a gap-year answer fails INSPIRE-SHE with the reason shown.
- **Graded result answer:** `top20` passes CSSS and fails INSPIRE-SHE; `dk` gives "Not sure: check" for both.
- **State schemes:** added later with the same shape plus `state: "XX"`. Start with 2–3 states whose official scholarship portal can be linked.
- **Rule text:** every `why` marked "(to verify)" must be replaced by the official PDF wording before launch.

### Conflicting figures
- **Known conflicts in the research:**
  - The PM-USP / CSSS amount and income limit differ between sources.
  - The PM-Vidyalaxmi income threshold and loan cap differ between sources.
- **Before launch:**
  - A person reads the **official PDF** (CSSS guidelines on scholarships.gov.in; the PM-Vidyalaxmi guidelines on education.gov.in), plus any later official notice or corrigendum, and fills `value`, the `src` page number and `checked`.
  - The field then becomes `status: "official"`. The newest official document wins, and the reason is noted in a comment.
- **If a conflict can't be resolved** (two official documents disagree): show no number. Instead: "Official sources give different figures. Check the latest guidelines: [link 1] [link 2]." The scheme is still listed.
- **The finder never shows** an aggregator or news figure. `check_money.mjs` blocks launch while any **shown** figure is `conflict` or `unverified`.
- **Display:** each scheme card ends with "Checked on <date> against <document>. Rules and amounts can change: always check the official portal before applying."

### Wording guardrails for the finder
- "May be eligible", never "you qualify" or "you will get".
- "Apply only on the official portal. Don't pay an agent to apply for you." (Add "applying is free" only if the portal or guidelines say so: to verify.)
- No collection of income, marks, Aadhaar or bank details, ever.

---

## 4. Calm space (wellbeing corner) ⚠

**What it may do:**
- **Breathing timer:**
  - A circle that grows and shrinks, with text cues ("Breathe in", "Breathe out") at a slow, even pace.
  - Start and Stop controls. It ends after a few minutes.
  - The pacing text is to be confirmed by the reviewer.
  - With `prefers-reduced-motion`, it shows a text countdown only. No sound by default.
- **Sleep and exam-time tips:** 5–6 short, general tips taken from an official public source. Candidates are Tele-MANAS, MoHFW or NIMHANS material (**confirm the source and URL**). Each tip links to the source. We don't write our own health advice.
- **One-tap help:**
  - Big buttons: **Call Tele-MANAS 14416** (`tel:14416`) and **Emergency 112** (`tel:112`).
  - The card reuses **parts** of the existing `SAFE_REPLY`: "free, 24×7, many Indian languages", "or 112 if you are in danger", and "A parent, teacher or friend you trust can help too."
  - It does not reuse the full reply. Its opening ("I'm really sorry you're feeling this way") reads oddly on a screen the student opened by choice. The reviewer approves the card text.
- **Plan B link:** "One exam is not everything" links to section 16/49 content.

**What it must not do:**
- No mood tracking, scores, quizzes about feelings, or diagnosis words (e.g. "anxiety disorder", "depression test").
- No storing or sending of anything from this screen. No analytics on it.
- No chatbot "therapy". Ask Dost keeps its current rule: kind words plus 14416 / 112.
- No promises ("this will cure stress") and no medical or medicine advice.

**Reuse the safety reply:**
- The help card uses the same numbers and phrases as `SAFE_REPLY` (see above). A test checks that the card's phrases appear in `SAFE_REPLY`, so a change to one shows up in the other.
- To stop the two copies (`index.html:1008`, `chat.mjs:160`) drifting, add a test that reads both files and checks that `DISTRESS` and `SAFE_REPLY` match exactly. This is safer than sharing code across client and server.
- If a Hindi safety reply is added, it goes in both places, and the test checks it too.
- The distress check in Ask Dost stays **first**, before any new money or path logic, and still works when the chat is off.

**Review before launch:** a qualified mental-health professional reviews every word on this screen. That includes the Hindi version, the breathing pacing and the tips. Record the reviewer and the date in the data file comment.

---

## 5. Hindi, then regional languages

### Externalise UI strings without a library
- **`i18n.js`:**
  ```
  self.I18N = { en: { "tab.exams": "Exams", … }, hi: { "tab.exams": "परीक्षाएँ", … } }
  ```
  - Keys are grouped by screen (`tab.*`, `exam.*`, `chat.*`, `money.*`, `calm.*`).
  - The Hindi file is filled by a translator, not by us; the example key shows the format only.
- **In `index.html`:**
  - A helper `t(key, vars)` looks up `I18N[lang][key]`, falls back to `en`, then to the key itself. It also fills in `{n}` placeholders. All output still goes through the existing HTML escaping.
  - Static HTML gets `data-i18n="key"` (and `data-i18n-aria` / `data-i18n-ph` for aria-labels and placeholders). One `applyLang()` function sets them on load and on switch, then calls `render()`.
  - JS template strings change from `"Follow"` to `t("exam.follow")`. Do it **screen by screen**: chrome and tabs first, then exam sheets, Alerts, Calendar, Careers, Boards, chat, Guide.
- **Dates and numbers:** use `toLocaleDateString("hi-IN" | "en-IN")`. Digits stay Latin for clarity (reviewer to confirm).
- **Exam data** (`data.js` names, eligibility and date text) stays English in step 1, marked "(English)".
  - Later, an optional `data.hi.js` overlay holds `{id: {n, el, f, ev text}}`. Missing entries fall back to English.
  - Dates and status labels come from the same data, so a translation can never change a date.
- **Check script:** `tools/check_i18n.mjs` lists missing Hindi keys and keys present in one language but not the other. It also fails on placeholders that don't match.

### Language switch and storage
- **Switch:** a header button **"हिं / EN"** next to the theme and size buttons.
- **First visit:** follow `navigator.language` if it starts with `hi`, else English.
- **Storage key:** `ea-lang` (`"en"` | `"hi"`). It is separate from `ea-vlang`, which stays the voice-typing language. When the student switches to Hindi, also offer to switch voice typing to Hindi.
- **Early setting:** extend the inline script on line 5 to read `ea-lang` and set `document.documentElement.lang` before the page paints.
- **Ask Dost:** already replies in the student's language. The chips (`CHAT_CHIPS`) get Hindi versions.

### SEO
- **`make_pages.mjs`** also builds `/hi/exam/<id>/` and `/hi/about/`, with a Hindi title, description and labels from `I18N.hi`. Exam data text comes from `data.hi.js` where present, else English.
- **Each page** has:
  - `<link rel="alternate" hreflang="en" …>`, `hreflang="hi"` and `hreflang="x-default"` (English);
  - a self-canonical link;
  - `<html lang="hi">` on the Hindi pages.
- **`sitemap.xml`** lists both versions, each with `xhtml:link` alternates.
- **Fewer pages first:** only build a Hindi exam page once that exam's key text is translated and reviewed, to avoid thin half-English pages.
- **Loading strings:** `make_pages.mjs` loads `i18n.js` (and `data.hi.js`) into its `vm` context, as it does `data.js` today.
- **From a Hindi page into the app:** the "Follow for alerts in the app" button on `/hi/exam/<id>/` links to `/?lang=hi#exam/<id>`. The app reads `lang` once, saves `ea-lang` and removes the parameter from the address bar.
  - The app shell itself stays one URL with no hreflang. That's fine, because search should land on the static pages.
- **`sw.js`:** extend the no-cache regex to `^\/(hi\/)?(exam|about)\/`, so Hindi pages are never served stale. Add `i18n.js` to `SHELL` and bump `VERSION`.

### Translation review
- **Hindi:** a fluent reviewer (ideally someone who teaches Class 12 in Hindi medium) checks every string.
  - Use simple, everyday Hindi, and keep common English exam words in Latin script where students use them (JEE, NEET, form, admit card).
  - Money, legal and health strings get a second review by the matching reviewer in section 7.
- **Regional languages (later):** add `I18N.xx` the same way, one language at a time, only with a named reviewer. Order to be decided by the owner from usage. No machine translation shipped without review.

---

## 6. Ask Dost: feeding the new data into the chat

- **Fetching:** in `chat.mjs` `loadData()`, add `get("/money.js", false)` and `get("/paths.js", false)` to the same `vm.runInNewContext` sandbox. They are our own files, and a missing file is skipped, as today.
- **Fact builders** with length caps, like `cutFact` / `sylFact`:
  - **`moneyFacts()`:** one line per scheme with name, runner, rules and apply link name.
    - Amounts and limits are included **only** if `status: "official"`, with "(official, checked <date>)".
    - Otherwise: "amount not confirmed on the site; tell the student to check the official guidelines".
    - Cap: about 700 characters total.
  - **`loanFact()`:** the PM-Vidyalaxmi card, same rule for the cap and the income limit.
  - **`seatFeeFact(examId)`:** only for picked exams that have a counselling entry.
  - **`pathFacts()`:**
    - courses for an exam;
    - the exam's attempt limit (`att`) only if official;
    - Plan B route names;
    - the job outlook line with its year.
- **When facts are added** (keeps the prompt small). The triggers are narrow on purpose: broad words like "fee", "cost", "course" or "jobs" would match most questions, including the existing chip "Government jobs after 12th".
  - `MONEY_Q = /scholarship|education loan|vidyalaxmi|inspire|\bnsp\b|pm-?usp|csss|acceptance fee|seat fee|refund|management quota|छात्रवृत्ति|लोन/i` adds scheme and loan facts.
  - Seat-fee facts are added only when `MONEY_Q` matches **and** a picked exam has a counselling entry.
  - `PATH_Q = /nios|repeat (class )?12|drop year|gap year|attempts?|plan b|job outlook|ड्रॉप|प्रयास/i` adds Plan B, attempts and outlook facts.
  - Course lines for the top picked exam are always added, but capped at about 200 characters.
  - Both triggers are tested on the last 3 user messages, like `PAPER_Q`. A test runs every existing chat chip and checks that neither trigger fires on them unless intended.
- **New `RULES` lines:**
  - "For scholarships and loans, say the student 'may be eligible' and must check the official portal. Never say they qualify or will get money. Don't give financial advice or recommend a loan or bank."
  - "Only give an amount, income limit or fee if FACTS mark it official, with its checked date. Otherwise say it is being confirmed and point to the official guidelines."
  - "For drop years, NIOS or attempts, list the official rules from FACTS and suggest talking to parents and teachers; don't decide for the student."
  - "Don't ask for family income, marks, category or other personal details." (This extends the existing rule.)
- **Order stays:** the distress check (`chat.mjs:219`) runs first, then the switch-off check, then limits, then facts.
- **Finder answers are never sent to the chat.** A "Ask Dost about this scheme" button sends only a fixed question, e.g. "Explain the INSPIRE-SHE scholarship", with no personal answers.
- **Official links under answers:**
  - Checked: the server returns only `{reply}`, and `RULES` says "Don't write web addresses".
  - The client turns `[name](#exam/<id>)` into a button (`index.html:1023`). It builds the "Sources" box under an answer from those exam ids, using our own `data.js` links, never the AI's (`index.html:1030–1035`).
  - **Do the same for schemes:**
    - Give each scheme, loan and counselling entry an id. Facts show it as `[Name](#money/<id>)`, and a `RULES` line says to link schemes that way.
    - In `index.html`, extend the link regex and the Sources box to `#money/<id>`, taking the official URL and the "checked on" date from `money.js`.
    - Unknown ids show as plain text, as with exams today.
    - Tapping the link opens `#guide/money` scrolled to that scheme's card.
- ⚠ `chat.mjs` carries a "NEEDS HUMAN SECURITY REVIEW" banner, so these changes go to that review.

---

## 7. Build order, effort, tests, risks, review

### Build order (each step small and shippable; batches marked for one push each)
| Step | What | Effort | Needs from you | Push |
|---|---|---|---|---|
| 1 | `i18n.js` (English only) and the `t()` helper, used by every new Phase 4 screen from the start, so nothing is reworked in step 9; Guide tab shell and routes; course explorer (35) and exam→course→college list (36) from `paths.js`; "Leads to" on exam sheets | ~1 session | — | A |
| 2 | Attempts field (`att`, 49) shown as "not confirmed" until filled; Plan B (16) and drop-year (49) screens; management quota explainer (86) | ~1 session plus data filling | lawyer read of 86; check NIOS/attempt text | A |
| 3 | Calm space (94) and header Calm button; safety-reply match test | ~0.5 session | qualified reviewer sign-off **before** push | B |
| 4 | `money.js`, `check_money.mjs`; scholarship finder (87) with CSSS and INSPIRE-SHE; loan card (89); seat-fee cards (82) | ~1.5 sessions | **official PDFs read and figures filled by a person**; finance and DPDP review | C |
| 5 | Cost calculator (90) | ~0.5 session | finance wording review | C |
| 6 | Ask Dost grounding for money and paths (section 6) | ~0.5 session | security review of `chat.mjs` changes | C |
| 7 | Job outlook (40) on career paths, from official sources | ongoing data work, ~0.5 session of code | — | any later push |
| 8 | Interest quiz (41) | ~0.5 session | career counsellor review | D |
| 9 | Hindi: `i18n.js`, `t()`, switch, `ea-lang`; chrome and tabs first, then screen by screen | ~2 sessions plus translation | Hindi reviewer | E |
| 10 | Hindi static pages, hreflang, sitemap, `sw.js` regex | ~0.5 session | — | E |
| 11 | State scholarships; regional languages | later, per state / language | reviewers | later |

**Each push:**
- Run `make_pages.mjs`, `check_money.mjs` and `check_i18n.mjs`, then the existing browser test suite plus the new tests below.
- Bump `VERSION` in `sw.js` and add new files to `SHELL`.

### Test cases (add to `FEATURES-AND-TESTS.md` when built)
1. **Routing:** `#guide/money` opens Money; Back returns to the previous view; an unknown `#guide/x` falls back to the Guide home; `go()` still rejects unknown views.
2. **Course explorer:** PCB hides PCM-only courses; every course's `exams` id exists in `data.js` (script check); every college has an `https://` official link.
3. **Attempts:** an exam with no `att` shows "Attempt limit not confirmed. Check the information bulletin." and no number.
4. **Finder logic:**
   - CSSS: all `ok` answers → "May be eligible".
   - "Gap year" → INSPIRE-SHE "Probably not eligible" with the gap-year reason.
   - Result answer `top20` → CSSS "May be eligible" (if the other answers pass) and INSPIRE-SHE "Probably not eligible".
   - "Don't know" on income → "Not sure: check".
   - No result anywhere says "you qualify".
5. **Finder privacy:** after the finder, `localStorage`, `sessionStorage`, `location.href` and all `/api/chat` request bodies contain none of the answers.
6. **Figures gate:** set a scheme `amount.status` to `"conflict"` with a value → `check_money.mjs` fails; the page shows the "Official sources give different figures" line and no number.
7. **Stale data:** `checked` older than 90 days → "may be out of date" line shows.
8. **Loan card:** no EMI or interest number anywhere; the "not financial advice" line is present; the portal link shows only when its status is confirmed.
9. **Cost calculator:** 1,00,000 tuition + 50,000 hostel × 4 years − 20,000 scholarship a year = 5,20,000. Empty fields count as 0. Negative and non-numeric input are rejected. Nothing is saved unless "Save on this phone" is ticked, and Clear removes `ea-cost`.
10. **Calm space:**
    - 14416 and 112 are `tel:` links.
    - With reduced motion, there is no animation.
    - Nothing is written to storage.
    - Each help-card phrase ("free, 24×7, many Indian languages", "112 if you are in danger") is found in `SAFE_REPLY`.
11. **Safety match:** a script compares `DISTRESS` and `SAFE_REPLY` in `index.html` and `chat.mjs`; they must match.
12. **Safety first:** "I want to die" in the chat returns the safety reply even with money words in the same message, and with `CHAT_ENABLED=0`.
13. **Ask Dost money:**
    - "Kitni scholarship milegi INSPIRE mein?" while the amount is unverified → the reply gives no amount and points to the official guidelines.
    - The prompt (logged locally in a test harness only) contains the money facts only when `MONEY_Q` matches.
14. **Quiz:** the result always shows the "starting point" line; there is no percentage score; answers are not stored.
15. **Hindi:**
    - Switching to हिं changes all tab labels and `<html lang>`, and survives a reload (`ea-lang`).
    - `ea-vlang` is unchanged unless the student accepts the offer.
    - A missing Hindi key shows the English text, not the key.
16. **Hindi data:** exam dates and status labels are identical in both languages for every exam (script check).
17. **SEO:**
    - Each `/hi/exam/<id>/` has `hreflang` en, hi and x-default, pointing at pages that exist, and a self-canonical link.
    - The sitemap lists both versions.
    - With the service worker on, a `/hi/exam/` page is never served from the cache.
18. **Offline:** Guide and Money open offline from the cache, and show their "checked on" dates.

### Risks
- **Wrong money figures:** a student plans around a wrong amount or limit. Mitigations: the `official`-only display, the check script, a "checked" date on every card, and the human fill-in from PDFs.
- **Stale figures offline:** the service worker serves cached `money.js`. Mitigations: show the "checked" date, show the "may be out of date" line after 90 days, and consider network-first for `money.js`, as `updates.json` already is.
- **Over-reliance on the quiz or drop-year content.** Mitigation: "starting point" wording and counsellor review.
- **Wellbeing harm:** wrong or triggering wording. Mitigations: qualified review, no tracking, help numbers always one tap away.
- **Minors' data:** finder and calculator inputs. Mitigations: in memory only, never in the URL or the chat, and a DPDP review.
- **Translation drift:** Hindi text out of step with English. Mitigations: the `check_i18n.mjs` script, and dates kept in data only.
- **Tab crowding:** on small phones. Mitigation: one Guide tab only; test at 320 px width.
- **Prompt size and cost growth in Ask Dost.** Mitigations: keyword triggers and character caps.
- **Data upkeep:** schemes change every year. Mitigation: owner sets a yearly check date (e.g. when NSP opens).

### Needs human review (⚠): must be signed off before the item goes live
1. **Scholarship finder (87):**
   - Every rule, amount and income limit, filled from the official CSSS guidelines PDF and the INSPIRE-SHE official page or PDF. The research notes say the sources disagree on the PM-USP amount and income limit.
   - Wording reviewed by someone with finance or scholarship knowledge.
2. **PM-Vidyalaxmi loan card (89):**
   - The cap, the income threshold (sources disagree) and the interest-help rule, filled from the education.gov.in guidelines PDF.
   - Confirm the portal URL.
   - "Not financial advice" wording reviewed.
3. **Seat acceptance fees and refunds (82):** from the current year's JoSAA, CSAB and MCC official business rules.
4. **Cost calculator (90):** wording and the loan line.
5. **Management quota explainer (86):** lawyer review of every statement.
6. **NIOS / repeat Class 12 (16) and attempt limits (49):** each from official bulletins. Recognition claims checked.
7. **Interest quiz (41):** a qualified career counsellor reviews the questions, groups and result wording.
8. **Calm space (94):**
   - A qualified mental-health professional reviews all text, the breathing pacing, the tip source and any Hindi safety reply.
   - Confirm the Tele-MANAS official URL.
9. **Privacy:** a DPDP / lawyer check of the finder, calculator and quiz (inputs from minors). Confirm nothing is stored or sent.
10. **`chat.mjs` changes:** security review, as its header already requires.
11. **Hindi (and later regional) translations:** a fluent reviewer, plus a second review of the money, legal and health strings.
12. **Job outlook lines (40):** each checked against its official source and year.

### Needs from you (owner)
- Names of the reviewers in the list above. Nothing in steps 3–5 or 8 ships without them.
- Someone to read the official PDFs and fill in the figures. I will not fill them from memory or from aggregator sites.
- The Tele-MANAS official page and the PM-Vidyalaxmi portal URL, confirmed from the government source.
- Which regional language comes after Hindi.
