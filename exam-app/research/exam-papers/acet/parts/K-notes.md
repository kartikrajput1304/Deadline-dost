# Agent K notes: IAI ACET 2024 May to 2026 Jun

Files: K.tsv (490 rows), K-papers.tsv (7 papers). All text read from the extracted PDF text (`pdftotext -raw`); marks come from the per-question "N mark(s)" labels printed in each paper. Every row is `source=text` (chart/table images in the DI sections were not read, so DI gists describe the question, not the figures).

## Per-paper check
| Paper | Rows | n_questions | Sum of marks | Subject split (Maths/Stats/DI/Eng/LR) |
|---|---|---|---|---|
| 2024 May | 70 | 70 | 100 | 20/20/11/11/8 |
| 2024 Oct | 70 | 70 | 100 | 20/20/11/11/8 |
| 2024 Dec | 70 | 70 | 100 | 20/20/11/11/8 |
| 2025 Mar | 70 | 70 | 100 | 20/20/11/11/8 |
| 2025 Aug | 70 | 70 | 100 | 20/20/11/11/8 |
| 2026 Jan | 70 | 70 | 100 | 20/20/11/11/8 |
| 2026 Jun | 70 | 70 | 100 | 20/20/11/11/8 |

All chapters are keys in chapters.json for the row's subject, or `X:`. No row uses `0`. No paper has a choice of questions.

## Things to know
- **printed_max is left empty** in K-papers.tsv. None of the seven papers has an instruction page or prints a total (page 1 starts straight at Q1). The computed sum of the printed per-question marks is 100 in every paper. `date` is also empty (papers print only the month and year).
- **Negative marking**: not stated anywhere in the papers, so `neg = 0` for all rows. (Oct 2024 Q39 mentions "no negative marking" only inside a probability problem about a hypothetical test.)
- **Subject by section heading**: Permutations/Combinations questions printed under the "Statistics" heading are `subject=Statistics` with chapter `X:Permutations and Combinations` (not Mathematics M11-6), following the section headings. `section` repeats the section heading (Mathematics, Statistics, Data Interpretation, English, Logical Reasoning).
- **type**: `MCQ1` for all single-answer questions; `PARA` for every question that depends on a shared table/chart/caselet (all DI rows), passage comprehension (NE-3 rows) and the May 2024 seating set (Q66-67). All other questions are single-correct MCQ. May 2024 Q62 is one 3-mark question combining three passage items.
- **Marks parsing**: in Jan 2026 and Jun 2026 the mark label sometimes sits at the end of the last option line (Q33, Q42, Q55, Q62 in Jan); these were picked up and the totals still reach 100.
- **Not read visually**: charts and some tables (e.g. DI-2 charts in May/Dec/Mar, Jan 2026 Q49-51 attendance data) were not viewed. Their DI chapter (DI-1 tables vs DI-2 charts) is inferred from the question wording and extracted text; Jan 2026 Q49-51 are flagged for this. Math formulas lose symbols in extracted text, so a few Mathematics gists (e.g. Oct Q4, Q13, Q16; Dec Q4, Q13) describe the topic loosely and chapter picks there are best-effort.
- Jan 2026 Q33 and Q34 share one CDF stem (each is its own question with its own marks). Jun 2026 Q41 is a combined stem plus first question for the branch-sales tables.
- The key (-key.pdf) files were not used to fill any column.

## X: topics used (count)
X:Permutations and Combinations (17), X:Calendar (7), X:Clocks (6), X:Numerical Methods (6; Newton-Raphson, bisection), X:Syllogisms (6), X:Numerical Integration (5; trapezoidal/Simpson), X:Cubes and painting (5), X:Logical Sequence of Words (4), X:Logarithms (2), X:Interpolation (2; linear interpolation, finite differences), X:Analogies (1), X:Venn Diagrams (1), X:Figure Patterns (1).
