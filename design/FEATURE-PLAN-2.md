# Plan: build feature ideas 101–200

Written 11 Dec 2026, from [FEATURE-IDEAS-2.md](FEATURE-IDEAS-2.md). Every idea number appears in exactly one phase below.

## How every feature is built (applies to all phases)

**Where it lives**
- New features are modules in `exam-app/pwa/mods/`, added with `DD.section(where, def)` (where = guide, study, sheet or examsTop).
- `index.html` changes only for app-wide settings: Lite mode, easy reading, big buttons, profiles and the search help reply.

**Facts**
- Every date, fee, number or rule is a fact `{v, st, src, ck}` from an official page.
- `check_facts.mjs` must pass.
- No figure goes in from a news report alone: it waits as `"e"` (Expected) or stays out.

**Personal data**
- Anything the student types (names, numbers, application numbers, scores, expenses) is off by default and saved only on the phone under `ea-*` keys.
- It is covered by "Clear my data" and never sent anywhere.
- Passwords and OTPs are never stored.

**Review gate**
- Ideas marked *Needs review* ship behind a flag (`?flags=…`), like today's calm and money tools.
- Each one is switched on only after a named reviewer signs off:
  - mental health: a counsellor or psychologist
  - law and money: a lawyer or CA
  - safety and fraud: someone who knows the official reporting routes
  - translation: a fluent reviewer

**Tests for every feature**
- A Node test (`tools/test_<module>.mjs`).
- Cases added to browser suite A or B.
- Then the five skill suites, a11y at 320 px in 3 themes, `check_seo`, `check_links` and `check_facts`.
- Bump the version in `sw.js` once per release.

**Release**
- One push per phase, to save Netlify credits.
- Nothing is pushed without your yes.

## Phase 0: shared building blocks (do first)

Most of the 100 ideas are small screens built from the same few parts. Building these once makes the 82 small (S) ideas quick.

| Block | What it is | Used by |
|---|---|---|
| F1 Tick-list card | A titled checklist with saved ticks, a reset button and an optional "print" button | 101, 104, 125, 127, 134, 135, 147, 172, 175, 193, 194, 197, 199 and more |
| F2 My-data store | Opt-in fields saved on the phone, shown with an "on this phone only" note, cleared with "Clear my data" | 112, 115, 116, 117, 128, 131, 144, 145, 198 |
| F3 Exam fact fields | New per-exam fields in data.js: helpdesk, dress and banned items, reporting time, paper languages, result link, answer-key challenge fee and refund rule, official domains, Hindi paper available | 101, 119, 121, 143, 156, 163, 177 |
| F4 Print layout | One A4 print stylesheet and a "Print / save as PDF" button | 103, 147, 169, 170, 180, 181 |
| F5 Calendar tools | Several alarms per event, single dated reminders, and a static `.ics` feed per exam built by `make_pages.mjs` | 107, 124, 126, 152, 174 |
| F6 Gate and review log | A flag per reviewed feature plus `design/REVIEW-LOG.md` (who checked what, and when) | every *Needs review* idea |

**Data research track.** Filling F3 for 88 exams from each official bulletin is the biggest single job. It runs alongside the phases, exam by exam, starting with the 20 most-followed exams. Each value is a fact with its source.

## Phases

Ideas in the Top 15 are marked ★ and come first within their phase. Effort: S = small, M = medium, L = large. R = *Needs review*.

### Phase 1: Safety and fraud (10)

