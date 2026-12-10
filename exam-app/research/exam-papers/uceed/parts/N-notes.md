# UCEED notes (agent N)

## Checks (all pass)
| year | rows | n_questions | marks sum | printed max (Part A + Part B) |
|---|---|---|---|---|
| 2021 | 69 | 69 | 300 | 300 (A 240 + B 60) |
| 2022 | 69 | 69 | 300 | 300 (A 240 from section totals 72/72/96 + B 60) |
| 2023 | 69 | 69 | 300 | 300 (A 240 + B 60) |
| 2024 | 59 | 59 | 300 | 300 (A 200 + B 100) |
| 2025 | 59 | 59 | 300 | 300 (A 200 + B 100; see caveat) |
| 2026 | 59 | 59 | 300 | 300 (A 200 + B 100) |

Part B questions ARE in every PDF, so printed_max = Part A + Part B. No choice in any paper (all questions compulsory).
All chapters are keys in chapters.json (UD-1..UD-7, UB-1, UB-2). No `X:` topics used.

## Printed marking schemes
- 2021: NAT 18 x 4, no negative. MSQ 18 x 4, -0.19, no partial marking. MCQ 32 x 3, -0.71. Part B: 1 drawing question, 60, no negative.
- 2022: the PDF has no instruction page. Only section headers: NAT 72 marks (18), MSQ 72 (18), MCQ 96 (32), Part B "30 minutes - 60 marks". Per-question marks are derived from those totals (4/4/3/60). Negative marking and partial marking are NOT printed, so `neg` is left empty for every 2022 row (flagged).
- 2023: NAT 18 x 4, no negative. MSQ 18 x 4 with partial marks (+3, +2, +1 as for 2024), wrong = -1. MCQ 32 x 3, -0.71. Part B 60. (The summary table in the PDF text is garbled, but the section text is clear.) Full marks recorded for MSQ.
- 2024: NAT 14 x 4 (56), MSQ 15 (60) full 4 with partial +3/+2/+1, wrong -1, MCQ 28 x 3 (84), -0.71. Part A 200. Part B: 2 drawing questions x 50 = 100, no negative.
- 2025: same structure as 2024 and 2026 (Section 2 = 60 marks / 15 MSQ, Section 3 = 84 marks / 28 MCQ at 3 and -0.71, Part B "100 marks", 2 x 50 printed). Pages 1-3 (instructions, Section 1 heading) are images with no extractable text and the PDF could not be rendered, so NAT 4/0 and MSQ partial/-1 are inferred from 2024/2026 and from the answer key layout. Flag: not verified visually.
- 2026: as 2024. Part B criteria itemised as 5 x 10 per question.

## Limitations (important)
- PDF page rendering is not available in this environment (Read of PDF pages fails: pdftoppm missing). All questions were therefore classified from `pdftotext` text only. Most UCEED questions are figure-based, so the gists describe the printed stem text and the chapter was chosen from the stem; the figures were not inspected. Treat chapter and concept for figure-heavy items as best-effort.
- `source` is `text` for rows read from extracted text, `image` for rows whose stem had no extractable text (2021: 48, 52, 66; 2022: 3, 38, 48, 54, 57; 2023: 14, 44, 52, 65, 68). For these the gist is a placeholder and the chapter is a guess (flagged). 2023 Q42 and 2021 Q39 had little or no stem text (flagged / read from options).
- Answer keys were used only for sanity checks of question type, not for gists.
- `date` left empty in N-papers.tsv: exam dates are not printed in the PDFs and none were invented.
- Part B q_no: 2021 Q.1 and 2022 Q.69, 2023 Q.69 as printed; 2024 and 2025 print "Q.1 / Q.2" in Part B but the instructions number them 58/59 (2024) so 58/59 used for 2024, 2025 (flagged); 2026 prints Q.58/Q.59.
- Part B chapters: UB-1 Drawing (the scene sketch), UB-2 Design aptitude (the product design question, from 2024 on).
- Q.2 2023 "Use 22/7 for pi" etc. were left out of gists; no question text is reproduced.
- 2021 Q.9/Q.18 etc.: "Fonts/typography" and counting questions went to UD-3; recall of Indian culture, crafts, geography and civic facts to UD-4; science/mechanisms/materials/photography to UD-2; letter and word puzzles to UD-6; analytical puzzles, number sequences, arithmetic word problems to UD-5.
