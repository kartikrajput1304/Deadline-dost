# CBSE Class 12 Mathematics (041): board papers 2022–2026, analysis

Prepared 8 Dec 2026. Every paper and marking scheme in this folder comes from **cbse.gov.in** ([Question Papers](https://www.cbse.gov.in/cbsenew/question-paper.html), [Marking Schemes](https://www.cbse.gov.in/cbsenew/marking-scheme.html)). Unit names and official marks come from the 2025-26 syllabus on cbseacademic.nic.in.

## How this was done

- **Downloaded:** 106 question papers and 105 marking-scheme PDFs. They cover every series, set, medium and visually impaired paper CBSE published for 2022–2026, main and compartment. The list with source URLs is at the end.
- **Tabulated question by question (31 papers):** set 1 of every main-exam series, and set 1 of each compartment exam. Sets 2 and 3 and the other papers are downloaded but **not** tabulated. Sets within a series overlap only partly (for Physics, about 61–75% of lines), so this is a sample of one set per series.
- **Method:** 40 question papers are scanned images with no text layer. Scanned set-1 papers were rendered to page images and read visually; the rest were read from extracted text. Sonnet subagents tabulated each question: section, marks, type, chapter (syllabus numbering), concept, gist, nature, internal choice.
- **Self-check:** 31 papers passed; for those, the tabulated marks add up to the paper's maximum marks and the row count equals its number of questions. For some papers the agents did not view the cover page and took the maximum and question count from the printed instructions, the section structure or the marking-scheme header; each check line says so. 0 were flagged as mismatches; details in `data/checks-agent-*.txt`.
- **How OR is counted:** an internal-choice (OR) question's marks are counted once, under the first alternative's chapter. The alternative is counted as an appearance in the repeat tables.
- **Difficulty is a judgement, not a measurement.** Its proxy is the share of marks the tabulators classed by nature. Different agents read different years, so some rater difference is mixed into year-to-year trends.
- **Approximations:** the question types and the app's six-type scheme (MCQ, AR, VSA, SA, LA, CASE) are approximations of each paper's own section names. Topic counts group similar concept labels and are approximate lower bounds.
- **2022 used a different format.** The 2022 main and compartment papers are the 2-hour Term-format papers: 40 marks and 14 questions each, against 80 marks and 38 questions from 2023. They are tabulated, but they are not used for the 2027 ranking. That ranking uses only 2023–2026 papers with an 80-mark maximum.
- **Maths symbols are often lost in the text-source papers.** The bilingual layout of these PDFs drops integrands, matrices, inequality signs and figures (LPP regions, graphs) during text extraction. When that happened, the agent did one of two things:
  - read the gist from the official marking scheme;
  - recorded only what could be read and flagged the row "partly garbled".
- **Papers hit hardest by symbol loss:**
  - 2023 65/1/1: Q24–27, Q29–32, Q36 and Q38.
  - 2024 65/1/1, 65/2/1, 65/3/1 and 65/4/1: several questions in each.
  - 2026: 65/5/1 Q8, Q10, Q11 and Q13; 65/4/1 Q2, Q3 and Q11.
  - 2026 compartment 65/7/1: Q3, Q5, Q12, Q13, Q16, Q21, Q28, Q31, Q32 and Q38.
- **Flagged rows are less reliable at concept level.** Their chapter is usually still clear from the question context, but the concept label is less certain.
- **Questions read from images or the marking scheme instead:**
  - 2023 65/3/1 Q27–29: the integrands were read from the marking scheme.
  - 2024 compartment 65/S/1 Q6, Q11, Q12, Q13 and Q16: reconstructed from their answer options. The direction ratios in Q16 are partly uncertain.
  - Image-source papers were read from page images and were fully readable.
- **Chapter conventions:**
  - Matrix inverse and solving equations by the matrix method are counted under Determinants (ch 4). Pure matrix identities are counted under Matrices (ch 3).
  - The section formula in 3D coordinates is under ch 11. The vector section formula is under ch 10.
- **Paper code 65/7/1 appears twice.** It is both 2025 main and 2026 compartment, and the two are different papers. Join on year plus code.
- **Zero marks for a chapter in 2022 means it was not in that year's written paper.** It does not mean the chapter is rarely asked. The 2022 paper is the shorter format and covers only part of the syllabus, so ignore 2022 when judging how often a chapter appears.

## 1. Paper format by year

| Year | Max marks (tabulated main papers) | Questions per paper | Papers tabulated |
|---|---|---|---|
| 2022 | 40 | 14 | 5 |
| 2023 | 80 | 38 | 5 |
| 2024 | 80 | 38 | 5 |
| 2025 | 80 | 38 | 6 |
| 2026 | 80 | 38 | 5 |

**Average marks per main paper by question type:**

| Type | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| MCQ / objective | 0 | 18 | 18 | 18 | 18 |
| Assertion–reason | 0 | 2 | 2 | 2 | 2 |
| Very short answer | 12 | 10 | 10 | 10 | 10 |
| Short answer | 12 | 18 | 18 | 18 | 18 |
| Long answer | 12 | 20 | 20 | 20 | 20 |
| Case / source / passage based | 4 | 12 | 12 | 12 | 12 |

## 2. Unit-wise weightage per year

Average marks per tabulated main-exam paper (n = number of papers). Years with a different maximum are marked in section 1.

| Unit | Official marks (2025-26) | 2022 (n=5) | 2023 (n=5) | 2024 (n=5) | 2025 (n=6) | 2026 (n=5) |
|---|---|---|---|---|---|---|
| I. Relations and Functions | 8 | 0 | 8 | 8 | 8 | 8 |
| II. Algebra | 10 | 0 | 10 | 10 | 10 | 10 |
| III. Calculus | 35 | 18 | 35 | 35 | 35 | 35 |
| IV. Vectors and Three-dimensional Geometry | 14 | 14 | 14 | 14 | 14 | 14 |
| V. Linear Programming | 5 | 0 | 5 | 5 | 5 | 5 |
| VI. Probability | 8 | 8 | 8 | 8 | 8 | 8 |
| **Total** | 80 | 40 | 80 | 80 | 80 | 80 |

**Chapter-wise average marks per main paper:**

| Ch | Chapter | 2022 | 2023 | 2024 | 2025 | 2026 | Avg 2023–26 |
|---|---|---|---|---|---|---|---|
| 1 | Relations and Functions | 0 | 5.4 | 5.4 | 5.2 | 4.4 | 5.1 |
| 2 | Inverse Trigonometric Functions | 0 | 2.6 | 2.6 | 2.8 | 3.6 | 2.9 |
| 3 | Matrices | 0 | 4.2 | 4 | 4 | 3.8 | 4.0 |
| 4 | Determinants | 0 | 5.8 | 6 | 6 | 6.2 | 6.0 |
| 5 | Continuity and Differentiability | 0 | 5.4 | 7.6 | 7.8 | 7.6 | 7.1 |
| 6 | Applications of Derivatives | 0 | 8.6 | 8.4 | 9.2 | 7.8 | 8.5 |
| 7 | Integrals | 8.8 | 11 | 9 | 7.7 | 8.8 | 9.1 |
| 8 | Application of the Integrals | 3.8 | 5 | 5.2 | 5 | 5.4 | 5.2 |
| 9 | Differential Equations | 5.4 | 5 | 4.8 | 5.3 | 5.4 | 5.1 |
| 10 | Vectors | 5 | 5 | 6.2 | 6.3 | 5.8 | 5.8 |
| 11 | Three-dimensional Geometry | 9 | 9 | 7.8 | 7.7 | 8.2 | 8.2 |
| 12 | Linear Programming | 0 | 5 | 5 | 5 | 5 | 5.0 |
| 13 | Probability | 8 | 8 | 8 | 8 | 8 | 8.0 |

**Compartment papers** (one set each, chapter-wise marks):

| Ch | 2022 65/6/1 | 2023 65/C/1 | 2024 65/S/1 | 2025 65/S/1 | 2026 65/7/1 |
|---|---|---|---|---|---|
| 1. Relations and Functions | 0 | 5 | 5 | 5 | 6 |
| 2. Inverse Trigonometric Functions | 0 | 3 | 3 | 3 | 2 |
| 3. Matrices | 0 | 2 | 5 | 2 | 8 |
| 4. Determinants | 0 | 8 | 5 | 8 | 2 |
| 5. Continuity and Differentiability | 0 | 4 | 10 | 9 | 8 |
| 6. Applications of Derivatives | 0 | 10 | 8 | 10 | 9 |
| 7. Integrals | 9 | 11 | 7 | 5 | 8 |
| 8. Application of the Integrals | 3 | 5 | 6 | 6 | 5 |
| 9. Differential Equations | 6 | 5 | 4 | 5 | 5 |
| 10. Vectors | 4 | 7 | 5 | 5 | 6 |
| 11. Three-dimensional Geometry | 10 | 7 | 9 | 9 | 8 |
| 12. Linear Programming | 0 | 5 | 5 | 5 | 5 |
| 13. Probability | 8 | 8 | 8 | 8 | 8 |

## 3. Nature of questions (difficulty proxy, qualitative)

| Nature | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| numerical | 37.6 | 64.2 | 63.2 | 61.3 | 62 |
| derivation | 2.4 | 8 | 6.2 | 4.7 | 5 |
| conceptual | 0 | 6 | 7.8 | 10.3 | 10.8 |
| diagram/graph | 0 | 0 | 0.8 | 2.5 | 0 |
| recall | 0 | 1.8 | 2 | 1.2 | 2.2 |

Each agent's per-paper difficulty notes are in `data/notes-agent-*.md`, clearly labelled as judgement.

## 4. Most-repeated topics

"Papers" counts tabulated papers (of 31) in which the topic appears, as a main question or an OR alternative. "Avg marks" is the marks per main paper, 2023–2026, from main questions only.

| # | Topic | Ch | Years (of 5) | Papers | Avg marks / paper |
|---|---|---|---|---|---|
| 1 | Definite integrals and their properties | 7 | 5 | 30 | 3.0 |
| 2 | Bayes' theorem and total probability | 13 | 5 | 28 | 3.7 |
| 3 | Standard integrals (trig, exponential, rational, algebraic) | 7 | 5 | 25 | 1.5 |
| 4 | Linear differential equations (integrating factor) | 9 | 5 | 23 | 1.3 |
| 5 | One-one, onto and bijective functions | 1 | 4 | 23 | 2.3 |
| 6 | Solving linear equations by matrix method | 4 | 4 | 23 | 3.8 |
| 7 | Order and degree of a differential equation | 9 | 5 | 22 | 0.8 |
| 8 | Probability distribution, mean and variance | 13 | 5 | 22 | 1.9 |
| 9 | Rate of change and related rates | 6 | 4 | 22 | 2.4 |
| 10 | Conditional probability | 13 | 5 | 21 | 1.0 |
| 11 | Integration by partial fractions | 7 | 5 | 21 | 1.9 |
| 12 | Shortest distance (skew and parallel lines) | 11 | 5 | 21 | 1.2 |
| 13 | Homogeneous differential equations | 9 | 5 | 21 | 1.4 |
| 14 | Area under a curve and from graphs | 8 | 5 | 21 | 2.7 |
| 15 | Increasing, decreasing and monotonic functions | 6 | 4 | 21 | 2.4 |
| 16 | Matrix multiplication, powers and matrix equations | 3 | 4 | 20 | 1.7 |
| 17 | Corner point method and objective function | 12 | 4 | 20 | 2.5 |
| 18 | Principal values of inverse trig functions | 2 | 4 | 20 | 0.9 |
| 19 | Area of parallelogram and triangle; diagonals | 10 | 5 | 18 | 1.1 |
| 20 | Continuity of functions | 5 | 4 | 18 | 1.2 |
| 21 | Angle between vectors and dot product | 10 | 5 | 17 | 1.0 |
| 22 | Independent events | 13 | 5 | 17 | 0.7 |
| 23 | Optimisation word problems (area, volume, cost) | 6 | 4 | 17 | 2.0 |
| 24 | Integration by substitution | 7 | 5 | 16 | 1.5 |
| 25 | Properties and evaluation of determinants | 4 | 4 | 16 | 0.8 |
| 26 | Unit vectors, magnitude and position vectors | 10 | 4 | 16 | 1.0 |
| 27 | Domain and range of inverse trig functions | 2 | 4 | 16 | 1.0 |
| 28 | Equation of a line | 11 | 5 | 15 | 1.3 |
| 29 | Variable separable differential equations | 9 | 5 | 15 | 0.4 |
| 30 | Types and properties of relations | 1 | 4 | 15 | 1.8 |
| 31 | Cross product | 10 | 5 | 14 | 0.5 |
| 32 | Direction cosines and direction ratios | 11 | 5 | 14 | 0.8 |
| 33 | Angle between lines and perpendicular lines | 11 | 4 | 14 | 0.8 |
| 34 | Differentiability and its relation to continuity | 5 | 4 | 14 | 0.9 |
| 35 | Implicit differentiation | 5 | 4 | 14 | 1.1 |
| 36 | Logarithmic differentiation | 5 | 4 | 14 | 1.0 |
| 37 | Integration by parts and e^x(f + f') form | 7 | 5 | 13 | 1.0 |
| 38 | Second order derivatives | 5 | 4 | 13 | 0.7 |
| 39 | Local maxima, minima and critical points | 6 | 4 | 13 | 1.0 |
| 40 | Points on a line, distance and section formula | 11 | 3 | 13 | 1.0 |
| 41 | Foot of perpendicular and image of a point | 11 | 5 | 12 | 1.6 |
| 42 | Vector perpendicular to two vectors | 10 | 5 | 12 | 0.6 |
| 43 | Adjoint, minors and cofactors | 4 | 4 | 12 | 0.4 |
| 44 | Symmetric and skew-symmetric matrices | 3 | 4 | 12 | 0.7 |
| 45 | Area between parabola, curves and lines | 8 | 5 | 11 | 0.6 |

## 5. High-priority topics for 2027 (from this data only)

This ranking uses only the 21 main papers from 2023, 2024, 2025, 2026 (years whose paper had the current maximum of 80 marks). Topics are ranked by how many of those papers they appear in, then by average marks. It describes past papers; it is not a prediction or official guidance. Check it against the 2026-27 syllabus and sample paper.

| Rank | Topic | Ch | Appeared in (of 21) | Avg marks / paper |
|---|---|---|---|---|
| 1 | Bayes' theorem and total probability | 13 | 20 | 3.7 |
| 2 | Definite integrals and their properties | 7 | 20 | 3.0 |
| 3 | One-one, onto and bijective functions | 1 | 20 | 2.3 |
| 4 | Solving linear equations by matrix method | 4 | 19 | 3.8 |
| 5 | Increasing, decreasing and monotonic functions | 6 | 19 | 2.4 |
| 6 | Rate of change and related rates | 6 | 19 | 2.4 |
| 7 | Area under a curve and from graphs | 8 | 18 | 2.7 |
| 8 | Corner point method and objective function | 12 | 17 | 2.5 |
| 9 | Matrix multiplication, powers and matrix equations | 3 | 17 | 1.7 |
| 10 | Standard integrals (trig, exponential, rational, algebraic) | 7 | 17 | 1.5 |
| 11 | Linear differential equations (integrating factor) | 9 | 16 | 1.3 |
| 12 | Principal values of inverse trig functions | 2 | 16 | 0.9 |
| 13 | Order and degree of a differential equation | 9 | 16 | 0.8 |
| 14 | Homogeneous differential equations | 9 | 15 | 1.4 |
| 15 | Continuity of functions | 5 | 15 | 1.2 |
| 16 | Unit vectors, magnitude and position vectors | 10 | 15 | 1.0 |
| 17 | Domain and range of inverse trig functions | 2 | 15 | 1.0 |
| 18 | Optimisation word problems (area, volume, cost) | 6 | 14 | 2.0 |
| 19 | Integration by partial fractions | 7 | 14 | 1.9 |
| 20 | Probability distribution, mean and variance | 13 | 14 | 1.9 |
| 21 | Conditional probability | 13 | 14 | 1.0 |
| 22 | Integration by substitution | 7 | 13 | 1.5 |
| 23 | Shortest distance (skew and parallel lines) | 11 | 13 | 1.2 |
| 24 | Properties and evaluation of determinants | 4 | 13 | 0.8 |
| 25 | Types and properties of relations | 1 | 12 | 1.8 |

**Chapters by average marks, 2023–2026:** Integrals 9.1, Applications of Derivatives 8.5, Three-dimensional Geometry 8.2, Probability 8.0, Continuity and Differentiability 7.1, Determinants 6.0, Vectors 5.8, Application of the Integrals 5.2, Differential Equations 5.1, Relations and Functions 5.1, Linear Programming 5.0, Matrices 4.0, Inverse Trigonometric Functions 2.9.

## Appendix A. Unit-wise marks for every tabulated paper

| Paper | Src | I | II | III | IV | V | VI | Unassigned | Total |
|---|---|---|---|---|---|---|---|---|---|
| 2022 65/1/1 | image | 0 | 0 | 18 | 14 | 0 | 8 | 0 | 40 |
| 2022 65/2/1 | text | 0 | 0 | 18 | 14 | 0 | 8 | 0 | 40 |
| 2022 65/3/1 | image | 0 | 0 | 18 | 14 | 0 | 8 | 0 | 40 |
| 2022 65/4/1 | text | 0 | 0 | 18 | 14 | 0 | 8 | 0 | 40 |
| 2022 65/5/1 | image | 0 | 0 | 18 | 14 | 0 | 8 | 0 | 40 |
| 2022 Comp 65/6/1 | text | 0 | 0 | 18 | 14 | 0 | 8 | 0 | 40 |
| 2023 65/1/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2023 65/2/1 | image | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2023 65/3/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2023 65/4/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2023 65/5/1 | image | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2023 Comp 65/C/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2024 65/1/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2024 65/2/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2024 65/3/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2024 65/4/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2024 65/5/1 | image | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2024 Comp 65/S/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2025 65/1/1 | image | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2025 65/2/1 | image | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2025 65/4/1 | image | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2025 65/5/1 | image | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2025 65/6/1 | image | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2025 65/7/1 | image | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2025 Comp 65/S/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2026 65/1/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2026 65/2/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2026 65/3/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2026 65/4/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2026 65/5/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |
| 2026 Comp 65/7/1 | text | 8 | 10 | 35 | 14 | 5 | 8 | 0 | 80 |

Question-level data: `data/questions.tsv`. Agents' notes: `data/notes-agent-*.md`; marks checks: `data/checks-agent-*.txt`.

## Appendix B. Every downloaded file and its source

All files came from archives on cbse.gov.in. Each was extracted and renamed `<year> [Compartment] <Subject> - <original name>`; the original name inside the archive is shown.

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2022-COMPTT/XII/Maths.zip

- `2022/Marking schemes/2022 Compartment Mathematics Marking Scheme - 65-6-1.pdf` ← `Maths/65-6-1.pdf`
- `2022/Marking schemes/2022 Compartment Mathematics Marking Scheme - 65-6-2.pdf` ← `Maths/65-6-2.pdf`
- `2022/Marking schemes/2022 Compartment Mathematics Marking Scheme - 65-6-3.pdf` ← `Maths/65-6-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2022/XII/Math.zip

- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041B_65B_Mathematics.pdf` ← `Math/041B_65B_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65-1-1_Mathematics.pdf` ← `Math/041_65-1-1_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65-1-2_Mathematics.pdf` ← `Math/041_65-1-2_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65-1-3_Mathematics.pdf` ← `Math/041_65-1-3_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65-4-1_Mathematics.pdf` ← `Math/041_65-4-1_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65-4-2_Mathematics.pdf` ← `Math/041_65-4-2_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65-4-3_Mathematics.pdf` ← `Math/041_65-4-3_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65-5-1_Mathematics.pdf` ← `Math/041_65-5-1_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65-5-2_Mathematics.pdf` ← `Math/041_65-5-2_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65-5-3_Mathematics.pdf` ← `Math/041_65-5-3_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65_2_1_Mathematics.pdf` ← `Math/041_65_2_1_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65_2_2_Mathematics.pdf` ← `Math/041_65_2_2_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65_2_3_Mathematics.pdf` ← `Math/041_65_2_3_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65_3_1_Mathematics.pdf` ← `Math/041_65_3_1_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65_3_2_Mathematics.pdf` ← `Math/041_65_3_2_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 041_65_3_3_Mathematics.pdf` ← `Math/041_65_3_3_Mathematics.pdf`
- `2022/Marking schemes/2022 Mathematics Marking Scheme - 465_Applied Mathematics.pdf` ← `Math/465_Applied Mathematics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022-COMPTT/XII/MATHS.zip

- `2022/Question papers/2022 Compartment Mathematics - 65-6-1 MATHS.pdf` ← `MATHS/65-6-1 MATHS.pdf`
- `2022/Question papers/2022 Compartment Mathematics - 65-6-2 maths.pdf` ← `MATHS/65-6-2 maths.pdf`
- `2022/Question papers/2022 Compartment Mathematics - 65-6-3 maths.pdf` ← `MATHS/65-6-3 maths.pdf`
- `2022/Question papers/2022 Compartment Mathematics - 65-B-6 Maths Blind.pdf` ← `MATHS/65-B-6 Maths Blind.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022/XII/Math.zip

- `2022/Question papers/2022 Mathematics - 65-1-1 Mathematcs.pdf` ← `Math/65-1-1 Mathematcs.pdf`
- `2022/Question papers/2022 Mathematics - 65-1-2 Mathematcs.pdf` ← `Math/65-1-2 Mathematcs.pdf`
- `2022/Question papers/2022 Mathematics - 65-1-3 Mathematcs.pdf` ← `Math/65-1-3 Mathematcs.pdf`
- `2022/Question papers/2022 Mathematics - 65-2-1 Mathematics.pdf` ← `Math/65-2-1 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-2-2 Mathematics.pdf` ← `Math/65-2-2 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-2-3 Mathematics.pdf` ← `Math/65-2-3 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-3-1 Mathematics.pdf` ← `Math/65-3-1 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-3-2 Mathematics.pdf` ← `Math/65-3-2 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-3-3 Mathematics.pdf` ← `Math/65-3-3 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-4-1 Mathematics.pdf` ← `Math/65-4-1 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-4-2 Mathematics.pdf` ← `Math/65-4-2 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-4-3 Mathematics.pdf` ← `Math/65-4-3 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-5-1 Mathematics.pdf` ← `Math/65-5-1 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-5-2 Mathematics.pdf` ← `Math/65-5-2 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-5-3 Mathematics.pdf` ← `Math/65-5-3 Mathematics.pdf`
- `2022/Question papers/2022 Mathematics - 65-B-5 Mathematics for VI candidates.pdf` ← `Math/65-B-5 Mathematics for VI candidates.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2023-COMPTT/XII/Mathematices_ Applied_Mathe.zip

- `2023/Marking schemes/2023 Compartment Mathematics Marking Scheme - 041  Blind Marking Scheme.pdf` ← `Mathematices_ Applied_Mathe/041  Blind Marking Scheme_.pdf`
- `2023/Marking schemes/2023 Compartment Mathematics Marking Scheme - 041-C-1 Marking Scheme.pdf` ← `Mathematices_ Applied_Mathe/041-C-1 Marking Scheme.pdf`
- `2023/Marking schemes/2023 Compartment Mathematics Marking Scheme - 041-C-2 Marking Scheme.pdf` ← `Mathematices_ Applied_Mathe/041-C-2 Marking Scheme.pdf`
- `2023/Marking schemes/2023 Compartment Mathematics Marking Scheme - 041-C-3 Marking Scheme.pdf` ← `Mathematices_ Applied_Mathe/041-C-3 Marking Scheme.pdf`
- `2023/Marking schemes/2023 Compartment Mathematics Marking Scheme - 241 Applied Math.pdf` ← `Mathematices_ Applied_Mathe/241 Applied Math.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2023/XII/Math_XII.zip

- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65(B) Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65(B) Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-1-1 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-1-1 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-1-2 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-1-2 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-1-3 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-1-3 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-2-1 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-2-1 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-2-2 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-2-2 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-2-3 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-2-3 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-3-1 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-3-1 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-3-2 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-3-2 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-3-3 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-3-3 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-4-1 Mathematics 2022-23 (1).pdf` ← `Math_XII/MS 041_65-4-1 Mathematics 2022-23 (1).pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-4-2 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-4-2 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-4-3 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-4-3 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-5-1 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-5-1 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-5-2 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-5-2 Mathematics 2022-23.pdf`
- `2023/Marking schemes/2023 Mathematics Marking Scheme - MS 041_65-5-3 Mathematics 2022-23.pdf` ← `Math_XII/MS 041_65-5-3 Mathematics 2022-23.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023-COMPTT/XII/Mathematics.zip

- `2023/Question papers/2023 Compartment Mathematics - 465_C Applied Mathematics.pdf` ← `Mathematics/465_C Applied Mathematics.pdf`
- `2023/Question papers/2023 Compartment Mathematics - 65_C_1 Mathematics.pdf` ← `Mathematics/65_C_1 Mathematics.pdf`
- `2023/Question papers/2023 Compartment Mathematics - 65_C_2 Mathematics.pdf` ← `Mathematics/65_C_2 Mathematics.pdf`
- `2023/Question papers/2023 Compartment Mathematics - 65_C_3 Mathematics.pdf` ← `Mathematics/65_C_3 Mathematics.pdf`
- `2023/Question papers/2023 Compartment Mathematics - 65_C_B Mathematics.pdf` ← `Mathematics/65_C_B Mathematics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023/XII/MATHEMATICS.zip

- `2023/Question papers/2023 Mathematics - 65(B) MATHEMATICS FOR VI.pdf` ← `MATHEMATICS/65(B) MATHEMATICS FOR VI.pdf`
- `2023/Question papers/2023 Mathematics - 65-1-1 MATHEMATICS.pdf` ← `MATHEMATICS/65-1-1 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-1-2 MATHEMATICS.pdf` ← `MATHEMATICS/65-1-2 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-1-3 MATHEMATICS.pdf` ← `MATHEMATICS/65-1-3 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-2-1 MATHEMATICS.pdf` ← `MATHEMATICS/65-2-1 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-2-2 MATHEMATICS.pdf` ← `MATHEMATICS/65-2-2 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-2-3 MATHEMATICS.pdf` ← `MATHEMATICS/65-2-3 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-3-1 MATHEMATICS.pdf` ← `MATHEMATICS/65-3-1 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-3-2 MATHEMATICS.pdf` ← `MATHEMATICS/65-3-2 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-3-3 MATHEMATICS.pdf` ← `MATHEMATICS/65-3-3 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-4-1 MATHEMATICS.pdf` ← `MATHEMATICS/65-4-1 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-4-2 MATHEMATICS.pdf` ← `MATHEMATICS/65-4-2 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-4-3 MATHEMATICS.pdf` ← `MATHEMATICS/65-4-3 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-5-1 MATHEMATICS.pdf` ← `MATHEMATICS/65-5-1 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-5-2 MATHEMATICS.pdf` ← `MATHEMATICS/65-5-2 MATHEMATICS.pdf`
- `2023/Question papers/2023 Mathematics - 65-5-3 MATHEMATICS.pdf` ← `MATHEMATICS/65-5-3 MATHEMATICS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2024-COMPTT/XII/Mathematics.zip

- `2024/Marking schemes/2024 Compartment Mathematics Marking Scheme - MARKING SCHEME - 65-S-1.pdf` ← `Mathematics/MARKING SCHEME - 65-S-1.pdf`
- `2024/Marking schemes/2024 Compartment Mathematics Marking Scheme - MARKING SCHEME - 65-S-2.pdf` ← `Mathematics/MARKING SCHEME - 65-S-2 .pdf`
- `2024/Marking schemes/2024 Compartment Mathematics Marking Scheme - MARKING SCHEME - 65-S-3.pdf` ← `Mathematics/MARKING SCHEME - 65-S-3.pdf`
- `2024/Marking schemes/2024 Compartment Mathematics Marking Scheme - MARKING SCHEME 65(B) 2024 Comptt.pdf` ← `Mathematics/MARKING SCHEME 65(B) 2024 Comptt.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2024/XII/Mathematics.zip

- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-2-1-2024.pdf` ← `Mathematics/MS XII MATH - 65-2-1-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-2-2-2024.pdf` ← `Mathematics/MS XII MATH - 65-2-2-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-2-3-2024.pdf` ← `Mathematics/MS XII MATH - 65-2-3-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-3-1-2024.pdf` ← `Mathematics/MS XII MATH - 65-3-1-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-3-2-2024.pdf` ← `Mathematics/MS XII MATH - 65-3-2-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-3-3-2024.pdf` ← `Mathematics/MS XII MATH - 65-3-3-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-4-1-2024.pdf` ← `Mathematics/MS XII MATH - 65-4-1-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-4-2-2024.pdf` ← `Mathematics/MS XII MATH - 65-4-2-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-4-3-2024.pdf` ← `Mathematics/MS XII MATH - 65-4-3-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-5-1.pdf` ← `Mathematics/MS XII MATH - 65-5-1.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-5-2.pdf` ← `Mathematics/MS XII MATH - 65-5-2 .pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH - 65-5-3.pdf` ← `Mathematics/MS XII MATH - 65-5-3.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH -65(B) - 2024.pdf` ← `Mathematics/MS XII MATH -65(B) - 2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH-65-1-1-2024.pdf` ← `Mathematics/MS XII MATH-65-1-1-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH-65-1-2-2024.pdf` ← `Mathematics/MS XII MATH-65-1-2-2024.pdf`
- `2024/Marking schemes/2024 Mathematics Marking Scheme - MS XII MATH-65-1-3-2024.pdf` ← `Mathematics/MS XII MATH-65-1-3-2024.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024-COMPTT/XII/Mathematics.zip

- `2024/Question papers/2024 Compartment Mathematics - 65-S-1 MATHEMATICS.pdf` ← `65-S-1 MATHEMATICS.pdf`
- `2024/Question papers/2024 Compartment Mathematics - 65-S-2 MATHEMATICS.pdf` ← `65-S-2 MATHEMATICS.pdf`
- `2024/Question papers/2024 Compartment Mathematics - 65-S-3 MATHEMATICS.pdf` ← `65-S-3 MATHEMATICS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024/XII/MATHEMATICS.zip

- `2024/Question papers/2024 Mathematics - 65(B)Mathematics.pdf` ← `MATHEMATICS/65(B)Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_1_1_Mathematics.pdf` ← `MATHEMATICS/65_1_1_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_1_2_Mathematics.pdf` ← `MATHEMATICS/65_1_2_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_1_3_Mathematics.pdf` ← `MATHEMATICS/65_1_3_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_2_1_Mathematics.pdf` ← `MATHEMATICS/65_2_1_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_2_2_Mathematics.pdf` ← `MATHEMATICS/65_2_2_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_2_3_Mathematics.pdf` ← `MATHEMATICS/65_2_3_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_3_1_Mathematics.pdf` ← `MATHEMATICS/65_3_1_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_3_2_Mathematics.pdf` ← `MATHEMATICS/65_3_2_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_3_3_Mathematics.pdf` ← `MATHEMATICS/65_3_3_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_4_1_Mathematics.pdf` ← `MATHEMATICS/65_4_1_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_4_2_Mathematics.pdf` ← `MATHEMATICS/65_4_2_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_4_3_Mathematics.pdf` ← `MATHEMATICS/65_4_3_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_5_1Mathematics.pdf` ← `MATHEMATICS/65_5_1Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_5_1_Mathematics.pdf` ← `MATHEMATICS/65_5_1_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_5_2Mathematics.pdf` ← `MATHEMATICS/65_5_2Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_5_2_Mathematics.pdf` ← `MATHEMATICS/65_5_2_Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_5_3Mathematics.pdf` ← `MATHEMATICS/65_5_3Mathematics.pdf`
- `2024/Question papers/2024 Mathematics - 65_5_3_Mathematics.pdf` ← `MATHEMATICS/65_5_3_Mathematics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2025-COMPTT/XII/MATHEMATICS.zip

- `2025/Marking schemes/2025 Compartment Mathematics Marking Scheme - MS 041_65(B)S Mathematics 2024-25.pdf` ← `MATHEMATICS/MS 041_65(B)S Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Compartment Mathematics Marking Scheme - MS 041_65-S-1 Mathematics 2024-25.pdf` ← `MATHEMATICS/MS 041_65-S-1 Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Compartment Mathematics Marking Scheme - MS 041_65-S-2 Mathematics 2024-25.pdf` ← `MATHEMATICS/MS 041_65-S-2 Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Compartment Mathematics Marking Scheme - MS 041_65-S-3 Mathematics 2024-25.pdf` ← `MATHEMATICS/MS 041_65-S-3 Mathematics 2024-25.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/XII/Math.zip

- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65 (B) Mathematics 2024-25.pdf.pdf` ← `Math/041 Mathematics/XII_MS 041_65 (B) Mathematics 2024-25.pdf.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-1-1 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-1-1 Mathematics 2024-25_.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-1-2 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-1-2 Mathematics 2024-25_.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-1-3 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-1-3 Mathematics 2024-25_.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-2-1 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-2-1 Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-2-2 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-2-2 Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-2-3 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-2-3 Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-4-1 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-4-1 Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-4-2 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-4-2 Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-4-3 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-4-3 Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-5-1 Mathematics 2024-25.pdf.pdf` ← `Math/041 Mathematics/XII_MS 041_65-5-1 Mathematics 2024-25.pdf.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-5-2 Mathematics 2024-25.pdf.pdf` ← `Math/041 Mathematics/XII_MS 041_65-5-2 Mathematics 2024-25.pdf.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-5-3 Mathematics 2024-25.pdf.pdf` ← `Math/041 Mathematics/XII_MS 041_65-5-3 Mathematics 2024-25.pdf.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-6-1 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-6-1 Mathematics 2024-25_.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-6-2 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-6-2 Mathematics 2024-25_.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-6-3 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-6-3 Mathematics 2024-25_.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-7-1 Mathematics 2024-25.pdf` ← `Math/041 Mathematics/XII_MS 041_65-7-1 Mathematics 2024-25.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-7-2 Mathematics 2024-25.pdf.pdf` ← `Math/041 Mathematics/XII_MS 041_65-7-2 Mathematics 2024-25.pdf.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 041_65-7-3 Mathematics 2024-25.pdf.pdf` ← `Math/041 Mathematics/XII_MS 041_65-7-3 Mathematics 2024-25.pdf.pdf`
- `2025/Marking schemes/2025 Mathematics Marking Scheme - XII_MS 241_465 Applied Math 2024-25.pdf` ← `Math/241 Applied Mathematics/XII_MS 241_465 Applied Math 2024-25.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025-COMPTT/XII/Mathematics.zip

- `2025/Question papers/2025 Compartment Mathematics - 65(B)-S Mathematics Blind.pdf` ← `Mathematics/65(B)-S Mathematics Blind.pdf`
- `2025/Question papers/2025 Compartment Mathematics - 65-S-1_Mathematics.pdf` ← `Mathematics/65-S-1_Mathematics.pdf`
- `2025/Question papers/2025 Compartment Mathematics - 65-S-2_Mathematics.pdf` ← `Mathematics/65-S-2_Mathematics.pdf`
- `2025/Question papers/2025 Compartment Mathematics - 65-S-3_Mathematics.pdf` ← `Mathematics/65-S-3_Mathematics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025/XII/MATHEMATICS.zip

- `2025/Question papers/2025 Mathematics - 65 B_Mathematics for Visually Impaired candidates.pdf` ← `MATHEMATICS/65 B_Mathematics for Visually Impaired candidates.pdf`
- `2025/Question papers/2025 Mathematics - 65-1-1_Mathematics.pdf` ← `MATHEMATICS/65-1-1_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-1-2_Mathematics.pdf` ← `MATHEMATICS/65-1-2_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-1-3_Mathematics.pdf` ← `MATHEMATICS/65-1-3_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-2-1_Mathematics.pdf` ← `MATHEMATICS/65-2-1_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-2-2_Mathematics.pdf` ← `MATHEMATICS/65-2-2_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-2-3_Mathematics.pdf` ← `MATHEMATICS/65-2-3_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-4-1_Mathematics.pdf` ← `MATHEMATICS/65-4-1_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-4-2_Mathematics.pdf` ← `MATHEMATICS/65-4-2_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-4-3_Mathematics.pdf` ← `MATHEMATICS/65-4-3_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-5-1_Mathematics.pdf` ← `MATHEMATICS/65-5-1_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-5-2_Mathematics.pdf` ← `MATHEMATICS/65-5-2_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-5-3_Mathematics.pdf` ← `MATHEMATICS/65-5-3_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-6-1_Mathematics.pdf` ← `MATHEMATICS/65-6-1_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-6-2_Mathematics.pdf` ← `MATHEMATICS/65-6-2_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-6-3_Mathematics.pdf` ← `MATHEMATICS/65-6-3_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-7-1_Mathematics.pdf` ← `MATHEMATICS/65-7-1_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-7-2_Mathematics.pdf` ← `MATHEMATICS/65-7-2_Mathematics.pdf`
- `2025/Question papers/2025 Mathematics - 65-7-3_Mathematics.pdf` ← `MATHEMATICS/65-7-3_Mathematics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026-COMPTT/XII/MATHEMATICS.zip

- `2026/Marking schemes/2026 Compartment Mathematics Marking Scheme - MS_XII_041_Mathematics_65(B)_7_2025-26_(Supplementary).pdf` ← `MATHEMATICS/MS_XII_041_Mathematics_65(B)_7_2025-26_(Supplementary).pdf`
- `2026/Marking schemes/2026 Compartment Mathematics Marking Scheme - MS_XII_041_Mathematics_65-7-1_2025-26_(Supplementary)_(1).pdf` ← `MATHEMATICS/MS_XII_041_Mathematics_65-7-1_2025-26_(Supplementary)_(1).pdf`
- `2026/Marking schemes/2026 Compartment Mathematics Marking Scheme - MS_XII_041_Mathematics_65-7-3_2025-26_-_Supplementary_(1).pdf` ← `MATHEMATICS/MS_XII_041_Mathematics_65-7-3_2025-26_-_Supplementary_(1).pdf`
- `2026/Marking schemes/2026 Compartment Mathematics Marking Scheme - MS_XII_041_Mathematics_65_7_2_2025-26_(Supplementary)_(1).pdf` ← `MATHEMATICS/MS_XII_041_Mathematics_65_7_2_2025-26_(Supplementary)_(1).pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026/XII/Mathematics.zip

- `2026/Marking schemes/2026 Mathematics Marking Scheme - 65_3_1_CBSE_XII_Mathematics_041.pdf` ← `Mathematics 041/65_3_1_CBSE_XII_Mathematics_041.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - 65_3_2_CBSE_XII_Mathematics_041.pdf` ← `Mathematics 041/65_3_2_CBSE_XII_Mathematics_041.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - 65_3_3_CBSE_XII_Mathematics_041.pdf` ← `Mathematics 041/65_3_3_CBSE_XII_Mathematics_041.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65-1-1_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65-1-1_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65-1-2_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65-1-2_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65-1-3_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65-1-3_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65-2-1_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65-2-1_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65-2-2_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65-2-2_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65-2-3_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65-2-3_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65-5-1_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65-5-1_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65-5-2_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65-5-2_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65-5-3_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65-5-3_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65B_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65B_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65_4_1_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65_4_1_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65_4_2_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65_4_2_2025-26.pdf`
- `2026/Marking schemes/2026 Mathematics Marking Scheme - MS_XII_041_Mathematics_65_4_3_2025-26.pdf` ← `Mathematics 041/MS_XII_041_Mathematics_65_4_3_2025-26.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026-COMPTT/XII/MATHEMATICS.zip

- `2026/Question papers/2026 Compartment Mathematics - 65(B)-7-Mathematics.pdf` ← `MATHEMATICS/65(B)-7-Mathematics.pdf`
- `2026/Question papers/2026 Compartment Mathematics - 65-7-1.pdf` ← `MATHEMATICS/65-7-1.pdf`
- `2026/Question papers/2026 Compartment Mathematics - 65-7-2.pdf` ← `MATHEMATICS/65-7-2.pdf`
- `2026/Question papers/2026 Compartment Mathematics - 65-7-3.pdf` ← `MATHEMATICS/65-7-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026/XII/Mathematics.zip

- `2026/Question papers/2026 Mathematics - 2413-1_65-1-1_Mathematics.pdf` ← `Mathematics/2413-1_65-1-1_Mathematics.pdf`
- `2026/Question papers/2026 Mathematics - 2413-2_65-1-2_Mathematics.pdf` ← `Mathematics/2413-2_65-1-2_Mathematics.pdf`
- `2026/Question papers/2026 Mathematics - 2413-3_65-1-3_Mathematics.pdf` ← `Mathematics/2413-3_65-1-3_Mathematics.pdf`
- `2026/Question papers/2026 Mathematics - 2414-1_65-2-1_Mathematics.pdf` ← `Mathematics/2414-1_65-2-1_Mathematics.pdf`
- `2026/Question papers/2026 Mathematics - 2414-2_65-2-2_Mathematics.pdf` ← `Mathematics/2414-2_65-2-2_Mathematics.pdf`
- `2026/Question papers/2026 Mathematics - 65(B) R Mathematics.pdf` ← `Mathematics/65(B) R Mathematics.pdf`
- `2026/Question papers/2026 Mathematics - 65-2-3_Mathematics.pdf` ← `Mathematics/65-2-3_Mathematics.pdf`
- `2026/Question papers/2026 Mathematics - 65-3-1 R.pdf` ← `Mathematics/65-3-1 R.pdf`
- `2026/Question papers/2026 Mathematics - 65-3-2 R.pdf` ← `Mathematics/65-3-2 R.pdf`
- `2026/Question papers/2026 Mathematics - 65-3-3 R.pdf` ← `Mathematics/65-3-3 R.pdf`
- `2026/Question papers/2026 Mathematics - 65-4-1 R.pdf` ← `Mathematics/65-4-1 R.pdf`
- `2026/Question papers/2026 Mathematics - 65-4-2 R.pdf` ← `Mathematics/65-4-2 R.pdf`
- `2026/Question papers/2026 Mathematics - 65-4-3 R.pdf` ← `Mathematics/65-4-3 R.pdf`
- `2026/Question papers/2026 Mathematics - 65-5-1 R.pdf` ← `Mathematics/65-5-1 R.pdf`
- `2026/Question papers/2026 Mathematics - 65-5-2 R.pdf` ← `Mathematics/65-5-2 R.pdf`
- `2026/Question papers/2026 Mathematics - 65-5-3 R.pdf` ← `Mathematics/65-5-3 R.pdf`

Total: 211 PDF files (106 question papers, 105 marking schemes).