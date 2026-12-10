# CBSE Class 12 English Core (301): board papers 2022–2026, analysis

Prepared 8 Dec 2026. Every paper and marking scheme in this folder comes from **cbse.gov.in** ([Question Papers](https://www.cbse.gov.in/cbsenew/question-paper.html), [Marking Schemes](https://www.cbse.gov.in/cbsenew/marking-scheme.html)). Unit names and official marks come from the 2025-26 syllabus on cbseacademic.nic.in.

## How this was done

- **Downloaded:** 108 question papers and 94 marking-scheme PDFs. They cover every series, set, medium and visually impaired paper CBSE published for 2022–2026, main and compartment. The list with source URLs is at the end.
- **Tabulated question by question (31 papers):** set 1 of every main-exam series, and set 1 of each compartment exam. Sets 2 and 3 and the other papers are downloaded but **not** tabulated. Sets within a series overlap only partly (for Physics, about 61–75% of lines), so this is a sample of one set per series.
- **Method:** 18 question papers are scanned images with no text layer. Scanned set-1 papers were rendered to page images and read visually; the rest were read from extracted text. Sonnet subagents tabulated each question: section, marks, type, chapter (syllabus numbering), concept, gist, nature, internal choice.
- **Self-check:** 31 papers passed; for those, the tabulated marks add up to the paper's maximum marks and the row count equals its number of questions. For some papers the agents did not view the cover page and took the maximum and question count from the printed instructions, the section structure or the marking-scheme header; each check line says so. 0 were flagged as mismatches; details in `data/checks-agent-*.txt`.
- **How OR is counted:** an internal-choice (OR) question's marks are counted once, under the first alternative's chapter. The alternative is counted as an appearance in the repeat tables.
- **Difficulty is a judgement, not a measurement.** Its proxy is the share of marks the tabulators classed by nature. Different agents read different years, so some rater difference is mixed into year-to-year trends.
- **Approximations:** the question types and the app's six-type scheme (MCQ, AR, VSA, SA, LA, CASE) are approximations of each paper's own section names. Topic counts group similar concept labels and are approximate lower bounds.
- **2022 is a different format.** The 2022 main and compartment papers are the 40-mark Term II papers, with 6 questions each. From 2023 the papers carry 80 marks and 13 questions. The 2022 papers are tabulated but left out of the 2027 ranking, which uses only 2023–2026 papers with an 80-mark maximum.
- **Chapters here are texts or writing tasks.** In English Core a "chapter" is either a literature text (Flamingo or Vistas) or a reading or writing task (notice, invitation, letter, article or report). The topic families group questions by text, split into extract-based questions and short or long answers, and by writing task.
- **"Answer any n of m" questions are one row each, so the counts for single texts are lower bounds.** The literature short-answer questions (Q5/Q6 in 2022; Q10/Q11 from 2023) ask for any 5 of 6 or any 2 of 3 items, and those items span several texts. Each such question is entered as a single row under the chapter of its first item, with the other texts named in the `flag` column. This gives too much weight to the text that happens to come first (often *The Last Lesson*, *Lost Spring* or *The Third Level*) and too little to the others. Read the per-text marks and the literature rows of the ranking as rough. Counting the texts named in `flag` as well, every text in the 2025-26 list appears in at least 10 of the 25 tabulated papers from 2023–2026 (main and compartment). The least frequent are *Deep Water* (10), *The Rattrap*, *Poets and Pancakes*, *The Interview* and *The Cutting of My Long Hair* (12 each). The most frequent is *Journey to the End of the Earth* (21). Writing tasks offered as an OR pair (article or report) count once each in "appeared in", but their marks go to the first alternative only.
- **Two 2022 stories are not in the 2025-26 list.** *Evans Tries an O-level* and *Should Wizard Hit Mommy* (Vistas) appear in every 2022 paper. They are named in `flag` only.
- **Image-source papers.** For the 2022 image papers and the 2025 papers 1/1/1 and 1/2/1, the reading passages were not viewed as images. Their question wording was taken from the official marking scheme, which reproduces the questions, and the rows are flagged. For 2022 1/3/1 and 1/5/1, the maximum marks (40) and question count (6) were taken from the same series, not read from the cover.
- **Some text-source papers lost lines in extraction.** The lost lines were filled from the marking scheme and flagged:
  - 2022: 1/2/1, 1/4/1 and 1/6/1, Q5 and Q6.
  - 2023: Q10(a) and Q13(a).
  - 2025: 1/4/1 and 1/5/1, Q10 to Q13.
  - 2024 compartment: 1/S/1 Q12.
- **The 2025 compartment paper misprints one label.** Its Q13(a) is labelled wrongly in the printed paper; the row follows the question's content.

## 1. Paper format by year

| Year | Max marks (tabulated main papers) | Questions per paper | Papers tabulated |
|---|---|---|---|
| 2022 | 40 | 6 | 5 |
| 2023 | 80 | 13 | 5 |
| 2024 | 80 | 13 | 5 |
| 2025 | 80 | 13 | 6 |
| 2026 | 80 | 13 | 5 |

**Average marks per main paper by question type:**

| Type | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| MCQ / objective | 0 | 0 | 0 | 0 | 0 |
| Assertion–reason | 0 | 0 | 0 | 0 | 0 |
| Very short answer | 0 | 11.2 | 11.2 | 0 | 0 |
| Short answer | 13 | 2.8 | 10.8 | 22 | 22 |
| Long answer | 13 | 30 | 20 | 20 | 20 |
| Case / source / passage based | 14 | 36 | 38 | 38 | 38 |

## 2. Unit-wise weightage per year

Average marks per tabulated main-exam paper (n = number of papers). Years with a different maximum are marked in section 1.

| Unit | Official marks (2025-26) | 2022 (n=5) | 2023 (n=5) | 2024 (n=5) | 2025 (n=6) | 2026 (n=5) |
|---|---|---|---|---|---|---|
| A. Section A: Reading Skills | 22 | 14 | 20 | 22 | 22 | 22 |
| B. Section B: Creative Writing Skills | 18 | 8 | 20 | 18 | 18 | 18 |
| C1. Section C: Literature - Flamingo Prose | – | 13.2 | 21 | 17 | 15.2 | 18 |
| C2. Section C: Literature - Flamingo Poetry | – | 4.8 | 6 | 10 | 11.8 | 9 |
| C3. Section C: Literature - Vistas (Supplementary Reader) | 13 | 0 | 13 | 13 | 13 | 13 |
| **Total** | 80 | 40 | 80 | 80 | 80 | 80 |

Official marks are given per unit group:

| Unit group | Official marks | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|
| C1+C2 | 27 | 18 | 27 | 27 | 27 | 27 |

**Chapter-wise average marks per main paper:**

| Ch | Chapter | 2022 | 2023 | 2024 | 2025 | 2026 | Avg 2023–26 |
|---|---|---|---|---|---|---|---|
| 1 | Reading Comprehension: one unseen passage (comprehension, interpretation, analysis, inference, vocabulary via inference) | 8 | 10 | 12 | 12 | 12 | 11.5 |
| 2 | Reading Comprehension: one unseen case-based factual passage with verbal/visual inputs (statistical data, charts) | 6 | 10 | 10 | 10 | 10 | 10.0 |
| 3 | Notice (up to 50 words) | 0 | 5 | 4 | 4 | 4 | 4.2 |
| 4 | Formal/Informal Invitation and Reply (up to 50 words) | 3 | 5 | 4 | 4 | 4 | 4.2 |
| 5 | Letters based on verbal/visual input (job application with bio-data/resume; letter to the editor) (120-150 words) | 5 | 5 | 5 | 5 | 5 | 5.0 |
| 6 | Article/Report Writing (120-150 words) | 0 | 5 | 5 | 5 | 5 | 5.0 |
| 7 | Flamingo prose: The Last Lesson | 0 | 5 | 7.4 | 3.3 | 4 | 4.9 |
| 8 | Flamingo prose: Lost Spring | 0 | 5.4 | 7.6 | 0 | 2.2 | 3.8 |
| 9 | Flamingo prose: Deep Water | 0 | 0 | 0 | 0.8 | 1 | 0.5 |
| 10 | Flamingo prose: The Rattrap | 11.6 | 0 | 0 | 2.8 | 2.2 | 1.3 |
| 11 | Flamingo prose: Indigo | 1.6 | 6 | 0 | 0.8 | 1.2 | 2.0 |
| 12 | Flamingo prose: Poets and Pancakes | 0 | 1.2 | 0 | 4 | 3.2 | 2.1 |
| 13 | Flamingo prose: The Interview | 0 | 2.4 | 0 | 1.7 | 2 | 1.5 |
| 14 | Flamingo prose: Going Places | 0 | 1 | 2 | 1.7 | 2.2 | 1.7 |
| 15 | Flamingo poem: My Mother at Sixty-Six | 0 | 2.4 | 1.2 | 0.8 | 3.2 | 1.9 |
| 16 | Flamingo poem: Keeping Quiet | 0 | 1.2 | 1 | 4 | 3.4 | 2.4 |
| 17 | Flamingo poem: A Thing of Beauty | 3.2 | 1.2 | 3.2 | 0 | 1.2 | 1.4 |
| 18 | Flamingo poem: A Roadside Stand | 0 | 1.2 | 2.4 | 6 | 1.2 | 2.7 |
| 19 | Flamingo poem: Aunt Jennifer's Tigers | 1.6 | 0 | 2.2 | 1 | 0 | 0.8 |
| 20 | Vistas: The Third Level | 0 | 4.2 | 1.6 | 2 | 1.6 | 2.4 |
| 21 | Vistas: The Tiger King | 0 | 0.8 | 2.4 | 1.3 | 2.6 | 1.8 |
| 22 | Vistas: Journey to the End of the Earth | 0 | 2.6 | 1.6 | 3.3 | 2.6 | 2.5 |
| 23 | Vistas: The Enemy | 0 | 3.6 | 1.8 | 3.2 | 1.8 | 2.6 |
| 24 | Vistas: On the Face of It | 0 | 1 | 3.8 | 1.7 | 2 | 2.1 |
| 25 | Vistas: Memories of Childhood - The Cutting of My Long Hair | 0 | 0 | 1.8 | 0.8 | 0.8 | 0.9 |
| 26 | Vistas: Memories of Childhood - We Too are Human Beings | 0 | 0.8 | 0 | 0.7 | 1.6 | 0.8 |

**Compartment papers** (one set each, chapter-wise marks):

| Ch | 2022 1/6/1 | 2023 1/C/1 | 2024 1/S/1 | 2025 1/S/1 | 2026 1/7/1 |
|---|---|---|---|---|---|
| 1. Reading Comprehension: one unseen passage (comprehension, interpretation, analysis, inference, vocabulary via inference) | 8 | 10 | 12 | 12 | 12 |
| 2. Reading Comprehension: one unseen case-based factual passage with verbal/visual inputs (statistical data, charts) | 6 | 10 | 10 | 10 | 10 |
| 3. Notice (up to 50 words) | 0 | 5 | 4 | 4 | 4 |
| 4. Formal/Informal Invitation and Reply (up to 50 words) | 3 | 5 | 4 | 4 | 4 |
| 5. Letters based on verbal/visual input (job application with bio-data/resume; letter to the editor) (120-150 words) | 5 | 5 | 5 | 5 | 5 |
| 6. Article/Report Writing (120-150 words) | 0 | 5 | 5 | 5 | 5 |
| 7. Flamingo prose: The Last Lesson | 0 | 10 | 6 | 10 | 0 |
| 8. Flamingo prose: Lost Spring | 0 | 5 | 0 | 0 | 0 |
| 9. Flamingo prose: Deep Water | 0 | 0 | 0 | 0 | 0 |
| 10. Flamingo prose: The Rattrap | 10 | 0 | 0 | 0 | 10 |
| 11. Flamingo prose: Indigo | 0 | 6 | 10 | 0 | 0 |
| 12. Flamingo prose: Poets and Pancakes | 0 | 0 | 0 | 6 | 6 |
| 13. Flamingo prose: The Interview | 0 | 0 | 0 | 0 | 0 |
| 14. Flamingo prose: Going Places | 0 | 0 | 0 | 0 | 0 |
| 15. Flamingo poem: My Mother at Sixty-Six | 0 | 6 | 0 | 0 | 5 |
| 16. Flamingo poem: Keeping Quiet | 0 | 0 | 0 | 6 | 0 |
| 17. Flamingo poem: A Thing of Beauty | 8 | 0 | 6 | 0 | 6 |
| 18. Flamingo poem: A Roadside Stand | 0 | 0 | 5 | 0 | 0 |
| 19. Flamingo poem: Aunt Jennifer's Tigers | 0 | 0 | 0 | 5 | 0 |
| 20. Vistas: The Third Level | 0 | 8 | 5 | 4 | 4 |
| 21. Vistas: The Tiger King | 0 | 5 | 0 | 0 | 0 |
| 22. Vistas: Journey to the End of the Earth | 0 | 0 | 4 | 0 | 0 |
| 23. Vistas: The Enemy | 0 | 0 | 0 | 0 | 5 |
| 24. Vistas: On the Face of It | 0 | 0 | 0 | 4 | 0 |
| 25. Vistas: Memories of Childhood - The Cutting of My Long Hair | 0 | 0 | 4 | 0 | 0 |
| 26. Vistas: Memories of Childhood - We Too are Human Beings | 0 | 0 | 0 | 5 | 4 |

## 3. Nature of questions (difficulty proxy, qualitative)

| Nature | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| numerical | 0 | 0 | 0 | 0 | 0 |
| derivation | 0 | 0 | 0 | 0 | 0 |
| conceptual | 37 | 70 | 70 | 65.3 | 72 |
| diagram/graph | 0 | 0 | 0 | 0 | 0 |
| recall | 3 | 10 | 10 | 14.7 | 8 |

Each agent's per-paper difficulty notes are in `data/notes-agent-*.md`, clearly labelled as judgement.

## 4. Most-repeated topics

"Papers" counts tabulated papers (of 31) in which the topic appears, as a main question or an OR alternative. "Avg marks" is the marks per main paper, 2023–2026, from main questions only.

| # | Topic | Ch | Years (of 5) | Papers | Avg marks / paper |
|---|---|---|---|---|---|
| 1 | Unseen passage (discursive/factual) | 1 | 5 | 31 | 11.5 |
| 2 | Case-based passage with data, chart or table | 2 | 5 | 31 | 10.0 |
| 3 | Job application with bio-data | 5 | 5 | 31 | 2.4 |
| 4 | Report writing | 6 | 5 | 31 | 0.7 |
| 5 | Invitation with reply (acceptance/declining) | 4 | 5 | 28 | 2.5 |
| 6 | Notice | 3 | 4 | 25 | 4.2 |
| 7 | Letter to the editor | 5 | 4 | 25 | 2.6 |
| 8 | Article writing | 6 | 4 | 25 | 4.3 |
| 9 | The Last Lesson: short/long answer | 7 | 4 | 19 | 4.9 |
| 10 | Journey to the End of the Earth: short/long answer | 22 | 4 | 18 | 2.2 |
| 11 | The Enemy: short/long answer | 23 | 4 | 16 | 2.4 |
| 12 | On the Face of It: short/long answer | 24 | 4 | 16 | 2.1 |
| 13 | The Rattrap: short/long answer | 10 | 5 | 15 | 1.0 |
| 14 | The Tiger King: short/long answer | 21 | 4 | 15 | 1.6 |
| 15 | The Third Level: short/long answer | 20 | 4 | 15 | 2.1 |
| 16 | Lost Spring: short/long answer | 8 | 4 | 14 | 3.3 |
| 17 | My Mother at Sixty-Six: short/long answer | 15 | 4 | 13 | 1.3 |
| 18 | Invitation (formal/informal) | 4 | 3 | 12 | 1.7 |
| 19 | Indigo: short/long answer | 11 | 4 | 11 | 1.7 |
| 20 | Memories of Childhood - The Cutting of My Long Hair: short/long answer | 25 | 4 | 11 | 0.7 |
| 21 | A Roadside Stand: short/long answer | 18 | 3 | 11 | 2.6 |
| 22 | Aunt Jennifer's Tigers: short/long answer | 19 | 5 | 10 | 0.8 |
| 23 | A Thing of Beauty: short/long answer | 17 | 4 | 10 | 1.0 |
| 24 | Keeping Quiet: short/long answer | 16 | 4 | 9 | 1.3 |
| 25 | Poets and Pancakes: short/long answer | 12 | 4 | 7 | 1.3 |
| 26 | The Interview: short/long answer | 13 | 4 | 7 | 1.5 |
| 27 | Keeping Quiet: extract-based questions | 16 | 3 | 7 | 1.1 |
| 28 | Going Places: short/long answer | 14 | 4 | 6 | 1.4 |
| 29 | Deep Water: short/long answer | 9 | 4 | 6 | 0.5 |
| 30 | Memories of Childhood - We Too are Human Beings: short/long answer | 26 | 3 | 6 | 0.6 |

## 5. High-priority topics for 2027 (from this data only)

This ranking uses only the 21 main papers from 2023, 2024, 2025, 2026 (years whose paper had the current maximum of 80 marks). Topics are ranked by how many of those papers they appear in, then by average marks. It describes past papers; it is not a prediction or official guidance. Check it against the 2026-27 syllabus and sample paper.

| Rank | Topic | Ch | Appeared in (of 21) | Avg marks / paper |
|---|---|---|---|---|
| 1 | Unseen passage (discursive/factual) | 1 | 21 | 11.5 |
| 2 | Case-based passage with data, chart or table | 2 | 21 | 10.0 |
| 3 | Article writing | 6 | 21 | 4.3 |
| 4 | Notice | 3 | 21 | 4.2 |
| 5 | Letter to the editor | 5 | 21 | 2.6 |
| 6 | Invitation with reply (acceptance/declining) | 4 | 21 | 2.5 |
| 7 | Job application with bio-data | 5 | 21 | 2.4 |
| 8 | Report writing | 6 | 21 | 0.7 |
| 9 | The Last Lesson: short/long answer | 7 | 15 | 4.9 |
| 10 | The Enemy: short/long answer | 23 | 15 | 2.4 |
| 11 | Journey to the End of the Earth: short/long answer | 22 | 15 | 2.2 |
| 12 | On the Face of It: short/long answer | 24 | 15 | 2.1 |
| 13 | The Tiger King: short/long answer | 21 | 13 | 1.6 |
| 14 | Lost Spring: short/long answer | 8 | 12 | 3.3 |
| 15 | The Third Level: short/long answer | 20 | 11 | 2.1 |
| 16 | A Roadside Stand: short/long answer | 18 | 10 | 2.6 |
| 17 | My Mother at Sixty-Six: short/long answer | 15 | 10 | 1.3 |
| 18 | Memories of Childhood - The Cutting of My Long Hair: short/long answer | 25 | 9 | 0.7 |
| 19 | Invitation (formal/informal) | 4 | 8 | 1.7 |
| 20 | Indigo: short/long answer | 11 | 8 | 1.7 |
| 21 | Keeping Quiet: short/long answer | 16 | 8 | 1.3 |
| 22 | The Interview: short/long answer | 13 | 7 | 1.5 |
| 23 | Aunt Jennifer's Tigers: short/long answer | 19 | 7 | 0.8 |

**Chapters by average marks, 2023–2026:** Reading Comprehension: one unseen passage (comprehension, interpretation, analysis, inference, vocabulary via inference) 11.5, Reading Comprehension: one unseen case-based factual passage with verbal/visual inputs (statistical data, charts) 10.0, Letters based on verbal/visual input (job application with bio-data/resume; letter to the editor) (120-150 words) 5.0, Article/Report Writing (120-150 words) 5.0, Flamingo prose: The Last Lesson 4.9, Notice (up to 50 words) 4.2, Formal/Informal Invitation and Reply (up to 50 words) 4.2, Flamingo prose: Lost Spring 3.8, Flamingo poem: A Roadside Stand 2.7, Vistas: The Enemy 2.6, Vistas: Journey to the End of the Earth 2.5, Flamingo poem: Keeping Quiet 2.4, Vistas: The Third Level 2.4, Vistas: On the Face of It 2.1, Flamingo prose: Poets and Pancakes 2.1, Flamingo prose: Indigo 2.0, Flamingo poem: My Mother at Sixty-Six 1.9, Vistas: The Tiger King 1.8, Flamingo prose: Going Places 1.7, Flamingo prose: The Interview 1.5, Flamingo poem: A Thing of Beauty 1.4, Flamingo prose: The Rattrap 1.3, Vistas: Memories of Childhood - The Cutting of My Long Hair 0.9, Flamingo poem: Aunt Jennifer's Tigers 0.8, Vistas: Memories of Childhood - We Too are Human Beings 0.8, Flamingo prose: Deep Water 0.5.

## Appendix A. Unit-wise marks for every tabulated paper

| Paper | Src | A | B | C1 | C2 | C3 | Unassigned | Total |
|---|---|---|---|---|---|---|---|---|
| 2022 1/1/1 | image | 14 | 8 | 10 | 8 | 0 | 0 | 40 |
| 2022 1/2/1 | text | 14 | 8 | 18 | 0 | 0 | 0 | 40 |
| 2022 1/3/1 | image | 14 | 8 | 10 | 8 | 0 | 0 | 40 |
| 2022 1/4/1 | text | 14 | 8 | 10 | 8 | 0 | 0 | 40 |
| 2022 1/5/1 | image | 14 | 8 | 18 | 0 | 0 | 0 | 40 |
| 2022 Comp 1/6/1 | text | 14 | 8 | 10 | 8 | 0 | 0 | 40 |
| 2023 1/1/1 | text | 20 | 20 | 21 | 6 | 13 | 0 | 80 |
| 2023 1/2/1 | text | 20 | 20 | 21 | 6 | 13 | 0 | 80 |
| 2023 1/3/1 | text | 20 | 20 | 21 | 6 | 13 | 0 | 80 |
| 2023 1/4/1 | text | 20 | 20 | 21 | 6 | 13 | 0 | 80 |
| 2023 1/5/1 | text | 20 | 20 | 21 | 6 | 13 | 0 | 80 |
| 2023 Comp 1/C/1 | text | 20 | 20 | 21 | 6 | 13 | 0 | 80 |
| 2024 1/1/1 | text | 22 | 18 | 16 | 11 | 13 | 0 | 80 |
| 2024 1/2/1 | text | 22 | 18 | 21 | 6 | 13 | 0 | 80 |
| 2024 1/3/1 | text | 22 | 18 | 16 | 11 | 13 | 0 | 80 |
| 2024 1/4/1 | image | 22 | 18 | 16 | 11 | 13 | 0 | 80 |
| 2024 1/5/1 | text | 22 | 18 | 16 | 11 | 13 | 0 | 80 |
| 2024 Comp 1/S/1 | text | 22 | 18 | 16 | 11 | 13 | 0 | 80 |
| 2025 1/1/1 | image | 22 | 18 | 21 | 6 | 13 | 0 | 80 |
| 2025 1/2/1 | image | 22 | 18 | 21 | 6 | 13 | 0 | 80 |
| 2025 1/4/1 | text | 22 | 18 | 21 | 6 | 13 | 0 | 80 |
| 2025 1/5/1 | text | 22 | 18 | 6 | 21 | 13 | 0 | 80 |
| 2025 1/6/1 | text | 22 | 18 | 11 | 16 | 13 | 0 | 80 |
| 2025 1/7/1 | text | 22 | 18 | 11 | 16 | 13 | 0 | 80 |
| 2025 Comp 1/S/1 | text | 22 | 18 | 16 | 11 | 13 | 0 | 80 |
| 2026 1/1/1 | text | 22 | 18 | 11 | 16 | 13 | 0 | 80 |
| 2026 1/2/1 | text | 22 | 18 | 16 | 11 | 13 | 0 | 80 |
| 2026 1/3/1 | text | 22 | 18 | 21 | 6 | 13 | 0 | 80 |
| 2026 1/4/1 | text | 22 | 18 | 21 | 6 | 13 | 0 | 80 |
| 2026 1/5/1 | text | 22 | 18 | 21 | 6 | 13 | 0 | 80 |
| 2026 Comp 1/7/1 | text | 22 | 18 | 16 | 11 | 13 | 0 | 80 |

Question-level data: `data/questions.tsv`. Agents' notes: `data/notes-agent-*.md`; marks checks: `data/checks-agent-*.txt`.

## Appendix B. Every downloaded file and its source

All files came from archives on cbse.gov.in. Each was extracted and renamed `<year> [Compartment] <Subject> - <original name>`; the original name inside the archive is shown.

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2022-COMPTT/XII/English_Core.zip

- `2022/Marking schemes/2022 Compartment English Core Marking Scheme - XII_301_1_6_1.pdf` ← `English Core/XII_301_1_6_1.pdf`
- `2022/Marking schemes/2022 Compartment English Core Marking Scheme - XII_301_1_6_2.pdf` ← `English Core/XII_301_1_6_2.pdf`
- `2022/Marking schemes/2022 Compartment English Core Marking Scheme - XII_301_1_6_3.pdf` ← `English Core/XII_301_1_6_3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2022/XII/English_Core.zip

- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_1_1_MS.pdf` ← `English_Core/XII_301_1_1_1_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_1_2_MS.pdf` ← `English_Core/XII_301_1_1_2_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_1_3_MS.pdf` ← `English_Core/XII_301_1_1_3_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_2_1_MS.pdf` ← `English_Core/XII_301_1_2_1_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_2_2_MS.pdf` ← `English_Core/XII_301_1_2_2_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_2_3_MS.pdf` ← `English_Core/XII_301_1_2_3_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_3_1_MS.pdf` ← `English_Core/XII_301_1_3_1_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_3_2_MS.pdf` ← `English_Core/XII_301_1_3_2_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_3_3_MS.pdf` ← `English_Core/XII_301_1_3_3_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_4_1_MS.pdf` ← `English_Core/XII_301_1_4_1_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_4_2_MS.pdf` ← `English_Core/XII_301_1_4_2_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_4_3_MS.pdf` ← `English_Core/XII_301_1_4_3_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_5_1_MS.pdf` ← `English_Core/XII_301_1_5_1_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_5_2_MS.pdf` ← `English_Core/XII_301_1_5_2_MS.pdf`
- `2022/Marking schemes/2022 English Core Marking Scheme - XII_301_1_5_3_MS.pdf` ← `English_Core/XII_301_1_5_3_MS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022-COMPTT/XII/English_Core.zip

- `2022/Question papers/2022 Compartment English Core - 1-6-1 English Core.pdf` ← `English_Core/1-6-1 English Core.pdf`
- `2022/Question papers/2022 Compartment English Core - 1-6-2 English Core.pdf` ← `English_Core/1-6-2 English Core.pdf`
- `2022/Question papers/2022 Compartment English Core - 1-6-3 ENGLISH CORE.pdf` ← `English_Core/1-6-3 ENGLISH CORE.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022/XII/Eng_Core.zip

- `2022/Question papers/2022 English Core - 1-1-1 English Core.pdf` ← `Eng_Core/1-1-1 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-1-2 English Core.pdf` ← `Eng_Core/1-1-2 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-1-3 English Core.pdf` ← `Eng_Core/1-1-3 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-2-1 English Core.pdf` ← `Eng_Core/1-2-1 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-2-2 English Core.pdf` ← `Eng_Core/1-2-2 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-2-3 English Core.pdf` ← `Eng_Core/1-2-3 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-3-1 English Core.pdf` ← `Eng_Core/1-3-1 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-3-2 English Core.pdf` ← `Eng_Core/1-3-2 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-3-3 English Core.pdf` ← `Eng_Core/1-3-3 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-4-1 English Core.pdf` ← `Eng_Core/1-4-1 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-4-2 English Core.pdf` ← `Eng_Core/1-4-2 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-4-3 English Core.pdf` ← `Eng_Core/1-4-3 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-5-1 English Core.pdf` ← `Eng_Core/1-5-1 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-5-2 English Core.pdf` ← `Eng_Core/1-5-2 English Core.pdf`
- `2022/Question papers/2022 English Core - 1-5-3 English Core.pdf` ← `Eng_Core/1-5-3 English Core.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2023-COMPTT/XII/English_Core.zip

- `2023/Marking schemes/2023 Compartment English Core Marking Scheme - 301_1_C_1.pdf` ← `English_Core/301_1_C_1.pdf`
- `2023/Marking schemes/2023 Compartment English Core Marking Scheme - 301_1_C_2.pdf` ← `English_Core/301_1_C_2.pdf`
- `2023/Marking schemes/2023 Compartment English Core Marking Scheme - 301_1_C_3.pdf` ← `English_Core/301_1_C_3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2023/XII/English_Core.zip

- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_1_1_MS_unsigned.pdf` ← `English_Core/XII_301_1_1_1_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_1_2_MS_unsigned.pdf` ← `English_Core/XII_301_1_1_2_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_1_3_MS_unsigned.pdf` ← `English_Core/XII_301_1_1_3_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_2_1_MS_unsigned.pdf` ← `English_Core/XII_301_1_2_1_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_2_2_MS_unsigned.pdf` ← `English_Core/XII_301_1_2_2_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_2_3_MS_unsigned.pdf` ← `English_Core/XII_301_1_2_3_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_3_1_MS_unsigned.pdf` ← `English_Core/XII_301_1_3_1_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_3_2_MS_unsigned.pdf` ← `English_Core/XII_301_1_3_2_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_3_3_MS_unsigned.pdf` ← `English_Core/XII_301_1_3_3_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_4_1_MS_unsigned.pdf` ← `English_Core/XII_301_1_4_1_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_4_2_MS_unsigned.pdf` ← `English_Core/XII_301_1_4_2_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_4_3_MS_unsigned.pdf` ← `English_Core/XII_301_1_4_3_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_5_1_MS_unsigned.pdf` ← `English_Core/XII_301_1_5_1_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_5_2_MS_unsigned.pdf` ← `English_Core/XII_301_1_5_2_MS_unsigned.pdf`
- `2023/Marking schemes/2023 English Core Marking Scheme - XII_301_1_5_3_MS_unsigned.pdf` ← `English_Core/XII_301_1_5_3_MS_unsigned.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023-COMPTT/XII/English_Core.zip

- `2023/Question papers/2023 Compartment English Core - 1_C_1 ENGLISH CORE.pdf` ← `English_Core/1_C_1 ENGLISH CORE.pdf`
- `2023/Question papers/2023 Compartment English Core - 1_C_2 ENGLISH CORE.pdf` ← `English_Core/1_C_2 ENGLISH CORE.pdf`
- `2023/Question papers/2023 Compartment English Core - 1_C_3 ENGLISH CORE.pdf` ← `English_Core/1_C_3 ENGLISH CORE.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023/XII/ENGLISH_CORE.zip

- `2023/Question papers/2023 English Core - 1-1-1 ENGLISH (Core).pdf` ← `ENGLISH_CORE/1-1-1 ENGLISH (Core).pdf`
- `2023/Question papers/2023 English Core - 1-1-2 ENGLISH (Core).pdf` ← `ENGLISH_CORE/1-1-2 ENGLISH (Core).pdf`
- `2023/Question papers/2023 English Core - 1-1-3 ENGLISH (Core).pdf` ← `ENGLISH_CORE/1-1-3 ENGLISH (Core).pdf`
- `2023/Question papers/2023 English Core - 1-2-1 (English Core).pdf` ← `ENGLISH_CORE/1-2-1 (English Core).pdf`
- `2023/Question papers/2023 English Core - 1-2-2 (English Core).pdf` ← `ENGLISH_CORE/1-2-2 (English Core).pdf`
- `2023/Question papers/2023 English Core - 1-2-3 (English Core).pdf` ← `ENGLISH_CORE/1-2-3 (English Core).pdf`
- `2023/Question papers/2023 English Core - 1-3-1 ENGLISH (Core).pdf` ← `ENGLISH_CORE/1-3-1 ENGLISH (Core).pdf`
- `2023/Question papers/2023 English Core - 1-3-2 ENGLISH (Core).pdf` ← `ENGLISH_CORE/1-3-2 ENGLISH (Core).pdf`
- `2023/Question papers/2023 English Core - 1-3-3 ENGLISH (Core).pdf` ← `ENGLISH_CORE/1-3-3 ENGLISH (Core).pdf`
- `2023/Question papers/2023 English Core - 1-4-1 ENGLISH (Core).pdf` ← `ENGLISH_CORE/1-4-1 ENGLISH (Core).pdf`
- `2023/Question papers/2023 English Core - 1-4-2 ENGLISH (Core).pdf` ← `ENGLISH_CORE/1-4-2 ENGLISH (Core).pdf`
- `2023/Question papers/2023 English Core - 1-4-3 ENGLISH (Core).pdf` ← `ENGLISH_CORE/1-4-3 ENGLISH (Core).pdf`
- `2023/Question papers/2023 English Core - 1-5-1 (English Core).pdf` ← `ENGLISH_CORE/1-5-1 (English Core).pdf`
- `2023/Question papers/2023 English Core - 1-5-2 (English Core).pdf` ← `ENGLISH_CORE/1-5-2 (English Core).pdf`
- `2023/Question papers/2023 English Core - 1-5-3 (English Core).pdf` ← `ENGLISH_CORE/1-5-3 (English Core).pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2024-COMPTT/XII/English Core.zip

- `2024/Marking schemes/2024 Compartment English Core Marking Scheme - 1_S_1.pdf` ← `English Core/1_S_1.pdf`
- `2024/Marking schemes/2024 Compartment English Core Marking Scheme - 1_S_2.pdf` ← `English Core/1_S_2.pdf`
- `2024/Marking schemes/2024 Compartment English Core Marking Scheme - 1_S_3.pdf` ← `English Core/1_S_3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2024/XII/Engish_core.zip

- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_1_1_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_1_1_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_1_2_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_1_2_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_1_3_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_1_3_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_2_1_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_2_1_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_2_2_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_2_2_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_2_3_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_2_3_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_3_1_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_3_1_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_3_2_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_3_2_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_3_3_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_3_3_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_4_1_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_4_1_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_4_2_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_4_2_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_4_3_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_4_3_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_5_1_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_5_1_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_5_2_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_5_2_MS_unsigned (1).pdf`
- `2024/Marking schemes/2024 English Core Marking Scheme - XII_301_1_5_3_MS_unsigned (1).pdf` ← `Engish_core/XII_301_1_5_3_MS_unsigned (1).pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024-COMPTT/XII/English_Core.zip

- `2024/Question papers/2024 Compartment English Core - 1-S-1 English Core.pdf` ← `1-S-1 English Core.pdf`
- `2024/Question papers/2024 Compartment English Core - 1-S-2 English Core.pdf` ← `1-S-2 English Core.pdf`
- `2024/Question papers/2024 Compartment English Core - 1-S-3 English Core.pdf` ← `1-S-3 English Core.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024/XII/ENGLISH_CORE.zip

- `2024/Question papers/2024 English Core - 1_1_1_English Core.pdf` ← `ENGLISH_CORE/1_1_1_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_1_2_English Core.pdf` ← `ENGLISH_CORE/1_1_2_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_1_3_English Core.pdf` ← `ENGLISH_CORE/1_1_3_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_2_1_English Core.pdf` ← `ENGLISH_CORE/1_2_1_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_2_2_English Core.pdf` ← `ENGLISH_CORE/1_2_2_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_2_3_English Core.pdf` ← `ENGLISH_CORE/1_2_3_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_3_1_English Core.pdf` ← `ENGLISH_CORE/1_3_1_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_3_2_English Core.pdf` ← `ENGLISH_CORE/1_3_2_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_3_3_English Core.pdf` ← `ENGLISH_CORE/1_3_3_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_4_1_English Core.pdf` ← `ENGLISH_CORE/1_4_1_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_4_2_English Core.pdf` ← `ENGLISH_CORE/1_4_2_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_4_3_English Core.pdf` ← `ENGLISH_CORE/1_4_3_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_5_1_English Core.pdf` ← `ENGLISH_CORE/1_5_1_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_5_2_English Core.pdf` ← `ENGLISH_CORE/1_5_2_English Core.pdf`
- `2024/Question papers/2024 English Core - 1_5_3_English Core.pdf` ← `ENGLISH_CORE/1_5_3_English Core.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2025-COMPTT/XII/ENGLISH_CORE.zip

- `2025/Marking schemes/2025 Compartment English Core Marking Scheme - XII_301_MS_1.pdf` ← `ENGLISH_CORE/XII_301_MS_1.pdf`
- `2025/Marking schemes/2025 Compartment English Core Marking Scheme - XII_301_MS_2.pdf` ← `ENGLISH_CORE/XII_301_MS_2.pdf`
- `2025/Marking schemes/2025 Compartment English Core Marking Scheme - XII_301_MS_3.pdf` ← `ENGLISH_CORE/XII_301_MS_3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/XII/English.zip

- `2025/Marking schemes/2025 English Core Marking Scheme - XII_001_English Elective_MS.pdf` ← `English/001 English Elective/XII_001_English Elective_MS.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 2_1.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 2_1.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 2_2.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 2_2.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 2_3.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 2_3.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 5_1.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 5_1.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 5_2.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 5_2.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 5_3.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 5_3.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 6-1.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 6-1.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 6-2.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 6-2.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 6-3.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 6-3.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 7_1.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 7_1.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set 7_3.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set 7_3.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set_1_1.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set_1_1_.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set_1_2.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set_1_2.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set_1_3.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set_1_3.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set_4-1.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set_4-1.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set_4-2.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set_4-2.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set_4-3.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set_4-3.pdf`
- `2025/Marking schemes/2025 English Core Marking Scheme - XII_301_English Core_MS_Set_7_2.pdf` ← `English/301 English Core/XII_301_English Core_MS_Set_7_2.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025-COMPTT/XII/English_Core.zip

- `2025/Question papers/2025 Compartment English Core - 1-S-1_English Core.pdf` ← `English_Core/1-S-1_English Core.pdf`
- `2025/Question papers/2025 Compartment English Core - 1-S-2_English Core.pdf` ← `English_Core/1-S-2_English Core.pdf`
- `2025/Question papers/2025 Compartment English Core - 1-S-3_English Core.pdf` ← `English_Core/1-S-3_English Core.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025/XII/ENGLISH_CORE.zip

- `2025/Question papers/2025 English Core - 1-1-1_English Core.pdf` ← `ENGLISH_CORE/1-1-1_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-1-2_English Core.pdf` ← `ENGLISH_CORE/1-1-2_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-1-3_English Core.pdf` ← `ENGLISH_CORE/1-1-3_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-2-1_English Core.pdf` ← `ENGLISH_CORE/1-2-1_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-2-2_English Core.pdf` ← `ENGLISH_CORE/1-2-2_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-2-3_English Core.pdf` ← `ENGLISH_CORE/1-2-3_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-4-1_English Core.pdf` ← `ENGLISH_CORE/1-4-1_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-4-2_English Core.pdf` ← `ENGLISH_CORE/1-4-2_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-4-3_English Core.pdf` ← `ENGLISH_CORE/1-4-3_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-5-1_English Core.pdf` ← `ENGLISH_CORE/1-5-1_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-5-2_English Core.pdf` ← `ENGLISH_CORE/1-5-2_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-5-3_English Core.pdf` ← `ENGLISH_CORE/1-5-3_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-6-1_English Core.pdf` ← `ENGLISH_CORE/1-6-1_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-6-2_English Core.pdf` ← `ENGLISH_CORE/1-6-2_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-6-3_English Core.pdf` ← `ENGLISH_CORE/1-6-3_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-7-1_English Core.pdf` ← `ENGLISH_CORE/1-7-1_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-7-2_English Core.pdf` ← `ENGLISH_CORE/1-7-2_English Core.pdf`
- `2025/Question papers/2025 English Core - 1-7-3_English Core.pdf` ← `ENGLISH_CORE/1-7-3_English Core.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026-COMPTT/XII/ENGLISH_CORE.zip

- `2026/Marking schemes/2026 Compartment English Core Marking Scheme - Eng_Core_2.pdf` ← `ENGLISH_CORE/Eng_Core_2.pdf`
- `2026/Marking schemes/2026 Compartment English Core Marking Scheme - Eng_core_1.pdf` ← `ENGLISH_CORE/Eng_core_1.pdf`
- `2026/Marking schemes/2026 Compartment English Core Marking Scheme - Eng_core_3.pdf` ← `ENGLISH_CORE/Eng_core_3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026/XII/English_Core.zip

- `2026/Marking schemes/2026 English Core Marking Scheme - XII-2-301-1-1_updated.pdf` ← `English Core/XII-2-301-1-1_updated.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_ 1-1-3_unsigned.pdf` ← `English Core/XII_301_ 1-1-3_unsigned.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_1-1-2_unsigned.pdf` ← `English Core/XII_301_1-1-2_unsigned.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-2-1-25-Mar.pdf` ← `English Core/XII_301_MS_1-2-1-25-Mar.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-2-2-25-Mar.pdf` ← `English Core/XII_301_MS_1-2-2-25-Mar.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-2-3-25-Mar.pdf` ← `English Core/XII_301_MS_1-2-3-25-Mar.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-3-1_UNSIGNED.pdf` ← `English Core/XII_301_MS_1-3-1_UNSIGNED.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-3-2_UNSIGNED.pdf` ← `English Core/XII_301_MS_1-3-2_UNSIGNED.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-3-3_UNSIGNED.pdf` ← `English Core/XII_301_MS_1-3-3_UNSIGNED.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-4-1_unsigned.pdf` ← `English Core/XII_301_MS_1-4-1_unsigned.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-4-2_unsigned.pdf` ← `English Core/XII_301_MS_1-4-2_unsigned.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-4-3_unsigned.pdf` ← `English Core/XII_301_MS_1-4-3_unsigned.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-5-1_unsigned.pdf` ← `English Core/XII_301_MS_1-5-1_unsigned.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-5-2_unsigned.pdf` ← `English Core/XII_301_MS_1-5-2_unsigned.pdf`
- `2026/Marking schemes/2026 English Core Marking Scheme - XII_301_MS_1-5-3_unsigned.pdf` ← `English Core/XII_301_MS_1-5-3_unsigned.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026-COMPTT/XII/ENGLISH_CORE.zip

- `2026/Question papers/2026 Compartment English Core - 1-7-1.pdf` ← `ENGLISH_CORE/1-7-1.pdf`
- `2026/Question papers/2026 Compartment English Core - 1-7-2.pdf` ← `ENGLISH_CORE/1-7-2.pdf`
- `2026/Question papers/2026 Compartment English Core - 1-7-3.pdf` ← `ENGLISH_CORE/1-7-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026/XII/ENGLISH_CORE.zip

- `2026/Question papers/2026 English Core - 1-3-1_Eng_lish Core (2).pdf` ← `ENGLISH_CORE/English Core.rar > 1-3-1_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-3-1_Eng_lish Core.pdf` ← `ENGLISH_CORE/1-3-1_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-3-2_Eng_lish Core (2).pdf` ← `ENGLISH_CORE/English Core.rar > 1-3-2_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-3-2_Eng_lish Core.pdf` ← `ENGLISH_CORE/1-3-2_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-3-3_Eng_lish Core (2).pdf` ← `ENGLISH_CORE/English Core.rar > 1-3-3_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-3-3_Eng_lish Core.pdf` ← `ENGLISH_CORE/1-3-3_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-4-1_Eng_lish Core (2).pdf` ← `ENGLISH_CORE/English Core.rar > 1-4-1_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-4-1_Eng_lish Core.pdf` ← `ENGLISH_CORE/1-4-1_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-4-2_Eng_lish Core (2).pdf` ← `ENGLISH_CORE/English Core.rar > 1-4-2_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-4-2_Eng_lish Core.pdf` ← `ENGLISH_CORE/1-4-2_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-4-3_Eng_lish Core (2).pdf` ← `ENGLISH_CORE/English Core.rar > 1-4-3_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-4-3_Eng_lish Core.pdf` ← `ENGLISH_CORE/1-4-3_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-5-1_Eng_lish Core (2).pdf` ← `ENGLISH_CORE/English Core.rar > 1-5-1_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-5-1_Eng_lish Core.pdf` ← `ENGLISH_CORE/1-5-1_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-5-2_Eng_lish Core (2).pdf` ← `ENGLISH_CORE/English Core.rar > 1-5-2_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-5-2_Eng_lish Core.pdf` ← `ENGLISH_CORE/1-5-2_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-5-3_Eng_lish Core (2).pdf` ← `ENGLISH_CORE/English Core.rar > 1-5-3_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 1-5-3_Eng_lish Core.pdf` ← `ENGLISH_CORE/1-5-3_Eng_lish Core.pdf`
- `2026/Question papers/2026 English Core - 2301-1_1-1-1_English (Core) (2).pdf` ← `ENGLISH_CORE/English Core.rar > 2301-1_1-1-1_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2301-1_1-1-1_English (Core).pdf` ← `ENGLISH_CORE/2301-1_1-1-1_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2301-2_1-1-2_English (Core) (2).pdf` ← `ENGLISH_CORE/English Core.rar > 2301-2_1-1-2_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2301-2_1-1-2_English (Core).pdf` ← `ENGLISH_CORE/2301-2_1-1-2_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2301-3_1-1-3_English (Core) (2).pdf` ← `ENGLISH_CORE/English Core.rar > 2301-3_1-1-3_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2301-3_1-1-3_English (Core).pdf` ← `ENGLISH_CORE/2301-3_1-1-3_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2302-1_1-2-1_English (Core) (2).pdf` ← `ENGLISH_CORE/English Core.rar > 2302-1_1-2-1_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2302-1_1-2-1_English (Core).pdf` ← `ENGLISH_CORE/2302-1_1-2-1_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2302-2_1-2-2_English (Core) (2).pdf` ← `ENGLISH_CORE/English Core.rar > 2302-2_1-2-2_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2302-2_1-2-2_English (Core).pdf` ← `ENGLISH_CORE/2302-2_1-2-2_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2302-3_1-2-3_English (Core) (2).pdf` ← `ENGLISH_CORE/English Core.rar > 2302-3_1-2-3_English (Core).pdf`
- `2026/Question papers/2026 English Core - 2302-3_1-2-3_English (Core).pdf` ← `ENGLISH_CORE/2302-3_1-2-3_English (Core).pdf`

Total: 202 PDF files (108 question papers, 94 marking schemes).