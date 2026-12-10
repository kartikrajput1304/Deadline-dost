# Agent A notes: JEE Advanced 2021-2023 (Paper 1 and Paper 2)

## Checks (rows vs n_questions, marks sum vs printed max)
Each paper PDF carries Physics, Chemistry and Mathematics. All questions are compulsory (no choice), so rows = printed questions and marks sum = 180.

| Paper | Rows | Marks sum | Printed max | Per subject |
|---|---|---|---|---|
| 2021 P1 | 57 | 180 | 180 | 19 questions / 60 marks each |
| 2021 P2 | 57 | 180 | 180 | 19 / 60 |
| 2022 P1 | 54 | 180 | 180 | 18 / 60 |
| 2022 P2 | 54 | 180 | 180 | 18 / 60 |
| 2023 P1 | 51 | 180 | 180 | 17 / 60 |
| 2023 P2 | 51 | 180 | 180 | 17 / 60 |

Total 324 rows. All chapter values are keys in chapters.json, `X:...` or `0`.

## Marks scheme used (read from each section's instructions)
- `marks` is the full marks; `neg` is the deduction. For MCQM with partial marking, marks = full (+4) and neg = 2.
- 2021 P1: S1 MCQ1 +3/-1 (4q); S2 NUM stems +2/0 (6q); S3 MCQM +4/-2 (6q); S4 integer +4/0 (3q).
- 2021 P2: S1 MCQM +4/-2 (6q); S2 NUM stems +2/0 (6q); S3 paragraph MCQ +3/-1 (4q); S4 integer +4/0 (3q).
- 2022 P1: S1 NUM +3/0 (8q); S2 MCQM +4/-2 (6q); S3 matching MCQ +3/-1 (4q).
- 2022 P2: S1 single-digit integer +3/-1 (8q); S2 MCQM +4/-2 (6q); S3 MCQ1 +3/-1 (4q).
- 2023 P1: S1 MCQM +4/-2 (3q); S2 MCQ1 +3/-1 (4q); S3 non-negative integer +4/0 (6q); S4 matching +3/-1 (4q).
- 2023 P2: S1 MCQ1 +3/-1 (4q); S2 MCQM +4/-2 (3q); S3 integer +4/0 (6q); S4 paragraph numeric +3/0 (4q).
- The `Section` column is "Section N" in printed order within each subject. Question numbers restart in each subject, so `q_no` repeats across subjects.

## Papers skipped
- The `-aat` files (Architecture Aptitude Test), as instructed. The 2024, 2025 and 2026 papers were not in my assignment.

## Reading method and anything unclear
- Text extraction with `pdftotext -layout` gave usable text for all six papers.
- Some 2022 pages hold the question as vector graphics with no text layer. I read those visually in the browser pane. Rows from those pages carry `image-only page; read visually` in `flag` and `source=image`: 2022 P2 physics Q1, Q2, Q3, Q9; chemistry Q9; mathematics Q9. Parts of 2022 P1 (maths Q9, physics Q1-4 and Q15, chemistry Q9, Q10 and Q14) were also read visually; their `source` is left as `text` because the rest of the paper was text-based.
- Reaction schemes in chemistry are almost always images. Where I could not see the scheme and could not tell the chapter, I used `0` with a flag: 2022 P2 chem Q7, 2023 P1 chem Q3 and Q13. Some others have the topic inferred from the surrounding text and are flagged `chapter unsure`: 2022 P1 chem Q6, 2023 P1 chem Q2, 2023 P2 chem Q3 and Q7, 2021 P2 maths Q19.
- 2021 P2 maths Q19: the text layer is garbled; the exact expression was not recovered, so the chapter is a guess (flagged).
- 2022 P2 chem Q18: question text is cut off in the extraction; the topic (glucose in alkali) is clear.
- Stem-based numerical sets (2021 Section 2 in both papers, paragraph sets) use type `PARA`. Questions that are matching (2022 P1 S3, 2023 P1 S4) use `MATCH`.
- Gists describe each question in my own words. Where figures or options were needed to know the exact quantity, the gist is general.
- Dates in `A-papers.tsv` are the known exam dates (2021-10-03, 2022-08-28, 2023-06-04); they are not printed on the question papers, so treat them as to be verified.

## X: topics used
X:Metallurgy, X:p-Block Elements, X:s-Block Elements, X:Qualitative Analysis, X:Solid State, X:Surface Chemistry, X:Polymers, X:States of Matter, X:Chemistry in Everyday Life, X:Organic Reaction Sequences.
