# Agent O notes: JEE Main Paper 2 (jeep2), 2025

## What each file contained
- `jeep2-2025-b-arch-30th-jan-2025-shift-2.pdf` (71 pp): B.Arch (Paper 2A), 30 Jan 2025 Shift 2. 400 marks, 180 min. Mathematics A (Q1-20 MCQ), Mathematics B (Q21-25 numerical, SA), Aptitude Test (Q26-75 MCQ), Drawing (Q76-77, 50 marks each). 77 questions.
- `jeep2-2025-b-planning-9th-apr-2025-shift-1.pdf` (139 pp): B.Planning (Paper 2B), 9 Apr 2025 Shift 1. Mathematics A Q1-20, Mathematics B Q21-25, Aptitude Q26-75, Planning Q76-100 (25 MCQ). 100 questions, 400 marks.
- `jeep2-2025-barch-bplan-9apr-shift1.pdf` (142 pp): the combined "B Arch B Planning 9th Apr 2025 Shift 1" paper, with Q1-75 (Maths + Aptitude, shared), Planning Q76-100, and Drawing Q101-102 (50 marks each); group total printed as 500 = 400 (2A) + 100 (2B Planning). It is a superset of the B.Planning file: 623 of its ~640 distinct images are byte-identical to ones in the B.Planning file, and the rest are garbled or re-encoded versions of the same stems.
- Extra file in the folder, not in MANIFEST: `jeep2-2025-b-arch-b-planning-9th-apr-2025-shift-1.pdf`, byte-identical (same md5) to the barch-bplan file. Skipped as a duplicate.

## How I tabulated
- 30 Jan B.Arch: file 1 (source_url ...202611201913623560.pdf).
- 9 Apr B.Arch: Q1-75 plus Drawing Q101-102 from the combined file (source_url ...2026112089207731.pdf).
- 9 Apr B.Plan: Q1-100 from the B.Planning file (source_url ...20261120181105606.pdf). Q1-75 are the same questions as in 9 Apr B.Arch (same shift, same images), so they appear in both papers (rows 1-75 duplicated, since each is a separate paper sat by a different candidate set). Deduplicate by concept counts if you want unique questions: unique 9 Apr questions = 75 + 25 Planning + 2 Drawing = 102.
- The combined file has several stems/options garbled (grey blocks) in its image layer. For those I read the clean copy in the B.Planning file (Q9, Q16, Q17, Q26, Q38, Q45, Q51/Q100 pie, etc.). Rows still carry a flag when a stem needed this.
- The PDFs have no renderable pages in this environment (no pdftoppm), so I extracted the embedded JPEGs in order and viewed them on contact sheets; every row has source=`image`. English versions used (each stem appears in English then Hindi).

## Printed marking scheme
- MCQ (Mathematics A, Aptitude, Planning): +4 correct, -1 wrong (printed "Correct Marks 4 Wrong Marks 1").
- Mathematics B numerical (SA, "Response Type: Numeric"): also printed Correct 4, Wrong 1. So numerical answers carry a -1 negative.
- Drawing (SUBJECTIVE, "Offline"): 50 marks each, 2 questions; no negative (neg 0).
- Math A 20 x 4 = 80; Math B 5 x 4 = 20; Aptitude 50 x 4 = 200; Drawing 2 x 50 = 100; Planning 25 x 4 = 100. All mandatory (25 Maths + 50 Aptitude all to be attempted).

## Per-paper check
| paper | printed_max | sum of marks | n_questions | rows | result |
|---|---|---|---|---|---|
| 30 Jan B.Arch | 400 | 400 | 77 | 77 | OK |
| 9 Apr B.Arch | 400 | 400 | 77 | 77 | OK |
| 9 Apr B.Plan | 400 | 400 | 100 | 100 | OK |
All chapters are keys in chapters.json (no `X:` topics, one `0`). No paper has a choice at paper level (marks_offered column not needed).

## Flags / unclear
- Drawing questions: the PDFs print the question statements (sketching/design tasks) but not any answer sheet, since drawing is offline. printed_max matches the 50 + 50 printed.
- 30 Jan Q77 and 9 Apr Q102 are printed as "X OR Y" (candidate does one). Each is one row of 50 marks.
- Drawing chapters are judgement calls: DT-1 (urbanscape) for sports court / India Gate / street-food scenes; 30 Jan Q76 (monochrome rendering of a decorative face picture) fits no DT chapter, so chapter `0`.
- 9 Apr Q100 (pie chart): the English and Hindi stems differ in the PDFs (a "shaded portion %" version and a "total % of Ragi and Wheat after transfers" version). Counted as one question.
- Chapter picks for Aptitude: view/top-view/elevation questions AA-6; visible-surface counting AA-2; mirror/water images AA-5; figure-series, odd-one-out, counting figures, direction sense, analogies AA-3; scale/proportion/colour AA-4; buildings, materials, acronyms, matching, statements AA-1. Some are judgement calls. Planning: PL-1 general awareness, PL-2 social sciences (geography, history), PL-3 charts/contours/reasoning.
- Several Aptitude Q (SDG, GRIHA, ECBC, HRIDAY, statements on wind/Capricorn) are general awareness but sit in the Aptitude section, so tagged Architecture Aptitude AA-1.
- Maths chapter calls: 30 Jan Q1/Q2 and 9 Apr Q1/Q2 as M11-2; 9 Apr Q14 parallelogram area M12-10 (vector approach) could also be M11-11 coordinate geometry; 9 Apr Q17 M12-4 (determinant) mixes limits.
- No answer keys in these PDFs; none used.
