# NEST (agent F) notes

## Marks are NOT printed in the 2024, 2025 and 2026 PDFs
- The 2024 paper only says "20 multiple choice questions, only one answer correct" per section. The 2025 and 2026 files are question-plus-key files with no marking scheme.
- I did not fill `marks`, `neg` or `printed_max` for these three papers (left empty, and every row is flagged `marks not printed in PDF`). No local file in BASE gives the NEST marking scheme either. The official brochure (nestexam.in) would be the place to get it; I did not fetch it, as only the folder PDFs were allowed.
- Row counts are checked for these papers (80 each: Biology, Chemistry, Mathematics, Physics, 20 single-answer questions each).

## Check results
| Year | Paper | Rows | n_questions | Marks sum | printed_max |
|---|---|---|---|---|---|
| 2021 | S1 | 68 | 68 | 200 | 200 |
| 2022 | S1 | 68 | 68 | 200 | 200 |
| 2023 | S1 | 68 | 68 | 200 | 200 |
| 2024 | S1 | 80 | 80 | n/a | not printed |
| 2025 | Paper | 80 | 80 | n/a | not printed |
| 2026 | Paper | 80 | 80 | n/a | not printed |

- 2021-2023: each section has 17 questions: 12 MCQ (2.5 marks, 1 wrong-answer deduction) plus 5 MSQ (4 marks, no deduction), i.e. 50 per section and 200 over four sections. 2022 and 2023 print "Total Marks 200" and "Section Marks 50" in their headers. The 2021 file (a candidate response sheet) prints no total; its 200 is derived from the per-question marks and matches the 2022/2023 scheme.
- Best-3 rule: NEST counts the candidate's best three of the four sections (also noted in `meta.json`). All four sections are tabulated and `printed_max` is the sum of all four (200), so the marks check is against the full paper, not against the best-3 total.
- All chapters are keys of chapters.json for the row's subject, or `X:...`. No row uses `0`. A script confirmed 14 fields per row, gist length <= 160, allowed type/nature values.

## How the papers were read
- 2021, 2022, 2023: image-only PDFs (2021 is a candidate response sheet with the paper embedded as images; 2022/2023 are exam-software printouts). I rendered the pages with the Windows PDF renderer and used Windows OCR as an aid, then viewed a few pages directly (2021 Maths Q1 and Q8, 2025 Chemistry Q9) to confirm. `source` is `image`. Some mathematics and structure-drawing stems were poorly OCR'd, so their gists are somewhat generic and a few chapter assignments rest on the visible stem plus options (for example 2021 Maths Q6, Q13; 2022 Maths Q13-Q17; 2023 Chemistry Q10-Q12). Chapters there are my best reading, not verified against each drawn structure.
- 2024, 2025, 2026: real text via `pdftotext`; `source` is `text`. Structures, graphs and tables in these papers are images, so questions that depend only on drawn structures (e.g. 2024 Chemistry Q1-Q5, Q7; 2026 Chemistry Q1-Q2, Q6-Q9) were classified from the stem wording and my reading of the reaction type.
- The 2024 PDF has a second copy of the paper in Hindi, and 2025 and 2026 have one as well; only the English copy was used.

## q_no and section conventions
- 2021 numbers restart in each section (Q.1-17). 2022 and 2023 print one running number (Biology 1-17, Chemistry 18-34, Mathematics 35-51, Physics 52-68); I used the printed numbers. 2024-2026 restart at 1 in each section (1-20).
- `section` is the subject name as printed (Biology, Chemistry, Mathematics, Physics). 2022/2023 also split each section into a single-answer sub-section and a multiple-answer sub-section; this is captured by `type`.
- Type rule: single-correct = `MCQ1`; "one or more correct" (MSQ) = `MCQM`; statement-combination stems ("which of (i)-(iv) are correct, choose the combination") = `AR`; match-the-columns = `MATCH`. Nothing is `PARA` or `NUM` (NEST has no numeric-entry items).

## Flags worth knowing
- 2021 Mathematics Q9: paper notes it was ignored for all candidates (discrepancy). Row kept, flagged.
- 2026 Chemistry Q5 and Physics Q5: marked "Question Dropped" in the key. Rows kept, flagged.
- 2026 Mathematics Q12: key note says the answer stands corrected as B (the key otherwise lists A). Row kept, flagged.
- Dates are filled only where printed (2021: 14 Aug 2021; 2022: 18 Jun 2022; 2023: 24 Jun 2023). Left empty for 2024-2026.
- 2024-2026 answer keys say option A is correct everywhere (options were shuffled in the exam), so no answer information is used.
- Gists are my own wording; no question text was copied.

## Skipped
- `nest-2021-session2.pdf` ... `nest-2024-session2.pdf` (second sessions), as instructed.

## X: topics used (outside the chapter list)
X:Transport in Plants, X:Bacterial Growth, X:Animal Behaviour, X:Flower Development, X:p-Block Elements, X:s-Block Elements, X:Solid State, X:States of Matter, X:Surface Chemistry, X:Number Theory, X:Plane Geometry, X:Inequalities, X:Logarithms, X:Polynomial Equations, X:Real Numbers, X:Mensuration, X:Functions and Convexity, X:Mathematical Modelling, X:Estimation, X:Logarithmic Scales.
