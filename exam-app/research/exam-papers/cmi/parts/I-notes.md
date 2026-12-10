# Agent I notes: CMI BSc entrance (exam id cmi), subject Mathematics

All six papers done; all read from extracted text (source=text). No papers skipped. No choice papers, so marks_offered is empty everywhere. neg = 0 everywhere.

## Checks (sum of marks vs printed_max; rows vs n_questions)
| Paper | printed_max | sum of rows | rows (= n_questions) |
|---|---|---|---|
| 2021 UG | 100 (A 40 + B 60) | 100 | 16 (10 A + 6 B) |
| 2022 22 May | 120 (A 40 + B 80) | 120 | 16 |
| 2022 23 May | 120 | 120 | 16 |
| 2023 UG | 120 | 120 | 19 |
| 2024 UG | 120 | 120 | 27 |
| 2025 UG | 120 | 120 | 23 |
All chapters are chapters.json "Mathematics" keys or X: names (checked by script).

## Row conventions
- n_questions in the papers file = number of rows, not printed question count. Differences: 2023 has 16 printed questions but A8, A9, A10 each have two separately entered parts (6 rows). 2024 Part A has 21 numbered questions (numbered 2-22) + 6 B = 27. 2025 Part A has 17 (numbered 2-18) + 6 B = 23.
- Part B problems with parts (a),(b)... print marks only for the whole problem, so one row per problem; the flag says "only whole N points printed". 2021 B1 and B2 each hold two independent sub-problems under one 10-point total.
- 2021 Part A: 4 statements per question, 4 marks only if all four are judged right (1 mark for three). Typed MCQM. 2022 and 2023 Part A: true/false/no-attempt statements, scoring 4/2/1/0, typed AR (7 objective questions in 2023, A1-A7).
- 2023 A8(a)/(b), A9(a)/(b), A10(a)/(b): paper says each of the 10 Part A questions is worth 4, so each part was set to 2 marks. This split is derived, not printed (flagged "marks derived"). It is the only unprinted marks assumption; the totals still match 40.
- 2024 and 2025 Part A: marks as printed per question in brackets. Option-number questions typed MCQ1 (2024 Q9-11, Q17-20; 2025 Q8). Fill-in-the-blank letter-string questions typed SHORT with a flag.
- Paper dates: 2021-08-01, 2022-05-22, 2022-05-23 (make-up), 2023-05-07, 2024-05-19, 2025-05-24.

## Flags / unclear
- 2022 B2, B5 and 22 May A5, 23 May A3 and 2025 B3: chapter unsure (flagged in rows).
- 2021 A1 "X:Logarithms and Exponentials" chosen since no Mathematics chapter covers it as a stand-alone topic.
- 23 May A10 repeats 22 May A3 (same matrix problem); same concept label used.
- 2021 B1 and B2 chapters assigned from sub-problem (i) only.
- PDF math symbols were partly garbled in text extraction; gists were written from the context and checked against the structure, not from options.

## X: topics used
X:Number Theory, X:Euclidean Geometry, X:Combinatorics, X:Logical Puzzles (2025 B3 only), X:Polynomials, X:Inequalities, X:Functional Equations, X:Infinite Series, X:Logarithms and Exponentials.
