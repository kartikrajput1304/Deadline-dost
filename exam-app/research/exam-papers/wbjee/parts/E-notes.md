# Agent E notes: WBJEE 2022-2026

## Check results (rows = n_questions, marks sum = printed max; all computed by script on the written files)
| Year | Paper | Rows | n_questions | Marks sum | Printed max |
|---|---|---|---|---|---|
| 2022 | Maths | 75 | 75 | 100 | 100 |
| 2022 | Phy-Chem | 80 | 80 | 100 | 100 |
| 2023 | Maths | 75 | 75 | 100 | 100 |
| 2023 | Phy-Chem | 80 | 80 | 100 | 100 |
| 2024 | Maths | 75 | 75 | 100 | 100 |
| 2024 | Phy-Chem | 80 | 80 | 100 | 100 |
| 2025 | Maths | 75 | 75 | 100 | 100 |
| 2025 | Phy-Chem | 80 | 80 | 100 | 100 |
| 2026 | Maths | 75 | 75 | 100 | 100 |
| 2026 | Phy-Chem | 80 | 80 | 100 | 100 |

Every chapter value was validated as a key in chapters.json, an `X:` topic, or `0`. No paper was skipped.

## Marking scheme (from the 2022 Phy-Chem instruction page and section headers; same layout all years)
- Category-1: 1 mark, one correct option, negative 1/4.
- Category-2: 2 marks, one correct option, negative 1/2.
- Category-3: 2 marks, one or more correct options, no negative; partial credit = 2 x (correct options marked) / (total correct), and any wrong option marked gives zero.
- Maths: Q1-50 Cat-1, Q51-65 Cat-2, Q66-75 Cat-3. Phy-Chem: Physics Q1-30 / 31-35 / 36-40, Chemistry Q41-70 / 71-75 / 76-80.
- Types: Cat-1 and Cat-2 are MCQ1; Cat-3 is multi-correct (see the `type` column in E.tsv).
- Papers are bilingual (English and Bengali); English text was used. Booklet series A.
- `date` in E-papers.tsv is blank: the exam dates are not printed in the files I read and I did not guess.

## Method and reliability
- Only the 2023 PDFs have a text layer (source = text). The other 8 PDFs are scans (source = image), read by rendering pages and viewing/OCR. Scan quality is poor for 2025 and 2026 and for 2022 Maths; 2022 Phy-Chem pages were all viewed directly and are legible.
- Gists are my own paraphrases, at most 160 characters.
- Flag counts (column `flag`, text partly unreadable / chapter unsure): 2022 Maths 2, 2023 Maths 1, 2024 Maths 1, 2026 Maths 11, 2024 Phy-Chem 2, 2025 Phy-Chem 11, 2026 Phy-Chem 4. Treat flagged rows, especially 2025 Phy-Chem Q1-3, Q14, Q43, Q67, Q69 (Q69 text unreadable, chapter 0) and 2026 Maths, as lower confidence: the chapter may be a guess.
- I did not solve or verify answers; no answer key is recorded.

## Chapter "0" used
2024 Phy-Chem Q80 (mixed statements across topics), 2025 Phy-Chem Q69 (unreadable), 2026 Phy-Chem Q70 (not assignable).

## Judgement calls
- Physics: P12-1 for pure Gauss-law/field items, P12-2 for potential, capacitance and conductors; surface tension of drops mapped to P11-9; AC phase items P12-7; induced charge/loop items P12-6; P12-5 only for magnetism-and-matter items.
- Chemistry: organic reasoning on SN1/SN2 and benzyne mapped to C12-6; Grignard and carbonyl items to C12-8; conformers, radical bromination and hydrogenation to C11-9; tautomerism, isomerism, radical stability and hybridisation of carbanions to C11-8 or C11-4.

## X: topics used (no chapters.json key exists)
States of Matter (12), p-Block Elements (11), Qualitative Inorganic Analysis (6), Applied Kinematics (5, Maths), Solid State (5), Number Theory (2), Mathematical Induction (2), Hydrogen (2), Nuclear Chemistry (2), Logarithmic Equations (2), Logarithmic Inequalities (1), Exponential Equations (1), s-Block Elements (1), Surface Chemistry (1).

## Working files
Scripts and per-paper data are in the session scratchpad under E_wbjee (build.py, asm.py, data/, out/); only the three deliverables are in this folder.
