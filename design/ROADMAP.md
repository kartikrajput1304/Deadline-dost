# Deadline Dost roadmap: 4 phases, 100 student needs

Written 9 Dec 2026, combining four phase plans that four agents wrote in parallel. Nothing in the app has changed yet.

| Phase | Plan | Items | What it adds |
|---|---|---|---|
| 1. Content and dates | [PHASE-1-PLAN.md](PHASE-1-PLAN.md) | 43 | About 25 guides in 6 groups; "📝 Before you apply" on each exam; 6 new date kinds (correction window, admit card, answer key, result, re-check, supplementary exam); documents checklist; My school dates; Integrated filter; Plan B line |
| 2. Tools on the phone | [PHASE-2-PLAN.md](PHASE-2-PLAN.md) | 13 | Planner and Today card, chapter ticks (one tick counts across board and entrance papers), focus timer, study days, eligibility filter, fees and fee total, clash warning, parent summary, photo and signature checker (canvas, nothing uploaded) |
| 3. Data-heavy | [PHASE-3-PLAN.md](PHASE-3-PLAN.md) | 20 | Practice by chapter across exams, syllabus overlap, CBSE paper dates, CISCE and state boards, counselling round calendar, scholarship dates, timed mocks (official keys only), college predictor and compare, free coaching, ITI, study abroad |
| 4. Money, guidance, reach | [PHASE-4-PLAN.md](PHASE-4-PLAN.md) | 13 | Course explorer, exam → course map, scholarship finder, loan explainer, cost calculator, seat fee and management-quota explainers, NIOS and drop-year help, interest quiz, Calm space, Hindi site |

The background research is in [STUDENT-NEEDS-AND-FEATURE-IDEAS.md](STUDENT-NEEDS-AND-FEATURE-IDEAS.md).

---

## Where the four plans clash, and what I suggest

1. **Too many new tabs.** Phase 1 wants a "Guides" tab, Phase 2 a "Plan" tab, and Phase 4 a "Guide" tab. The app has 5 tabs today (Exams, Calendar, Alerts, Careers, Boards), and 8 would not fit on a phone.
   **Suggest:** at most one new tab.
   - Merge Phase 1 Guides and Phase 4 Guide into one **🧭 Guide** tab (guides, documents, money, paths, Plan B, Calm).
   - Rename **Boards → Study** and put Phase 2's planner, Today card, ticks and timer there, since that tab already holds subjects and syllabus.
   - That gives 6 tabs. Test it on a 320 px screen.
2. **Three different "sure-ness" labels.** Phases 1 and 2 use the app's own `o / r / e` codes (Official / Reported / Expected). Phase 4 invented `official / unverified / conflict`.
   **Suggest:** one shape for every changeable figure, in every new file: `{ v, st: "o"|"r"|"e", src, ck }`. Add `"c"` for conflicting sources, and never show a figure as a number unless `st` is `"o"`. Phase 4's `check_money.mjs` idea becomes one shared `check_facts.mjs` that every new data file must pass.
3. **The same fact in two places.** Phase 2 keeps exam fees in `facts.js`, and Phase 4's cost calculator needs fees too.
   **Suggest:** fees, photo specs, marking and eligibility live only in `facts.js`. `money.js` keeps only scholarships, loans and refund rules, and reads fees from `facts.js`.
4. **New date kinds are changed twice.** Phase 1 adds 6 kinds, and Phase 3 adds a non-exam type for counselling rounds and scholarships. Both need the same changes to `kindLabel`, the sort order and Ask Dost's label list (`chat.mjs:42`).
   **Suggest:** do all of these in one change, as the first build step.
5. **Hindi rework.** Phase 4 builds a small `t()` helper for strings.
   **Suggest:** build that helper at the very start, so Phases 1–3 write their new screens through it and nothing gets translated twice.
6. **Ask Dost (`netlify/functions/chat.mjs`) is changed by Phases 1, 3 and 4.**
   **Suggest:** bundle these into one change with one security review, as company policy requires for server code.
7. **Docs out of date.** `FEATURES-AND-TESTS.md` still says 62 exams, but `data.js` now has 88.

---

## Build order across phases

Each step can ship on its own. Pushes are bundled to save Netlify credits.

| Push | Steps | From |
|---|---|---|
| **A: Foundations** | `t()` helper; one fact shape and `check_facts.mjs`; all new date kinds plus the `kindLabel` and `chat.mjs` labels; Guide tab shell; Boards → Study rename | P1 s1, P4 s1, P2, P3 |
| **B: Quick wins** | Before-you-apply section; form mistakes; documents checklist; Plan B line; Integrated filter; chapter ticks; focus timer; clash warning; practice by chapter across exams; syllabus overlap | P1, P2, P3 |
| **C: Study tools** | Planner and Today card; study days; marking and weightage; photo checker in "type your limits" mode; CBSE paper dates; counselling round calendar | P2, P3 |
| **D: Guides and money** | Remaining guides; course explorer and exam → course map; scholarship finder (with figures blank until checked); loan explainer; cost calculator; parent summary; eligibility filter | P1, P4, P2 |
| **E: Big data, after review** | Mock tests (official keys only); college predictor and compare; CISCE and state boards; Calm space; Hindi pages | P3, P4 |

Pushes A–C need little new research. D needs figures filled from official PDFs by a person. E needs the decisions below and sign-off from reviewers.

---

## Decisions only you can make

1. ~~**Predictors and mock tests:** keep them, or drop them?~~ **Decided 9 Dec 2026: keep them.** They go in Push E, with Phase 3's strict rules:
   - The predictor shows only past closing ranks, with their year and round. It gives no chance %, no "safe", and no marks-to-rank guess, and it runs on the phone only.
   - Mocks are scored only against official answer keys, and question text is never copied.
   - Both still need the human review listed below.
   - This replaces the "don't add predictors or mock tests" line in the earlier website plan. Forums are still out.
2. **Tabs:** one new Guide tab plus Boards → Study, as suggested above, or something else?
3. **Dates not yet checked:** show them as undated placeholders, or leave them out until checked? (Phase 1, Q2)
4. **Top countdown:** should the "Next deadline" countdown skip admit-card and result dates? (Phase 1, Q3)
5. **People:**
   - Who fills scholarship, loan and fee figures from the official PDFs?
   - Who reviews the Calm space? (It must be someone qualified in mental health.)
   - Who reviews the Hindi?
6. **Next language** after Hindi.
7. **Which exams to research first** for photo specs and fees. (Suggest: JEE Main, NEET, CUET, NDA, CLAT.)

## Needs human review before going live (from all 4 plans)
- **Money:** every fee, scholarship, loan and refund figure; the cost calculator; fee waivers; the management-quota wording.
- **Health:** the Calm space, the study-days wording, and the interest quiz.
- **Legal and rights:** whether official papers may be reused for mocks; formula sheets; the predictor's wording and its privacy (rank, category and state stay on the phone).
- **Personal data:** date of birth or category saved on the phone (off by default), and the "My school dates" storage note on the About page.
- **Server:** every `chat.mjs` change.
- **Content:** NIOS, drop-year, compartment and improvement guides (board rules differ and change).
