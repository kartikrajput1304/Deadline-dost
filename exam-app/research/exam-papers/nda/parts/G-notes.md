# Agent G notes: UPSC NDA & NA, Mathematics (3 papers)

## Checks
| year | paper | rows | n_questions printed | marks sum | printed max |
|---|---|---|---|---|---|
| 2025 | II Maths | 120 | 120 | 300 | 300 |
| 2026 | I Maths | 120 | 120 | 300 | 300 |
| 2026 | II Maths | 120 | 120 | 300 | 300 |

Every chapter is a key in chapters.json "Mathematics" or an `X:` topic. No choice of questions in any paper (all 120 compulsory), so no marks_offered column.

## Marks and negative marking
- Marks per question are not printed as a number. Each booklet says "All items carry equal marks", Maximum Marks 300, 120 items: so 300/120 = 2.5 per question.
- Instruction 10(i): one-third of the question's marks is deducted for a wrong answer; so neg = 2.5/3 = 0.83 (rounded from 0.8333). More than one answer = wrong; blank = no penalty.

## Source and method
- All three PDFs are scanned images with no text layer (pdftotext returned nothing). I rendered each page and read the English pages visually, so `source` = image for every row. Booklet series A in each case.
- Layout: Hindi and English pages alternate; English pages are the odd pages 3-43. Page 1 is the Hindi cover and instructions; the English instructions (with 300 marks and the penalty rule) are on the back cover, page 48.
- Gists are my own wording. Where the original used absolute-value bars I wrote abs(...) so the pipe character could not break the table.
- Answer key (2026-I) was not used; no row depends on it.

## Types
- MCQ1 for ordinary single-correct items.
- PARA for items under a "For the following N items" stem (shared data); flag says which question numbers share the stem.
- AR for "Consider the following statements ... which is/are correct" and Statement-I/Statement-II items (all still single-correct options). Item 2025 Q15, 2026-I Q21 etc. are in this group. Where an AR-style item sits inside a PARA stem, it is typed PARA and flagged `statement-type`.

## Dates
- `date` column is empty: the question papers do not print the exam date and I did not want to guess (the date digits in the UPSC file names are upload dates, not necessarily exam dates).

## Unclear / judgement calls
- Stem boundaries: 2025 Q23-24, 2026-I Q55-56, 97-98, 99-100 were inferred from the "For the following/next N items" headings and the layout.
- 2026-I Q97 (a derivative combination) is tied to the e^(x+y) differential equation stem as the heading says, so typed PARA, chapter M12-9.
- 2026-II Q72 denominator is printed oddly (ax + bx + c squared); gist stays generic.
- Chapter picks for borderline items: set/relation counting under M11-1/M11-2 or M12-1; probability split by NCERT: simple/equally-likely and addition rule = M11-14; conditional, independent, Bayes, binomial, random variables = M12-13; mean/variance/SD of data = M11-13.
- Spherical geometry, properties of triangles, heights and distances, binary numbers, number theory (trailing zeros, remainders) and correlation/regression are in the NDA syllabus but not in the listed NCERT chapters, so they are `X:`.

## X: topics used (rows)
- X:Properties of Triangles: 7 (2026-I Q33, 36, 37; 2026-II Q3-6)
- X:Sphere: 4 (2025 Q53-54; 2026-I Q63-64)
- X:Correlation and Regression: 3 (2026-I Q111; 2026-II Q104, 108)
- X:Number Theory: 2 (2025 Q4, Q9)
- X:Number Systems (Binary): 2 (2025 Q41; 2026-II Q41)
- X:Heights and Distances: 2 (2026-II Q1-2)
- X:Logarithms and Exponential Equations: 1 (2026-I Q13)

## Skipped
- The three General Ability Test papers (another agent). The answer keys were not tabulated.
