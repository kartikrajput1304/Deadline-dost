# Plan: past-paper analysis inside each exam's own page

## What students will see
- **Where it shows:**
  - A new **📝 Past papers** section inside the exam's own sheet, between **Syllabus & exam pattern** and **Previous cut-offs**.
  - It's closed by default, like those two sections.
  - It appears only for exams that have data. Every other exam looks exactly as it does today.
  - Nothing is added to the Boards tab or the Exams list.
- **What's in it:**
  1. **Header:** "From N official papers, 2021–2026", with a "past papers only, not a prediction" note.
  2. **Where the marks come from:**
     - Marks per subject (e.g. Physics / Chemistry / Maths for JEE), then per chapter.
     - An "Average" chip plus one chip per year, as in the Boards tab.
  3. **Topics that keep coming back:**
     - The top 15 topics, with "asked in X of Y papers".
     - For PCM exams, a "Same chapter in CBSE Boards" link to the matching Boards chapter.
  4. **Question types:** for example "Numerical 30% · Single-correct MCQ 45% · Multi-correct 25%", per year.
  5. **Past questions by chapter:**
     - Tap a chapter to see a one-line summary of each question, in our own words, never the full question.
     - Each summary shows year, shift and marks.
  6. **Official papers:**
     - Direct links to each paper and answer key on the official site.
     - The links come from `MANIFEST.csv`, which records the source page and file for every PDF.

## Which exams, in what order
- **What's available:** 144 official PDFs for 11 exams, saved in `exam-app/research/papers/`.
- **Phase 1, PCM:** reuses the NCERT chapter list we already use in the Boards tab, so it's quickest and gets the most students.

  | Exam | Papers we have | Notes |
  |---|---|---|
  | JEE Advanced | 2021–2026, Paper 1 + 2 | The full 5+ years. Highest value. |
  | JEE Main | 2025–2026, 20 shifts | Older years aren't on the official site any more. All 20 shifts, or 1 per day? (question 1) |
  | WBJEE | 2022–2026 | 5 years |
  | NEST | 2021–2026 | Adds Biology |

- **Phase 2, other subjects:** needs its own chapter list for each exam.

  | Exam | Papers | Notes |
  |---|---|---|
  | NDA | 2025-II, 2026-I and II | Maths + GAT (English, GK). Only 3 sittings for now. |
  | CMI (UG) | 2021–2025 | Maths/CS proof questions, so the type mix matters more than chapters |
  | ACET | 2021–2026, 15 sittings | Maths, Stats, Data, English, Logic |
  | CA Foundation | Jun 2024 – Sep 2026 | 4 separate papers (Accounts, Law, Maths/Stats, Economics) |

- **Phase 3, design and aptitude:** these papers are mostly drawing and aptitude, so a topic analysis says less. A lighter version could show only question types plus links to the papers.

  | Exam | Papers | Notes |
  |---|---|---|
  | UCEED | 2021–2026 + keys | Part A (MCQ) can be analysed; Part B (drawing) gets links only |
  | JEE Main Paper 2 (B.Arch) | 2025 | Links only? |

- **Not planned:** IIM Kozhikode BMS. There's only 1 paper, which is too little to show patterns. It could get a "Sample official paper" link only.

## How it's built
- **Same tool chain as the Boards tab.**
  - Research data goes in `exam-app/research/exam-papers/<id>/`: `meta.json`, `questions.tsv` and `ANALYSIS.md`.
  - `make_boards.mjs` becomes a shared builder. It gains:
    - a `subject` column;
    - extra question types: single MCQ, multi MCQ, numerical/integer, matching, paragraph, descriptive, drawing;
    - negative marking in the meta file.
  - It keeps every check it has now: marks add up to each paper's printed total, row counts match, years are in range, and links go to the official domain only.
  - Output: `exam-app/pwa/papers/<id>.js`, one file per exam.
- **Speed:**
  - Each exam's file (about 50–150 KB) loads only when a student opens that section of that exam.
  - It isn't part of the app's first load or the offline startup files, and no PDFs ever go in the app. Opening the app stays as fast as today.
- **Offline:** once opened, a file is kept on the phone, like the Boards files.
- **Chatbot:** it gets one exam's paper summary only when the question names that exam and asks about papers, topics or weightage, e.g. "JEE Advanced mein kaunsa chapter important hai".
- **Static exam pages (for Google):** add one plain line, e.g. "Past papers 2021–2026 analysed: top chapters …", with a link into the app.

## Research work for each exam
Same method as the CBSE subjects, which worked well:
- **Agents:** 2–4 Sonnet agents tabulate each paper. One row per question: subject, chapter, topic, type, marks, and a short summary in our own words.
- **Checks:** every paper's marks must add up to its printed total. The answer keys we downloaded confirm the question count. 10 random rows per exam are spot-checked against the PDF.
- **Report:** an `ANALYSIS.md` for the record.
- **Rough size:**
  - JEE Advanced: 12 papers, about 650 questions.
  - JEE Main: 20 shifts, about 1,500 questions (or about 600 with 1 shift per day).
  - WBJEE: about 1,000 questions.
  - NEST: about 360 questions.

## Testing before any push
- **New suite tests:**
  - The section appears only on exams with data.
  - It loads only when opened.
  - Bars, topics and links work, with no "NaN".
  - Links are official https links.
  - No horizontal scrolling on a phone screen.
  - The chatbot gets only the named exam.
- **Full suite:** must still pass 137/137, plus the new tests.
- **Phone-sized check:** of one exam from each phase.
- **Deploys:** each phase ships as one deploy, to save Netlify credits. Or Phases 1 and 2 go together.

## Rules (same as Boards)
- **No PDFs:** we never host or copy the papers. We link to the official files only.
- **Our own words:** question summaries are written by us, never the full question text.
- **Not a prediction:** every view says "past papers only, not a prediction; study the full syllabus".
- **Official sources only.** Anything we couldn't check against the official paper is flagged in the data, not shown as fact.

## Questions for you
1. **JEE Main:** analyse all 20 shifts (more accurate, about 2× the work), or 1 shift per exam day?
2. **Phase 3 (UCEED, JEE Main Paper 2):** a lighter version with question types and links only, or skip it?
3. **Start:** Phase 1 now (JEE Advanced, JEE Main, WBJEE, NEST)?
