# Agent B notes: JEE Advanced 2024-2026, Papers 1 and 2

Source: `pdftotext -layout` text of each PDF (source = `text` for all rows). Subject order in every paper is Mathematics, Physics, Chemistry.

## Check results (marks sum = printed max 180; rows = questions printed)
| Paper | Rows | Marks sum | Printed max | Result |
|---|---|---|---|---|
| 2024 P1 | 51 | 180 | 180 | OK (17 Q per subject: 4 MCQ1 +3/-1, 3 MCQM +4/-2, 6 NUM +4, 4 MATCH +3/-1) |
| 2024 P2 | 51 | 180 | 180 | OK (4 MCQ1, 3 MCQM, 6 NUM, S4 = 4 paragraph Qs +3 each, no negative) |
| 2025 P1 | 48 | 180 | 180 | OK (16 Q per subject: 4 MCQ1 +3/-1, 3 MCQM +4/-2, 6 NUM +4, 3 MATCH +4/-1) |
| 2025 P2 | 48 | 180 | 180 | OK (4 MCQ1 +3/-1, 4 MCQM +4/-2, 8 NUM +4) |
| 2026 P1 | 48 | 180 | 180 | OK (4 MCQ1 +3/-1, 4 MCQM +4/-1, 4 NUM +4, 4 MATCH +4/-1) |
| 2026 P2 | 54 | 180 | 180 | OK (4 MCQ1 +3/-1, 5 MCQM +4/-1, 5 NUM +4, S4 = 4 Qs from 2 stems, +2 each, no negative) |

No choice-of-questions in any paper; all rows are compulsory. For MCQM, `marks` is the full +4 (partial marks +1/+2/+3 not recorded). Negative for MCQM is -2 in 2024/2025 and -1 in 2026. `neg` for NUM and PARA sections is 0.

## Skipped
The -aat files (as instructed). Years 2021-2023 were not in my assignment.

## Unclear / flags
- Paper dates are not printed in the PDFs, so `date` is blank in B-papers.tsv.
- The 2025 PDFs are "Final Answer Key" versions and the 2026 PDFs also print answers. The answers were treated as data only. They show: 2025 P2 Physics Q4 "MARKS TO ALL"; 2026 P1 Physics Q4 "A or B"; 2026 P2 Physics Q8 "BD or D". I did not flag these in the rows other than 2025 P2 Phy Q4 and 2026 P1 Phy Q4.
- Figures, structures and graphs are images that pdftotext does not return. Chemistry organic structure questions (2024 P1 C16, C17, P2 C3; 2025 P1 C13, C16; 2025 P2 C3, C4, C7; 2026 P1 C4, C8, C11, C15, C16; 2026 P2 C3, C4, C6, C8, C14) were classified from the surrounding text and reagent names only, so chapter and concept are inferred and marked in `flag`. Page rendering (pdftoppm) was not available, so I could not view them.
- Chapter is "unsure" for a few mixed-topic questions (marked in `flag`).
- Section 4 of 2024 P2 and 2026 P2 is typed PARA (paragraph or stem set, one row per question). Section 4 of other papers is MATCH.
- 2026 P1 Math Q15 mixes matrices and vectors; filed under M12-3.

## X: topics used
X:Logarithms and Exponents, X:Polynomials and Inequalities, X:p-Block Elements, X:States of Matter, X:Solid State, X:Surface Chemistry, X:Chemistry in Everyday Life, X:Inorganic Qualitative Analysis, X:Polymers
