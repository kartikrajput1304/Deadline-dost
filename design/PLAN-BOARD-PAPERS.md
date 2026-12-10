# Plan: Class 12 board-paper prep, one subject at a time (Dec 2026)

## Where we start
- Physics is done and sits in `Downloads\physics question papers`:
  - 201 official CBSE PDFs from 2022–26 (462 MB);
  - `ANALYSIS.md`;
  - `data/questions.tsv`, 910 tabulated questions with year, paper code, section, marks, type, chapter, concept, gist, nature and OR choice.
- The other subjects will follow, a few at a time.

## Main idea: one recipe for every subject
Every subject gets the **same files in the same format**, so adding a subject means rerunning the recipe and filling in the data, never writing new code.

```
exam-app/research/boards/<subject>/
  meta.json        subject code, official syllabus units + marks, chapter list (id, name, unit), paper list with
                   official question-paper and marking-scheme URLs on cbse.gov.in
  questions.tsv    same columns as Physics today, one row per question
  ANALYSIS.md      the human-readable report (kept as the research record)
```
- `tools/make_boards.mjs` turns those into `pwa/boards/<subject>.js`, which loads only when a student opens that subject.
- The same script builds the SEO pages.
- A **validator** must pass before a subject goes live:
  - each paper's marks add up to the total (70 for theory);
  - every chapter id exists in `meta.json`;
  - every paper has an https cbse.gov.in link;
  - there are no empty gists;
  - no year is missing without a note saying why.
- A one-page **runbook** (`research/boards/RUNBOOK.md`) captures the exact prompt and steps the 4 agents used for Physics, so the next subject is copy-and-run. Each run ends with a manual spot-check of 10 random rows against the PDFs.

## What students see (new "📚 Boards" tab)
- **Subject picker:** Physics first. Subjects with no data yet show as "Coming soon".
- **Per subject:**
  1. **Unit weightage:** a bar chart for each year, set next to the official syllabus marks. It answers "where do the marks actually come from?".
  2. **Most-repeated topics:** a ranked list showing how many years each topic came up, e.g. "asked in 5 of 5 years".
  3. **Chapter view:** for each chapter, the past questions as short gists with year, marks and type (MCQ, assertion–reason, case-based…), plus "📄 Open paper" and "✅ Marking scheme" links to the official PDF.
  4. **Paper list:** every year and set, each with a link to the official question paper and marking scheme.
  5. **"Focus topics for 2027":** clearly labelled "based on past papers only — not a prediction; study the full syllabus".
  6. **Follow:** students follow a subject the way they follow an exam. A "CBSE Class 12 Board Exam" entry with the date-sheet dates joins the existing reminders.
- **Filters:** by year, chapter, question type and marks.

## Copyright and cost
- **No PDFs on our server.** We link to cbse.gov.in instead. Re-hosting 460 MB per subject would use up Netlify bandwidth and credits, and official links are always the current version.
- **Gists stay short summaries in our own words**, never the full question text. Full questions live only in the official PDFs.
- **Data size:** each subject's data is about 100–200 KB, loaded only when that subject is opened and cached for offline use.

## Rollout order (by number of students)
| Batch | Subjects |
|---|---|
| 1 | **Physics** (data ready) |
| 2 | Chemistry, Mathematics |
| 3 | Biology, English Core |
| 4 | Commerce: Accountancy, Business Studies, Economics |
| 5 | Arts: History, Political Science, Geography, Psychology/Sociology |
| 6 | Computer Science, Informatics Practices, Physical Education, Hindi Core |
- **One batch per deploy**, which keeps Netlify credits down.
- **Research budget:** each subject is one research run of 4 agents, about the same as Physics.
- Running 2 subjects in parallel sessions is fine, because each writes only to its own folder.

## Later (not in Batch 1)
- Ask Dost uses the board data to answer questions like "which Physics chapters carry the most marks?", with figures from the data and links.
- SEO pages `/boards/physics/` and `/boards/physics/<chapter>/`.
- State boards (UP, Bihar, Maharashtra and others) use the same recipe with their own `meta.json`.

## Steps for Batch 1 (Physics)
1. **Copy the data** (only the TSV and analysis, not the PDFs) into `research/boards/physics/` and write `meta.json`: chapters, units, official marks, and paper URLs from ANALYSIS.md Appendix B.
2. **Write `make_boards.mjs` and the validator**, then generate `pwa/boards/physics.js`.
3. **Build the Boards tab:** subject picker, weightage bars, repeated topics, chapter view, paper links, filters, and styles for all 4 themes.
4. **Add the CBSE board exam** to the exam list for date-sheet reminders, with official dates only.
5. **Add tests**, take mobile and desktop screenshots, then push in one deploy.
