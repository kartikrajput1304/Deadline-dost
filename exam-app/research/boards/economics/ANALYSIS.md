# CBSE Class 12 Economics (030): board papers 2022–2026, analysis

Prepared 8 Dec 2026. Every paper and marking scheme in this folder comes from **cbse.gov.in** ([Question Papers](https://www.cbse.gov.in/cbsenew/question-paper.html), [Marking Schemes](https://www.cbse.gov.in/cbsenew/marking-scheme.html)). Unit names and official marks come from the 2025-26 syllabus on cbseacademic.nic.in.

## How this was done

- **Downloaded:** 111 question papers and 184 marking-scheme PDFs. They cover every series, set, medium and visually impaired paper CBSE published for 2022–2026, main and compartment. The list with source URLs is at the end.
- **Tabulated question by question (31 papers):** set 1 of every main-exam series, and set 1 of each compartment exam. Sets 2 and 3 and the other papers are downloaded but **not** tabulated. Sets within a series overlap only partly (for Physics, about 61–75% of lines), so this is a sample of one set per series.
- **Method:** 34 question papers are scanned images with no text layer. Scanned set-1 papers were rendered to page images and read visually; the rest were read from extracted text. Sonnet subagents tabulated each question: section, marks, type, chapter (syllabus numbering), concept, gist, nature, internal choice.
- **Self-check:** 31 papers passed; for those, the tabulated marks add up to the paper's maximum marks and the row count equals its number of questions. For some papers the agents did not view the cover page and took the maximum and question count from the printed instructions, the section structure or the marking-scheme header; each check line says so. 0 were flagged as mismatches; details in `data/checks-agent-*.txt`.
- **How OR is counted:** an internal-choice (OR) question's marks are counted once, under the first alternative's chapter. The alternative is counted as an appearance in the repeat tables.
- **Difficulty is a judgement, not a measurement.** Its proxy is the share of marks the tabulators classed by nature. Different agents read different years, so some rater difference is mixed into year-to-year trends.
- **Approximations:** the question types and the app's six-type scheme (MCQ, AR, VSA, SA, LA, CASE) are approximations of each paper's own section names. Topic counts group similar concept labels and are approximate lower bounds.
- **2022 used a different format.** The 2022 main and compartment papers were the 40-mark Term II papers, with 13 questions. From 2023 the paper is 80 marks and 34 questions. The 2022 papers are tabulated, but they are left out of the 2027 ranking, which uses only 2023–2026 papers with an 80-mark maximum. A chapter showing zero marks in 2022 was not in that year's written paper.
- **Chapters 1–5 are Macroeconomics and 6–8 are Indian Economic Development**, numbered as in the 2025-26 syllabus units.
- **The 2023 compartment Economics papers came from the Chemistry zip.** CBSE published 58_C_1, 58_C_2 and 58_C_3 inside its 2023 compartment Chemistry zip. They were moved into this folder; the file list notes this.
- **Colonial-era questions are placed under unit 6.** Questions on the Indian economy before independence (drain of wealth, colonial infrastructure, commercialisation of agriculture, foreign trade) still appear in 2023–2026 papers, but the 2025-26 unit list has no separate place for them. They are put under unit 6 (Development Experience) as the nearest fit and flagged "colonial-era item". Some other items could sit in more than one unit and are flagged as judgement calls, for example MSP, the Green Revolution, the G20 and the WTO.
- **Many text-source papers lost lines in extraction.** In the bilingual papers, text extraction lost English lines. Agents rebuilt the question wording from the official marking schemes, which reproduce the questions, and flagged each such row.
  - In a few 2023–2024 text papers, some sub-part marks were not visible. There the marks follow the printed section scheme (20 × 1, 4 × 3, 6 × 4, 4 × 6), and each paper still adds up to 80.
  - Pictures and figures in text papers could not be seen.
- **The marking scheme gave every candidate the mark** for 2023 58/3/1 Q8 and Q9 and for 2024 58/3/1 Q19. These rows are kept and flagged.
- **Two-part questions in Section A** (two 3-mark statements, both compulsory, no OR) are recorded as one 6-mark row. Examples are 2023 58/1/1 Q16 and 2024 58/S/1 Q16.
- **Read units 2 and 3 together.** Questions on monetary measures against excess or deficient demand (repo rate, CRR, open market operations) belong to both Money and Banking (unit 2) and Income and Employment (unit 3). Agents placed them in different units, so the two units' separate averages swing from year to year: Money and Banking ranges from 6.8 to 11 marks against the official 6, and Income and Employment from 7.4 to 11 against the official 12. Their combined average stays between 17.4 and 18.6 against the official 18 every year from 2023 to 2026.

## 1. Paper format by year

| Year | Max marks (tabulated main papers) | Questions per paper | Papers tabulated |
|---|---|---|---|
| 2022 | 40 | 13 | 5 |
| 2023 | 80 | 34 | 5 |
| 2024 | 80 | 34 | 5 |
| 2025 | 80 | 34 | 6 |
| 2026 | 80 | 34 | 5 |

**Average marks per main paper by question type:**

| Type | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| MCQ / objective | 0 | 17 | 16.8 | 17.7 | 17.4 |
| Assertion–reason | 0 | 3 | 3.2 | 2.3 | 2.6 |
| Very short answer | 10 | 0 | 0 | 0 | 0 |
| Short answer | 13.8 | 34.4 | 35.2 | 35.3 | 36 |
| Long answer | 11 | 14.4 | 16.8 | 14 | 10.8 |
| Case / source / passage based | 5.2 | 11.2 | 8 | 10.7 | 13.2 |

## 2. Unit-wise weightage per year

Average marks per tabulated main-exam paper (n = number of papers). Years with a different maximum are marked in section 1.

| Unit | Official marks (2025-26) | 2022 (n=5) | 2023 (n=5) | 2024 (n=5) | 2025 (n=6) | 2026 (n=5) |
|---|---|---|---|---|---|---|
| 1. National Income and Related Aggregates | 10 | 10 | 10.8 | 10 | 10 | 10.4 |
| 2. Money and Banking | 6 | 0.6 | 11 | 6.8 | 7.7 | 10 |
| 3. Determination of Income and Employment | 12 | 11.4 | 7.6 | 11 | 10.3 | 7.4 |
| 4. Government Budget and the Economy | 6 | 0 | 6.8 | 6.2 | 5 | 6.2 |
| 5. Balance of Payments | 6 | 0 | 5.8 | 6 | 6 | 6 |
| 6. Development Experience (1947-90) and Economic Reforms since 1991 | 12 | 0 | 10.6 | 12 | 13.5 | 12.6 |
| 7. Current Challenges facing Indian Economy | 20 | 11.4 | 19.4 | 20 | 19.8 | 19.6 |
| 8. Development Experience of India - A Comparison with Neighbours | 8 | 6.6 | 8 | 8 | 7.7 | 7.8 |
| **Total** | 80 | 40 | 80 | 80 | 80 | 80 |

**Chapter-wise average marks per main paper:**

| Ch | Chapter | 2022 | 2023 | 2024 | 2025 | 2026 | Avg 2023–26 |
|---|---|---|---|---|---|---|---|
| 1 | National Income and Related Aggregates | 10 | 10.8 | 10 | 10 | 10.4 | 10.3 |
| 2 | Money and Banking | 0.6 | 11 | 6.8 | 7.7 | 10 | 8.9 |
| 3 | Determination of Income and Employment | 11.4 | 7.6 | 11 | 10.3 | 7.4 | 9.1 |
| 4 | Government Budget and the Economy | 0 | 6.8 | 6.2 | 5 | 6.2 | 6.0 |
| 5 | Balance of Payments | 0 | 5.8 | 6 | 6 | 6 | 6.0 |
| 6 | Development Experience (1947-90) and Economic Reforms since 1991 | 0 | 10.6 | 12 | 13.5 | 12.6 | 12.2 |
| 7 | Current Challenges facing Indian Economy | 11.4 | 19.4 | 20 | 19.8 | 19.6 | 19.7 |
| 8 | Development Experience of India - A Comparison with Neighbours | 6.6 | 8 | 8 | 7.7 | 7.8 | 7.9 |

**Compartment papers** (one set each, chapter-wise marks):

| Ch | 2022 58/6/1 | 2023 58/C/1 | 2024 58/S/1 | 2025 58/S/1 | 2026 58/7/1 |
|---|---|---|---|---|---|
| 1. National Income and Related Aggregates | 5 | 10 | 10 | 10 | 10 |
| 2. Money and Banking | 3 | 7 | 6 | 10 | 6 |
| 3. Determination of Income and Employment | 14 | 11 | 12 | 8 | 12 |
| 4. Government Budget and the Economy | 0 | 12 | 6 | 6 | 6 |
| 5. Balance of Payments | 0 | 6 | 6 | 6 | 6 |
| 6. Development Experience (1947-90) and Economic Reforms since 1991 | 0 | 6 | 12 | 13 | 12 |
| 7. Current Challenges facing Indian Economy | 12 | 20 | 20 | 20 | 20 |
| 8. Development Experience of India - A Comparison with Neighbours | 6 | 8 | 8 | 7 | 8 |

## 3. Nature of questions (difficulty proxy, qualitative)

| Nature | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| numerical | 9.2 | 9.2 | 12.6 | 12.3 | 10.4 |
| derivation | 0 | 0 | 0 | 0 | 0 |
| conceptual | 26.2 | 49.2 | 49 | 52.7 | 50.4 |
| diagram/graph | 0 | 2.6 | 1.6 | 0 | 2.8 |
| recall | 4.6 | 19 | 16.8 | 15 | 16.4 |

Each agent's per-paper difficulty notes are in `data/notes-agent-*.md`, clearly labelled as judgement.

## 4. Most-repeated topics

"Papers" counts tabulated papers (of 31) in which the topic appears, as a main question or an OR alternative. "Avg marks" is the marks per main paper, 2023–2026, from main questions only.

| # | Topic | Ch | Years (of 5) | Papers | Avg marks / paper |
|---|---|---|---|---|---|
| 1 | Employment: workforce, formal/informal, jobless growth | 7 | 5 | 30 | 4.8 |
| 2 | National income aggregates: calculation (GDP, NNP, NVA, NFIA) | 1 | 5 | 30 | 4.4 |
| 3 | Consumption and saving functions (APC, MPC, break-even) | 3 | 5 | 30 | 2.3 |
| 4 | Human capital formation: education and health | 7 | 5 | 28 | 4.1 |
| 5 | Environment and sustainable development | 7 | 5 | 28 | 3.3 |
| 6 | China: Great Leap Forward, Cultural Revolution and reforms | 8 | 5 | 28 | 2.3 |
| 7 | Equilibrium income: AD-AS and saving-investment approach | 3 | 5 | 27 | 3.5 |
| 8 | Investment multiplier | 3 | 5 | 25 | 1.3 |
| 9 | Real vs nominal GDP, GDP deflator, GDP and welfare | 1 | 5 | 24 | 2.0 |
| 10 | Monetary policy tools (repo, CRR, OMO, bank rate) | 2 | 5 | 24 | 3.4 |
| 11 | Rural development: credit, marketing and diversification | 7 | 5 | 24 | 3.1 |
| 12 | Foreign exchange rate: systems, demand and supply | 5 | 4 | 24 | 2.2 |
| 13 | Indian economy on the eve of independence (colonial era) | 6 | 4 | 24 | 2.8 |
| 14 | Pakistan: strategies and performance | 8 | 5 | 23 | 1.8 |
| 15 | Basic concepts: stocks and flows, circular flow, final goods | 1 | 5 | 22 | 2.0 |
| 16 | Methods of measuring national income and precautions | 1 | 5 | 21 | 1.9 |
| 17 | Comparative growth: India, China and Pakistan | 8 | 5 | 20 | 2.8 |
| 18 | Current challenges: other items | 7 | 5 | 18 | 2.8 |
| 19 | Credit creation by commercial banks | 2 | 4 | 18 | 1.4 |
| 20 | Revenue and capital receipts; direct and indirect taxes | 4 | 4 | 18 | 3.2 |
| 21 | Balance of Payments: structure and capital account | 5 | 4 | 18 | 1.8 |
| 22 | Excess and deficient demand: inflationary and deflationary gaps | 3 | 5 | 17 | 1.0 |
| 23 | Agriculture 1947-90: land reforms, Green Revolution, subsidies | 6 | 4 | 17 | 1.9 |
| 24 | Economic reforms since 1991 (LPG) | 6 | 4 | 17 | 1.5 |
| 25 | BoP: autonomous and accommodating transactions, deficit and surplus | 5 | 4 | 16 | 1.4 |
| 26 | Functions of the central bank (RBI) | 2 | 4 | 16 | 2.0 |
| 27 | Organic farming | 7 | 5 | 15 | 1.6 |
| 28 | Industrial policy, licensing and import substitution | 6 | 4 | 15 | 1.9 |
| 29 | Development experience: other items | 6 | 3 | 14 | 2.1 |
| 30 | Human development and liberty indicators | 8 | 5 | 13 | 0.9 |
| 31 | Money: functions and other banking items | 2 | 4 | 13 | 1.0 |
| 32 | Money supply and its measures | 2 | 4 | 12 | 0.9 |
| 33 | Balance of trade and current account | 5 | 4 | 11 | 0.6 |
| 34 | Objectives of the government budget and fiscal policy | 4 | 4 | 11 | 1.1 |
| 35 | Five Year Plans: goals and planning | 6 | 4 | 11 | 0.7 |
| 36 | Globalisation: WTO, outsourcing, regional groupings | 6 | 4 | 11 | 1.4 |
| 37 | Budget deficits: revenue, fiscal and primary | 4 | 4 | 10 | 0.5 |
| 38 | Income determination: other items | 3 | 4 | 9 | 0.8 |
| 39 | Revenue and capital expenditure | 4 | 4 | 7 | 0.7 |
| 40 | Full employment and voluntary/involuntary unemployment | 3 | 3 | 6 | 0.2 |
| 41 | Public goods | 4 | 2 | 6 | 0.5 |

## 5. High-priority topics for 2027 (from this data only)

This ranking uses only the 21 main papers from 2023, 2024, 2025, 2026 (years whose paper had the current maximum of 80 marks). Topics are ranked by how many of those papers they appear in, then by average marks. It describes past papers; it is not a prediction or official guidance. Check it against the 2026-27 syllabus and sample paper.

| Rank | Topic | Ch | Appeared in (of 21) | Avg marks / paper |
|---|---|---|---|---|
| 1 | Employment: workforce, formal/informal, jobless growth | 7 | 21 | 4.8 |
| 2 | National income aggregates: calculation (GDP, NNP, NVA, NFIA) | 1 | 21 | 4.4 |
| 3 | Human capital formation: education and health | 7 | 21 | 4.1 |
| 4 | Consumption and saving functions (APC, MPC, break-even) | 3 | 21 | 2.3 |
| 5 | Rural development: credit, marketing and diversification | 7 | 20 | 3.1 |
| 6 | Indian economy on the eve of independence (colonial era) | 6 | 20 | 2.8 |
| 7 | China: Great Leap Forward, Cultural Revolution and reforms | 8 | 20 | 2.3 |
| 8 | Foreign exchange rate: systems, demand and supply | 5 | 20 | 2.2 |
| 9 | Equilibrium income: AD-AS and saving-investment approach | 3 | 19 | 3.5 |
| 10 | Monetary policy tools (repo, CRR, OMO, bank rate) | 2 | 19 | 3.4 |
| 11 | Environment and sustainable development | 7 | 19 | 3.3 |
| 12 | Basic concepts: stocks and flows, circular flow, final goods | 1 | 17 | 2.0 |
| 13 | Investment multiplier | 3 | 17 | 1.3 |
| 14 | Real vs nominal GDP, GDP deflator, GDP and welfare | 1 | 16 | 2.0 |
| 15 | Balance of Payments: structure and capital account | 5 | 16 | 1.8 |
| 16 | Pakistan: strategies and performance | 8 | 16 | 1.8 |
| 17 | Revenue and capital receipts; direct and indirect taxes | 4 | 15 | 3.2 |
| 18 | Functions of the central bank (RBI) | 2 | 15 | 2.0 |
| 19 | Credit creation by commercial banks | 2 | 15 | 1.4 |
| 20 | Comparative growth: India, China and Pakistan | 8 | 14 | 2.8 |
| 21 | Methods of measuring national income and precautions | 1 | 14 | 1.9 |
| 22 | Industrial policy, licensing and import substitution | 6 | 14 | 1.9 |
| 23 | Agriculture 1947-90: land reforms, Green Revolution, subsidies | 6 | 14 | 1.9 |
| 24 | BoP: autonomous and accommodating transactions, deficit and surplus | 5 | 14 | 1.4 |
| 25 | Current challenges: other items | 7 | 13 | 2.8 |

**Chapters by average marks, 2023–2026:** Current Challenges facing Indian Economy 19.7, Development Experience (1947-90) and Economic Reforms since 1991 12.2, National Income and Related Aggregates 10.3, Determination of Income and Employment 9.1, Money and Banking 8.9, Development Experience of India - A Comparison with Neighbours 7.9, Government Budget and the Economy 6.0, Balance of Payments 6.0.

## Appendix A. Unit-wise marks for every tabulated paper

| Paper | Src | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | Unassigned | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2022 58/1/1 | image | 10 | 0 | 12 | 0 | 0 | 0 | 9 | 9 | 0 | 40 |
| 2022 58/2/1 | text | 10 | 0 | 12 | 0 | 0 | 0 | 12 | 6 | 0 | 40 |
| 2022 58/3/1 | image | 10 | 3 | 9 | 0 | 0 | 0 | 12 | 6 | 0 | 40 |
| 2022 58/4/1 | text | 10 | 0 | 12 | 0 | 0 | 0 | 12 | 6 | 0 | 40 |
| 2022 58/5/1 | text | 10 | 0 | 12 | 0 | 0 | 0 | 12 | 6 | 0 | 40 |
| 2022 Comp 58/6/1 | text | 5 | 3 | 14 | 0 | 0 | 0 | 12 | 6 | 0 | 40 |
| 2023 58/1/1 | text | 10 | 17 | 8 | 6 | 5 | 5 | 21 | 8 | 0 | 80 |
| 2023 58/2/1 | image | 10 | 12 | 6 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2023 58/3/1 | text | 14 | 10 | 8 | 6 | 6 | 12 | 16 | 8 | 0 | 80 |
| 2023 58/4/1 | text | 10 | 6 | 8 | 10 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2023 58/5/1 | image | 10 | 10 | 8 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2023 Comp 58/C/1 | text | 10 | 7 | 11 | 12 | 6 | 6 | 20 | 8 | 0 | 80 |
| 2024 58/1/1 | text | 10 | 10 | 8 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2024 58/2/1 | text | 10 | 6 | 12 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2024 58/3/1 | text | 10 | 6 | 11 | 7 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2024 58/4/1 | image | 10 | 6 | 12 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2024 58/5/1 | image | 10 | 6 | 12 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2024 Comp 58/S/1 | text | 10 | 6 | 12 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2025 58/1/1 | image | 10 | 12 | 6 | 6 | 6 | 13 | 20 | 7 | 0 | 80 |
| 2025 58/2/1 | image | 10 | 6 | 12 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2025 58/4/1 | text | 10 | 6 | 12 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2025 58/5/1 | text | 10 | 6 | 12 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2025 58/6/1 | text | 10 | 6 | 12 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2025 58/7/1 | text | 10 | 10 | 8 | 0 | 6 | 20 | 19 | 7 | 0 | 80 |
| 2025 Comp 58/S/1 | text | 10 | 10 | 8 | 6 | 6 | 13 | 20 | 7 | 0 | 80 |
| 2026 58/1/1 | text | 10 | 10 | 8 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2026 58/2/1 | text | 10 | 10 | 8 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |
| 2026 58/3/1 | text | 11 | 10 | 7 | 6 | 6 | 14 | 19 | 7 | 0 | 80 |
| 2026 58/4/1 | text | 11 | 10 | 6 | 7 | 6 | 12 | 19 | 9 | 0 | 80 |
| 2026 58/5/1 | text | 10 | 10 | 8 | 6 | 6 | 13 | 20 | 7 | 0 | 80 |
| 2026 Comp 58/7/1 | text | 10 | 6 | 12 | 6 | 6 | 12 | 20 | 8 | 0 | 80 |

Question-level data: `data/questions.tsv`. Agents' notes: `data/notes-agent-*.md`; marks checks: `data/checks-agent-*.txt`.

## Appendix B. Every downloaded file and its source

All files came from archives on cbse.gov.in. Each was extracted and renamed `<year> [Compartment] <Subject> - <original name>`; the original name inside the archive is shown.

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2022-COMPTT/XII/Economices.zip

- `2022/Marking schemes/2022 Compartment Economics Marking Scheme - 030_58-6-1.pdf` ← `Economices/030_58-6-1.pdf`
- `2022/Marking schemes/2022 Compartment Economics Marking Scheme - 030_58-6-2.pdf` ← `Economices/030_58-6-2.pdf`
- `2022/Marking schemes/2022 Compartment Economics Marking Scheme - 030_58-6-3.pdf` ← `Economices/030_58-6-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2022/XII/Economic.zip

- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-1-1 English.pdf` ← `Economic/030_58-1-1 English.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-1-1_Hindi.pdf` ← `Economic/Hindi version/030_58-1-1_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-1-2 English.pdf` ← `Economic/030_58-1-2 English.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-1-2_Hindi.pdf` ← `Economic/Hindi version/030_58-1-2_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-1-3 English.pdf` ← `Economic/030_58-1-3 English.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-1-3_Hindi.pdf` ← `Economic/Hindi version/030_58-1-3_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-2-1_Hindi.pdf` ← `Economic/Hindi version/030_58-2-1_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-2-2_Hindi.pdf` ← `Economic/Hindi version/030_58-2-2_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-2-3_Hindi.pdf` ← `Economic/Hindi version/030_58-2-3_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-3-1_ENG.pdf` ← `Economic/030_58-3-1_ENG.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-3-1_Hindi.pdf` ← `Economic/Hindi version/030_58-3-1_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-3-2_ENG.pdf` ← `Economic/030_58-3-2_ENG.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-3-2_Hindi.pdf` ← `Economic/Hindi version/030_58-3-2_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-3-3_ENG.pdf` ← `Economic/030_58-3-3_ENG.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-3-3_Hindi.pdf` ← `Economic/Hindi version/030_58-3-3_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-4-1_Hindi.pdf` ← `Economic/Hindi version/030_58-4-1_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-4-2_Hindi.pdf` ← `Economic/Hindi version/030_58-4-2_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-4-3_Hindi.pdf` ← `Economic/Hindi version/030_58-4-3_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-5-1_Hindi.pdf` ← `Economic/Hindi version/030_58-5-1_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-5-2_Hindi.pdf` ← `Economic/Hindi version/030_58-5-2_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 030_58-5-3_Hindi.pdf` ← `Economic/Hindi version/030_58-5-3_Hindi.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 58-2-1_English.pdf` ← `Economic/58-2-1_English.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 58-2-2_English.pdf` ← `Economic/58-2-2_English.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 58-2-3_English.pdf` ← `Economic/58-2-3_English.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 58-4-1_ ENGLISH.pdf` ← `Economic/58-4-1_ ENGLISH.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 58-4-2_ENGLISH.pdf` ← `Economic/58-4-2_ENGLISH.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 58-4-3_ENGLISH.pdf` ← `Economic/58-4-3_ENGLISH.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 58-5-1_English.pdf` ← `Economic/58-5-1_English.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 58-5-2_English.pdf` ← `Economic/58-5-2_English.pdf`
- `2022/Marking schemes/2022 Economics Marking Scheme - 58-5-3_English.pdf` ← `Economic/58-5-3_English.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022-COMPTT/XII/ECONOMICS.zip

- `2022/Question papers/2022 Compartment Economics - 226-6-1 Economics Punjabi.pdf` ← `ECONOMICS/226-6-1 Economics Punjabi.pdf`
- `2022/Question papers/2022 Compartment Economics - 226-6-2 Economics Punjabi.pdf` ← `ECONOMICS/226-6-2 Economics Punjabi.pdf`
- `2022/Question papers/2022 Compartment Economics - 226-6-3 Economics Punjabi.pdf` ← `ECONOMICS/226-6-3 Economics Punjabi.pdf`
- `2022/Question papers/2022 Compartment Economics - 251-6-1 Economics Urdu.pdf` ← `ECONOMICS/251-6-1 Economics Urdu.pdf`
- `2022/Question papers/2022 Compartment Economics - 251-6-2 Economics Urdu.pdf` ← `ECONOMICS/251-6-2 Economics Urdu.pdf`
- `2022/Question papers/2022 Compartment Economics - 251-6-3 Economics Urdu.pdf` ← `ECONOMICS/251-6-3 Economics Urdu.pdf`
- `2022/Question papers/2022 Compartment Economics - 58-6-1 ECONOMICS.pdf` ← `ECONOMICS/58-6-1 ECONOMICS.pdf`
- `2022/Question papers/2022 Compartment Economics - 58-6-2 ECONOMICS.pdf` ← `ECONOMICS/58-6-2 ECONOMICS.pdf`
- `2022/Question papers/2022 Compartment Economics - 58-6-3 ECONOMICS.pdf` ← `ECONOMICS/58-6-3 ECONOMICS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022/XII/Economics.zip

- `2022/Question papers/2022 Economics - 226-2-1 Economics Punjabi Version.pdf` ← `Economics/226-2-1 Economics Punjabi Version.pdf`
- `2022/Question papers/2022 Economics - 226-2-2 Economics Punjabi Version.pdf` ← `Economics/226-2-2 Economics Punjabi Version.pdf`
- `2022/Question papers/2022 Economics - 226-2-3 Economics Punjabi Version.pdf` ← `Economics/226-2-3 Economics Punjabi Version.pdf`
- `2022/Question papers/2022 Economics - 251-5-1 (Economics) Urdu Version.pdf` ← `Economics/251-5-1 (Economics) Urdu Version.pdf`
- `2022/Question papers/2022 Economics - 251-5-2 (Economics) Urdu Version.pdf` ← `Economics/251-5-2 (Economics) Urdu Version.pdf`
- `2022/Question papers/2022 Economics - 251-5-3 (Economics) Urdu Version.pdf` ← `Economics/251-5-3 (Economics) Urdu Version.pdf`
- `2022/Question papers/2022 Economics - 58-1-1 Economics.pdf` ← `Economics/58-1-1 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-1-2 Economics.pdf` ← `Economics/58-1-2 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-1-3 Economics.pdf` ← `Economics/58-1-3 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-2-1 Economics.pdf` ← `Economics/58-2-1 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-2-2 Economics.pdf` ← `Economics/58-2-2 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-2-3 Economics.pdf` ← `Economics/58-2-3 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-3-1 Economics.pdf` ← `Economics/58-3-1 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-3-2 Economics.pdf` ← `Economics/58-3-2 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-3-3 Economics.pdf` ← `Economics/58-3-3 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-4-1 Economics.pdf` ← `Economics/58-4-1 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-4-2 Economics.pdf` ← `Economics/58-4-2 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-4-3 Economics.pdf` ← `Economics/58-4-3 Economics.pdf`
- `2022/Question papers/2022 Economics - 58-5-1 (Economics).pdf` ← `Economics/58-5-1 (Economics).pdf`
- `2022/Question papers/2022 Economics - 58-5-2 (Economics).pdf` ← `Economics/58-5-2 (Economics).pdf`
- `2022/Question papers/2022 Economics - 58-5-3 (Economics).pdf` ← `Economics/58-5-3 (Economics).pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2023-COMPTT/XII/Economics.zip

- `2023/Marking schemes/2023 Compartment Economics Marking Scheme - 030 C-1_English version pdf.pdf` ← `Economics/English Version/030 C-1_English version pdf.pdf`
- `2023/Marking schemes/2023 Compartment Economics Marking Scheme - 030 C-2_English version pdf.pdf` ← `Economics/English Version/030 C-2_English version pdf.pdf`
- `2023/Marking schemes/2023 Compartment Economics Marking Scheme - 030 C-3_English version.pdf` ← `Economics/English Version/030 C-3_English version.pdf`
- `2023/Marking schemes/2023 Compartment Economics Marking Scheme - 030_C-1_Hindi.pdf` ← `Economics/Hindi Version/030_C-1_Hindi.pdf`
- `2023/Marking schemes/2023 Compartment Economics Marking Scheme - 030_C-2_Hindi.pdf` ← `Economics/Hindi Version/030_C-2_Hindi.pdf`
- `2023/Marking schemes/2023 Compartment Economics Marking Scheme - 030_C-3_Hindi.pdf` ← `Economics/Hindi Version/030_C-3_Hindi.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2023/XII/Economics_English.zip

- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-1-1_English.pdf` ← `Economics_English/030_58-1-1_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-1-1_Hindi.pdf` ← `Economics_English/030_58-1-1_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-1-2_English.pdf` ← `Economics_English/030_58-1-2_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-1-2_Hindi.pdf` ← `Economics_English/030_58-1-2_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-1-3_English.pdf` ← `Economics_English/030_58-1-3_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-1-3_Hindi.pdf` ← `Economics_English/030_58-1-3_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-2-1_English.pdf` ← `Economics_English/030_58-2-1_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-2-1_Hindi.pdf` ← `Economics_English/030_58-2-1_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-2-2_English.pdf` ← `Economics_English/030_58-2-2_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-2-2_Hindi.pdf` ← `Economics_English/030_58-2-2_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-2-3_English.pdf` ← `Economics_English/030_58-2-3_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-2-3_Hindi.pdf` ← `Economics_English/030_58-2-3_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-3-1_English.pdf` ← `Economics_English/030_58-3-1_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-3-1_Hindi.pdf` ← `Economics_English/030_58-3-1_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-3-2_English.pdf` ← `Economics_English/030_58-3-2_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-3-2_Hindi.pdf` ← `Economics_English/030_58-3-2_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-3-3_English.pdf` ← `Economics_English/030_58-3-3_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-3-3_Hindi.pdf` ← `Economics_English/030_58-3-3_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-4-1_English.pdf` ← `Economics_English/030_58-4-1_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-4-1_Hindi.pdf` ← `Economics_English/030_58-4-1_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-4-2_English.pdf` ← `Economics_English/030_58-4-2_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-4-2_Hindi.pdf` ← `Economics_English/030_58-4-2_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-4-3_English.pdf` ← `Economics_English/030_58-4-3_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-4-3_Hindi.pdf` ← `Economics_English/030_58-4-3_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-5-1_English.pdf` ← `Economics_English/030_58-5-1_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-5-1_Hindi.pdf` ← `Economics_English/030_58-5-1_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-5-2_English.pdf` ← `Economics_English/030_58-5-2_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-5-2_Hindi.pdf` ← `Economics_English/030_58-5-2_Hindi.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-5-3_English.pdf` ← `Economics_English/030_58-5-3_English.pdf`
- `2023/Marking schemes/2023 Economics Marking Scheme - 030_58-5-3_Hindi.pdf` ← `Economics_English/030_58-5-3_Hindi.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023-COMPTT/XII/Chemistry.zip

- `2023/Question papers/2023 Compartment Economics - 58_C_1 Economics.pdf` ← `Chemistry/58_C_1 Economics.pdf` (CBSE published this file inside the Chemistry zip)
- `2023/Question papers/2023 Compartment Economics - 58_C_2 Economics.pdf` ← `Chemistry/58_C_2 Economics.pdf` (CBSE published this file inside the Chemistry zip)
- `2023/Question papers/2023 Compartment Economics - 58_C_3 Economics.pdf` ← `Chemistry/58_C_3 Economics.pdf` (CBSE published this file inside the Chemistry zip)

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023/XII/ECONOMICS.zip

- `2023/Question papers/2023 Economics - 226_1_1_Economics Punjabi version.pdf` ← `ECONOMICS/226_1_1_Economics Punjabi version.pdf`
- `2023/Question papers/2023 Economics - 226_1_2_Economics Punjabi version.pdf` ← `ECONOMICS/226_1_2_Economics Punjabi version.pdf`
- `2023/Question papers/2023 Economics - 226_1_3_Economics Punjabi version.pdf` ← `ECONOMICS/226_1_3_Economics Punjabi version.pdf`
- `2023/Question papers/2023 Economics - 251_5_1_Economics Urdu version.pdf` ← `ECONOMICS/251_5_1_Economics Urdu version.pdf`
- `2023/Question papers/2023 Economics - 251_5_2_Economics Urdu version.pdf` ← `ECONOMICS/251_5_2_Economics Urdu version.pdf`
- `2023/Question papers/2023 Economics - 251_5_3_Economics Urdu version.pdf` ← `ECONOMICS/251_5_3_Economics Urdu version.pdf`
- `2023/Question papers/2023 Economics - 58_1_1_Economics.pdf` ← `ECONOMICS/58_1_1_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_1_2_Economics.pdf` ← `ECONOMICS/58_1_2_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_1_3_Economics.pdf` ← `ECONOMICS/58_1_3_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_2_1_Economics.pdf` ← `ECONOMICS/58_2_1_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_2_2_Economics.pdf` ← `ECONOMICS/58_2_2_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_2_3_Economics.pdf` ← `ECONOMICS/58_2_3_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_3_1_Economics.pdf` ← `ECONOMICS/58_3_1_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_3_2_Economics.pdf` ← `ECONOMICS/58_3_2_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_3_3_Economics.pdf` ← `ECONOMICS/58_3_3_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_4_1_Economics.pdf` ← `ECONOMICS/58_4_1_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_4_2_Economics.pdf` ← `ECONOMICS/58_4_2_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_4_3_Economics.pdf` ← `ECONOMICS/58_4_3_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_5_1_Economics.pdf` ← `ECONOMICS/58_5_1_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_5_2_Economics.pdf` ← `ECONOMICS/58_5_2_Economics.pdf`
- `2023/Question papers/2023 Economics - 58_5_3_Economics.pdf` ← `ECONOMICS/58_5_3_Economics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2024-COMPTT/XII/Economics.zip

- `2024/Marking schemes/2024 Compartment Economics Marking Scheme - 030_58-S-1_English.pdf` ← `Economics/030_58-S-1_English.pdf`
- `2024/Marking schemes/2024 Compartment Economics Marking Scheme - 030_58-S-1_Hindi.pdf` ← `Economics/030_58-S-1_Hindi.pdf`
- `2024/Marking schemes/2024 Compartment Economics Marking Scheme - 030_58-S-2_English.pdf` ← `Economics/030_58-S-2_English.pdf`
- `2024/Marking schemes/2024 Compartment Economics Marking Scheme - 030_58-S-2_Hindi.pdf` ← `Economics/030_58-S-2_Hindi.pdf`
- `2024/Marking schemes/2024 Compartment Economics Marking Scheme - 030_58-S-3_English.pdf` ← `Economics/030_58-S-3_English.pdf`
- `2024/Marking schemes/2024 Compartment Economics Marking Scheme - 030_58-S-3_Hindi.pdf` ← `Economics/030_58-S-3_Hindi.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2024/XII/Economics.zip

- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-1-1_English (1).pdf` ← `Economics/Economics_English/030_58-1-1_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-1-1_Hindi (2).pdf` ← `Economics/Economics_Hindi/030_58-1-1_Hindi (2).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-1-2_English (1).pdf` ← `Economics/Economics_English/030_58-1-2_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-1-2_Hindi (1).pdf` ← `Economics/Economics_Hindi/030_58-1-2_Hindi (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-1-3_English (1).pdf` ← `Economics/Economics_English/030_58-1-3_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-1-3_Hindi (1).pdf` ← `Economics/Economics_Hindi/030_58-1-3_Hindi (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-2-1_English (1).pdf` ← `Economics/Economics_English/030_58-2-1_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-2-1_Hindi (1).pdf` ← `Economics/Economics_Hindi/030_58-2-1_Hindi (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-2-2_English (1).pdf` ← `Economics/Economics_English/030_58-2-2_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-2-2_Hindi (1).pdf` ← `Economics/Economics_Hindi/030_58-2-2_Hindi (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-2-3_English (1).pdf` ← `Economics/Economics_English/030_58-2-3_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-2-3_Hindi (1).pdf` ← `Economics/Economics_Hindi/030_58-2-3_Hindi (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-3 -1_Hindi.pdf` ← `Economics/Economics_Hindi/030_58-3 -1_Hindi.pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-3 -2_Hindi.pdf` ← `Economics/Economics_Hindi/030_58-3 -2_Hindi.pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-3 -3_Hindi.pdf` ← `Economics/Economics_Hindi/030_58-3 -3_Hindi.pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-3-1_English (1).pdf` ← `Economics/Economics_English/030_58-3-1_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-3-2_English (1).pdf` ← `Economics/Economics_English/030_58-3-2_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-3-3_English (1).pdf` ← `Economics/Economics_English/030_58-3-3_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-4 -1_Hindi.pdf` ← `Economics/Economics_Hindi/030_58-4 -1_Hindi.pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-4 -2_Hindi.pdf` ← `Economics/Economics_Hindi/030_58-4 -2_Hindi.pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-4 -3_Hindi.pdf` ← `Economics/Economics_Hindi/030_58-4 -3_Hindi.pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-4-1_English (1).pdf` ← `Economics/Economics_English/030_58-4-1_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-4-1_English (2).pdf` ← `Economics/Economics_English/030_58-4-1_English (2).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-4-2_English (2).pdf` ← `Economics/Economics_English/030_58-4-2_English (2).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-4-3_English (1).pdf` ← `Economics/Economics_English/030_58-4-3_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-5-1_English (1).pdf` ← `Economics/Economics_English/030_58-5-1_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-5-1_Hindi (1).pdf` ← `Economics/Economics_Hindi/030_58-5-1_Hindi (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-5-2_English (1).pdf` ← `Economics/Economics_English/030_58-5-2_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-5-2_Hindi (1).pdf` ← `Economics/Economics_Hindi/030_58-5-2_Hindi (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-5-3_English (1).pdf` ← `Economics/Economics_English/030_58-5-3_English (1).pdf`
- `2024/Marking schemes/2024 Economics Marking Scheme - 030_58-5-3_Hindi (1).pdf` ← `Economics/Economics_Hindi/030_58-5-3_Hindi (1).pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024-COMPTT/XII/Economics.zip

- `2024/Question papers/2024 Compartment Economics - 58-S-1 Economics.pdf` ← `58-S-1 Economics.pdf`
- `2024/Question papers/2024 Compartment Economics - 58-S-2 ECONOMICS.pdf` ← `58-S-2 ECONOMICS.pdf`
- `2024/Question papers/2024 Compartment Economics - 58-S-3 ECONOMICS.pdf` ← `58-S-3 ECONOMICS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024/XII/ECONOMICS.zip

- `2024/Question papers/2024 Economics - 58_1_1_Economics.pdf` ← `ECONOMICS/58_1_1_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_1_2_Economics.pdf` ← `ECONOMICS/58_1_2_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_1_3_Economics.pdf` ← `ECONOMICS/58_1_3_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_2_1_Economics.pdf` ← `ECONOMICS/58_2_1_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_2_2_Economics.pdf` ← `ECONOMICS/58_2_2_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_2_3_Economics.pdf` ← `ECONOMICS/58_2_3_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_3_1_Economics.pdf` ← `ECONOMICS/58_3_1_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_3_2_Economics.pdf` ← `ECONOMICS/58_3_2_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_3_3_Economics.pdf` ← `ECONOMICS/58_3_3_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_4_1_Economics.pdf` ← `ECONOMICS/58_4_1_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_4_2_Economics.pdf` ← `ECONOMICS/58_4_2_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_4_3_Economics.pdf` ← `ECONOMICS/58_4_3_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_5_1_Economics.pdf` ← `ECONOMICS/58_5_1_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_5_2_Economics.pdf` ← `ECONOMICS/58_5_2_Economics.pdf`
- `2024/Question papers/2024 Economics - 58_5_3_Economics.pdf` ← `ECONOMICS/58_5_3_Economics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2025-COMPTT/XII/ECONOMICS.zip

- `2025/Marking schemes/2025 Compartment Economics Marking Scheme - 030_58-S-1_English.pdf` ← `ECONOMICS/030_58-S-1_English.pdf`
- `2025/Marking schemes/2025 Compartment Economics Marking Scheme - 030_58-S-1_Hindi.pdf` ← `ECONOMICS/030_58-S-1_Hindi.pdf`
- `2025/Marking schemes/2025 Compartment Economics Marking Scheme - 030_58-S-2_English.pdf` ← `ECONOMICS/030_58-S-2_English.pdf`
- `2025/Marking schemes/2025 Compartment Economics Marking Scheme - 030_58-S-2_Hindi.pdf` ← `ECONOMICS/030_58-S-2_Hindi.pdf`
- `2025/Marking schemes/2025 Compartment Economics Marking Scheme - 030_58-S-3_English (1).pdf` ← `ECONOMICS/030_58-S-3_English (1).pdf`
- `2025/Marking schemes/2025 Compartment Economics Marking Scheme - 030_58-S-3_Hindi.pdf` ← `ECONOMICS/030_58-S-3_Hindi.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/XII/Economics.zip

- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-1-1_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-1-1_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-1-1_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-1-1_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-1-2_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-1-2_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-1-2_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-1-2_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-1-3_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-1-3_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-1-3_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-1-3_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-2-1_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-2-1_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-2-1_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-2-1_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-2-2_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-2-2_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-2-2_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-2-2_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-2-3_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-2-3_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-2-3_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-2-3_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-4-1_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-4-1_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-4-1_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-4-1_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-4-2_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-4-2_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-4-2_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-4-2_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-4-3_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-4-3_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-4-3_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-4-3_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-5-1_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-5-1_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-5-1_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-5-1_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-5-2_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-5-2_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-5-2_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-5-2_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-5-3_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-5-3_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-5-3_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-5-3_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-6-1_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-6-1_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-6-1_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-6-1_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-6-2_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-6-2_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-6-2_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-6-2_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-6-3_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-6-3_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-6-3_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-6-3_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-7-1_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-7-1_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-7-1_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-7-1_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-7-2_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-7-2_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-7-2_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-7-2_Hindi.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-7-3_English.pdf` ← `Economics/030 Economics -English Medium/XII_030_Economics_58-7-3_English.pdf`
- `2025/Marking schemes/2025 Economics Marking Scheme - XII_030_Economics_58-7-3_Hindi.pdf` ← `Economics/030 Economics-Hindi Medium/XII_030_Economics_58-7-3_Hindi.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025-COMPTT/XII/Economics.zip

- `2025/Question papers/2025 Compartment Economics - 58-S-1_Economics.pdf` ← `Economics/58-S-1_Economics.pdf`
- `2025/Question papers/2025 Compartment Economics - 58-S-2_Economics.pdf` ← `Economics/58-S-2_Economics.pdf`
- `2025/Question papers/2025 Compartment Economics - 58-S-3_Economics.pdf` ← `Economics/58-S-3_Economics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025/XII/ECONOMICS.zip

- `2025/Question papers/2025 Economics - 58-1-1 ECONOMICS.pdf` ← `ECONOMICS/58-1-1 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-1-2 ECONOMICS.pdf` ← `ECONOMICS/58-1-2 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-1-3 ECONOMICS.pdf` ← `ECONOMICS/58-1-3 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-2-1 ECONOMICS.pdf` ← `ECONOMICS/58-2-1 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-2-2 ECONOMICS.pdf` ← `ECONOMICS/58-2-2 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-2-3 ECONOMICS.pdf` ← `ECONOMICS/58-2-3 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-4-1 ECONOMICS.pdf` ← `ECONOMICS/58-4-1 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-4-2 ECONOMICS.pdf` ← `ECONOMICS/58-4-2 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-4-3 ECONOMICS.pdf` ← `ECONOMICS/58-4-3 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-5-1 ECONOMICS.pdf` ← `ECONOMICS/58-5-1 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-5-2 ECONOMICS.pdf` ← `ECONOMICS/58-5-2 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-5-3 ECONOMICS.pdf` ← `ECONOMICS/58-5-3 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-6-1 ECONOMICS.pdf` ← `ECONOMICS/58-6-1 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-6-2 ECONOMICS.pdf` ← `ECONOMICS/58-6-2 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-6-3 ECONOMICS.pdf` ← `ECONOMICS/58-6-3 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-7-1 ECONOMICS.pdf` ← `ECONOMICS/58-7-1 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-7-2 ECONOMICS.pdf` ← `ECONOMICS/58-7-2 ECONOMICS.pdf`
- `2025/Question papers/2025 Economics - 58-7-3 ECONOMICS.pdf` ← `ECONOMICS/58-7-3 ECONOMICS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026-COMPTT/XII/ECONOMICS.zip

- `2026/Marking schemes/2026 Compartment Economics Marking Scheme - 030_58-7-1_English.pdf` ← `ECONOMICS/030_58-7-1_English.pdf`
- `2026/Marking schemes/2026 Compartment Economics Marking Scheme - 030_58-7-1_हिन्दी.pdf` ← `ECONOMICS/030_58-7-1_हिन्दी.pdf`
- `2026/Marking schemes/2026 Compartment Economics Marking Scheme - 030_58-7-2_English.pdf` ← `ECONOMICS/030_58-7-2_English.pdf`
- `2026/Marking schemes/2026 Compartment Economics Marking Scheme - 030_58-7-2_हिन्दी.pdf` ← `ECONOMICS/030_58-7-2_हिन्दी.pdf`
- `2026/Marking schemes/2026 Compartment Economics Marking Scheme - 030_58-7-3_English.pdf` ← `ECONOMICS/030_58-7-3_English.pdf`
- `2026/Marking schemes/2026 Compartment Economics Marking Scheme - 030_58-7-3_हिन्दी.pdf` ← `ECONOMICS/030_58-7-3_हिन्दी.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026/XII/Economics.zip

- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-1-1_English.pdf` ← `Economics/030_58-1-1_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-1-1_Hindi.pdf` ← `Economics/Hindi/030_58-1-1_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-1-2_English.pdf` ← `Economics/030_58-1-2_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-1-2_Hindi.pdf` ← `Economics/Hindi/030_58-1-2_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-1-3_English.pdf` ← `Economics/030_58-1-3_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-1-3_Hindi.pdf` ← `Economics/Hindi/030_58-1-3_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-2-1_English.pdf` ← `Economics/030_58-2-1_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-2-1_Hindi.pdf` ← `Economics/Hindi/030_58-2-1_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-2-2_English.pdf` ← `Economics/030_58-2-2_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-2-2_Hindi.pdf` ← `Economics/Hindi/030_58-2-2_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-2-3_English.pdf` ← `Economics/030_58-2-3_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-2-3_Hindi.pdf` ← `Economics/Hindi/030_58-2-3_Hindi .pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-3-1_English.pdf` ← `Economics/030_58-3-1_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-3-1_Hindi.pdf` ← `Economics/Hindi/030_58-3-1_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-3-2_English.pdf` ← `Economics/030_58-3-2_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-3-2_Hindi.pdf` ← `Economics/Hindi/030_58-3-2_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-3-3_English.pdf` ← `Economics/030_58-3-3_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-3-3_Hindi.pdf` ← `Economics/Hindi/030_58-3-3_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-4-1_English.pdf` ← `Economics/030_58-4-1_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-4-1_Hindi.pdf` ← `Economics/Hindi/030_58-4-1_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-4-2_English.pdf` ← `Economics/030_58-4-2_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-4-2_Hindi.pdf` ← `Economics/Hindi/030_58-4-2_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-4-3_English.pdf` ← `Economics/030_58-4-3_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-4-3_Hindi.pdf` ← `Economics/Hindi/030_58-4-3_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-5-1_English.pdf` ← `Economics/030_58-5-1_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-5-1_Hindi.pdf` ← `Economics/Hindi/030_58-5-1_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-5-2_English.pdf` ← `Economics/030_58-5-2_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-5-2_Hindi.pdf` ← `Economics/Hindi/030_58-5-2_Hindi.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-5-3_English.pdf` ← `Economics/030_58-5-3_English.pdf`
- `2026/Marking schemes/2026 Economics Marking Scheme - 030_58-5-3_Hindi.pdf` ← `Economics/Hindi/030_58-5-3_Hindi.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026-COMPTT/XII/ECONOMICS.zip

- `2026/Question papers/2026 Compartment Economics - 58-7-1.pdf` ← `ECONOMICS/58-7-1.pdf`
- `2026/Question papers/2026 Compartment Economics - 58-7-2.pdf` ← `ECONOMICS/58-7-2.pdf`
- `2026/Question papers/2026 Compartment Economics - 58-7-3.pdf` ← `ECONOMICS/58-7-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026/XII/Economics.zip

- `2026/Question papers/2026 Economics - 58-1-1_Economics.pdf` ← `Economics/58-1-1_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-1-2_Economics.pdf` ← `Economics/58-1-2_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-1-3_Economics.pdf` ← `Economics/58-1-3_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-2-1_Economics.pdf` ← `Economics/58-2-1_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-2-2_Economics.pdf` ← `Economics/58-2-2_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-2-3_Economics.pdf` ← `Economics/58-2-3_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-3-1_Economics.pdf` ← `Economics/58-3-1_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-3-2_Economics.pdf` ← `Economics/58-3-2_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-3-3_Economics.pdf` ← `Economics/58-3-3_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-4-1_Economics.pdf` ← `Economics/58-4-1_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-4-2_Economics.pdf` ← `Economics/58-4-2_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-4-3_Economics.pdf` ← `Economics/58-4-3_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-5-1_Economics.pdf` ← `Economics/58-5-1_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-5-2_Economics.pdf` ← `Economics/58-5-2_Economics.pdf`
- `2026/Question papers/2026 Economics - 58-5-3_Economics.pdf` ← `Economics/58-5-3_Economics.pdf`

Total: 295 PDF files (111 question papers, 184 marking schemes).