# Agent J notes: IAI ACET 2021-2023 (8 papers)

Papers: 2021 Jan/Mar/Dec, 2022 Jun/Nov, 2023 Mar/Jun/Dec. All read from extracted text (`source` = text); key PDFs used only to confirm topics.

## Checks
| Paper | Rows | Sum of marks | printed_max used | Result |
|---|---|---|---|---|
| 2021 Jan | 70 | 100 | 100 | OK |
| 2021 Mar | 70 | 100 | 100 | OK |
| 2021 Dec | 70 | 100 | 100 | OK |
| 2022 Jun | 70 | 100 | 100 | OK |
| 2022 Nov | 70 | 100 | 100 | OK |
| 2023 Mar | 70 | 100 | 100 | OK |
| 2023 Jun | 70 | 100 | 100 | OK |
| 2023 Dec | 70 | 100 | 100 | OK |

Every paper has 20 Mathematics (Q1-20), 20 Statistics (Q21-40), 11 Data Interpretation (Q41-51), 11 English (Q52-62), 8 Logical Reasoning (Q63-70). All chapter values are keys in chapters.json (subject-specific) or X:. No paper allows a choice, so `marks_offered` is not used.

## Unclear / assumptions
- The question papers print no instruction page: no total marks, no time and no negative-marking statement. `printed_max` = 100 is the sum of the per-question marks printed after each question (1, 2 or 3 marks). `neg` = 0 for all rows because negative marking is not stated.
- `date` in J-papers.tsv is the month (YYYY-mon); the PDFs give only month and year.
- Marks were taken from the "N mark(s)" lines printed after each question (read in raw text order, which keeps them attached to the right question; layout mode scrambles them at page breaks). Each question got exactly one marks line.
- type: MCQ1 for standalone questions; PARA for questions sharing a data set/chart/table (DI Q41-51 in each paper, with a few standalone ones) and the reading passage Q62. Standalone DI questions (MCQ1): 2021 Jan Q51; 2022 Nov Q44, Q45; 2023 Mar Q48. 2022 Nov Q46-47 are scatter-plot questions sharing one figure (PARA, chapter DI-4).
- Many questions have math symbols lost in text extraction; chapters/gists for those were inferred from stems plus the solution key. Some gists are therefore general (e.g. 2022 Jun Q12-13, 2023 Mar Q16, 2023 Jun Q13, 2021 Dec Q16). Chapter for these is the most likely one, not flagged in the file.
- Statistics-section items on permutations, combinations and sets (2021 Mar Q21-22, 2021 Dec Q37-39) have subject Statistics (as the paper places them) with X: chapters.
- DI chapter use: DI-1 tables/frequency tables, DI-2 bar/line/stacked charts, DI-3 pie charts, DI-4 Venn, scatter and box plots.
- Question 2022 Nov Q2 (composition of functions giving x) and 2021 Dec Q16 (trig-exponential equation roots) are the least certain chapters.

## X: topics used
X:Numerical Methods (13), X:Syllogisms (8), X:Calendar (8), X:Clocks (7), X:Cubes and Dice (6), X:Logarithms (6), X:Venn/Set Problems (6), X:Permutations and Combinations (4), X:Theory of Equations (3), X:Logical Sequence (3), X:Puzzles (3), X:Indices and Surds (3), X:Logical Inference (2), X:Number Theory, X:Sets, X:Spatial Reasoning, X:Eigenvalues, X:HCF and LCM, X:Cause and Effect (1 each).

## Skipped
None. 2024-2026 papers belong to another agent.
