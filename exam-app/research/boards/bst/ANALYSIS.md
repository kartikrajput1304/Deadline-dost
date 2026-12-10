# CBSE Class 12 Business Studies (054): board papers 2022–2026, analysis

Prepared 8 Dec 2026. Every paper and marking scheme in this folder comes from **cbse.gov.in** ([Question Papers](https://www.cbse.gov.in/cbsenew/question-paper.html), [Marking Schemes](https://www.cbse.gov.in/cbsenew/marking-scheme.html)). Unit names and official marks come from the 2025-26 syllabus on cbseacademic.nic.in.

## How this was done

- **Downloaded:** 100 question papers and 164 marking-scheme PDFs. They cover every series, set, medium and visually impaired paper CBSE published for 2022–2026, main and compartment. The list with source URLs is at the end.
- **Tabulated question by question (31 papers):** set 1 of every main-exam series, and set 1 of each compartment exam. Sets 2 and 3 and the other papers are downloaded but **not** tabulated. Sets within a series overlap only partly (for Physics, about 61–75% of lines), so this is a sample of one set per series.
- **Method:** 39 question papers are scanned images with no text layer. Scanned set-1 papers were rendered to page images and read visually; the rest were read from extracted text. Sonnet subagents tabulated each question: section, marks, type, chapter (syllabus numbering), concept, gist, nature, internal choice.
- **Self-check:** 31 papers passed; for those, the tabulated marks add up to the paper's maximum marks and the row count equals its number of questions. For some papers the agents did not view the cover page and took the maximum and question count from the printed instructions, the section structure or the marking-scheme header; each check line says so. 0 were flagged as mismatches; details in `data/checks-agent-*.txt`.
- **How OR is counted:** an internal-choice (OR) question's marks are counted once, under the first alternative's chapter. The alternative is counted as an appearance in the repeat tables.
- **Difficulty is a judgement, not a measurement.** Its proxy is the share of marks the tabulators classed by nature. Different agents read different years, so some rater difference is mixed into year-to-year trends.
- **Approximations:** the question types and the app's six-type scheme (MCQ, AR, VSA, SA, LA, CASE) are approximations of each paper's own section names. Topic counts group similar concept labels and are approximate lower bounds.
- **2022 used a different paper format.** The 2022 main and compartment papers were 40-mark Term II papers with 12 questions. From 2023 the paper is 80 marks and 34 questions. The 2022 papers are tabulated but left out of the 2027 ranking, which uses only 2023–2026 papers with an 80-mark maximum. If a chapter shows zero marks for 2022, it was not in that year's written paper.
- **Chapters follow the 2025-26 syllabus.** The official marks are given for groups of units (for example, units 1–3 together carry 16 marks), so the per-unit "official marks" column is blank. The group totals are shown in a separate table.
- **Question types.** Scenario-based questions are typed by their marks: SA for 3–4 marks, LA for 5–6 marks. Where an agent had typed a scenario with sub-parts as CASE, it was changed when the files were merged and the row was flagged "scenario with sub-parts".
- **Two-statement items are counted inconsistently.** One agent tagged the Statement I / Statement II items as MCQ and the others tagged them AR. Read the AR and MCQ lines in the type table as one 1-mark objective block of 20 marks.
- **Damaged text-source papers.** Some papers lost English lines next to the Hindi text. The missing wording came from the Hindi, the question frame or the official marking scheme, and each such row is flagged. This affects:
  - the 2022 papers 66/2/1, 66/4/1 and 66/6/1;
  - 2023 66/1/1 and the 2023 compartment 66/C/1;
  - 2024 66/1/1 and 66/2/1.
- **Picture-based MCQs.** In text-source papers the picture could not be seen. Those items were read from the stem, the options and the printed substitute question for visually impaired candidates, and are flagged.
- **One duplicate block was removed.** Agent A's file held an incomplete first copy of 2022 66/4/1 (Q1–10) as well as the full copy. The incomplete copy was removed when the files were merged.

## 1. Paper format by year

| Year | Max marks (tabulated main papers) | Questions per paper | Papers tabulated |
|---|---|---|---|
| 2022 | 40 | 12 | 5 |
| 2023 | 80 | 34 | 5 |
| 2024 | 80 | 34 | 5 |
| 2025 | 80 | 34 | 6 |
| 2026 | 80 | 34 | 5 |

**Average marks per main paper by question type:**

| Type | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| MCQ / objective | 0 | 19.4 | 17.6 | 17.7 | 16.4 |
| Assertion–reason | 0 | 0.6 | 2.4 | 2.3 | 3.6 |
| Very short answer | 8 | 0 | 0 | 0 | 0 |
| Short answer | 12 | 36 | 36 | 36 | 36 |
| Long answer | 20 | 24 | 24 | 24 | 24 |
| Case / source / passage based | 0 | 0 | 0 | 0 | 0 |

## 2. Unit-wise weightage per year

Average marks per tabulated main-exam paper (n = number of papers). Years with a different maximum are marked in section 1.

| Unit | Official marks (2025-26) | 2022 (n=5) | 2023 (n=5) | 2024 (n=5) | 2025 (n=6) | 2026 (n=5) |
|---|---|---|---|---|---|---|
| 1. Nature and Significance of Management | – | 0 | 7.2 | 6 | 6.5 | 6.6 |
| 2. Principles of Management | – | 0 | 6.2 | 6.2 | 6.5 | 6 |
| 3. Business Environment | – | 0 | 2.6 | 3.8 | 3 | 3.4 |
| 4. Planning | – | 0.4 | 7.6 | 6.2 | 6.5 | 6.4 |
| 5. Organising | – | 0 | 6.4 | 7.8 | 7.5 | 7.6 |
| 6. Staffing | – | 10.6 | 7.2 | 8.4 | 6.3 | 8.4 |
| 7. Directing | – | 5 | 8.8 | 6.2 | 10.3 | 7.8 |
| 8. Controlling | – | 4 | 4 | 5.4 | 3.3 | 3.8 |
| 9. Financial Management | – | 6.8 | 8.4 | 9 | 10.2 | 8.6 |
| 10. Financial Markets | – | 8.2 | 6.6 | 6 | 4.8 | 6.4 |
| 11. Marketing Management | – | 0 | 10 | 9.4 | 10.7 | 9.8 |
| 12. Consumer Protection | – | 5 | 5 | 5.6 | 4.3 | 5.2 |
| **Total** | 80 | 40 | 80 | 80 | 80 | 80 |

Official marks are given per unit group:

| Unit group | Official marks | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|
| 1+2+3 | 16 | 0 | 16 | 16 | 16 | 16 |
| 4+5 | 14 | 0.4 | 14 | 14 | 14 | 14 |
| 6+7+8 | 20 | 19.6 | 20 | 20 | 20 | 20 |
| 9+10 | 15 | 15 | 15 | 15 | 15 | 15 |
| 11+12 | 15 | 5 | 15 | 15 | 15 | 15 |

**Chapter-wise average marks per main paper:**

| Ch | Chapter | 2022 | 2023 | 2024 | 2025 | 2026 | Avg 2023–26 |
|---|---|---|---|---|---|---|---|
| 1 | Nature and Significance of Management | 0 | 7.2 | 6 | 6.5 | 6.6 | 6.6 |
| 2 | Principles of Management | 0 | 6.2 | 6.2 | 6.5 | 6 | 6.2 |
| 3 | Business Environment | 0 | 2.6 | 3.8 | 3 | 3.4 | 3.2 |
| 4 | Planning | 0.4 | 7.6 | 6.2 | 6.5 | 6.4 | 6.7 |
| 5 | Organising | 0 | 6.4 | 7.8 | 7.5 | 7.6 | 7.3 |
| 6 | Staffing | 10.6 | 7.2 | 8.4 | 6.3 | 8.4 | 7.6 |
| 7 | Directing | 5 | 8.8 | 6.2 | 10.3 | 7.8 | 8.3 |
| 8 | Controlling | 4 | 4 | 5.4 | 3.3 | 3.8 | 4.1 |
| 9 | Financial Management | 6.8 | 8.4 | 9 | 10.2 | 8.6 | 9.0 |
| 10 | Financial Markets | 8.2 | 6.6 | 6 | 4.8 | 6.4 | 6.0 |
| 11 | Marketing Management | 0 | 10 | 9.4 | 10.7 | 9.8 | 10.0 |
| 12 | Consumer Protection | 5 | 5 | 5.6 | 4.3 | 5.2 | 5.0 |

**Compartment papers** (one set each, chapter-wise marks):

| Ch | 2022 66/6/1 | 2023 66/C/1 | 2024 66/S/1 | 2025 66/S/1 | 2026 66/7/1 |
|---|---|---|---|---|---|
| 1. Nature and Significance of Management | 0 | 6 | 2 | 5 | 7 |
| 2. Principles of Management | 0 | 6 | 7 | 6 | 5 |
| 3. Business Environment | 0 | 4 | 7 | 5 | 4 |
| 4. Planning | 0 | 6 | 7 | 8 | 6 |
| 5. Organising | 0 | 8 | 7 | 6 | 8 |
| 6. Staffing | 10 | 9 | 6 | 1 | 6 |
| 7. Directing | 8 | 6 | 6 | 14 | 8 |
| 8. Controlling | 2 | 4 | 8 | 5 | 6 |
| 9. Financial Management | 5 | 10 | 11 | 8 | 10 |
| 10. Financial Markets | 10 | 5 | 4 | 7 | 5 |
| 11. Marketing Management | 0 | 10 | 9 | 11 | 9 |
| 12. Consumer Protection | 5 | 6 | 6 | 4 | 6 |

## 3. Nature of questions (difficulty proxy, qualitative)

| Nature | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| numerical | 0 | 0.8 | 0 | 1.2 | 0.8 |
| derivation | 0 | 0 | 0 | 0 | 0 |
| conceptual | 19 | 44.6 | 48 | 45.5 | 63 |
| diagram/graph | 0 | 0.2 | 0 | 1.8 | 0 |
| recall | 21 | 34.4 | 32 | 31.5 | 16.2 |

Each agent's per-paper difficulty notes are in `data/notes-agent-*.md`, clearly labelled as judgement.

## 4. Most-repeated topics

"Papers" counts tabulated papers (of 31) in which the topic appears, as a main question or an OR alternative. "Avg marks" is the marks per main paper, 2023–2026, from main questions only.

| # | Topic | Ch | Years (of 5) | Papers | Avg marks / paper |
|---|---|---|---|---|---|
| 1 | Financing decision, capital structure and trading on equity | 9 | 5 | 28 | 2.2 |
| 2 | Financial and non-financial incentives | 7 | 5 | 26 | 2.0 |
| 3 | Controlling: meaning and importance | 8 | 5 | 25 | 2.6 |
| 4 | Sources of recruitment | 6 | 5 | 24 | 2.0 |
| 5 | SEBI: objectives and functions | 10 | 5 | 23 | 1.2 |
| 6 | Training and development methods | 6 | 5 | 23 | 2.0 |
| 7 | Stock exchange: functions, trading and dematerialisation | 10 | 5 | 23 | 1.8 |
| 8 | Dimensions of business environment | 3 | 4 | 23 | 1.5 |
| 9 | Types of plans | 4 | 4 | 22 | 2.1 |
| 10 | Controlling process | 8 | 5 | 21 | 1.3 |
| 11 | Consumer rights | 12 | 5 | 21 | 1.6 |
| 12 | Dividend decision | 9 | 5 | 21 | 1.4 |
| 13 | Business environment: features and importance | 3 | 4 | 21 | 1.5 |
| 14 | Money market vs capital market | 10 | 5 | 20 | 1.5 |
| 15 | Primary and secondary markets; methods of floatation | 10 | 5 | 19 | 1.2 |
| 16 | Consumer redressal agencies and reliefs (CPA 2019) | 12 | 5 | 19 | 1.4 |
| 17 | Directing: features and importance | 7 | 5 | 19 | 1.3 |
| 18 | Factors affecting fixed capital | 9 | 5 | 19 | 1.9 |
| 19 | Fayol's principles of management | 2 | 4 | 19 | 2.3 |
| 20 | Functions of marketing | 11 | 4 | 19 | 2.6 |
| 21 | Barriers to communication and how to improve it | 7 | 4 | 19 | 2.1 |
| 22 | Principles of management: nature and significance | 2 | 4 | 19 | 1.2 |
| 23 | Functional and divisional structures | 5 | 4 | 19 | 2.2 |
| 24 | Staffing: meaning and importance | 6 | 5 | 18 | 0.8 |
| 25 | Organising: process and importance | 5 | 4 | 18 | 1.3 |
| 26 | Planning: features and importance | 4 | 4 | 18 | 2.1 |
| 27 | Leadership: features and styles | 7 | 5 | 17 | 1.0 |
| 28 | Factors affecting working capital | 9 | 5 | 17 | 1.7 |
| 29 | Coordination: nature and importance | 1 | 4 | 17 | 1.8 |
| 30 | Branding, packaging and labelling | 11 | 4 | 17 | 0.7 |
| 31 | Promotion mix: advertising, personal selling, sales promotion, PR | 11 | 4 | 17 | 0.9 |
| 32 | Management: meaning, features and importance | 1 | 4 | 17 | 2.0 |
| 33 | Financial planning | 9 | 5 | 16 | 1.3 |
| 34 | Consumer responsibilities | 12 | 5 | 16 | 1.1 |
| 35 | Selection process and tests | 6 | 5 | 15 | 1.6 |
| 36 | Delegation of authority | 5 | 4 | 15 | 1.5 |
| 37 | Marketing philosophies | 11 | 4 | 14 | 1.5 |
| 38 | Formal and informal organisation | 5 | 4 | 14 | 2.2 |
| 39 | Levels of management | 1 | 4 | 14 | 1.0 |
| 40 | Motivation and Maslow's need hierarchy | 7 | 5 | 13 | 0.9 |
| 41 | Communication: process, formal and informal | 7 | 5 | 13 | 1.0 |
| 42 | Techniques of scientific management | 2 | 4 | 13 | 1.1 |
| 43 | Investment (capital budgeting) decision | 9 | 5 | 12 | 0.6 |
| 44 | Staffing process | 6 | 5 | 12 | 1.1 |
| 45 | Marketing mix and product | 11 | 4 | 12 | 1.9 |

## 5. High-priority topics for 2027 (from this data only)

This ranking uses only the 21 main papers from 2023, 2024, 2025, 2026 (years whose paper had the current maximum of 80 marks). Topics are ranked by how many of those papers they appear in, then by average marks. It describes past papers; it is not a prediction or official guidance. Check it against the 2026-27 syllabus and sample paper.

| Rank | Topic | Ch | Appeared in (of 21) | Avg marks / paper |
|---|---|---|---|---|
| 1 | Financing decision, capital structure and trading on equity | 9 | 20 | 2.2 |
| 2 | Dimensions of business environment | 3 | 19 | 1.5 |
| 3 | Principles of management: nature and significance | 2 | 19 | 1.2 |
| 4 | Types of plans | 4 | 18 | 2.1 |
| 5 | Financial and non-financial incentives | 7 | 18 | 2.0 |
| 6 | Barriers to communication and how to improve it | 7 | 17 | 2.1 |
| 7 | Sources of recruitment | 6 | 17 | 2.0 |
| 8 | Stock exchange: functions, trading and dematerialisation | 10 | 17 | 1.8 |
| 9 | Business environment: features and importance | 3 | 17 | 1.5 |
| 10 | Dividend decision | 9 | 17 | 1.4 |
| 11 | SEBI: objectives and functions | 10 | 17 | 1.2 |
| 12 | Controlling: meaning and importance | 8 | 16 | 2.6 |
| 13 | Fayol's principles of management | 2 | 16 | 2.3 |
| 14 | Functional and divisional structures | 5 | 16 | 2.2 |
| 15 | Training and development methods | 6 | 16 | 2.0 |
| 16 | Factors affecting fixed capital | 9 | 16 | 1.9 |
| 17 | Money market vs capital market | 10 | 16 | 1.5 |
| 18 | Functions of marketing | 11 | 15 | 2.6 |
| 19 | Coordination: nature and importance | 1 | 15 | 1.8 |
| 20 | Planning: features and importance | 4 | 14 | 2.1 |
| 21 | Controlling process | 8 | 14 | 1.3 |
| 22 | Organising: process and importance | 5 | 14 | 1.3 |
| 23 | Primary and secondary markets; methods of floatation | 10 | 14 | 1.2 |
| 24 | Promotion mix: advertising, personal selling, sales promotion, PR | 11 | 14 | 0.9 |
| 25 | Management: meaning, features and importance | 1 | 13 | 2.0 |

**Chapters by average marks, 2023–2026:** Marketing Management 10.0, Financial Management 9.0, Directing 8.3, Staffing 7.6, Organising 7.3, Planning 6.7, Nature and Significance of Management 6.6, Principles of Management 6.2, Financial Markets 6.0, Consumer Protection 5.0, Controlling 4.1, Business Environment 3.2.

## Appendix A. Unit-wise marks for every tabulated paper

| Paper | Src | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | Unassigned | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2022 66/1/1 | image | 0 | 0 | 0 | 0 | 0 | 10 | 5 | 5 | 8 | 7 | 0 | 5 | 0 | 40 |
| 2022 66/2/1 | text | 0 | 0 | 0 | 0 | 0 | 12 | 6 | 2 | 5 | 10 | 0 | 5 | 0 | 40 |
| 2022 66/3/1 | image | 0 | 0 | 0 | 0 | 0 | 10 | 5 | 5 | 8 | 7 | 0 | 5 | 0 | 40 |
| 2022 66/4/1 | text | 0 | 0 | 0 | 2 | 0 | 9 | 6 | 3 | 8 | 7 | 0 | 5 | 0 | 40 |
| 2022 66/5/1 | image | 0 | 0 | 0 | 0 | 0 | 12 | 3 | 5 | 5 | 10 | 0 | 5 | 0 | 40 |
| 2022 Comp 66/6/1 | text | 0 | 0 | 0 | 0 | 0 | 10 | 8 | 2 | 5 | 10 | 0 | 5 | 0 | 40 |
| 2023 66/1/1 | text | 7 | 7 | 2 | 6 | 8 | 7 | 8 | 5 | 6 | 9 | 11 | 4 | 0 | 80 |
| 2023 66/2/1 | image | 10 | 4 | 2 | 12 | 2 | 8 | 8 | 4 | 12 | 3 | 9 | 6 | 0 | 80 |
| 2023 66/3/1 | text | 4 | 8 | 4 | 6 | 8 | 7 | 9 | 4 | 8 | 7 | 10 | 5 | 0 | 80 |
| 2023 66/4/1 | text | 11 | 3 | 2 | 7 | 7 | 7 | 11 | 2 | 5 | 10 | 9 | 6 | 0 | 80 |
| 2023 66/5/1 | image | 4 | 9 | 3 | 7 | 7 | 7 | 8 | 5 | 11 | 4 | 11 | 4 | 0 | 80 |
| 2023 Comp 66/C/1 | text | 6 | 6 | 4 | 6 | 8 | 9 | 6 | 4 | 10 | 5 | 10 | 6 | 0 | 80 |
| 2024 66/1/1 | text | 5 | 6 | 5 | 8 | 6 | 15 | 1 | 4 | 9 | 6 | 10 | 5 | 0 | 80 |
| 2024 66/2/1 | text | 6 | 6 | 4 | 5 | 9 | 6 | 7 | 7 | 6 | 9 | 9 | 6 | 0 | 80 |
| 2024 66/3/1 | text | 7 | 6 | 3 | 8 | 6 | 7 | 7 | 6 | 9 | 6 | 9 | 6 | 0 | 80 |
| 2024 66/4/1 | text | 6 | 6 | 4 | 6 | 8 | 7 | 9 | 4 | 12 | 3 | 9 | 6 | 0 | 80 |
| 2024 66/5/1 | text | 6 | 7 | 3 | 4 | 10 | 7 | 7 | 6 | 9 | 6 | 10 | 5 | 0 | 80 |
| 2024 Comp 66/S/1 | text | 2 | 7 | 7 | 7 | 7 | 6 | 6 | 8 | 11 | 4 | 9 | 6 | 0 | 80 |
| 2025 66/1/1 | image | 6 | 7 | 3 | 6 | 8 | 7 | 12 | 1 | 9 | 6 | 10 | 5 | 0 | 80 |
| 2025 66/2/1 | image | 10 | 5 | 1 | 6 | 8 | 8 | 6 | 6 | 9 | 6 | 11 | 4 | 0 | 80 |
| 2025 66/4/1 | image | 6 | 6 | 4 | 6 | 8 | 7 | 9 | 4 | 8 | 7 | 10 | 5 | 0 | 80 |
| 2025 66/5/1 | image | 7 | 8 | 1 | 8 | 6 | 6 | 12 | 2 | 9 | 6 | 10 | 5 | 0 | 80 |
| 2025 66/6/1 | image | 5 | 7 | 4 | 6 | 8 | 3 | 12 | 5 | 13 | 2 | 12 | 3 | 0 | 80 |
| 2025 66/7/1 | image | 5 | 6 | 5 | 7 | 7 | 7 | 11 | 2 | 13 | 2 | 11 | 4 | 0 | 80 |
| 2025 Comp 66/S/1 | text | 5 | 6 | 5 | 8 | 6 | 1 | 14 | 5 | 8 | 7 | 11 | 4 | 0 | 80 |
| 2026 66/1/1 | text | 9 | 6 | 1 | 6 | 8 | 10 | 5 | 5 | 8 | 7 | 11 | 4 | 0 | 80 |
| 2026 66/2/1 | text | 6 | 8 | 2 | 10 | 4 | 11 | 8 | 1 | 9 | 6 | 10 | 5 | 0 | 80 |
| 2026 66/3/1 | text | 7 | 6 | 3 | 6 | 8 | 7 | 8 | 5 | 8 | 7 | 11 | 4 | 0 | 80 |
| 2026 66/4/1 | text | 6 | 5 | 5 | 8 | 6 | 6 | 9 | 5 | 8 | 7 | 6 | 9 | 0 | 80 |
| 2026 66/5/1 | text | 5 | 5 | 6 | 2 | 12 | 8 | 9 | 3 | 10 | 5 | 11 | 4 | 0 | 80 |
| 2026 Comp 66/7/1 | text | 7 | 5 | 4 | 6 | 8 | 6 | 8 | 6 | 10 | 5 | 9 | 6 | 0 | 80 |

Question-level data: `data/questions.tsv`. Agents' notes: `data/notes-agent-*.md`; marks checks: `data/checks-agent-*.txt`.

## Appendix B. Every downloaded file and its source

All files came from archives on cbse.gov.in. Each was extracted and renamed `<year> [Compartment] <Subject> - <original name>`; the original name inside the archive is shown.

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2022/XII/Buisness_Studies.zip

- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66-1-1 BUSINESS STUDIES MS.pdf` ← `Buisness_Studies/66-1-1 BUSINESS STUDIES MS.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66-1-2 BUSINESS STUDIES MS.pdf` ← `Buisness_Studies/66-1-2 BUSINESS STUDIES MS.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66-1-3 BUSINESS STUDIES MS.pdf` ← `Buisness_Studies/66-1-3 BUSINESS STUDIES MS.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66-3-1 BUSINESS STUDIES MS.pdf` ← `Buisness_Studies/66-3-1 BUSINESS STUDIES MS.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66-3-2 BUSINESS STUDIES MS.pdf` ← `Buisness_Studies/66-3-2 BUSINESS STUDIES MS.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66-3-3 BUSINESS STUDIES MS.pdf` ← `Buisness_Studies/66-3-3 BUSINESS STUDIES MS.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66-5-1 BUSINESS STUDIES MS.pdf` ← `Buisness_Studies/66-5-1 BUSINESS STUDIES MS.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66-5-2 BUSINESS STUDIES MS.pdf` ← `Buisness_Studies/66-5-2 BUSINESS STUDIES MS.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66-5-3 BUSINESS STUDIES MS.pdf` ← `Buisness_Studies/66-5-3 BUSINESS STUDIES MS.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_1_1.pdf` ← `Buisness_Studies/hindi version/66_1_1.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_1_2.pdf` ← `Buisness_Studies/hindi version/66_1_2.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_1_3.pdf` ← `Buisness_Studies/hindi version/66_1_3.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_2_1.pdf` ← `Buisness_Studies/hindi version/66_2_1.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_2_2.pdf` ← `Buisness_Studies/hindi version/66_2_2.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_2_3.pdf` ← `Buisness_Studies/hindi version/66_2_3.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_3_1.pdf` ← `Buisness_Studies/hindi version/66_3_1.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_3_2.pdf` ← `Buisness_Studies/hindi version/66_3_2.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_3_3.pdf` ← `Buisness_Studies/hindi version/66_3_3.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_4_1.pdf` ← `Buisness_Studies/hindi version/66_4_1.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_4_2.pdf` ← `Buisness_Studies/hindi version/66_4_2.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_4_3.pdf` ← `Buisness_Studies/hindi version/66_4_3.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_5_1.pdf` ← `Buisness_Studies/hindi version/66_5_1.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_5_2.pdf` ← `Buisness_Studies/hindi version/66_5_2.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - 66_5_3.pdf` ← `Buisness_Studies/hindi version/66_5_3.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - ms set 66-2-1.pdf` ← `Buisness_Studies/ms set 66-2-1.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - ms set 66-2-2.pdf` ← `Buisness_Studies/ms set 66-2-2.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - ms set 66-2-3.pdf` ← `Buisness_Studies/ms set 66-2-3.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - ms set 66-4-1.pdf` ← `Buisness_Studies/ms set 66-4-1.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - ms set 66-4-2.pdf` ← `Buisness_Studies/ms set 66-4-2.pdf`
- `2022/Marking schemes/2022 Business Studies Marking Scheme - ms set 66-4-3.pdf` ← `Buisness_Studies/ms set 66-4-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2022-COMPTT/XII/Business_Studies.zip

- `2022/Marking schemes/2022 Compartment Business Studies Marking Scheme - set 1.pdf` ← `Business Studies/set 1.pdf`
- `2022/Marking schemes/2022 Compartment Business Studies Marking Scheme - set 2.pdf` ← `Business Studies/set 2.pdf`
- `2022/Marking schemes/2022 Compartment Business Studies Marking Scheme - set 3.pdf` ← `Business Studies/set 3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022/XII/BS.zip

- `2022/Question papers/2022 Business Studies - 66-1-1 Business Studies.pdf` ← `BS/66-1-1 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-1-2 Business Studies.pdf` ← `BS/66-1-2 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-1-3 Business Studies.pdf` ← `BS/66-1-3 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-2-1 Business Studies.pdf` ← `BS/66-2-1 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-2-2 Business Studies.pdf` ← `BS/66-2-2 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-2-3 Business Studies.pdf` ← `BS/66-2-3 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-3-1 Business Studies.pdf` ← `BS/66-3-1 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-3-2 Business Studies.pdf` ← `BS/66-3-2 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-3-3 Business Studies.pdf` ← `BS/66-3-3 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-4-1 Business Studies.pdf` ← `BS/66-4-1 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-4-2 Business Studies.pdf` ← `BS/66-4-2 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-4-3 Business Studies.pdf` ← `BS/66-4-3 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-5-1 Business Studies.pdf` ← `BS/66-5-1 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-5-2 Business Studies.pdf` ← `BS/66-5-2 Business Studies.pdf`
- `2022/Question papers/2022 Business Studies - 66-5-3 Business Studies.pdf` ← `BS/66-5-3 Business Studies.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022-COMPTT/XII/BUSINESS_STUDIES.zip

- `2022/Question papers/2022 Compartment Business Studies - 263-6-1 Business Studies Urdu.pdf` ← `BUSINESS_STUDIES/263-6-1 Business Studies Urdu.pdf`
- `2022/Question papers/2022 Compartment Business Studies - 263-6-2 Business Studies Urdu.pdf` ← `BUSINESS_STUDIES/263-6-2 Business Studies Urdu.pdf`
- `2022/Question papers/2022 Compartment Business Studies - 263-6-3 Business Studies Urdu.pdf` ← `BUSINESS_STUDIES/263-6-3 Business Studies Urdu.pdf`
- `2022/Question papers/2022 Compartment Business Studies - 66-6-1 BST.pdf` ← `BUSINESS_STUDIES/66-6-1 BST.pdf`
- `2022/Question papers/2022 Compartment Business Studies - 66-6-2 BST.pdf` ← `BUSINESS_STUDIES/66-6-2 BST.pdf`
- `2022/Question papers/2022 Compartment Business Studies - 66-6-3 BST.pdf` ← `BUSINESS_STUDIES/66-6-3 BST.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2023/XII/Business_Studies.zip

- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66.2.1.pdf` ← `Business Studies /66.2.1.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66.2.2.pdf` ← `Business Studies /66.2.2.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66.2.3.pdf` ← `Business Studies /66.2.3.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66.3.1.pdf` ← `Business Studies /66.3.1.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66.3.2.pdf` ← `Business Studies /66.3.2.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66.3.3.pdf` ← `Business Studies /66.3.3.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66_1_1.pdf` ← `Business Studies /66_1_1.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66_1_2.pdf` ← `Business Studies /66_1_2.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66_1_3.pdf` ← `Business Studies /66_1_3.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66_4_1.pdf` ← `Business Studies /66_4_1.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66_4_2.pdf` ← `Business Studies /66_4_2.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66_4_3.pdf` ← `Business Studies /66_4_3.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66_5_1.pdf` ← `Business Studies /66_5_1.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66_5_2.pdf` ← `Business Studies /66_5_2.pdf`
- `2023/Marking schemes/2023 Business Studies Marking Scheme - 66_5_3.pdf` ← `Business Studies /66_5_3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2023-COMPTT/XII/Business_Studies.zip

- `2023/Marking schemes/2023 Compartment Business Studies Marking Scheme - 054 English Version.pdf` ← `Business_Studies/054 English Version.pdf`
- `2023/Marking schemes/2023 Compartment Business Studies Marking Scheme - 054 Hindi Version.pdf` ← `Business_Studies/054 Hindi Version.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023/XII/BUSINESS_STUDIES.zip

- `2023/Question papers/2023 Business Studies - 263_5_1 Business Studies Urdu version.pdf` ← `BUSINESS_STUDIES/263_5_1 Business Studies Urdu version.pdf`
- `2023/Question papers/2023 Business Studies - 263_5_2 Business Studies Urdu version.pdf` ← `BUSINESS_STUDIES/263_5_2 Business Studies Urdu version.pdf`
- `2023/Question papers/2023 Business Studies - 263_5_3 Business Studies Urdu version.pdf` ← `BUSINESS_STUDIES/263_5_3 Business Studies Urdu version.pdf`
- `2023/Question papers/2023 Business Studies - 66_1_1_Business Studies.pdf` ← `BUSINESS_STUDIES/66_1_1_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_1_2_Business Studies.pdf` ← `BUSINESS_STUDIES/66_1_2_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_1_3_Business Studies.pdf` ← `BUSINESS_STUDIES/66_1_3_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_2_1_Business Studies.pdf` ← `BUSINESS_STUDIES/66_2_1_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_2_2_Business Studies.pdf` ← `BUSINESS_STUDIES/66_2_2_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_2_3_Business Studies.pdf` ← `BUSINESS_STUDIES/66_2_3_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_3_1_Business Studies.pdf` ← `BUSINESS_STUDIES/66_3_1_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_3_2_Business Studies.pdf` ← `BUSINESS_STUDIES/66_3_2_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_3_3_Business Studies.pdf` ← `BUSINESS_STUDIES/66_3_3_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_4_1_Business Studies.pdf` ← `BUSINESS_STUDIES/66_4_1_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_4_2_Business Studies.pdf` ← `BUSINESS_STUDIES/66_4_2_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_4_3_Business Studies.pdf` ← `BUSINESS_STUDIES/66_4_3_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_5_1_Business Studies.pdf` ← `BUSINESS_STUDIES/66_5_1_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_5_2_Business Studies.pdf` ← `BUSINESS_STUDIES/66_5_2_Business Studies.pdf`
- `2023/Question papers/2023 Business Studies - 66_5_3_Business Studies.pdf` ← `BUSINESS_STUDIES/66_5_3_Business Studies.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023-COMPTT/XII/Business_Studies.zip

- `2023/Question papers/2023 Compartment Business Studies - 66_C_1 Business Studies.pdf` ← `Business_Studies/66_C_1 Business Studies.pdf`
- `2023/Question papers/2023 Compartment Business Studies - 66_C_2 Business Studies.pdf` ← `Business_Studies/66_C_2 Business Studies.pdf`
- `2023/Question papers/2023 Compartment Business Studies - 66_C_3 Business Studies.pdf` ← `Business_Studies/66_C_3 Business Studies.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2024/XII/BUSSINESS.zip

- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.1.1.pdf` ← `BUSSINESS/Bussines_Hindi/66.1.1.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.1.2.pdf` ← `BUSSINESS/Bussines_Hindi/66.1.2.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.1.3.pdf` ← `BUSSINESS/Bussines_Hindi/66.1.3.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.2.1.pdf` ← `BUSSINESS/Bussines_Hindi/66.2.1..pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.2.2.pdf` ← `BUSSINESS/Bussines_Hindi/66.2.2.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.2.3.pdf` ← `BUSSINESS/Bussines_Hindi/66.2.3.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.3.1 (2).pdf` ← `BUSSINESS/Bussines_Hindi/66.3.1.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.3.1.pdf` ← `BUSSINESS/Bussines_English/66.3.1.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.3.2 (2).pdf` ← `BUSSINESS/Bussines_Hindi/66.3.2.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.3.2.pdf` ← `BUSSINESS/Bussines_English/66.3.2.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.3.3 (2).pdf` ← `BUSSINESS/Bussines_Hindi/66.3.3.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.3.3.pdf` ← `BUSSINESS/Bussines_English/66.3.3.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.4.1.pdf` ← `BUSSINESS/Bussines_Hindi/66.4.1.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.4.2.pdf` ← `BUSSINESS/Bussines_Hindi/66.4.2.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.4.3.pdf` ← `BUSSINESS/Bussines_Hindi/66.4.3.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.5.1.pdf` ← `BUSSINESS/Bussines_Hindi/66.5.1..pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.5.2.pdf` ← `BUSSINESS/Bussines_Hindi/66.5.2.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66.5.3.pdf` ← `BUSSINESS/Bussines_Hindi/66.5.3..pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_1_1.pdf` ← `BUSSINESS/Bussines_English/66_1_1..pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_1_2.pdf` ← `BUSSINESS/Bussines_English/66_1_2..pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_1_3.pdf` ← `BUSSINESS/Bussines_English/66_1_3..pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_2_1.pdf` ← `BUSSINESS/Bussines_English/66_2_1.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_2_2.pdf` ← `BUSSINESS/Bussines_English/66_2_2.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_2_3.pdf` ← `BUSSINESS/Bussines_English/66_2_3.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_4_1.pdf` ← `BUSSINESS/Bussines_English/66_4_1.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_4_2.pdf` ← `BUSSINESS/Bussines_English/66_4_2.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_4_3.pdf` ← `BUSSINESS/Bussines_English/66_4_3.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_5_1.pdf` ← `BUSSINESS/Bussines_English/66_5_1.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_5_2.pdf` ← `BUSSINESS/Bussines_English/66_5_2.pdf`
- `2024/Marking schemes/2024 Business Studies Marking Scheme - 66_5_3.pdf` ← `BUSSINESS/Bussines_English/66_5_3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2024-COMPTT/XII/Bussiness Studies.zip

- `2024/Marking schemes/2024 Compartment Business Studies Marking Scheme - 66- S- 1  English.pdf` ← `Bussiness Studies/66- S- 1  English.pdf`
- `2024/Marking schemes/2024 Compartment Business Studies Marking Scheme - 66-S-2  English.pdf` ← `Bussiness Studies/66-S-2  English.pdf`
- `2024/Marking schemes/2024 Compartment Business Studies Marking Scheme - 66-S-3  English.pdf` ← `Bussiness Studies/66-S-3  English.pdf`
- `2024/Marking schemes/2024 Compartment Business Studies Marking Scheme - 66S1  Hindi.pdf` ← `Bussiness Studies/66S1  Hindi.pdf`
- `2024/Marking schemes/2024 Compartment Business Studies Marking Scheme - 66S2  Hindi.pdf` ← `Bussiness Studies/66S2  Hindi.pdf`
- `2024/Marking schemes/2024 Compartment Business Studies Marking Scheme - 66S3  Hindi.pdf` ← `Bussiness Studies/66S3  Hindi.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024/XII/BUSINESS_STUDIES.zip

- `2024/Question papers/2024 Business Studies - 66_1_1 Business Studies.pdf` ← `BUSINESS_STUDIES/66_1_1 Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_1_2 Business Studies(1).pdf` ← `BUSINESS_STUDIES/66_1_2 Business Studies(1).pdf`
- `2024/Question papers/2024 Business Studies - 66_1_2 Business Studies.pdf` ← `BUSINESS_STUDIES/66_1_2 Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_1_3 Business Studies.pdf` ← `BUSINESS_STUDIES/66_1_3 Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_2_1_Business Studies.pdf` ← `BUSINESS_STUDIES/66_2_1_Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_2_2_Business Studies.pdf` ← `BUSINESS_STUDIES/66_2_2_Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_2_3_Business Studies.pdf` ← `BUSINESS_STUDIES/66_2_3_Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_3_1 Business Studies.pdf` ← `BUSINESS_STUDIES/66_3_1 Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_3_2 Business Studies.pdf` ← `BUSINESS_STUDIES/66_3_2 Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_3_3 Business Studies.pdf` ← `BUSINESS_STUDIES/66_3_3 Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_4_1_Business Studies.pdf` ← `BUSINESS_STUDIES/66_4_1_Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_4_2_Business Studies.pdf` ← `BUSINESS_STUDIES/66_4_2_Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_4_3_Business Studies.pdf` ← `BUSINESS_STUDIES/66_4_3_Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_5_1_Business Studies.pdf` ← `BUSINESS_STUDIES/66_5_1_Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_5_2_Business Studies.pdf` ← `BUSINESS_STUDIES/66_5_2_Business Studies.pdf`
- `2024/Question papers/2024 Business Studies - 66_5_3_Business Studies.pdf` ← `BUSINESS_STUDIES/66_5_3_Business Studies.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024-COMPTT/XII/BUSINESS_STUDIES.zip

- `2024/Question papers/2024 Compartment Business Studies - 66-S-1 Business Studies.pdf` ← `66-S-1 Business Studies.pdf`
- `2024/Question papers/2024 Compartment Business Studies - 66-S-2 BUSINESS STUDIES.pdf` ← `66-S-2 BUSINESS STUDIES.pdf`
- `2024/Question papers/2024 Compartment Business Studies - 66-S-3 BUSINESS STUDIES.pdf` ← `66-S-3 BUSINESS STUDIES.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/XII/Business_Studies.zip

- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-1-1_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-1-1_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-1-2_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-1-2_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-1-3_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-1-3_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-2-1_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-2-1_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-2-2_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-2-2_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-2-3_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-2-3_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-4-1_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-4-1_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-4-2_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-4-2_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-4-3_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-4-3_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-5-1_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-5-1_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-5-2_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-5-2_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-5-3_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-5-3_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-6-1_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-6-1_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-6-2_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-6-2_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-6-3_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-6-3_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-7-1_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-7-1_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-7-2_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-7-2_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66-7-3_Business Studies.pdf` ← `Business_Studies/054  Business Studies -English Medium/XII_054_MS_66-7-3_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_1_1_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_1_1_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_1_2_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_1_2_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_1_3_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_1_3_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_2_1_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_2_1_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_2_2_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_2_2_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_2_3_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_2_3_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_4_1_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_4_1_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_4_2_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_4_2_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_4_3_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_4_3_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_5_1_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_5_1_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_5_2_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_5_2_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_5_3_H_Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_5_3_H_Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_6_1_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_6_1_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_6_2_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_6_2_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_6_3_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_6_3_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_7_1_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_7_1_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_7_2_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_7_2_H-Business Studies.pdf`
- `2025/Marking schemes/2025 Business Studies Marking Scheme - XII_054_MS_66_7_3_H-Business Studies.pdf` ← `Business_Studies/054  Buisness Studies- Hindi Medium/XII_054_MS_66_7_3_H-Business Studies.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2025-COMPTT/XII/BUSINESS_STUDIES.zip

- `2025/Marking schemes/2025 Compartment Business Studies Marking Scheme - BS_54_66_5_1 HINDI.pdf` ← `BUSINESS_STUDIES/BS_54_66_5_1 HINDI.pdf`
- `2025/Marking schemes/2025 Compartment Business Studies Marking Scheme - BS_54_66_5_2 HINDI.pdf` ← `BUSINESS_STUDIES/BS_54_66_5_2 HINDI.pdf`
- `2025/Marking schemes/2025 Compartment Business Studies Marking Scheme - BS_54_66_5_3 HINDI.pdf` ← `BUSINESS_STUDIES/BS_54_66_5_3 HINDI.pdf`
- `2025/Marking schemes/2025 Compartment Business Studies Marking Scheme - XII_054_MS_66-S-1_unsigned.pdf` ← `BUSINESS_STUDIES/XII_054_MS_66-S-1_unsigned.pdf`
- `2025/Marking schemes/2025 Compartment Business Studies Marking Scheme - XII_054_MS_66-S-2_unsigned.pdf` ← `BUSINESS_STUDIES/XII_054_MS_66-S-2_unsigned.pdf`
- `2025/Marking schemes/2025 Compartment Business Studies Marking Scheme - XII_054_MS_66-S-3_unsigned.pdf` ← `BUSINESS_STUDIES/XII_054_MS_66-S-3_unsigned.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025/XII/BUSINESS_STUDIES.zip

- `2025/Question papers/2025 Business Studies - 66-1-1_Business Studies.pdf` ← `BUSINESS_STUDIES/66-1-1_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-1-2_Business Studies.pdf` ← `BUSINESS_STUDIES/66-1-2_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-1-3_Business Studies.pdf` ← `BUSINESS_STUDIES/66-1-3_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-2-1_Business Studies.pdf` ← `BUSINESS_STUDIES/66-2-1_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-2-2_Business Studies.pdf` ← `BUSINESS_STUDIES/66-2-2_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-2-3_Business Studies.pdf` ← `BUSINESS_STUDIES/66-2-3_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-4-1_Business Studies.pdf` ← `BUSINESS_STUDIES/66-4-1_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-4-2_Business Studies.pdf` ← `BUSINESS_STUDIES/66-4-2_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-4-3_Business Studies.pdf` ← `BUSINESS_STUDIES/66-4-3_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-5-1_Business Studies.pdf` ← `BUSINESS_STUDIES/66-5-1_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-5-2_Business Studies.pdf` ← `BUSINESS_STUDIES/66-5-2_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-5-3_Business Studies.pdf` ← `BUSINESS_STUDIES/66-5-3_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-6-1_Business Studies.pdf` ← `BUSINESS_STUDIES/66-6-1_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-6-2_Business Studies.pdf` ← `BUSINESS_STUDIES/66-6-2_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-6-3_Business Studies.pdf` ← `BUSINESS_STUDIES/66-6-3_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-7-1_Business Studies.pdf` ← `BUSINESS_STUDIES/66-7-1_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-7-2_Business Studies.pdf` ← `BUSINESS_STUDIES/66-7-2_Business Studies.pdf`
- `2025/Question papers/2025 Business Studies - 66-7-3_Business Studies.pdf` ← `BUSINESS_STUDIES/66-7-3_Business Studies.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025-COMPTT/XII/Business_Studies.zip

- `2025/Question papers/2025 Compartment Business Studies - 66-S-1_Business Studies.pdf` ← `Business_Studies/66-S-1_Business Studies.pdf`
- `2025/Question papers/2025 Compartment Business Studies - 66-S-2_Business Studies.pdf` ← `Business_Studies/66-S-2_Business Studies.pdf`
- `2025/Question papers/2025 Compartment Business Studies - 66-S-3_Business Studies.pdf` ← `Business_Studies/66-S-3_Business Studies.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026/XII/Business_Studies.zip

- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_66-5-1_unsigned.pdf` ← `Business Studies/XII_054_66-5-1_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_66-5-2_unsigned.pdf` ← `Business Studies/XII_054_66-5-2_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_66-5-3_unsigned.pdf` ← `Business Studies/XII_054_66-5-3_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66-2-1_unsigned.pdf` ← `Business Studies/XII_054_MS_66-2-1_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66-2-2_unsigned.pdf` ← `Business Studies/XII_054_MS_66-2-2_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66-2-3_unsigned.pdf` ← `Business Studies/XII_054_MS_66-2-3_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_1_1_UNSIGNED.pdf` ← `Business Studies/XII_054_MS_66_1_1_UNSIGNED.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_1_1_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_1_1_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_1_2_UNSIGNED.pdf` ← `Business Studies/XII_054_MS_66_1_2_UNSIGNED.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_1_2_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_1_2_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_1_3_UNSIGNED.pdf` ← `Business Studies/XII_054_MS_66_1_3_UNSIGNED.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_1_3_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_1_3_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_2_1_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_2_1_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_2_2_unsigned_revised.pdf` ← `Business Studies/Hindi/XII_054_MS_66_2_2_unsigned_revised.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_2_3_unsigned_revised.pdf` ← `Business Studies/Hindi/XII_054_MS_66_2_3_unsigned_revised.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_3_1_unsigned.pdf` ← `Business Studies/XII_054_MS_66_3_1_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_3_1_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_3_1_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_3_2_unsigned.pdf` ← `Business Studies/XII_054_MS_66_3_2_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_3_2_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_3_2_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_3_3_unsigned.pdf` ← `Business Studies/XII_054_MS_66_3_3_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_3_3_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_3_3_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_4_1_unsigned.pdf` ← `Business Studies/XII_054_MS_66_4_1_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_4_1_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_4_1_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_4_2_unsigned.pdf` ← `Business Studies/XII_054_MS_66_4_2_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_4_2_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_4_2_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_4_3_unsigned.pdf` ← `Business Studies/XII_054_MS_66_4_3_unsigned.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_4_3_unsigned_H.pdf` ← `Business Studies/Hindi/XII_054_MS_66_4_3_unsigned_H.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_5_1_b.st hindi_17.04.2026.pdf` ← `Business Studies/Hindi/XII_054_MS_66_5_1_b.st hindi_17.04.2026.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_5_2_b.st.hindi_17.04.2026.pdf` ← `Business Studies/Hindi/XII_054_MS_66_5_2_b.st.hindi_17.04.2026.pdf`
- `2026/Marking schemes/2026 Business Studies Marking Scheme - XII_054_MS_66_5_3_b.st hindi_17.04.2026.pdf` ← `Business Studies/Hindi/XII_054_MS_66_5_3_b.st hindi_17.04.2026.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026-COMPTT/XII/BUSINESS_STUDIES.zip

- `2026/Marking schemes/2026 Compartment Business Studies Marking Scheme - 1.pdf` ← `BUSINESS_STUDIES/MS_BUSINESS_STUDIES_HINDI.zip > 1.pdf`
- `2026/Marking schemes/2026 Compartment Business Studies Marking Scheme - 2.pdf` ← `BUSINESS_STUDIES/MS_BUSINESS_STUDIES_HINDI.zip > 2.pdf`
- `2026/Marking schemes/2026 Compartment Business Studies Marking Scheme - 3.pdf` ← `BUSINESS_STUDIES/MS_BUSINESS_STUDIES_HINDI.zip > 3.pdf`
- `2026/Marking schemes/2026 Compartment Business Studies Marking Scheme - XII_054_66_7_1_MS_signed.pdf` ← `BUSINESS_STUDIES/MS_BUSINESS_STUDIES_ENG.zip > XII_054_66_7_1_MS_signed.pdf`
- `2026/Marking schemes/2026 Compartment Business Studies Marking Scheme - XII_054_66_7_2_MS_signed.pdf` ← `BUSINESS_STUDIES/MS_BUSINESS_STUDIES_ENG.zip > XII_054_66_7_2_MS_signed.pdf`
- `2026/Marking schemes/2026 Compartment Business Studies Marking Scheme - XII_054_66_7_3_MS_signed.pdf` ← `BUSINESS_STUDIES/MS_BUSINESS_STUDIES_ENG.zip > XII_054_66_7_3_MS_signed.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026/XII/Business_Studies.zip

- `2026/Question papers/2026 Business Studies - 2415-1_66-2-1_Business Studies.pdf` ← `Business_Studies/2415-1_66-2-1_Business Studies.pdf`
- `2026/Question papers/2026 Business Studies - 2415-2_66-2-2_Business Studies.pdf` ← `Business_Studies/2415-2_66-2-2_Business Studies.pdf`
- `2026/Question papers/2026 Business Studies - 2415-3_66-2-3_Business Studies.pdf` ← `Business_Studies/2415-3_66-2-3_Business Studies.pdf`
- `2026/Question papers/2026 Business Studies - 2416-1_66-1-1_Business Studies.pdf` ← `Business_Studies/2416-1_66-1-1_Business Studies.pdf`
- `2026/Question papers/2026 Business Studies - 2416-2_66-1-2_Business Studies.pdf` ← `Business_Studies/2416-2_66-1-2_Business Studies.pdf`
- `2026/Question papers/2026 Business Studies - 2416-3_66-1-3_Business Studies.pdf` ← `Business_Studies/2416-3_66-1-3_Business Studies.pdf`
- `2026/Question papers/2026 Business Studies - 66-3-1.pdf` ← `Business_Studies/66-3-1.pdf`
- `2026/Question papers/2026 Business Studies - 66-3-2.pdf` ← `Business_Studies/66-3-2.pdf`
- `2026/Question papers/2026 Business Studies - 66-3-3.pdf` ← `Business_Studies/66-3-3.pdf`
- `2026/Question papers/2026 Business Studies - 66-4-1.pdf` ← `Business_Studies/66-4-1.pdf`
- `2026/Question papers/2026 Business Studies - 66-4-2.pdf` ← `Business_Studies/66-4-2.pdf`
- `2026/Question papers/2026 Business Studies - 66-4-3.pdf` ← `Business_Studies/66-4-3.pdf`
- `2026/Question papers/2026 Business Studies - 66-5-1.pdf` ← `Business_Studies/66-5-1.pdf`
- `2026/Question papers/2026 Business Studies - 66-5-2.pdf` ← `Business_Studies/66-5-2.pdf`
- `2026/Question papers/2026 Business Studies - 66-5-3.pdf` ← `Business_Studies/66-5-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026-COMPTT/XII/BUSINESS_STUDIES.zip

- `2026/Question papers/2026 Compartment Business Studies - 66-7-1.pdf` ← `BUSINESS_STUDIES/66-7-1.pdf`
- `2026/Question papers/2026 Compartment Business Studies - 66-7-2.pdf` ← `BUSINESS_STUDIES/66-7-2.pdf`
- `2026/Question papers/2026 Compartment Business Studies - 66-7-3.pdf` ← `BUSINESS_STUDIES/66-7-3.pdf`

Total: 264 PDF files (100 question papers, 164 marking schemes).