# CBSE Class 12 Chemistry (043): board papers 2022–2026, analysis

Prepared 8 Dec 2026. Every paper and marking scheme in this folder comes from **cbse.gov.in** ([Question Papers](https://www.cbse.gov.in/cbsenew/question-paper.html), [Marking Schemes](https://www.cbse.gov.in/cbsenew/marking-scheme.html)). Unit names and official marks come from the 2025-26 syllabus on cbseacademic.nic.in.

## How this was done

- **Downloaded:** 119 question papers and 166 marking-scheme PDFs. They cover every series, set, medium and visually impaired paper CBSE published for 2022–2026, main and compartment. The list with source URLs is at the end.
- **Tabulated question by question (31 papers):** set 1 of every main-exam series, and set 1 of each compartment exam. Sets 2 and 3 and the other papers are downloaded but **not** tabulated. Sets within a series overlap only partly (for Physics, about 61–75% of lines), so this is a sample of one set per series.
- **Method:** 22 question papers are scanned images with no text layer. Scanned set-1 papers were rendered to page images and read visually; the rest were read from extracted text. Sonnet subagents tabulated each question: section, marks, type, chapter (syllabus numbering), concept, gist, nature, internal choice.
- **Self-check:** 31 papers passed; for those, the tabulated marks add up to the paper's maximum marks and the row count equals its number of questions. For some papers the agents did not view the cover page and took the maximum and question count from the printed instructions, the section structure or the marking-scheme header; each check line says so. 0 were flagged as mismatches; details in `data/checks-agent-*.txt`.
- **How OR is counted:** an internal-choice (OR) question's marks are counted once, under the first alternative's chapter. The alternative is counted as an appearance in the repeat tables.
- **Difficulty is a judgement, not a measurement.** Its proxy is the share of marks the tabulators classed by nature. Different agents read different years, so some rater difference is mixed into year-to-year trends.
- **Approximations:** the question types and the app's six-type scheme (MCQ, AR, VSA, SA, LA, CASE) are approximations of each paper's own section names. Topic counts group similar concept labels and are approximate lower bounds.
- **2022 papers are a different format.** The 2022 main and compartment papers carry 35 marks and 12 questions each, against 70 marks from 2023. They are tabulated but left out of the 2027 ranking, which uses only 2023–2026 papers with a 70-mark maximum.
- **Surface chemistry (colloids, adsorption) is not in the 2025-26 syllabus.** It appears in all six tabulated 2022 papers. Those questions are recorded under chapter 0 ("outside the current chapter list") and are not counted towards any current chapter.
- **Chapter 0 also holds a few unreadable questions.** These are questions whose reaction scheme was only an image that the text extraction lost, so the chapter could not be fixed: 2024 56/3/1 Q4 and Q28, 2025 56/4/1 Q8, and 2026 56/4/1 Q22.
- **Some text-source papers lost structures, figures, tables or options in extraction.** Where that happened, the gist is inferred from the visible text or from the official marking scheme, and the row is marked in the `flag` column of `data/questions.tsv`. Examples:
  - 2022: 56/2/1 Q6, 56/4/1 Q8, and 56/6/1 Q4, Q6 and Q8(b).
  - 2023 56/1/1 Q19, which was taken from the marking scheme.
  - 2026: 56/5/1 Section B, where the question numbers were garbled and are assigned in order, and 2026 compartment Q31, where the OR part is partly lost.
- **Image-based papers were read page by page.** Their question and mark totals were checked against the printed instructions.
- **Questions of the form "Answer any n of m"** are recorded as one question with `choice` = N, and the choice is noted in `flag`. They are not counted as internal OR choice.
- **Some 2026 files appear twice in CBSE's zip** (their names end in "(2)"). The duplicates were not used.
- **Zero marks for a chapter in 2022 means it was not in that year's written paper.** It does not mean the chapter is rarely asked. The 2022 paper is the shorter format and covers only part of the syllabus, so ignore 2022 when judging how often a chapter appears.

## 1. Paper format by year

| Year | Max marks (tabulated main papers) | Questions per paper | Papers tabulated |
|---|---|---|---|
| 2022 | 35 | 12 | 5 |
| 2023 | 70 | 35 | 5 |
| 2024 | 70 | 33 | 5 |
| 2025 | 70 | 33 | 6 |
| 2026 | 70 | 33 | 5 |

**Average marks per main paper by question type:**

| Type | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| MCQ / objective | 0 | 14 | 12 | 12 | 12 |
| Assertion–reason | 0 | 4 | 4 | 4 | 4 |
| Very short answer | 6 | 14 | 10 | 10 | 10 |
| Short answer | 24 | 15 | 21 | 21 | 21 |
| Long answer | 0 | 15 | 15 | 15 | 15 |
| Case / source / passage based | 5 | 8 | 8 | 8 | 8 |

## 2. Unit-wise weightage per year

Average marks per tabulated main-exam paper (n = number of papers). Years with a different maximum are marked in section 1.

| Unit | Official marks (2025-26) | 2022 (n=5) | 2023 (n=5) | 2024 (n=5) | 2025 (n=6) | 2026 (n=5) |
|---|---|---|---|---|---|---|
| 1. Solutions | 7 | 0 | 7 | 7 | 7.2 | 7 |
| 2. Electrochemistry | 9 | 5 | 9 | 9 | 9 | 9 |
| 3. Chemical Kinetics | 7 | 5 | 7 | 7 | 7 | 7 |
| 4. d and f Block Elements | 7 | 6 | 7.2 | 7 | 6.8 | 7 |
| 5. Coordination Compounds | 7 | 3 | 6.8 | 7 | 7 | 7 |
| 6. Haloalkanes and Haloarenes | 6 | 0 | 6.2 | 5.8 | 6 | 6 |
| 7. Alcohols, Phenols and Ethers | 6 | 0 | 5.6 | 5.6 | 6.2 | 6 |
| 8. Aldehydes, Ketones and Carboxylic Acids | 8 | 7.6 | 8.2 | 8.4 | 8 | 8 |
| 9. Amines | 6 | 5.4 | 6 | 5.4 | 5.7 | 5.4 |
| 10. Biomolecules | 7 | 0 | 7 | 7 | 7 | 7 |
| Unassigned (chapter 0 or outside the list) | | 3 | 0 | 0.8 | 0.2 | 0.6 |
| **Total** | 70 | 35 | 70 | 70 | 70 | 70 |

**Chapter-wise average marks per main paper:**

| Ch | Chapter | 2022 | 2023 | 2024 | 2025 | 2026 | Avg 2023–26 |
|---|---|---|---|---|---|---|---|
| 1 | Solutions | 0 | 7 | 7 | 7.2 | 7 | 7.0 |
| 2 | Electrochemistry | 5 | 9 | 9 | 9 | 9 | 9.0 |
| 3 | Chemical Kinetics | 5 | 7 | 7 | 7 | 7 | 7.0 |
| 4 | d and f Block Elements | 6 | 7.2 | 7 | 6.8 | 7 | 7.0 |
| 5 | Coordination Compounds | 3 | 6.8 | 7 | 7 | 7 | 7.0 |
| 6 | Haloalkanes and Haloarenes | 0 | 6.2 | 5.8 | 6 | 6 | 6.0 |
| 7 | Alcohols, Phenols and Ethers | 0 | 5.6 | 5.6 | 6.2 | 6 | 5.8 |
| 8 | Aldehydes, Ketones and Carboxylic Acids | 7.6 | 8.2 | 8.4 | 8 | 8 | 8.2 |
| 9 | Amines | 5.4 | 6 | 5.4 | 5.7 | 5.4 | 5.6 |
| 10 | Biomolecules | 0 | 7 | 7 | 7 | 7 | 7.0 |

**Compartment papers** (one set each, chapter-wise marks):

| Ch | 2022 56/6/1 | 2023 56/C/1 | 2024 56/S/1 | 2025 56/S/1 | 2026 56/7/1 |
|---|---|---|---|---|---|
| 1. Solutions | 0 | 7 | 7 | 7 | 7 |
| 2. Electrochemistry | 5 | 9 | 9 | 9 | 9 |
| 3. Chemical Kinetics | 5 | 7 | 7 | 7 | 7 |
| 4. d and f Block Elements | 6 | 7 | 7 | 7 | 7 |
| 5. Coordination Compounds | 3 | 7 | 7 | 7 | 7 |
| 6. Haloalkanes and Haloarenes | 0 | 4 | 6 | 6 | 5 |
| 7. Alcohols, Phenols and Ethers | 0 | 7 | 6 | 6 | 7 |
| 8. Aldehydes, Ketones and Carboxylic Acids | 7 | 9 | 8 | 8 | 8 |
| 9. Amines | 6 | 6 | 6 | 6 | 6 |
| 10. Biomolecules | 0 | 7 | 7 | 7 | 7 |

## 3. Nature of questions (difficulty proxy, qualitative)

| Nature | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| numerical | 6.4 | 13.2 | 14.6 | 12.2 | 15 |
| derivation | 5.6 | 10.8 | 13 | 12.5 | 11.6 |
| conceptual | 17.8 | 33.2 | 30.6 | 31.7 | 30.6 |
| diagram/graph | 0 | 0 | 0 | 0.3 | 0.4 |
| recall | 5.2 | 12.8 | 11.8 | 13.3 | 12.4 |

Each agent's per-paper difficulty notes are in `data/notes-agent-*.md`, clearly labelled as judgement.

## 4. Most-repeated topics

"Papers" counts tabulated papers (of 31) in which the topic appears, as a main question or an OR alternative. "Avg marks" is the marks per main paper, 2023–2026, from main questions only.

| # | Topic | Ch | Years (of 5) | Papers | Avg marks / paper |
|---|---|---|---|---|---|
| 1 | First order reactions: rate constant, half-life, integrated rate law | 3 | 5 | 24 | 1.6 |
| 2 | Nernst equation and cell potential | 2 | 5 | 22 | 2.5 |
| 3 | Phenols: preparation, electrophilic substitution and named reactions | 7 | 4 | 20 | 2.1 |
| 4 | Nucleophilic substitution: SN1, SN2 and ambident nucleophiles | 6 | 4 | 20 | 2.1 |
| 5 | General properties of d-block and transition elements | 4 | 5 | 19 | 2.1 |
| 6 | Conductivity and molar conductivity | 2 | 5 | 19 | 2.0 |
| 7 | Basicity of amines | 9 | 5 | 18 | 1.0 |
| 8 | KMnO4, K2Cr2O7 and Mn/Cr chemistry | 4 | 5 | 18 | 2.7 |
| 9 | Isomerism in coordination compounds | 5 | 4 | 18 | 1.1 |
| 10 | Mixed biomolecule questions (several classes together) | 10 | 4 | 17 | 1.6 |
| 11 | IUPAC nomenclature of complexes | 5 | 5 | 16 | 0.9 |
| 12 | Electrolysis and Faraday's laws | 2 | 5 | 16 | 0.9 |
| 13 | Arrhenius equation, activation energy and temperature effect | 3 | 4 | 16 | 1.7 |
| 14 | Lanthanoids and actinoids (f-block) | 4 | 4 | 15 | 0.6 |
| 15 | Other haloalkane preparation and reaction items | 6 | 4 | 15 | 1.9 |
| 16 | Acidity of alcohols and phenols | 7 | 4 | 15 | 0.8 |
| 17 | Non-ideal solutions, deviations and azeotropes | 1 | 4 | 15 | 0.9 |
| 18 | Hinsberg, carbylamine and other amine tests | 9 | 5 | 14 | 1.4 |
| 19 | Structure of glucose: cyclic form, anomers, optical activity | 10 | 4 | 14 | 1.1 |
| 20 | Organic conversions and reaction sequences | 8 | 5 | 13 | 0.9 |
| 21 | Valence bond theory: hybridisation and magnetism | 5 | 5 | 13 | 1.1 |
| 22 | Chemical tests to distinguish carbonyl compounds | 8 | 5 | 13 | 1.3 |
| 23 | Rate law, order of reaction and units of k | 3 | 5 | 13 | 0.8 |
| 24 | Identification of unknown carbonyl compounds | 8 | 5 | 12 | 0.7 |
| 25 | Lanthanoid contraction | 4 | 5 | 12 | 0.3 |
| 26 | Acidity of carboxylic acids | 8 | 4 | 12 | 0.5 |
| 27 | Classification of carbohydrates; di- and polysaccharides | 10 | 4 | 12 | 0.8 |
| 28 | Proteins: peptide bond, structure and denaturation | 10 | 4 | 12 | 0.7 |
| 29 | Molecularity, elementary steps and mechanism | 3 | 4 | 12 | 1.0 |
| 30 | Dehydration, hydration and mechanisms of alcohol reactions | 7 | 4 | 12 | 1.0 |
| 31 | Nucleic acids: DNA, RNA, nucleosides and nucleotides | 10 | 4 | 12 | 0.8 |
| 32 | Depression in freezing point | 1 | 4 | 12 | 0.9 |
| 33 | Van't Hoff factor and abnormal molar mass | 1 | 4 | 12 | 0.9 |
| 34 | Crystal field theory, splitting and colour | 5 | 5 | 11 | 1.0 |
| 35 | Gibbs energy, cell EMF and equilibrium constant | 2 | 4 | 11 | 0.9 |
| 36 | Ligands, coordination number and oxidation state | 5 | 4 | 11 | 0.6 |
| 37 | Fuel cells | 2 | 4 | 11 | 0.5 |
| 38 | Vitamins and hormones | 10 | 4 | 11 | 0.7 |
| 39 | Osmosis and osmotic pressure | 1 | 4 | 11 | 0.8 |
| 40 | Reactions of glucose | 10 | 4 | 11 | 0.9 |
| 41 | Carboxylic acids: reactions and reactivity | 8 | 5 | 10 | 0.9 |
| 42 | Chelate effect and stability of complexes | 5 | 5 | 10 | 0.2 |
| 43 | Other aldehyde, ketone and carboxylic acid items | 8 | 4 | 10 | 1.4 |
| 44 | Amine conversions and reaction sequences | 9 | 4 | 10 | 0.7 |
| 45 | Finding order from rate data and graphs | 3 | 4 | 10 | 0.7 |

## 5. High-priority topics for 2027 (from this data only)

This ranking uses only the 21 main papers from 2023, 2024, 2025, 2026 (years whose paper had the current maximum of 70 marks). Topics are ranked by how many of those papers they appear in, then by average marks. It describes past papers; it is not a prediction or official guidance. Check it against the 2026-27 syllabus and sample paper.

| Rank | Topic | Ch | Appeared in (of 21) | Avg marks / paper |
|---|---|---|---|---|
| 1 | Nucleophilic substitution: SN1, SN2 and ambident nucleophiles | 6 | 17 | 2.1 |
| 2 | KMnO4, K2Cr2O7 and Mn/Cr chemistry | 4 | 16 | 2.7 |
| 3 | Nernst equation and cell potential | 2 | 16 | 2.5 |
| 4 | Phenols: preparation, electrophilic substitution and named reactions | 7 | 16 | 2.1 |
| 5 | First order reactions: rate constant, half-life, integrated rate law | 3 | 15 | 1.6 |
| 6 | Arrhenius equation, activation energy and temperature effect | 3 | 14 | 1.7 |
| 7 | Mixed biomolecule questions (several classes together) | 10 | 14 | 1.6 |
| 8 | Isomerism in coordination compounds | 5 | 14 | 1.1 |
| 9 | Basicity of amines | 9 | 14 | 1.0 |
| 10 | Conductivity and molar conductivity | 2 | 13 | 2.0 |
| 11 | Structure of glucose: cyclic form, anomers, optical activity | 10 | 13 | 1.1 |
| 12 | Electrolysis and Faraday's laws | 2 | 13 | 0.9 |
| 13 | General properties of d-block and transition elements | 4 | 12 | 2.1 |
| 14 | Other haloalkane preparation and reaction items | 6 | 12 | 1.9 |
| 15 | Dehydration, hydration and mechanisms of alcohol reactions | 7 | 12 | 1.0 |
| 16 | Non-ideal solutions, deviations and azeotropes | 1 | 12 | 0.9 |
| 17 | Acidity of alcohols and phenols | 7 | 12 | 0.8 |
| 18 | Proteins: peptide bond, structure and denaturation | 10 | 12 | 0.7 |
| 19 | Valence bond theory: hybridisation and magnetism | 5 | 11 | 1.1 |
| 20 | Depression in freezing point | 1 | 11 | 0.9 |
| 21 | Lanthanoids and actinoids (f-block) | 4 | 11 | 0.6 |
| 22 | Hinsberg, carbylamine and other amine tests | 9 | 10 | 1.4 |
| 23 | Molecularity, elementary steps and mechanism | 3 | 10 | 1.0 |
| 24 | Van't Hoff factor and abnormal molar mass | 1 | 10 | 0.9 |
| 25 | Osmosis and osmotic pressure | 1 | 10 | 0.8 |

**Chapters by average marks, 2023–2026:** Electrochemistry 9.0, Aldehydes, Ketones and Carboxylic Acids 8.2, Solutions 7.0, d and f Block Elements 7.0, Chemical Kinetics 7.0, Biomolecules 7.0, Coordination Compounds 7.0, Haloalkanes and Haloarenes 6.0, Alcohols, Phenols and Ethers 5.8, Amines 5.6.

## Appendix A. Unit-wise marks for every tabulated paper

| Paper | Src | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Unassigned | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2022 56/1/1 | image | 0 | 5 | 5 | 6 | 3 | 0 | 0 | 8 | 5 | 0 | 3 | 35 |
| 2022 56/2/1 | text | 0 | 5 | 5 | 6 | 3 | 0 | 0 | 8 | 5 | 0 | 3 | 35 |
| 2022 56/3/1 | image | 0 | 5 | 5 | 6 | 3 | 0 | 0 | 8 | 5 | 0 | 3 | 35 |
| 2022 56/4/1 | text | 0 | 5 | 5 | 6 | 3 | 0 | 0 | 7 | 6 | 0 | 3 | 35 |
| 2022 56/5/1 | image | 0 | 5 | 5 | 6 | 3 | 0 | 0 | 7 | 6 | 0 | 3 | 35 |
| 2022 Comp 56/6/1 | text | 0 | 5 | 5 | 6 | 3 | 0 | 0 | 7 | 6 | 0 | 3 | 35 |
| 2023 56/1/1 | text | 7 | 9 | 7 | 8 | 6 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2023 56/2/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2023 56/3/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 4 | 10 | 6 | 7 | 0 | 70 |
| 2023 56/4/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2023 56/5/1 | text | 7 | 9 | 7 | 7 | 7 | 7 | 6 | 7 | 6 | 7 | 0 | 70 |
| 2023 Comp 56/C/1 | text | 7 | 9 | 7 | 7 | 7 | 4 | 7 | 9 | 6 | 7 | 0 | 70 |
| 2024 56/1/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2024 56/2/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 5 | 9 | 6 | 7 | 0 | 70 |
| 2024 56/3/1 | text | 7 | 9 | 7 | 7 | 7 | 5 | 6 | 8 | 3 | 7 | 4 | 70 |
| 2024 56/4/1 | image | 7 | 9 | 7 | 7 | 7 | 6 | 5 | 9 | 6 | 7 | 0 | 70 |
| 2024 56/5/1 | image | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2024 Comp 56/S/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2025 56/1/1 | image | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2025 56/2/1 | image | 7 | 10 | 7 | 6 | 7 | 6 | 7 | 8 | 5 | 7 | 0 | 70 |
| 2025 56/4/1 | text | 8 | 8 | 7 | 7 | 7 | 6 | 6 | 8 | 5 | 7 | 1 | 70 |
| 2025 56/5/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2025 56/6/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2025 56/7/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2025 Comp 56/S/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2026 56/1/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2026 56/2/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2026 56/3/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2026 56/4/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 3 | 7 | 3 | 70 |
| 2026 56/5/1 | text | 7 | 9 | 7 | 7 | 7 | 6 | 6 | 8 | 6 | 7 | 0 | 70 |
| 2026 Comp 56/7/1 | text | 7 | 9 | 7 | 7 | 7 | 5 | 7 | 8 | 6 | 7 | 0 | 70 |

Question-level data: `data/questions.tsv`. Agents' notes: `data/notes-agent-*.md`; marks checks: `data/checks-agent-*.txt`.

## Appendix B. Every downloaded file and its source

All files came from archives on cbse.gov.in. Each was extracted and renamed `<year> [Compartment] <Subject> - <original name>`; the original name inside the archive is shown.

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2022/XII/Chemistry.zip

- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_1_1.pdf` ← `Chemistry/XII_043_MS_56_1_1.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_1_2.pdf` ← `Chemistry/XII_043_MS_56_1_2.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_1_3.pdf` ← `Chemistry/XII_043_MS_56_1_3.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_2_1.pdf` ← `Chemistry/XII_043_MS_56_2_1.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_2_2.pdf` ← `Chemistry/XII_043_MS_56_2_2.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_2_3.pdf` ← `Chemistry/XII_043_MS_56_2_3.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_3_1.pdf` ← `Chemistry/XII_043_MS_56_3_1.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_3_2.pdf` ← `Chemistry/XII_043_MS_56_3_2.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_3_3.pdf` ← `Chemistry/XII_043_MS_56_3_3.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_4_1.pdf` ← `Chemistry/XII_043_MS_56_4_1.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_4_2.pdf` ← `Chemistry/XII_043_MS_56_4_2.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_4_3.pdf` ← `Chemistry/XII_043_MS_56_4_3.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_5_1.pdf` ← `Chemistry/XII_043_MS_56_5_1.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_5_2.pdf` ← `Chemistry/XII_043_MS_56_5_2.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_5_3.pdf` ← `Chemistry/XII_043_MS_56_5_3.pdf`
- `2022/Marking schemes/2022 Chemistry Marking Scheme - XII_043_MS_56_Blind.pdf` ← `Chemistry/XII_043_MS_56_Blind.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2022-COMPTT/XII/Chemistry.zip

- `2022/Marking schemes/2022 Compartment Chemistry Marking Scheme - 043_56_6_1.pdf` ← `Chemistry/043_56_6_1.pdf`
- `2022/Marking schemes/2022 Compartment Chemistry Marking Scheme - 043_56_6_2.pdf` ← `Chemistry/043_56_6_2.pdf`
- `2022/Marking schemes/2022 Compartment Chemistry Marking Scheme - 043_56_6_3.pdf` ← `Chemistry/043_56_6_3.pdf`
- `2022/Marking schemes/2022 Compartment Chemistry Marking Scheme - 043_56_6_B.pdf` ← `Chemistry/043_56_6_B.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022/XII/Chemistry.zip

- `2022/Question papers/2022 Chemistry - 56-1-1 Chemistry.pdf` ← `Chemistry/56-1-1 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-1-2 Chemistry.pdf` ← `Chemistry/56-1-2 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-1-3 Chemistry.pdf` ← `Chemistry/56-1-3 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-2-1 Chemistry.pdf` ← `Chemistry/56-2-1 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-2-2 Chemistry.pdf` ← `Chemistry/56-2-2 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-2-3 Chemistry.pdf` ← `Chemistry/56-2-3 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-3-1 Chemistry.pdf` ← `Chemistry/56-3-1 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-3-2 Chemistry.pdf` ← `Chemistry/56-3-2 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-3-3 Chemistry.pdf` ← `Chemistry/56-3-3 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-4-1 Chemistry.pdf` ← `Chemistry/56-4-1 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-4-2 Chemistry.pdf` ← `Chemistry/56-4-2 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-4-3 Chemistry.pdf` ← `Chemistry/56-4-3 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-5-1 Chemistry.pdf` ← `Chemistry/56-5-1 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-5-2 Chemistry.pdf` ← `Chemistry/56-5-2 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-5-3 Chemistry.pdf` ← `Chemistry/56-5-3 Chemistry.pdf`
- `2022/Question papers/2022 Chemistry - 56-B-5 Chemistry for VI candidates.pdf` ← `Chemistry/56-B-5 Chemistry for VI candidates.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022-COMPTT/XII/CHEMISTRY.zip

- `2022/Question papers/2022 Compartment Chemistry - 56-6-1 CHEMISTRY.pdf` ← `CHEMISTRY/56-6-1 CHEMISTRY.pdf`
- `2022/Question papers/2022 Compartment Chemistry - 56-6-2 CHEMISTRY.pdf` ← `CHEMISTRY/56-6-2 CHEMISTRY.pdf`
- `2022/Question papers/2022 Compartment Chemistry - 56-6-3 CHEMISTRY.pdf` ← `CHEMISTRY/56-6-3 CHEMISTRY.pdf`
- `2022/Question papers/2022 Compartment Chemistry - 56-B-6 Chemistry Blind.pdf` ← `CHEMISTRY/56-B-6 Chemistry Blind.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2023/XII/Chemistry.zip

- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_(B)Chemistry (Main paper)new.pdf` ← `Chemistry/043_56_(B)Chemistry (Main paper)new.pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_1_1 Chemistry (Main paper).pdf` ← `Chemistry/043_56_1_1 Chemistry (Main paper).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_1_2 Chemistry (Main paper).pdf` ← `Chemistry/043_56_1_2 Chemistry (Main paper).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_1_3 Chemistry (Main paper).pdf` ← `Chemistry/043_56_1_3 Chemistry (Main paper).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_2_1 Chemistry (Main paper).pdf` ← `Chemistry/043_56_2_1 Chemistry (Main paper).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_2_2Chemistry (Main paper).pdf` ← `Chemistry/043_56_2_2Chemistry (Main paper).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_2_3 Chemistry (Main paper).pdf` ← `Chemistry/043_56_2_3 Chemistry (Main paper).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_3_1 Chemistry (Main paper).pdf` ← `Chemistry/043_56_3_1 Chemistry (Main paper).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_3_2 Chemistry (Main paper).pdf` ← `Chemistry/043_56_3_2 Chemistry (Main paper).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_3_3 Chemistry (Main paper).pdf` ← `Chemistry/043_56_3_3 Chemistry (Main paper).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_4_1 Chemistry (Main paper)new.pdf` ← `Chemistry/043_56_4_1 Chemistry (Main paper)new.pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_4_2 Chemistry (Main paper)new.pdf` ← `Chemistry/043_56_4_2 Chemistry (Main paper)new.pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_4_3Chemistry (Main paper)new.pdf` ← `Chemistry/043_56_4_3Chemistry (Main paper)new.pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_5_1 Final Chemistry (Main paper) (1).pdf` ← `Chemistry/043_56_5_1 Final Chemistry (Main paper) (1).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_5_2 Chemistry (Main paper) (1).pdf` ← `Chemistry/043_56_5_2 Chemistry (Main paper) (1).pdf`
- `2023/Marking schemes/2023 Chemistry Marking Scheme - 043_56_5_3 Chemistry (Main paper) (1).pdf` ← `Chemistry/043_56_5_3 Chemistry (Main paper) (1).pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2023-COMPTT/XII/Chemistry.zip

- `2023/Marking schemes/2023 Compartment Chemistry Marking Scheme - 043_MS_56_(B).pdf` ← `Chemistry/043_MS_56_(B).pdf`
- `2023/Marking schemes/2023 Compartment Chemistry Marking Scheme - 043_MS_56_C_1.pdf` ← `Chemistry/043_MS_56_C_1.pdf`
- `2023/Marking schemes/2023 Compartment Chemistry Marking Scheme - 043_MS_56_C_2.pdf` ← `Chemistry/043_MS_56_C_2.pdf`
- `2023/Marking schemes/2023 Compartment Chemistry Marking Scheme - 043_MS_56_C_3.pdf` ← `Chemistry/043_MS_56_C_3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023/XII/CHEMISTRY.zip

- `2023/Question papers/2023 Chemistry - 56 B Chemistry for Visually Impaired.pdf` ← `CHEMISTRY/56 B Chemistry for Visually Impaired.pdf`
- `2023/Question papers/2023 Chemistry - 56_1_1_Chemistry.pdf` ← `CHEMISTRY/56_1_1_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_1_2_Chemistry.pdf` ← `CHEMISTRY/56_1_2_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_1_3_Chemistry.pdf` ← `CHEMISTRY/56_1_3_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_2_1_Chemistry.pdf` ← `CHEMISTRY/56_2_1_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_2_2_Chemistry.pdf` ← `CHEMISTRY/56_2_2_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_2_3_Chemistry.pdf` ← `CHEMISTRY/56_2_3_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_3_1_Chemistry.pdf` ← `CHEMISTRY/56_3_1_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_3_2_Chemistry.pdf` ← `CHEMISTRY/56_3_2_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_3_3_Chemistry.pdf` ← `CHEMISTRY/56_3_3_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_4_1_Chemistry.pdf` ← `CHEMISTRY/56_4_1_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_4_2_Chemistry.pdf` ← `CHEMISTRY/56_4_2_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_4_3_Chemistry.pdf` ← `CHEMISTRY/56_4_3_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_5_1_Chemistry.pdf` ← `CHEMISTRY/56_5_1_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_5_2_Chemistry.pdf` ← `CHEMISTRY/56_5_2_Chemistry.pdf`
- `2023/Question papers/2023 Chemistry - 56_5_3_Chemistry.pdf` ← `CHEMISTRY/56_5_3_Chemistry.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023-COMPTT/XII/Chemistry.zip

- `2023/Question papers/2023 Compartment Chemistry - 56_C_1 Chemistry.pdf` ← `Chemistry/56_C_1 Chemistry.pdf`
- `2023/Question papers/2023 Compartment Chemistry - 56_C_2 Chemistry.pdf` ← `Chemistry/56_C_2 Chemistry.pdf`
- `2023/Question papers/2023 Compartment Chemistry - 56_C_3 Chemistry.pdf` ← `Chemistry/56_C_3 Chemistry.pdf`
- `2023/Question papers/2023 Compartment Chemistry - 56_C_B Chemistry.pdf` ← `Chemistry/56_C_B Chemistry.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2024/XII/Chemistry.zip

- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56 (B).pdf` ← `Chemistry/Chemistry_English/56 (B).pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_(B)_H.pdf` ← `Chemistry/Chemistry_Hindi/56_(B)_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_1_1.pdf` ← `Chemistry/Chemistry_English/56_1_1.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_1_1_H.pdf` ← `Chemistry/Chemistry_Hindi/56_1_1_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_1_2.pdf` ← `Chemistry/Chemistry_English/56_1_2.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_1_2_H.pdf` ← `Chemistry/Chemistry_Hindi/56_1_2_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_1_3.pdf` ← `Chemistry/Chemistry_English/56_1_3.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_1_3_H.pdf` ← `Chemistry/Chemistry_Hindi/56_1_3_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_2_1.pdf` ← `Chemistry/Chemistry_English/56_2_1.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_2_1_H.pdf` ← `Chemistry/Chemistry_Hindi/56_2_1_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_2_2.pdf` ← `Chemistry/Chemistry_English/56_2_2.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_2_2_H.pdf` ← `Chemistry/Chemistry_Hindi/56_2_2_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_2_3.pdf` ← `Chemistry/Chemistry_English/56_2_3.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_2_3_H.pdf` ← `Chemistry/Chemistry_Hindi/56_2_3_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_3_1.pdf` ← `Chemistry/Chemistry_English/56_3_1.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_3_1_H.pdf` ← `Chemistry/Chemistry_Hindi/56_3_1_H_.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_3_2.pdf` ← `Chemistry/Chemistry_English/56_3_2.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_3_2_H.pdf` ← `Chemistry/Chemistry_Hindi/56_3_2_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_3_3.pdf` ← `Chemistry/Chemistry_English/56_3_3.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_3_3_H.pdf` ← `Chemistry/Chemistry_Hindi/56_3_3_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_4_1.pdf` ← `Chemistry/Chemistry_English/56_4_1.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_4_1_H.pdf` ← `Chemistry/Chemistry_Hindi/56_4_1_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_4_2.pdf` ← `Chemistry/Chemistry_English/56_4_2.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_4_2_H.pdf` ← `Chemistry/Chemistry_Hindi/56_4_2_H_.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_4_3.pdf` ← `Chemistry/Chemistry_English/56_4_3.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_4_3_H.pdf` ← `Chemistry/Chemistry_Hindi/56_4_3_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_5_1.pdf` ← `Chemistry/Chemistry_English/56_5_1.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_5_1_H.pdf` ← `Chemistry/Chemistry_Hindi/56_5_1_H_.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_5_2.pdf` ← `Chemistry/Chemistry_English/56_5_2.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_5_2_H.pdf` ← `Chemistry/Chemistry_Hindi/56_5_2_H.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_5_3.pdf` ← `Chemistry/Chemistry_English/56_5_3.pdf`
- `2024/Marking schemes/2024 Chemistry Marking Scheme - 56_5_3_H.pdf` ← `Chemistry/Chemistry_Hindi/56_5_3_H.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2024-COMPTT/XII/Chemistry.zip

- `2024/Marking schemes/2024 Compartment Chemistry Marking Scheme - 56_Blind_S_043_Chemistry (1).pdf` ← `Chemistry/56_Blind_S_043_Chemistry (1).pdf`
- `2024/Marking schemes/2024 Compartment Chemistry Marking Scheme - 56_S_1 English.pdf` ← `Chemistry/56_S_1 English.pdf`
- `2024/Marking schemes/2024 Compartment Chemistry Marking Scheme - 56_S_1_043_Chemistry_Hindi.pdf` ← `Chemistry/56_S_1_043_Chemistry_Hindi.pdf`
- `2024/Marking schemes/2024 Compartment Chemistry Marking Scheme - 56_S_2 English.pdf` ← `Chemistry/56_S_2 English.pdf`
- `2024/Marking schemes/2024 Compartment Chemistry Marking Scheme - 56_S_2_043_Chemistry_Hindi.pdf` ← `Chemistry/56_S_2_043_Chemistry_Hindi.pdf`
- `2024/Marking schemes/2024 Compartment Chemistry Marking Scheme - 56_S_3 English.pdf` ← `Chemistry/56_S_3 English.pdf`
- `2024/Marking schemes/2024 Compartment Chemistry Marking Scheme - 56_S_3_Hindi.pdf` ← `Chemistry/56_S_3_Hindi.pdf`
- `2024/Marking schemes/2024 Compartment Chemistry Marking Scheme - 56_S_Blind_043_Chemistry_Hindi.pdf` ← `Chemistry/56_S_Blind_043_Chemistry_Hindi.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024/XII/CHEMISTRY.zip

- `2024/Question papers/2024 Chemistry - 56-1-1_Chemistry.pdf` ← `CHEMISTRY/56-1-1_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-1-2_Chemistry.pdf` ← `CHEMISTRY/56-1-2_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-1-3_Chemistry.pdf` ← `CHEMISTRY/56-1-3_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-2-1_Chemistry.pdf` ← `CHEMISTRY/56-2-1_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-2-2_Chemistry.pdf` ← `CHEMISTRY/56-2-2_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-2-3_Chemistry.pdf` ← `CHEMISTRY/56-2-3_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-3-1_Chemistry.pdf` ← `CHEMISTRY/56-3-1_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-3-2_Chemistry.pdf` ← `CHEMISTRY/56-3-2_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-3-3_Chemistry.pdf` ← `CHEMISTRY/56-3-3_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-4-1_Chemistry.pdf` ← `CHEMISTRY/56-4-1_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-4-2_Chemistry.pdf` ← `CHEMISTRY/56-4-2_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-4-3_Chemistry.pdf` ← `CHEMISTRY/56-4-3_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-5-1_Chemistry.pdf` ← `CHEMISTRY/56-5-1_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-5-2_Chemistry.pdf` ← `CHEMISTRY/56-5-2_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56-5-3_Chemistry.pdf` ← `CHEMISTRY/56-5-3_Chemistry.pdf`
- `2024/Question papers/2024 Chemistry - 56_B_Chemistry for VI candidates.pdf` ← `CHEMISTRY/56_B_Chemistry for VI candidates.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024-COMPTT/XII/Chemistry.zip

- `2024/Question papers/2024 Compartment Chemistry - 56(B)-S Chemistry.pdf` ← `56(B)-S Chemistry.pdf`
- `2024/Question papers/2024 Compartment Chemistry - 56-S-1 Chemistry.pdf` ← `56-S-1 Chemistry.pdf`
- `2024/Question papers/2024 Compartment Chemistry - 56-S-2 CHEMISTRY.pdf` ← `56-S-2 CHEMISTRY.pdf`
- `2024/Question papers/2024 Compartment Chemistry - 56-S-3 CHEMISTRY.pdf` ← `56-S-3 CHEMISTRY.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/XII/Chemistry.zip

- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-1-1_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-1-1_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-1-3_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-1-3_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-2-1_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-2-1_H_.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-2-2_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-2-2_H_.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-2-3__H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-2-3__H_.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-4-1_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-4-1_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-4-2_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-4-2_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-4-3_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-4-3_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-5-1_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-5-1_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-5-2_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-5-2_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-5-3_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-5-3_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-6-1.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56-6-1.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-6-1_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-6-1_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-6-2.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56-6-2.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-6-2_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-6-2_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-6-3.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56-6-3.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-6-3_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-6-3_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-7-1_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-7-1_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-7-2_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-7-2_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-7-3_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-7-3_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56-B_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemistry_MS_56-B_H.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_1- 1.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_1- 1.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_1- 2.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_1- 2.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_1- 3.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_1- 3.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_2- 1-.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_2- 1-.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_2- 2-.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_2- 2-.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_2- 3-.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_2- 3-.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_4_1.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_4_1.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_4_2.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_4_2.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_4_3.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_4_3.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_5_1.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_5_1.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_5_2.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_5_2.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_5_3.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_5_3.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_7_1.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_7_1.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_7_2.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_7_2.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_7_3.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_7_3.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemistry_MS_56_B.pdf` ← `Chemistry/043 Chemistry -English Medium/XII_043_Chemistry_MS_56_B.pdf`
- `2025/Marking schemes/2025 Chemistry Marking Scheme - XII_043_Chemsitry_MS_56-1-2_H.pdf` ← `Chemistry/043 Chemistry -Hindi Medium/XII_043_Chemsitry_MS_56-1-2_H.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2025-COMPTT/XII/CHEMISTRY.zip

- `2025/Marking schemes/2025 Compartment Chemistry Marking Scheme - 12_043 अं .यो_ hindi_56_S_2_2025.pdf` ← `CHEMISTRY/12_043 अं .यो_ hindi_56_S_2_2025.pdf`
- `2025/Marking schemes/2025 Compartment Chemistry Marking Scheme - 12_043 अं .यो_hindi_56_S_Blind_2025.pdf` ← `CHEMISTRY/12_043 अं .यो_hindi_56_S_Blind_2025.pdf`
- `2025/Marking schemes/2025 Compartment Chemistry Marking Scheme - 12_043 अं यो_hindi_56_S_3_2025.pdf` ← `CHEMISTRY/12_043 अं यो_hindi_56_S_3_2025.pdf`
- `2025/Marking schemes/2025 Compartment Chemistry Marking Scheme - 12_043 अं यो_hindi_S_1_2025.pdf` ← `CHEMISTRY/12_043 अं यो_hindi_S_1_2025.pdf`
- `2025/Marking schemes/2025 Compartment Chemistry Marking Scheme - 12_043_MS_eng_56_B(S)_ 2025.pdf` ← `CHEMISTRY/12_043_MS_eng_56_B(S)_ 2025.pdf`
- `2025/Marking schemes/2025 Compartment Chemistry Marking Scheme - 12_043_MS_eng_56_S_1 2025.pdf` ← `CHEMISTRY/12_043_MS_eng_56_S_1 2025.pdf`
- `2025/Marking schemes/2025 Compartment Chemistry Marking Scheme - 12_043_MS_eng_56_S_2 2025.pdf` ← `CHEMISTRY/12_043_MS_eng_56_S_2 2025.pdf`
- `2025/Marking schemes/2025 Compartment Chemistry Marking Scheme - 12_043_MS_eng_56_S_3 2025.pdf` ← `CHEMISTRY/12_043_MS_eng_56_S_3 2025.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025/XII/CHEMISTRY.zip

- `2025/Question papers/2025 Chemistry - 56(B)_Chemistry.pdf` ← `CHEMISTRY/56(B)_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-1-1_Chemistry.pdf` ← `CHEMISTRY/56-1-1_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-1-2_Chemistry.pdf` ← `CHEMISTRY/56-1-2_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-1-3_Chemistry.pdf` ← `CHEMISTRY/56-1-3_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-2-1_Chemistry.pdf` ← `CHEMISTRY/56-2-1_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-2-2_Chemistry.pdf` ← `CHEMISTRY/56-2-2_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-2-3_Chemistry.pdf` ← `CHEMISTRY/56-2-3_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-4-1_Chemistry.pdf` ← `CHEMISTRY/56-4-1_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-4-2_Chemistry.pdf` ← `CHEMISTRY/56-4-2_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-4-3_Chemistry.pdf` ← `CHEMISTRY/56-4-3_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-5-1_Chemistry.pdf` ← `CHEMISTRY/56-5-1_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-5-2_Chemistry.pdf` ← `CHEMISTRY/56-5-2_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-5-3_Chemistry.pdf` ← `CHEMISTRY/56-5-3_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-6-1_Chemistry.pdf` ← `CHEMISTRY/56-6-1_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-6-2_Chemistry.pdf` ← `CHEMISTRY/56-6-2_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-6-3_Chemistry.pdf` ← `CHEMISTRY/56-6-3_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-7-1_Chemistry.pdf` ← `CHEMISTRY/56-7-1_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-7-2_Chemistry.pdf` ← `CHEMISTRY/56-7-2_Chemistry.pdf`
- `2025/Question papers/2025 Chemistry - 56-7-3_Chemistry.pdf` ← `CHEMISTRY/56-7-3_Chemistry.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025-COMPTT/XII/Chemistry.zip

- `2025/Question papers/2025 Compartment Chemistry - 56(B)-S_Chemistry.pdf` ← `Chemistry/56(B)-S_Chemistry.pdf`
- `2025/Question papers/2025 Compartment Chemistry - 56-S-1_Chemistry.pdf` ← `Chemistry/56-S-1_Chemistry.pdf`
- `2025/Question papers/2025 Compartment Chemistry - 56-S-2_Chemistry.pdf` ← `Chemistry/56-S-2_Chemistry.pdf`
- `2025/Question papers/2025 Compartment Chemistry - 56-S-3_Chemistry.pdf` ← `Chemistry/56-S-3_Chemistry.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026/XII/Chemistry.zip

- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_1_1_English.pdf` ← `Chemistry/English/043_56_1_1_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_1_1_Hindi.pdf` ← `Chemistry/Hindi/043_56_1_1_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_1_2_English.pdf` ← `Chemistry/English/043_56_1_2_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_1_2_Hindi.pdf` ← `Chemistry/Hindi/043_56_1_2_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_1_3_English.pdf` ← `Chemistry/English/043_56_1_3_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_1_3_Hindi.pdf` ← `Chemistry/Hindi/043_56_1_3_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_2_1_English.pdf` ← `Chemistry/English/043_56_2_1_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_2_1_Hindi.pdf` ← `Chemistry/Hindi/043_56_2_1_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_2_2_English.pdf` ← `Chemistry/English/043_56_2_2_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_2_2_Hindi.pdf` ← `Chemistry/Hindi/043_56_2_2_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_2_3_English.pdf` ← `Chemistry/English/043_56_2_3_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_2_3_Hindi.pdf` ← `Chemistry/Hindi/043_56_2_3_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_3_1 Hindi.pdf` ← `Chemistry/Hindi/043_56_3_1 Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_3_1_English.pdf` ← `Chemistry/English/043_56_3_1_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_3_2_English.pdf` ← `Chemistry/English/043_56_3_2_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_3_2_Hindi.pdf` ← `Chemistry/Hindi/043_56_3_2_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_3_3_ Hindi.pdf` ← `Chemistry/Hindi/043_56_3_3_ Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_3_3_English.pdf` ← `Chemistry/English/043_56_3_3_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_4_1_English.pdf` ← `Chemistry/English/043_56_4_1_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_4_1_Hindi.pdf` ← `Chemistry/Hindi/043_56_4_1_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_4_2_English.pdf` ← `Chemistry/English/043_56_4_2_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_4_2_Hindi.pdf` ← `Chemistry/Hindi/043_56_4_2_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_4_3_English.pdf` ← `Chemistry/English/043_56_4_3_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_4_3_Hindi.pdf` ← `Chemistry/Hindi/043_56_4_3_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_5_1_English.pdf` ← `Chemistry/English/043_56_5_1_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_5_1_Hindi.pdf` ← `Chemistry/Hindi/043_56_5_1_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_5_2_English.pdf` ← `Chemistry/English/043_56_5_2_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_5_2_Hindi.pdf` ← `Chemistry/Hindi/043_56_5_2_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - 043_56_5_3_English.pdf` ← `Chemistry/English/043_56_5_3_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - Visually Impaired_043_56B_English.pdf` ← `Chemistry/English/Visually Impaired_043_56B_English.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - Visually Impaired_043_56B_Hindi.pdf` ← `Chemistry/Hindi/Visually Impaired_043_56B_Hindi.pdf`
- `2026/Marking schemes/2026 Chemistry Marking Scheme - XII-2-043-5-3 (1)_updated.pdf` ← `Chemistry/Hindi/XII-2-043-5-3 (1)_updated.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026-COMPTT/XII/CHEMISTRY.zip

- `2026/Marking schemes/2026 Compartment Chemistry Marking Scheme - 043_56B_Chemistry_V.I.-revised.pdf` ← `CHEMISTRY/043_56B_Chemistry_V.I.-revised.pdf`
- `2026/Marking schemes/2026 Compartment Chemistry Marking Scheme - 043_56B_Chemistry_V.I_-MS-HINDI.pdf` ← `CHEMISTRY/043_56B_Chemistry_V.I_-MS-HINDI.pdf`
- `2026/Marking schemes/2026 Compartment Chemistry Marking Scheme - 043_56_7_1__Chemistry-_MS.pdf` ← `CHEMISTRY/043_56_7_1__Chemistry-_MS.pdf`
- `2026/Marking schemes/2026 Compartment Chemistry Marking Scheme - 043_56_7_1__Chemistry-_MS_-_HINDI.pdf` ← `CHEMISTRY/043_56_7_1__Chemistry-_MS_-_HINDI.pdf`
- `2026/Marking schemes/2026 Compartment Chemistry Marking Scheme - 043_56_7_2__Chemistry-_MS-_HINDI.pdf` ← `CHEMISTRY/043_56_7_2__Chemistry-_MS-_HINDI.pdf`
- `2026/Marking schemes/2026 Compartment Chemistry Marking Scheme - 043_56_7_2__Chemistry-_MS.pdf` ← `CHEMISTRY/043_56_7_2__Chemistry-_MS.pdf`
- `2026/Marking schemes/2026 Compartment Chemistry Marking Scheme - 043_56_7_3__Chemistry-_MS-_HINDI.pdf` ← `CHEMISTRY/043_56_7_3__Chemistry-_MS-_HINDI.pdf`
- `2026/Marking schemes/2026 Compartment Chemistry Marking Scheme - 043_56_7_3__Chemistry-_MS.pdf` ← `CHEMISTRY/043_56_7_3__Chemistry-_MS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026/XII/Chemistry.zip

- `2026/Question papers/2026 Chemistry - 56(B) (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56(B).pdf`
- `2026/Question papers/2026 Chemistry - 56(B).pdf` ← `Chemistry/56(B).pdf`
- `2026/Question papers/2026 Chemistry - 56-1-1_Chemistry (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-1-1_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-1-1_Chemistry.pdf` ← `Chemistry/56-1-1_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-1-2_Chemistry (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-1-2_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-1-2_Chemistry.pdf` ← `Chemistry/56-1-2_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-1-3_Chemistry (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-1-3_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-1-3_Chemistry.pdf` ← `Chemistry/56-1-3_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-2-1_Chemistry (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-2-1_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-2-1_Chemistry.pdf` ← `Chemistry/56-2-1_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-2-2_Chemistry (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-2-2_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-2-2_Chemistry.pdf` ← `Chemistry/56-2-2_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-2-3_Chemistry (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-2-3_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-2-3_Chemistry.pdf` ← `Chemistry/56-2-3_Chemistry.pdf`
- `2026/Question papers/2026 Chemistry - 56-3-1 (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-3-1.pdf`
- `2026/Question papers/2026 Chemistry - 56-3-1.pdf` ← `Chemistry/56-3-1.pdf`
- `2026/Question papers/2026 Chemistry - 56-3-2 (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-3-2.pdf`
- `2026/Question papers/2026 Chemistry - 56-3-2.pdf` ← `Chemistry/56-3-2.pdf`
- `2026/Question papers/2026 Chemistry - 56-3-3 (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-3-3.pdf`
- `2026/Question papers/2026 Chemistry - 56-3-3.pdf` ← `Chemistry/56-3-3.pdf`
- `2026/Question papers/2026 Chemistry - 56-4-1 (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-4-1.pdf`
- `2026/Question papers/2026 Chemistry - 56-4-1.pdf` ← `Chemistry/56-4-1.pdf`
- `2026/Question papers/2026 Chemistry - 56-4-2 (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-4-2.pdf`
- `2026/Question papers/2026 Chemistry - 56-4-2.pdf` ← `Chemistry/56-4-2.pdf`
- `2026/Question papers/2026 Chemistry - 56-4-3 (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-4-3.pdf`
- `2026/Question papers/2026 Chemistry - 56-4-3.pdf` ← `Chemistry/56-4-3.pdf`
- `2026/Question papers/2026 Chemistry - 56-5-1 (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-5-1.pdf`
- `2026/Question papers/2026 Chemistry - 56-5-1.pdf` ← `Chemistry/56-5-1.pdf`
- `2026/Question papers/2026 Chemistry - 56-5-2 (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-5-2.pdf`
- `2026/Question papers/2026 Chemistry - 56-5-2.pdf` ← `Chemistry/56-5-2.pdf`
- `2026/Question papers/2026 Chemistry - 56-5-3 (2).pdf` ← `Chemistry/Chemistry-QP.rar > 56-5-3.pdf`
- `2026/Question papers/2026 Chemistry - 56-5-3.pdf` ← `Chemistry/56-5-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026-COMPTT/XII/CHEMISTRY.zip

- `2026/Question papers/2026 Compartment Chemistry - 56(B)-7.pdf` ← `CHEMISTRY/56(B)-7.pdf`
- `2026/Question papers/2026 Compartment Chemistry - 56-7-1.pdf` ← `CHEMISTRY/56-7-1.pdf`
- `2026/Question papers/2026 Compartment Chemistry - 56-7-2.pdf` ← `CHEMISTRY/56-7-2.pdf`
- `2026/Question papers/2026 Compartment Chemistry - 56-7-3.pdf` ← `CHEMISTRY/56-7-3.pdf`

Total: 285 PDF files (119 question papers, 166 marking schemes).