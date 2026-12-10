# Adding a board subject to the Boards tab

Physics (Dec 2026) is the worked example: `physics/meta.json`, `physics/questions.tsv`, `physics/ANALYSIS.md`.

## 1. Research (one run per subject, about 4 agents)
- **Download** every official CBSE Class 12 paper for the subject, for the last 5 years, from cbse.gov.in. Include main and compartment papers, the marking schemes, and the visually impaired papers. Use only the official question-paper and marking-scheme pages; no third-party sites.
- **Tabulate** set 1 of every series, one row per question, into `questions.tsv` with **exactly these columns**:
  `year exam paper_code source q_no section marks type chapter concept gist nature choice or_chapter or_concept flag`
  - `exam`: `main` or `compartment`.
  - `type`: `MCQ`, `AR`, `VSA`, `SA`, `LA` or `CASE`.
  - `chapter`: the NCERT chapter number; use 0 if it can't be placed, and say why in `flag`.
  - `gist`: a short summary **in your own words**. Never copy the full question.
  - `nature`: `numerical`, `derivation`, `conceptual`, `diagram/graph` or `recall`.
  - `choice`: `Y` when the question has an OR alternative.
- **Check sums:** each main paper's marks must add up to the printed maximum, and its row count must equal the printed number of questions.
- **Write `ANALYSIS.md`,** the human-readable report. Keep it as the research record.

## 2. meta.json
- **Copy `physics/meta.json` and change:**
  - `id`, `name` and `code`;
  - `units` (with their chapters) and `groups` (official unit marks from the cbseacademic.nic.in syllabus PDF; link it in `syllabus`);
  - `chapters`, `years` (the max marks per year, with a note for odd years), and `files` (the official zip links for each year).
- **`families`:** regex rules that group `concept` labels into topics. The first match wins; anything unmatched becomes its own topic.
- **Check every link opens.** Never guess a URL.

## 3. Build and check
```
node exam-app/tools/make_boards.mjs <id>
```
- **What it checks:** columns, years, types, chapters, empty gists, marks totals per paper, and that the official links are https cbse.gov.in. It writes nothing if any check fails.
- **Then:** spot-check 10 random rows against the PDFs by hand.

## 4. Switch it on
- In `pwa/index.html`, `BOARD_SUBJECTS`: add `1` as the third value for the subject, so it reads `["chemistry", "Chemistry", 1]`.
- Bump `VERSION` in `pwa/sw.js`, run the test suite, and push one batch per deploy.
