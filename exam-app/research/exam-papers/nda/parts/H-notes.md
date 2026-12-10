# Agent H notes: UPSC NDA & NA, General Ability Test (3 papers)

## Checks (run on the final H.tsv)
| Paper | Rows | n_questions | Sum of marks | printed_max | Result |
|---|---|---|---|---|---|
| 2025 II GAT | 150 | 150 | 600 | 600 | pass |
| 2026 I GAT | 150 | 150 | 600 | 600 | pass |
| 2026 II GAT | 150 | 150 | 600 | 600 | pass |

- q_no 1..150 each present once in every paper. All chapter values are chapters.json keys or X:. All gists are 160 characters or fewer.
- Marks: 4 per question, neg 1.33 (instruction 10 on the cover: one-third of the question's marks is deducted; instruction 6: all items carry equal marks). No choice of questions, so no marks_offered column.
- Part A (Q1-50) English; Part B (Q51-150) GK, English half of each bilingual page read. All sources read as scanned images (source = image).

## Skipped papers
None. The 2026-I answer key was not used.

## Unclear / judgement items
- Dates: the other NDA agent's G-papers.tsv also leaves date empty. The papers do not print an exam date, so the date column in H-papers.tsv is left empty. The file names carry stamps 150925, 130426 and 140926, which look like upload dates, not exam dates (I did not verify them).
- 2026-II Q31-35 (reorder fragments P, Q, R, S into one sentence) are put in NE-4 "Sentence rearrangement"; they could also be argued as NE-1.
- Rows with flag 'chapter unsure' in H.tsv: 2026-II Q31-35 (NE-4 vs NE-1), Q75 (GP-3 vs General Science), Q96 (GS-1 for plant groups, a stretch).
- 2026-II Q36-40 (pick the correct sentence of four) are filed under NE-1 "Correct sentence selection".
- 2026-I Q31-35 used NE-1 "Conjunctions and clauses" (different item style: connector fill-in).
- 2026-II Q75 (water density at 4 C and lake animals) is filed under Physics GP-3, though General Science would also fit.
- Questions that ask "how many of the pairs/items" without statement structure are typed MCQ1 when the items are not statements, AR when they are statement or pair-correctness items; item-list-with-code questions ("which of these are...", e.g. 2026-I Q129, Q149; 2026-II Q93, Q95, Q116, Q132, Q141) are MCQ1.
- Concept labels were harmonised across the three papers (e.g. seismic-wave items all 'Seismic waves'; respiration items 'Respiration in animals'/'Lung volumes').
- Gists describe the item without quoting the tested word or phrase.
- Type MATCH only for true list-matching (2026-I Q150, 2026-II Q126).
- Gists on current-events items describe the topic asked, not the answer.
- Static polity is under GH-3, Five Year Plans under GH-4, PESA/local bodies under GH-5, Panchsheel under GH-8; recent defence, awards, sports and world news under Current Events GE-1/GE-2/GE-3.

## X: topics used
- X:Indian Geography (Geography): 3 rows (2025 Q124, Q125; 2026-II Q118)
- X:Soil Geography (Geography): 2 rows (2025 Q118, Q126)
