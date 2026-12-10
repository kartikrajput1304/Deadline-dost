# Agent M notes: CA Foundation Paper 2 (Business Laws), 8 sittings

Files: M.tsv (one row per part with printed marks), M-papers.tsv (one row per paper).
All papers were scanned images (no text layer), read visually; source = `image`. English version used; the Hindi copy that follows was ignored.

## Choice rule and marks accounting (every paper)
Printed on every paper: "Question No. 1 is compulsory. Answer any four questions from the remaining five questions." Max marks 100, time 3 hours, 6 questions.
Each question is 20 marks (Q1 compulsory + any 4 of Q2-Q6 = 100). Q6(b) additionally offers an OR alternative (6 marks each). So every paper has marks_offered = 5 x 20 + 6 (extra alternative) = 126 >= 100.
Section column convention: `Compulsory` for Q1, `Optional` for Q2-Q6. neg = 0, type = DESC, subject = Business Laws.

## Per-paper check (all pass: sum of marks = marks_offered >= printed_max; n_questions = 6)
| Paper | Date | Rows | n_questions | Sum of marks = marks_offered | Printed max |
|---|---|---|---|---|---|
| 2024 Jun P2 | not printed | 22 | 6 | 126 | 100 |
| 2024 Sep P2 | 2024-09-15 | 37 | 6 | 126 | 100 |
| 2025 Jan P2 | 2025-01-16 | 25 | 6 | 126 | 100 |
| 2025 May P2 | 2025-05-17 | 25 | 6 | 126 | 100 |
| 2025 Sep P2 | 2025-09-18 | 25 | 6 | 126 | 100 |
| 2026 Jan P2 | 2026-01-20 | 32 | 6 | 126 | 100 |
| 2026 May P2 | 2026-05-16 | 22 | 6 | 126 | 100 |
| 2026 Sep P2 | 2026-09-05 | 21 | 6 | 126 | 100 |
Checked by script: every chapter is a key in chapters.json (Business Laws, CA-L1..CA-L7); every gist <= 160 characters. No `X:` topics and no chapter `0` were needed.

## Row conventions
- Row granularity: where a part is split into (i), (ii), (iii) each with its own printed marks, one row per sub-part (q_no like `3(b)(i)`). Where only the whole part carries marks (the sub-questions have none), one row for the part, flagged "Sub-parts ... carry no separate marks" where useful.
- OR alternative of 6(b) is written as `6(b)` and `6(b) OR` (or the `(i)/(ii)` variants in 2024 Sep) and flagged "Alternative (OR)".
- ICAI case-study questions often mix chapters (e.g. a contract question with a Sale of Goods angle); the main Act in the question was chosen.

## Skipped papers
None of mine. Papers 1, 3 and 4 belong to another agent.

## Unclear or uncertain items
- 2024 Jun P2: no exam date is printed on the English paper; date left empty (the PDF creation date is 2024-06-22, not used as a paper date).
- 2026 Jan P2: the printed date stamp is smudged; read as 20 JAN 2026. Marked here as uncertain; verify against the ICAI schedule if the date is needed.
- 2025 May P2: 6(b) first alternative and 6(c) have partly garbled text in the scan; 6(c) shows only 7 marks for two sub-parts, so one 7-mark row (no 4+3 split assumed).
- 2026 Jan P2 6(a): part of the question text is illegible; the 7 marks are shared by sub-parts (i) and (ii).
- 2026 May P2: the question numbers "1." and "2." are cropped off the scan edge; assigned from sequence (the four question 1 and 2 parts follow in order and total 20 marks each). 2(c) sub-parts (i) and (ii) share 6 marks.
- 2026 Sep P2: the cover says 40 printed pages but the PDF has 18 pages (English questions complete, Q1 to Q6(c)); no Hindi pages are in the file. The cropped "2." is inferred the same way. Handwritten 5/9/2026 on the cover matches the printed date.
- 2026 Jan Q2(a): the opening part "difference between condition and warranty" has no marks of its own; the 7 marks are the three cases (2+2+3).
- Concept labels were kept short and reused (e.g. "Privity of contract: exceptions", "Doctrine of indoor management", "Unpaid seller: lien and resale") but labels for the same topic across papers may differ slightly; treat repeats with care.

## Working method
Scans were decoded from the PDFs' CCITT image masks, composited to PNG and read page by page. Gists are my own paraphrase; no question text, names or numbers were copied verbatim.