| # | Feature | Effort | Where | R |
|---|---|---|---|---|
| 120 ★ | "Is this message real?" check (on the phone; never says "safe") | M | new `mods/scamcheck.js` | R |
| 121 ★ | Official-link checker (uses F3 official domains) | S | `scamcheck.js` | R |
| 149 ★ | Fake-university search offline (UGC list with its date) | S | new `mods/fakeuni-data.js` plus a Guide section | R |
| 139 ★ | Spam admission calls: what to do | S | new `mods/safety.js` guide | R |
| 122 | Where to report a scam | S | `safety.js` | R |
| 123 | Scholarship and loan scam warning | S | `safety.js` | R |
| 176 | Fraud warning for parents | S | `safety.js` | R |
| 195 | Part-time work: safe or scam | S | `safety.js` | R |
| 136 | Official-only mode in rumour weeks (a "no official notice yet" line from updates.json) | S | `exam-tools.js` (exam sheet) | |
| 140 | Help reply in the search box (reuses Ask Dost's safety words and reply) | S | `index.html` search | R |

### Phase 2: Results and admission (13)

| # | Feature | Effort | Where | R |
|---|---|---|---|---|
| 153 ★ | Plan B with forms open today | S | extend "If not this…" in `paths-guide.js` | R |
| 129 ★ | Result-day plan card (opens a few days before a followed result) | S | `today.js` plus `calm.js` | R |
| 144 ★ | Counselling status tracker (F2) | S | new `mods/admission.js` | R |
| 145 ★ | Choice-list builder (add colleges from the predictor; copy as text) | M | `admission.js` | R |
| 106 ★ | Score yourself from the response sheet | M | new `mods/score.js` | |
| 177 ★ | Answer-key challenge cost (uses F3 fee and refund rule; questions from 106) | S | `score.js` | R |
| 124 ★ | Admission-cancellation refund card and reminder (F5) | S | `admission.js` | R |
| 146 | Freeze, float or slide: step by step | S | `admission.js` | |
| 147 | Reporting-day pack (F1 + F4) | S | `admission.js` | |
| 148 | Leaving one seat for another | S | `admission.js` | R |
| 152 | Spot and extra rounds alert (F5) | S | `admission.js` plus data | |
| 150 | Compartment and entrance eligibility | S | `eligibility.js` | R |
| 154 | Second-chance exam calendar (supplementary, improvement, NIOS ODE) | S | `guide-boards.js` | R |

### Phase 3: Exam day (10)

| # | Feature | Effort | Where | R |
|---|---|---|---|---|
| 101 ★ | Exam-day kit for each entrance exam (F1 + F3) | S | new `mods/examday.js` | |
| 104 | Admit-card checker (F1) | S | `examday.js` | |
| 105 | My-shift countdown | S | `examday.js` plus the countdown | |
| 107 | Night-before alarms (F5) | S | `examday.js` | |
| 119 | Official helpdesk card (F3) | S | exam sheet | |
| 143 | Result-day links for entrance exams (F3) | S | exam sheet | |
| 108 | Percentile explainer (the exam body's own formula) | S | `examday.js` | |
| 103 | OMR practice sheet (F4) | S | `examday.js` | |
| 135 | Safe travel to the exam (F1) | S | `examday.js` | R |
| 102 | Exam-centre trip planner (leave-by time, "open in maps" link; nothing sent) | M | `examday.js` | R |

### Phase 4: Study tools (7)

| # | Feature | Effort | Where | R |
|---|---|---|---|---|
| 109 | Mistake notebook (saved from practice and mocks) | S | `practice.js`, `mock.js` | |
| 110 | Spaced revision nudges | S | `planner.js` | |
| 111 | Own flashcards (offline) | S | new `mods/cards.js` | |
| 142 | Pressure-free planner check | S | `planner.js` | R |
| 113 | Low-energy study list | S | `planner.js` | R |
| 112 | Attempt history for repeaters (F2) | S | `predictor.js` | R |
| 151 | Drop-year month plan with attempts left | M | `planner.js` | R |

### Phase 5: Forms and money (9)

| # | Feature | Effort | Where | R |
|---|---|---|---|---|
| 116 | Application numbers list (F2; never passwords) | S | new `mods/myforms.js` | R |
| 115 | "Same on every form" card (F2) | S | `myforms.js` | R |
| 117 | Payment proof tracker (F2) | S | `myforms.js` | R |
| 114 | Practice form (dummy fields; nothing saved or sent) | M | `myforms.js` | |
| 118 | Fees month by month | S | `money.js` | R |
| 126 | Certificate renewal reminders (F5) | S | `docs.js` (doc-validity) | R |
| 127 | Bank-account readiness for scholarships (F1) | S | `money.js` | R |
| 128 | First-year money diary (F2) | S | `money.js` | R |
| 125 | Coaching "before you pay" checklist (F1) | S | `money.js` | R |

### Phase 6: Wellbeing and rights (10): all need a counsellor or lawyer review

| # | Feature | Effort | Where | R |
|---|---|---|---|---|
| 133 ★ | Anti-ragging quick help, plus a first-weeks reminder | S | `safety.js` | R |
| 130 | Manodarpan beside Tele-MANAS | S | `calm.js` and the chat safety reply | R |
| 131 | My trusted people (F2) | S | `calm.js` | R |
| 179 | Talking about results: parent card | S | `calm.js` | R |
| 137 | Talking to parents: starter lines | S | `calm.js` | R |
| 132 | Know your rights at coaching (Supreme Court 2025 guidelines) | S | `safety.js` | R |
| 134 | Safe-stay checklist for hostels and PGs (F1) | S | `safety.js` | R |
| 138 | Online safety basics | S | `safety.js` | R |
| 184 | Help contacts for schools | S | `safety.js` | R |
| 141 | Disability support guide plus a fact row for each exam (F3) | M | `docs.js` plus data | R |

### Phase 7: Language, access and low data (14)

| # | Feature | Effort | Where | R |
|---|---|---|---|---|
| 164 ★ | Lite mode (no images, animations or web fonts) | M | `index.html` setting | |
| 156 ★ | "Exams in my language" filter (F3 paper languages) | M | Exams filter | |
| 163 | Hindi tag on past papers | S | papers data | |
| 155 | Bilingual term list (tap a word) | S | new `mods/glossary.js` | R |
| 158 | Read-aloud on guide pages (reuses Ask Dost's voice) | S | Guide | |
| 160 | Easy-reading option | S | `index.html` setting | |
| 161 | Plain-words summary at the top of each guide | S | every guide module | |
| 162 | Big-button home mode | S | `index.html` setting | |
| 167 | Size shown on big PDF links (sizes recorded by `check_links.mjs`) | S | `tools/` plus data | |
| 166 | Storage meter with "clear old papers" | S | Settings plus `sw.js` | |
| 165 | Choose what to keep offline | M | `sw.js` plus Settings | |
| 172 | Public computer checklist (F1) | S | `docs.js` | |
| 159 | Screen-reader pass with TalkBack on a real phone | M | manual test, then fixes | |
| 157 | First 2–3 regional languages for the top 10 screens (picked from 156's data) | L | i18n via the existing `T()` | R |

### Phase 8: Parents, schools and sharing (13)

| # | Feature | Effort | Where | R |
|---|---|---|---|---|
| 174 ★ | Calendar subscription per exam (static `/exam/<id>/dates.ics`, built by `make_pages.mjs`) | M | `tools/make_pages.mjs` | |
| 168 | Short text summary for basic phones (share button) | S | Alerts | |
| 169 | Printable wall calendar (F4) | S | Calendar | |
| 170 | Printable weekly planner (F4) | S | `planner.js` | |
| 173 | Month-by-month guide for parents (Hindi and English) | S | new `mods/parents.js` | |
| 175 | Counselling week checklist for parents (F1) | S | `parents.js` | R |
| 178 | Attendance warning for parents (CBSE 75% rule) | S | `parents.js` | R |
| 180 | Classroom notice-board poster with QR (F4) | S | new `mods/school.js` | |
| 181 | Counsellor's one-pager (F4) | S | `school.js` | |
| 183 | Share school dates by QR (no server) | S | `school.js`, reusing the QR code already there | |
| 182 | Career-day slides offline (from paths data) | M | `school.js` | |
| 185 | Countdown widget for school websites | M | static `/widget/` page built by `make_pages.mjs` | |
| 171 | Shared-phone profiles (2–3 siblings, no login) | M | `index.html` storage layer | R |

### Phase 9: Careers and life after 12th (14)

| # | Feature | Effort | Where | R |
|---|---|---|---|---|
| 188 | Creative and sports paths | S | `paths.js` data | |
| 189 | Free official courses linked to each career | S | Careers tab | |
| 190 | Job difficulty line on each career (official PLFS only) | S | Careers tab | R |
| 186 | Apprenticeship explainer (official portals only) | M | `paths.js` | R |
| 187 | Government internship schemes | S | `paths.js` | R |
| 191 | Add a subject through NIOS | S | `paths.js` (paths-nios) | R |
| 192 | APAAR and credits explained | S | `docs.js` | R |
| 193 | First-semester survival list (F1) | S | new `mods/college.js` | |
| 199 | Moving-city first week (F1) | S | `college.js` | R |
| 194 | Turning-18 admin list (F1) | S | `college.js` | R |
| 196 | Digital skills mini-lessons | M | `college.js` | |
| 197 | Email-ready checklist (F1) | S | `docs.js` | |
| 198 | Year in review (F2) | S | Alerts | R |
| 200 | Class 12 month by month (from the app's own guides) | S | Guide | |

Count: 10 + 13 + 10 + 7 + 9 + 10 + 14 + 13 + 14 = **100**.

## Size and order

- **Mix:** 82 small, 17 medium and 1 large idea.
- **Rough build time:** about 80 working days for one developer, plus Phase 0 (about 5 days). Small is about ½ day, medium about 2 days, large about 6 days. This is a guess, not a measurement.
- **Not in that number:** the F3 data research for 88 exams and the review time.
- **Order:** Phases 1–3 hold 12 of the Top 15 and use data the app already has, so they come first. The other three Top 15 items (164, 156 and 174) lead Phases 7 and 8, and can be pulled forward on their own.
- **Without reviewers:** the 55 *Needs review* ideas can be built and tested, but stay off until reviewed.

## Decisions needed from you

1. **Reviewers.** Who will check mental-health wording (Phases 2 and 6), and who will check the legal and money items? Without them, 55 ideas stay switched off.
2. **School widget (185).** `_headers` now sends `X-Frame-Options: SAMEORIGIN`, which blocks other sites from framing the app. The widget needs its own path with a different header, or a script embed. Choose before Phase 8.
3. **Regional languages (157).** Pick them after 156's data is in, and find a translator for each.
4. **Shared-phone profiles (171).** This changes how all saved data is stored. Decide whether to build it, or drop it in favour of "Year in review" export.
5. **Release rhythm.** One push per phase (9 deploys), or bundle two phases per push.

## Risks

- **Fact accuracy.** Several facts disagree between sources: the challenge-fee refund, whether APAAR is compulsory, the fake-university count and the coaching age rule. Each idea built on one of these waits for the current official notice.
- **No false reassurance.** The scam check (120) and link checker (121) must never say "safe". They should only say "red flags found" or "not on our official list".
- **Storage growth.** Many features save data on the phone. "Clear my data" and the storage meter (166) must cover every new key, and a test should check this.
