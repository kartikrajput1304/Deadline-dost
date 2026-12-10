# Agent C notes: JEE Main 2025 (7 papers)

## Checks (run with a script over C.tsv)
Every paper: 75 rows, marks sum 300, printed max 300 (all questions mandatory, no choice; +4/-1 for MCQ and numerical alike).

| Paper | rows | marks sum | printed max |
|---|---|---|---|
| 23 Jan S2 | 75 | 300 | 300 |
| 28 Jan S1 | 75 | 300 | 300 |
| 2 Apr S1 | 75 | 300 | 300 |
| 3 Apr S1 | 75 | 300 | 300 |
| 4 Apr S1 | 75 | 300 | 300 |
| 7 Apr S1 | 75 | 300 | 300 |
| 8 Apr S2 | 75 | 300 | 300 |

All chapters are keys in chapters.json, `X:...` or `0`. All gists are at most 160 characters. No paper skipped.
Layout in every paper: Q1-20 Maths A, Q21-25 Maths B (numerical), Q26-45 Physics A, Q46-50 Physics B, Q51-70 Chemistry A, Q71-75 Chemistry B.
Subject, section, marks and neg were derived from this layout and agree with the section headers and "Correct Marks : 4 Wrong Marks : 1" in the text layer.

## Unreadable questions (chapter `0`, concept `unreadable`)
The question images are missing or blank in the official PDFs, so these rows carry no real classification. Their `type` follows the section; `nature` is a placeholder and not reliable.
- 23 Jan S2: Q11, 18, 35, 36, 51, 59
- 28 Jan S1: Q3, 12, 51, 62, 68
- 4 Apr S1: Q32-75 (44 questions). The PDF holds only 266 embedded images in total and none for these questions: all of Physics from Q32 onward and all of Chemistry are blank. Only Maths Q1-25 and Physics Q26-31 are readable.
- 2 Apr S1, 3 Apr S1, 7 Apr S1, 8 Apr S2: none. In 8 Apr S2 a few option images did not render, but the stems were readable.

## Partly unclear
- Stem partly corrupt, chapter inferred or read from the Hindi version: 23 Jan S2 Q46, Q60, Q64; 28 Jan S1 Q18, Q23, Q24, Q27, Q35, Q37, Q38, Q45, Q55, Q59, Q70.
- Flagged "chapter unsure": 23 Jan S2 Q1; 28 Jan S1 Q11, Q61; 2 Apr S1 Q6, Q61, Q75; 7 Apr S1 Q1.
- Type convention: statement-combination and statement I/II questions are typed `AR`; list matching is `MATCH`.
- Chapter call: Dalton's-law partial pressure (7 Apr S1 Q51) is outside the listed chapters, so `X:Gaseous State`.

## `X:` topics used
X:p-Block Elements, X:Alloys, X:Qualitative Analysis, X:Gaseous State
