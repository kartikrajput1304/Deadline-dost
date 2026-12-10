# CBSE Class 12 Biology (044): board papers 2022–2026, analysis

Prepared 8 Dec 2026. Every paper and marking scheme in this folder comes from **cbse.gov.in** ([Question Papers](https://www.cbse.gov.in/cbsenew/question-paper.html), [Marking Schemes](https://www.cbse.gov.in/cbsenew/marking-scheme.html)). Unit names and official marks come from the 2025-26 syllabus on cbseacademic.nic.in.

## How this was done

- **Downloaded:** 100 question papers and 160 marking-scheme PDFs. They cover every series, set, medium and visually impaired paper CBSE published for 2022–2026, main and compartment. The list with source URLs is at the end.
- **Tabulated question by question (29 papers):** set 1 of every main-exam series, and set 1 of each compartment exam. Sets 2 and 3 and the other papers are downloaded but **not** tabulated. Sets within a series overlap only partly (for Physics, about 61–75% of lines), so this is a sample of one set per series.
- **Method:** 19 question papers are scanned images with no text layer. Scanned set-1 papers were rendered to page images and read visually; the rest were read from extracted text. Sonnet subagents tabulated each question: section, marks, type, chapter (syllabus numbering), concept, gist, nature, internal choice.
- **Self-check:** 29 papers passed; for those, the tabulated marks add up to the paper's maximum marks and the row count equals its number of questions. For some papers the agents did not view the cover page and took the maximum and question count from the printed instructions, the section structure or the marking-scheme header; each check line says so. 0 were flagged as mismatches; details in `data/checks-agent-*.txt`.
- **How OR is counted:** an internal-choice (OR) question's marks are counted once, under the first alternative's chapter. The alternative is counted as an appearance in the repeat tables.
- **Difficulty is a judgement, not a measurement.** Its proxy is the share of marks the tabulators classed by nature. Different agents read different years, so some rater difference is mixed into year-to-year trends.
- **Approximations:** the question types and the app's six-type scheme (MCQ, AR, VSA, SA, LA, CASE) are approximations of each paper's own section names. Topic counts group similar concept labels and are approximate lower bounds.
- **2022 is a different format.** The 2022 main and compartment papers are 35 marks and 13 questions each, against 70 marks and 33 questions from 2023. They are tabulated, but they are not used for the 2027 ranking. That ranking uses only 2023–2026 papers with a 70-mark maximum.
- **2023 main has only three series.** CBSE's 2023 Biology zip contains only series 1, 3 and 5, so 2023 has three tabulated main papers: 57/1/1, 57/3/1 and 57/5/1.
- **The 2023 compartment Biology papers came from the Economics zip.** CBSE published them inside its 2023 compartment Economics zip, not the Biology one. They were moved into this folder, and the file list below notes this against each one.
- **Plant tissue culture is placed in chapter 10.** Micropropagation, meristem culture, totipotency and protoplast fusion (pomato) still appear in 2025 and 2026 papers. The 2025-26 chapter list has no separate chapter for them, so these questions are placed under Biotechnology and its Applications (ch 10) as the nearest fit, and each row says so in `flag`. Green revolution items are also in ch 10.
- **One question is outside the chapter list.** 2023 compartment 57/C/1 Q4, on the exponential plant growth equation, is a Class XI topic. It is recorded under chapter 0.
- **Some text-source papers lost words or figures in extraction.** Their bilingual layout lost some English stems, options or figures. Those gists were read from the Hindi text, the answer options or the official marking scheme, and are flagged. The affected questions are:
  - the four 2022 text papers;
  - 2025 57/4/1 Q13, Q15, Q24(b) and Q29(c);
  - 2025 57/5/1 Q4, Q9, Q10 and Q26;
  - 2025 57/6/1 Q14 and Q18(a).
- **Some internal choices are uncertain.** Whether there is an OR could not be confirmed for 2022 57/5/1 Q8 and Q12, or for 57/6/1 Q9. These were treated as one two-part question. In the 2024–2026 papers the printed instructions undercount the OR questions in Section E: Q31–Q33 each carry an OR, and they are recorded that way.
- **For image-source papers whose cover page was not opened,** the maximum marks and number of questions were taken from the printed General Instructions page.
- **Zero marks for a chapter in 2022 means it was not in that year's written paper.** It does not mean the chapter is rarely asked. The 2022 paper is the shorter format and covers only part of the syllabus, so ignore 2022 when judging how often a chapter appears.

## 1. Paper format by year

| Year | Max marks (tabulated main papers) | Questions per paper | Papers tabulated |
|---|---|---|---|
| 2022 | 35 | 13 | 5 |
| 2023 | 70 | 33 | 3 |
| 2024 | 70 | 33 | 5 |
| 2025 | 70 | 33 | 6 |
| 2026 | 70 | 33 | 5 |

**Average marks per main paper by question type:**

| Type | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| MCQ / objective | 0 | 12 | 12 | 12 | 12 |
| Assertion–reason | 0 | 4 | 4 | 4 | 4 |
| Very short answer | 12 | 10 | 10 | 10 | 10 |
| Short answer | 18 | 21 | 21 | 21 | 21 |
| Long answer | 0 | 15 | 15 | 15 | 15 |
| Case / source / passage based | 5 | 8 | 8 | 8 | 8 |

## 2. Unit-wise weightage per year

Average marks per tabulated main-exam paper (n = number of papers). Years with a different maximum are marked in section 1.

| Unit | Official marks (2025-26) | 2022 (n=5) | 2023 (n=3) | 2024 (n=5) | 2025 (n=6) | 2026 (n=5) |
|---|---|---|---|---|---|---|
| VI. Reproduction | 16 | 0 | 17 | 16.2 | 16.3 | 16 |
| VII. Genetics and Evolution | 20 | 0 | 20.3 | 20 | 20 | 20 |
| VIII. Biology and Human Welfare | 12 | 13.4 | 12 | 12.2 | 11.7 | 12 |
| IX. Biotechnology and its Applications | 12 | 11.6 | 10.7 | 11.8 | 12 | 12 |
| X. Ecology and Environment | 10 | 10 | 10 | 9.8 | 10 | 10 |
| **Total** | 70 | 35 | 70 | 70 | 70 | 70 |

**Chapter-wise average marks per main paper:**

| Ch | Chapter | 2022 | 2023 | 2024 | 2025 | 2026 | Avg 2023–26 |
|---|---|---|---|---|---|---|---|
| 1 | Sexual Reproduction in Flowering Plants | 0 | 7 | 7.4 | 8.5 | 7.8 | 7.7 |
| 2 | Human Reproduction | 0 | 6 | 4.6 | 4.7 | 5.8 | 5.3 |
| 3 | Reproductive Health | 0 | 4 | 4.2 | 3.2 | 2.4 | 3.4 |
| 4 | Principles of Inheritance and Variation | 0 | 6 | 7.4 | 7.2 | 6.8 | 6.8 |
| 5 | Molecular Basis of Inheritance | 0 | 10 | 8.4 | 7.7 | 8.6 | 8.7 |
| 6 | Evolution | 0 | 4.3 | 4.2 | 5.2 | 4.6 | 4.6 |
| 7 | Human Health and Diseases | 7.8 | 8.7 | 9.2 | 8.3 | 8.6 | 8.7 |
| 8 | Microbes in Human Welfare | 5.6 | 3.3 | 3 | 3.3 | 3.4 | 3.3 |
| 9 | Biotechnology - Principles and Processes | 6 | 8 | 7.2 | 4.5 | 7.4 | 6.8 |
| 10 | Biotechnology and its Applications | 5.6 | 2.7 | 4.6 | 7.5 | 4.6 | 4.8 |
| 11 | Organisms and Populations | 3.2 | 3.7 | 4.2 | 4 | 3.6 | 3.9 |
| 12 | Ecosystem | 0 | 2 | 2.2 | 1.3 | 3 | 2.1 |
| 13 | Biodiversity and its Conservation | 6.8 | 4.3 | 3.4 | 4.7 | 3.4 | 4.0 |

**Compartment papers** (one set each, chapter-wise marks):

| Ch | 2022 57/6/1 | 2023 57/C/1 | 2024 57/S/1 | 2025 57/S/1 | 2026 57/7/1 |
|---|---|---|---|---|---|
| 1. Sexual Reproduction in Flowering Plants | 0 | 7 | 6 | 11 | 7 |
| 2. Human Reproduction | 0 | 7 | 6 | 1 | 6 |
| 3. Reproductive Health | 0 | 2 | 4 | 4 | 3 |
| 4. Principles of Inheritance and Variation | 0 | 10 | 4 | 9 | 8 |
| 5. Molecular Basis of Inheritance | 0 | 6 | 11 | 5 | 8 |
| 6. Evolution | 0 | 4 | 5 | 6 | 4 |
| 7. Human Health and Diseases | 10 | 9 | 6 | 12 | 7 |
| 8. Microbes in Human Welfare | 4 | 3 | 6 | 0 | 5 |
| 9. Biotechnology - Principles and Processes | 8 | 5 | 7 | 8 | 7 |
| 10. Biotechnology and its Applications | 3 | 7 | 5 | 4 | 5 |
| 11. Organisms and Populations | 4 | 1 | 3 | 4 | 4 |
| 12. Ecosystem | 0 | 3 | 4 | 2 | 3 |
| 13. Biodiversity and its Conservation | 6 | 5 | 3 | 4 | 3 |

## 3. Nature of questions (difficulty proxy, qualitative)

| Nature | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| numerical | 0.4 | 0.7 | 4.4 | 4.8 | 1.8 |
| derivation | 0 | 0.7 | 1.8 | 0.5 | 5.4 |
| conceptual | 18.2 | 33 | 26.4 | 28.3 | 35.8 |
| diagram/graph | 1.2 | 6.7 | 8 | 10 | 4.4 |
| recall | 15.2 | 29 | 29.4 | 26.3 | 22.6 |

Each agent's per-paper difficulty notes are in `data/notes-agent-*.md`, clearly labelled as judgement.

## 4. Most-repeated topics

"Papers" counts tabulated papers (of 29) in which the topic appears, as a main question or an OR alternative. "Avg marks" is the marks per main paper, 2023–2026, from main questions only.

| # | Topic | Ch | Years (of 5) | Papers | Avg marks / paper |
|---|---|---|---|---|---|
| 1 | Drug and alcohol abuse | 7 | 5 | 21 | 1.9 |
| 2 | Species interactions | 11 | 5 | 21 | 1.8 |
| 3 | Population attributes and growth | 11 | 5 | 21 | 2.1 |
| 4 | Cloning vectors and selectable markers | 9 | 5 | 19 | 1.8 |
| 5 | Sewage treatment | 8 | 5 | 19 | 1.5 |
| 6 | Transcription and RNA processing | 5 | 4 | 18 | 2.0 |
| 7 | Contraceptive methods | 3 | 4 | 17 | 1.5 |
| 8 | Immune system, antibodies and lymphocytes | 7 | 5 | 16 | 1.8 |
| 9 | Pollination and outbreeding devices | 1 | 4 | 16 | 2.2 |
| 10 | Common human diseases and pathogens | 7 | 5 | 15 | 0.7 |
| 11 | PCR | 9 | 5 | 15 | 0.8 |
| 12 | Causes of biodiversity loss | 13 | 5 | 14 | 1.1 |
| 13 | Bt crops and Bt toxin | 10 | 5 | 14 | 0.8 |
| 14 | Restriction enzymes and DNA ligase | 9 | 5 | 14 | 1.3 |
| 15 | Ecological pyramids | 12 | 4 | 14 | 0.8 |
| 16 | DNA and RNA structure and packaging | 5 | 4 | 14 | 1.2 |
| 17 | Latitudinal gradient and patterns of diversity | 13 | 5 | 13 | 1.2 |
| 18 | DNA fingerprinting and Human Genome Project | 5 | 4 | 13 | 1.0 |
| 19 | Seed and fruit structure | 1 | 4 | 13 | 0.9 |
| 20 | Assisted reproductive technologies | 3 | 4 | 13 | 1.1 |
| 21 | Malaria and Plasmodium | 7 | 5 | 12 | 1.5 |
| 22 | Gel electrophoresis | 9 | 5 | 12 | 0.9 |
| 23 | Natural selection and industrial melanism | 6 | 4 | 12 | 0.9 |
| 24 | Pollen-pistil interaction and double fertilisation | 1 | 4 | 12 | 1.7 |
| 25 | Menstrual cycle and hormones | 2 | 4 | 12 | 0.5 |
| 26 | Male reproductive system and spermatogenesis | 2 | 4 | 12 | 1.4 |
| 27 | Genetic code and mutation | 5 | 4 | 12 | 0.8 |
| 28 | Chromosomal disorders | 4 | 4 | 12 | 1.0 |
| 29 | Anther, microsporogenesis and pollen grain | 1 | 4 | 11 | 1.2 |
| 30 | Pedigree analysis | 4 | 4 | 11 | 0.9 |
| 31 | DNA replication | 5 | 4 | 11 | 1.1 |
| 32 | Mendelian and sex-linked disorders | 4 | 4 | 11 | 1.2 |
| 33 | Microbes in household and industrial products | 8 | 5 | 10 | 0.5 |
| 34 | RNA interference | 10 | 5 | 10 | 0.7 |
| 35 | Biogas | 8 | 4 | 10 | 0.4 |
| 36 | Human evolution | 6 | 4 | 10 | 0.8 |
| 37 | Lac operon | 5 | 4 | 10 | 0.7 |
| 38 | Adaptive radiation, homology and convergent evolution | 6 | 4 | 10 | 0.8 |
| 39 | Ovary, oogenesis and ovum | 2 | 4 | 10 | 0.7 |
| 40 | MTP and amniocentesis | 3 | 4 | 10 | 0.7 |
| 41 | Monohybrid cross, test cross and Mendel's laws | 4 | 4 | 10 | 1.1 |
| 42 | Ovule, megasporogenesis and embryo sac | 1 | 4 | 10 | 0.9 |
| 43 | Placenta, pregnancy and parturition | 2 | 4 | 10 | 1.2 |
| 44 | Transgenic animals | 10 | 4 | 10 | 1.3 |
| 45 | Steps of recombinant DNA technology | 9 | 5 | 9 | 1.1 |

## 5. High-priority topics for 2027 (from this data only)

This ranking uses only the 19 main papers from 2023, 2024, 2025, 2026 (years whose paper had the current maximum of 70 marks). Topics are ranked by how many of those papers they appear in, then by average marks. It describes past papers; it is not a prediction or official guidance. Check it against the 2026-27 syllabus and sample paper.

| Rank | Topic | Ch | Appeared in (of 19) | Avg marks / paper |
|---|---|---|---|---|
| 1 | Pollination and outbreeding devices | 1 | 15 | 2.2 |
| 2 | Transcription and RNA processing | 5 | 15 | 2.0 |
| 3 | Population attributes and growth | 11 | 14 | 2.1 |
| 4 | Drug and alcohol abuse | 7 | 14 | 1.9 |
| 5 | Immune system, antibodies and lymphocytes | 7 | 14 | 1.8 |
| 6 | Contraceptive methods | 3 | 14 | 1.5 |
| 7 | Species interactions | 11 | 13 | 1.8 |
| 8 | Sewage treatment | 8 | 13 | 1.5 |
| 9 | DNA and RNA structure and packaging | 5 | 13 | 1.2 |
| 10 | Cloning vectors and selectable markers | 9 | 12 | 1.8 |
| 11 | DNA fingerprinting and Human Genome Project | 5 | 12 | 1.0 |
| 12 | Ecological pyramids | 12 | 12 | 0.8 |
| 13 | Restriction enzymes and DNA ligase | 9 | 11 | 1.3 |
| 14 | Seed and fruit structure | 1 | 11 | 0.9 |
| 15 | Menstrual cycle and hormones | 2 | 11 | 0.5 |
| 16 | Malaria and Plasmodium | 7 | 10 | 1.5 |
| 17 | Mendelian and sex-linked disorders | 4 | 10 | 1.2 |
| 18 | Assisted reproductive technologies | 3 | 10 | 1.1 |
| 19 | DNA replication | 5 | 10 | 1.1 |
| 20 | Chromosomal disorders | 4 | 10 | 1.0 |
| 21 | Natural selection and industrial melanism | 6 | 10 | 0.9 |
| 22 | Pollen-pistil interaction and double fertilisation | 1 | 9 | 1.7 |
| 23 | Male reproductive system and spermatogenesis | 2 | 9 | 1.4 |
| 24 | Anther, microsporogenesis and pollen grain | 1 | 9 | 1.2 |
| 25 | Placenta, pregnancy and parturition | 2 | 9 | 1.2 |

**Chapters by average marks, 2023–2026:** Human Health and Diseases 8.7, Molecular Basis of Inheritance 8.7, Sexual Reproduction in Flowering Plants 7.7, Principles of Inheritance and Variation 6.8, Biotechnology - Principles and Processes 6.8, Human Reproduction 5.3, Biotechnology and its Applications 4.8, Evolution 4.6, Biodiversity and its Conservation 4.0, Organisms and Populations 3.9, Reproductive Health 3.4, Microbes in Human Welfare 3.3, Ecosystem 2.1.

## Appendix A. Unit-wise marks for every tabulated paper

| Paper | Src | VI | VII | VIII | IX | X | Unassigned | Total |
|---|---|---|---|---|---|---|---|---|
| 2022 57/1/1 | image | 0 | 0 | 14 | 11 | 10 | 0 | 35 |
| 2022 57/2/1 | text | 0 | 0 | 14 | 11 | 10 | 0 | 35 |
| 2022 57/3/1 | image | 0 | 0 | 14 | 11 | 10 | 0 | 35 |
| 2022 57/4/1 | text | 0 | 0 | 11 | 14 | 10 | 0 | 35 |
| 2022 57/5/1 | text | 0 | 0 | 14 | 11 | 10 | 0 | 35 |
| 2022 Comp 57/6/1 | text | 0 | 0 | 14 | 11 | 10 | 0 | 35 |
| 2023 57/1/1 | text | 19 | 20 | 12 | 9 | 10 | 0 | 70 |
| 2023 57/3/1 | text | 16 | 21 | 12 | 11 | 10 | 0 | 70 |
| 2023 57/5/1 | image | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2023 Comp 57/C/1 | text | 16 | 20 | 12 | 12 | 9 | 1 | 70 |
| 2024 57/1/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2024 57/2/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2024 57/3/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2024 57/4/1 | text | 16 | 20 | 13 | 11 | 10 | 0 | 70 |
| 2024 57/5/1 | text | 17 | 20 | 12 | 12 | 9 | 0 | 70 |
| 2024 Comp 57/S/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2025 57/1/1 | image | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2025 57/2/1 | image | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2025 57/4/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2025 57/5/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2025 57/6/1 | text | 18 | 20 | 10 | 12 | 10 | 0 | 70 |
| 2025 57/7/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2025 Comp 57/S/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2026 57/1/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2026 57/2/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2026 57/3/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2026 57/4/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2026 57/5/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |
| 2026 Comp 57/7/1 | text | 16 | 20 | 12 | 12 | 10 | 0 | 70 |

Question-level data: `data/questions.tsv`. Agents' notes: `data/notes-agent-*.md`; marks checks: `data/checks-agent-*.txt`.

## Appendix B. Every downloaded file and its source

All files came from archives on cbse.gov.in. Each was extracted and renamed `<year> [Compartment] <Subject> - <original name>`; the original name inside the archive is shown.

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2022/XII/Biology.zip

- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57-2-1_Biology_MS.pdf` ← `Biology/XII_044_57-2-1_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57-2-2_Biology_MS.pdf` ← `Biology/XII_044_57-2-2_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57-2-3_Biology_MS.pdf` ← `Biology/XII_044_57-2-3_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57-4-1_Biology_MS.pdf` ← `Biology/XII_044_57-4-1_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57-4-2_Biology_MS.pdf` ← `Biology/XII_044_57-4-2_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57-4-3_Biology_MS.pdf` ← `Biology/XII_044_57-4-3_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57-5-1_Biology_MS.pdf` ← `Biology/XII_044_57-5-1_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57-5-2_Biology_MS.pdf` ← `Biology/XII_044_57-5-2_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57-5-3_Biology_MS.pdf` ← `Biology/XII_044_57-5-3_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57_1_1_Biology_MS.pdf` ← `Biology/XII_044_57_1_1_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57_1_2_Biology_MS.pdf` ← `Biology/XII_044_57_1_2_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57_1_3_Biology_MS.pdf` ← `Biology/XII_044_57_1_3_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57_3_1_Biology_MS.pdf` ← `Biology/XII_044_57_3_1_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57_3_2_Biology_MS.pdf` ← `Biology/XII_044_57_3_2_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_57_3_3_Biology_MS.pdf` ← `Biology/XII_044_57_3_3_Biology_MS.pdf`
- `2022/Marking schemes/2022 Biology Marking Scheme - XII_044_B_57B_B-5_Biology_MS.pdf` ← `Biology/XII_044_B_57B_B-5_Biology_MS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2022-COMPTT/XII/Biology.zip

- `2022/Marking schemes/2022 Compartment Biology Marking Scheme - 57_6_1.pdf` ← `Biology/57_6_1.pdf`
- `2022/Marking schemes/2022 Compartment Biology Marking Scheme - 57_6_2.pdf` ← `Biology/57_6_2.pdf`
- `2022/Marking schemes/2022 Compartment Biology Marking Scheme - 57_6_3.pdf` ← `Biology/57_6_3.pdf`
- `2022/Marking schemes/2022 Compartment Biology Marking Scheme - 57_B_6.pdf` ← `Biology/57_B_6.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022/XII/Biology.zip

- `2022/Question papers/2022 Biology - 57-1-1 Biology.pdf` ← `Biology/57-1-1 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-1-2 Biology.pdf` ← `Biology/57-1-2 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-1-3 Biology.pdf` ← `Biology/57-1-3 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-2-1 Biology.pdf` ← `Biology/57-2-1 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-2-2 Biology.pdf` ← `Biology/57-2-2 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-2-3 Biology.pdf` ← `Biology/57-2-3 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-3-1 Biology.pdf` ← `Biology/57-3-1 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-3-2 Biology.pdf` ← `Biology/57-3-2 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-3-3 Biology.pdf` ← `Biology/57-3-3 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-4-1 Biology.pdf` ← `Biology/57-4-1 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-4-2 Biology.pdf` ← `Biology/57-4-2 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-4-3 Biology.pdf` ← `Biology/57-4-3 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-5-1 Biology.pdf` ← `Biology/57-5-1 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-5-2 Biology.pdf` ← `Biology/57-5-2 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-5-3 Biology.pdf` ← `Biology/57-5-3 Biology.pdf`
- `2022/Question papers/2022 Biology - 57-B-5 Biology for VI candidates.pdf` ← `Biology/57-B-5 Biology for VI candidates.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022-COMPTT/XII/BIOLOGY.zip

- `2022/Question papers/2022 Compartment Biology - 57-6-1 BIOLOGY.pdf` ← `BIOLOGY/57-6-1 BIOLOGY.pdf`
- `2022/Question papers/2022 Compartment Biology - 57-6-2 BIOLOGY.pdf` ← `BIOLOGY/57-6-2 BIOLOGY.pdf`
- `2022/Question papers/2022 Compartment Biology - 57-6-3 BIOLOGY.pdf` ← `BIOLOGY/57-6-3 BIOLOGY.pdf`
- `2022/Question papers/2022 Compartment Biology - 57-B-6 Biology Blind.pdf` ← `BIOLOGY/57-B-6 Biology Blind.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2023/XII/Biology.zip

- `2023/Marking schemes/2023 Biology Marking Scheme - 57-1-1 final.pdf` ← `Biology/57-1-1 final.pdf`
- `2023/Marking schemes/2023 Biology Marking Scheme - 57-1-2 final.pdf` ← `Biology/57-1-2 final.pdf`
- `2023/Marking schemes/2023 Biology Marking Scheme - 57-1-3 final.pdf` ← `Biology/57-1-3 final.pdf`
- `2023/Marking schemes/2023 Biology Marking Scheme - 57-3-2 final.pdf` ← `Biology/57-3-2 final.pdf`
- `2023/Marking schemes/2023 Biology Marking Scheme - 57-3-3 final.pdf` ← `Biology/57-3-3 final.pdf`
- `2023/Marking schemes/2023 Biology Marking Scheme - 57-5-2 final.pdf` ← `Biology/57-5-2 final.pdf`
- `2023/Marking schemes/2023 Biology Marking Scheme - 57-5-3 final.pdf` ← `Biology/57-5-3 final.pdf`
- `2023/Marking schemes/2023 Biology Marking Scheme - 57_3_1 final.pdf` ← `Biology/57_3_1 final.pdf`
- `2023/Marking schemes/2023 Biology Marking Scheme - 57_5_1_final.pdf` ← `Biology/57_5_1_final.pdf`
- `2023/Marking schemes/2023 Biology Marking Scheme - 57_B final.pdf` ← `Biology/57_B final.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2023-COMPTT/XII/Biology.zip

- `2023/Marking schemes/2023 Compartment Biology Marking Scheme - 044(B) MS.pdf` ← `Biology/044(B) MS.pdf`
- `2023/Marking schemes/2023 Compartment Biology Marking Scheme - 044_C_1 MS.pdf` ← `Biology/044_C_1 MS.pdf`
- `2023/Marking schemes/2023 Compartment Biology Marking Scheme - 044_C_2 MS.pdf` ← `Biology/044_C_2 MS.pdf`
- `2023/Marking schemes/2023 Compartment Biology Marking Scheme - 044_C_3 MS.pdf` ← `Biology/044_C_3 MS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023/XII/BIOLOGY.zip

- `2023/Question papers/2023 Biology - 57_1_1_Biology.pdf` ← `BIOLOGY/57_1_1_Biology.pdf`
- `2023/Question papers/2023 Biology - 57_1_2_Biology.pdf` ← `BIOLOGY/57_1_2_Biology.pdf`
- `2023/Question papers/2023 Biology - 57_1_3_Biology.pdf` ← `BIOLOGY/57_1_3_Biology.pdf`
- `2023/Question papers/2023 Biology - 57_3_1_Biology.pdf` ← `BIOLOGY/57_3_1_Biology.pdf`
- `2023/Question papers/2023 Biology - 57_3_2_Biology.pdf` ← `BIOLOGY/57_3_2_Biology.pdf`
- `2023/Question papers/2023 Biology - 57_3_3_Biology.pdf` ← `BIOLOGY/57_3_3_Biology.pdf`
- `2023/Question papers/2023 Biology - 57_5_1_Biology.pdf` ← `BIOLOGY/57_5_1_Biology.pdf`
- `2023/Question papers/2023 Biology - 57_5_2_Biology.pdf` ← `BIOLOGY/57_5_2_Biology.pdf`
- `2023/Question papers/2023 Biology - 57_5_3_Biology.pdf` ← `BIOLOGY/57_5_3_Biology.pdf`
- `2023/Question papers/2023 Biology - 57_B_5_Biology for VI candidates.pdf` ← `BIOLOGY/57_B_5_Biology for VI candidates.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023-COMPTT/XII/Economics.zip

- `2023/Question papers/2023 Compartment Biology - 57_C_1 Biology.pdf` ← `Economics/Biology_C_17_07_2023/57_C_1 Biology.pdf` (CBSE published this file inside the Economics zip)
- `2023/Question papers/2023 Compartment Biology - 57_C_2 Biology.pdf` ← `Economics/Biology_C_17_07_2023/57_C_2 Biology.pdf` (CBSE published this file inside the Economics zip)
- `2023/Question papers/2023 Compartment Biology - 57_C_3 Biology.pdf` ← `Economics/Biology_C_17_07_2023/57_C_3 Biology.pdf` (CBSE published this file inside the Economics zip)
- `2023/Question papers/2023 Compartment Biology - 57_C_B Biology.pdf` ← `Economics/Biology_C_17_07_2023/57_C_B Biology.pdf` (CBSE published this file inside the Economics zip)

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2024/XII/BIOLOGY.zip

- `2024/Marking schemes/2024 Biology Marking Scheme - 57 (B) hindi 1.pdf` ← `BIOLOGY/Biology_Hindi/57 (B) hindi 1.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57 -2 -1 hindi.pdf` ← `BIOLOGY/Biology_Hindi/57 -2 -1 hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-1-1 hindi.pdf` ← `BIOLOGY/Biology_Hindi/57-1-1 hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-1-1.pdf` ← `BIOLOGY/Biology_English/57-1-1.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-1-2 hindi.pdf` ← `BIOLOGY/Biology_Hindi/57-1-2 hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-1-2.pdf` ← `BIOLOGY/Biology_English/57-1-2 ..pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-1-3 hindi (1).pdf` ← `BIOLOGY/Biology_Hindi/57-1-3 hindi (1).pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-1-3.pdf` ← `BIOLOGY/Biology_English/57-1-3.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-2-1.pdf` ← `BIOLOGY/Biology_English/57-2-1.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-2-2 hindi.pdf` ← `BIOLOGY/Biology_Hindi/57-2-2 hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-2-2.pdf` ← `BIOLOGY/Biology_English/57-2-2 .pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-2-3 hindi.pdf` ← `BIOLOGY/Biology_Hindi/57-2-3 hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-2-3.pdf` ← `BIOLOGY/Biology_English/57-2-3 .pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-3-1.pdf` ← `BIOLOGY/Biology_English/57-3-1.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-3-1_Hindi Biology MS 2024 (1).pdf` ← `BIOLOGY/Biology_Hindi/57-3-1_Hindi Biology MS 2024 (1).pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-3-2.pdf` ← `BIOLOGY/Biology_English/57-3-2 .pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-3-2_Hindi Biology MS 2024 (1).pdf` ← `BIOLOGY/Biology_Hindi/57-3-2_Hindi Biology MS 2024 (1).pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-3-3.pdf` ← `BIOLOGY/Biology_English/57-3-3.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-3-3_Hindi Biology MS 2024 (1).pdf` ← `BIOLOGY/Biology_Hindi/57-3-3_Hindi Biology MS 2024 (1).pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-4-1 - Hindi.pdf` ← `BIOLOGY/Biology_Hindi/57-4-1 - Hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-4-1.pdf` ← `BIOLOGY/Biology_English/57-4-1.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-4-2 hindi.pdf` ← `BIOLOGY/Biology_Hindi/57-4-2 hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-4-2.pdf` ← `BIOLOGY/Biology_English/57-4-2.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-4-3 hindi.pdf` ← `BIOLOGY/Biology_Hindi/57-4-3 hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-4-3.pdf` ← `BIOLOGY/Biology_English/57-4-3.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-5-1.pdf` ← `BIOLOGY/Biology_English/57-5-1.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-5-2.pdf` ← `BIOLOGY/Biology_English/57-5-2.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-5-3.pdf` ← `BIOLOGY/Biology_English/57-5-3.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57-B.pdf` ← `BIOLOGY/Biology_English/57-B.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57_5_1 hindi.pdf` ← `BIOLOGY/Biology_Hindi/57_5_1 hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57_5_2_hindi.pdf` ← `BIOLOGY/Biology_Hindi/57_5_2_hindi.pdf`
- `2024/Marking schemes/2024 Biology Marking Scheme - 57_5_3_hindi.pdf` ← `BIOLOGY/Biology_Hindi/57_5_3_hindi.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2024-COMPTT/XII/Biology.zip

- `2024/Marking schemes/2024 Compartment Biology Marking Scheme - 57(B)_S  MS Biology.pdf` ← `Biology/57(B)_S  MS Biology.pdf`
- `2024/Marking schemes/2024 Compartment Biology Marking Scheme - 57_(B)_S MS Biology Hindi.pdf` ← `Biology/57_(B)_S MS Biology Hindi.pdf`
- `2024/Marking schemes/2024 Compartment Biology Marking Scheme - 57_S_1 MS Biology Hindi.pdf` ← `Biology/57_S_1 MS Biology Hindi.pdf`
- `2024/Marking schemes/2024 Compartment Biology Marking Scheme - 57_S_1 MS Biology.pdf` ← `Biology/57_S_1 MS Biology.pdf`
- `2024/Marking schemes/2024 Compartment Biology Marking Scheme - 57_S_2  MS Biology hindi.pdf` ← `Biology/57_S_2  MS Biology hindi.pdf`
- `2024/Marking schemes/2024 Compartment Biology Marking Scheme - 57_S_2 MS Biology.pdf` ← `Biology/57_S_2 MS Biology.pdf`
- `2024/Marking schemes/2024 Compartment Biology Marking Scheme - 57_S_3 MS Biology hindi.pdf` ← `Biology/57_S_3 MS Biology hindi.pdf`
- `2024/Marking schemes/2024 Compartment Biology Marking Scheme - 57_S_3 MS Biology.pdf` ← `Biology/57_S_3 MS Biology.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024/XII/BIOLOGY.zip

- `2024/Question papers/2024 Biology - 57-5-1_Biology.pdf` ← `BIOLOGY/57-5-1_Biology.pdf`
- `2024/Question papers/2024 Biology - 57-5-2_Biology.pdf` ← `BIOLOGY/57-5-2_Biology.pdf`
- `2024/Question papers/2024 Biology - 57-5-3_Biology.pdf` ← `BIOLOGY/57-5-3_Biology.pdf`
- `2024/Question papers/2024 Biology - 57B_Biology for VI candidates.pdf` ← `BIOLOGY/57B_Biology for VI candidates.pdf`
- `2024/Question papers/2024 Biology - 57_1_1_Biology.pdf` ← `BIOLOGY/57_1_1_Biology.pdf`
- `2024/Question papers/2024 Biology - 57_1_2_Biology.pdf` ← `BIOLOGY/57_1_2_Biology.pdf`
- `2024/Question papers/2024 Biology - 57_1_3_Biology.pdf` ← `BIOLOGY/57_1_3_Biology.pdf`
- `2024/Question papers/2024 Biology - 57_2_1_Biology.pdf` ← `BIOLOGY/57_2_1_Biology.pdf`
- `2024/Question papers/2024 Biology - 57_2_2_Biology.pdf` ← `BIOLOGY/57_2_2_Biology.pdf`
- `2024/Question papers/2024 Biology - 57_2_3_Biology.pdf` ← `BIOLOGY/57_2_3_Biology.pdf`
- `2024/Question papers/2024 Biology - 57_3_1_Biology.pdf` ← `BIOLOGY/57_3_1_Biology.pdf`
- `2024/Question papers/2024 Biology - 57_3_2_Biology.pdf` ← `BIOLOGY/57_3_2_Biology.pdf`
- `2024/Question papers/2024 Biology - 57_3_3_Biology.pdf` ← `BIOLOGY/57_3_3_Biology.pdf`
- `2024/Question papers/2024 Biology - 57_4_1_BIOLOGY.pdf` ← `BIOLOGY/57_4_1_BIOLOGY.pdf`
- `2024/Question papers/2024 Biology - 57_4_2_BIOLOGY.pdf` ← `BIOLOGY/57_4_2_BIOLOGY.pdf`
- `2024/Question papers/2024 Biology - 57_4_3_BIOLOGY.pdf` ← `BIOLOGY/57_4_3_BIOLOGY.pdf`
- `2024/Question papers/2024 Biology - 57_5_1_BIOLOGY.pdf` ← `BIOLOGY/57_5_1_BIOLOGY.pdf`
- `2024/Question papers/2024 Biology - 57_5_2_BIOLOGY.pdf` ← `BIOLOGY/57_5_2_BIOLOGY.pdf`
- `2024/Question papers/2024 Biology - 57_5_3_BIOLOGY.pdf` ← `BIOLOGY/57_5_3_BIOLOGY.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024-COMPTT/XII/Biology.zip

- `2024/Question papers/2024 Compartment Biology - 57(B) Biology.pdf` ← `57(B) Biology.pdf`
- `2024/Question papers/2024 Compartment Biology - 57-S-1 Biology.pdf` ← `57-S-1 Biology.pdf`
- `2024/Question papers/2024 Compartment Biology - 57-S-2 BIOLOGY.pdf` ← `57-S-2 BIOLOGY.pdf`
- `2024/Question papers/2024 Compartment Biology - 57-S-3 BIOLOGY.pdf` ← `57-S-3 BIOLOGY.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/XII/Biology.zip

- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biolog_MS 57-1-1.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biolog_MS 57-1-1.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57 (B) (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57 (B) (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57 (B).pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57 (B).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-1-1 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-1-1 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-1-2 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-1-2 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-1-2.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-1-2.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-1-3 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-1-3 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-1-3.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-1-3.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-2-1 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-2-1 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-2-1.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-2-1.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-2-2 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-2-2 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-2-2.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-2-2.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-2-3 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-2-3 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-2-3.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-2-3.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-4-1 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-4-1 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-4-1.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-4-1.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-4-2 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-4-2 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-4-2.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-4-2.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-4-3 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-4-3 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-4-3.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-4-3.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-5-1 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-5-1 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-5-1.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-5-1.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-5-2 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-5-2 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-5-2.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-5-2.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-5-3 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-5-3 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-5-3.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-5-3.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-6-1 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-6-1 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-6-1.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-6-1.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-6-2 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-6-2 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-6-3 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-6-3 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-7-1 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-7-1 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-7-1.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-7-1.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-7-2 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-7-2 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-7-2.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-7-2.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-7-3 (H).pdf` ← `Biology/044 Biology-Hindi Medium/XII_044_Biology_MS 57-7-3 (H).pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS 57-7-3.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS 57-7-3.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS_57-6-2.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS_57-6-2.pdf`
- `2025/Marking schemes/2025 Biology Marking Scheme - XII_044_Biology_MS_57-6-3.pdf` ← `Biology/044 Biology- English Medium/XII_044_Biology_MS_57-6-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2025-COMPTT/XII/BIOLOGY.zip

- `2025/Marking schemes/2025 Compartment Biology Marking Scheme - BIO MS 57-S-1 (Hindi).pdf` ← `BIOLOGY/BIO MS 57-S-1 (Hindi).pdf`
- `2025/Marking schemes/2025 Compartment Biology Marking Scheme - BIO MS 57-S-2 (Hindi).pdf` ← `BIOLOGY/BIO MS 57-S-2 (Hindi).pdf`
- `2025/Marking schemes/2025 Compartment Biology Marking Scheme - BIO MS 57-S-3 (Hindi).pdf` ← `BIOLOGY/BIO MS 57-S-3 (Hindi).pdf`
- `2025/Marking schemes/2025 Compartment Biology Marking Scheme - Bio-ms-57-S-3 Eng.pdf` ← `BIOLOGY/Bio-ms-57-S-3 Eng.pdf`
- `2025/Marking schemes/2025 Compartment Biology Marking Scheme - bio ms 57-B-S hindi.pdf` ← `BIOLOGY/bio ms 57-B-S hindi.pdf`
- `2025/Marking schemes/2025 Compartment Biology Marking Scheme - bio ms 57-B-S.pdf` ← `BIOLOGY/bio ms 57-B-S.pdf`
- `2025/Marking schemes/2025 Compartment Biology Marking Scheme - bioMS 57-S-1 ENG.pdf` ← `BIOLOGY/bioMS 57-S-1 ENG.pdf`
- `2025/Marking schemes/2025 Compartment Biology Marking Scheme - bioMS 57-S-2 2025 Eng.pdf` ← `BIOLOGY/bioMS 57-S-2 2025 Eng.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025/XII/BIOLOGY.zip

- `2025/Question papers/2025 Biology - 57 B_Biology for Visually Impaired candidates.pdf` ← `BIOLOGY/57 B_Biology for Visually Impaired candidates.pdf`
- `2025/Question papers/2025 Biology - 57-1-1 BIOLOGY.pdf` ← `BIOLOGY/57-1-1 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-1-2 BIOLOGY.pdf` ← `BIOLOGY/57-1-2 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-1-3 BIOLOGY.pdf` ← `BIOLOGY/57-1-3 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-2-1 BIOLOGY.pdf` ← `BIOLOGY/57-2-1 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-2-2 BIOLOGY.pdf` ← `BIOLOGY/57-2-2 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-2-3 BIOLOGY.pdf` ← `BIOLOGY/57-2-3 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-4-1 BIOLOGY.pdf` ← `BIOLOGY/57-4-1 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-4-2 BIOLOGY.pdf` ← `BIOLOGY/57-4-2 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-4-3 BIOLOGY.pdf` ← `BIOLOGY/57-4-3 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-5-1 BIOLOGY.pdf` ← `BIOLOGY/57-5-1 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-5-2 BIOLOGY.pdf` ← `BIOLOGY/57-5-2 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-5-3 BIOLOGY.pdf` ← `BIOLOGY/57-5-3 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-6-1 BIOLOGY.pdf` ← `BIOLOGY/57-6-1 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-6-2 BIOLOGY.pdf` ← `BIOLOGY/57-6-2 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-6-3 BIOLOGY.pdf` ← `BIOLOGY/57-6-3 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-7-1 BIOLOGY.pdf` ← `BIOLOGY/57-7-1 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-7-2 BIOLOGY.pdf` ← `BIOLOGY/57-7-2 BIOLOGY.pdf`
- `2025/Question papers/2025 Biology - 57-7-3 BIOLOGY.pdf` ← `BIOLOGY/57-7-3 BIOLOGY.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025-COMPTT/XII/Biology.zip

- `2025/Question papers/2025 Compartment Biology - 57(B)-S Biology Blind.pdf` ← `Biology/57(B)-S Biology Blind.pdf`
- `2025/Question papers/2025 Compartment Biology - 57-S-1_Biology.pdf` ← `Biology/57-S-1_Biology.pdf`
- `2025/Question papers/2025 Compartment Biology - 57-S-2_Biology.pdf` ← `Biology/57-S-2_Biology.pdf`
- `2025/Question papers/2025 Compartment Biology - 57-S-3_Biology.pdf` ← `Biology/57-S-3_Biology.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026/XII/Biology.zip

- `2026/Marking schemes/2026 Biology Marking Scheme - 044 57_3_3 हिन्दी -1.pdf` ← `Biology/Hindi/044 57_3_3 हिन्दी -1.PDF`
- `2026/Marking schemes/2026 Biology Marking Scheme - 044 57_5_2 Biology_updated 16.04.2026.pdf` ← `Biology/044 57_5_2 Biology_updated 16.04.2026.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - 044_57.3.3_Eng_Revised.pdf` ← `Biology/044_57.3.3_Eng_Revised.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - 57-1-3_Eng_Revised.pdf` ← `Biology/57-1-3_Eng_Revised.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII-2-044-4-3pdf  biology_updated 16.04.2026.pdf` ← `Biology/XII-2-044-4-3pdf  biology_updated 16.04.2026.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_ 044_MS 57_3_1.pdf` ← `Biology/XII_ 044_MS 57_3_1.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044-MS-57_1_1.pdf` ← `Biology/XII_044-MS-57_1_1.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_57_4_1 HINDI_Revised.pdf` ← `Biology/Hindi/XII_044_57_4_1 HINDI_Revised.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS 57_4_2 HINDI_Revised.pdf` ← `Biology/Hindi/XII_044_MS 57_4_2 HINDI_Revised.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS 57_4_3 HINDI.pdf` ← `Biology/Hindi/XII_044_MS 57_4_3 HINDI.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_ 57_4_2.pdf` ← `Biology/XII_044_MS_ 57_4_2 .pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_ 57_5_1_Eng_Revised.pdf` ← `Biology/XII_044_MS_ 57_5_1_Eng_Revised.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57(B).pdf` ← `Biology/XII_044_MS_57(B).pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57(B)HINDI.pdf` ← `Biology/Hindi/XII_044_MS_57(B)HINDI.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57-1-1 HINDI.pdf` ← `Biology/Hindi/XII_044_MS_57-1-1 HINDI.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_1_2.pdf` ← `Biology/XII_044_MS_57_1_2.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_2_1 HINDI_Revised.pdf` ← `Biology/Hindi/XII_044_MS_57_2_1 HINDI_Revised.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_2_1.pdf` ← `Biology/XII_044_MS_57_2_1.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_2_2 HINDI_Revised.pdf` ← `Biology/Hindi/XII_044_MS_57_2_2 HINDI_Revised.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_2_2.pdf` ← `Biology/XII_044_MS_57_2_2.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_2_3 HINDI_Revised.pdf` ← `Biology/Hindi/XII_044_MS_57_2_3 HINDI_Revised.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_2_3.pdf` ← `Biology/XII_044_MS_57_2_3.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_3_2.pdf` ← `Biology/XII_044_MS_57_3_2.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_4_1.pdf` ← `Biology/XII_044_MS_57_4_1.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_5_1HINDI.pdf` ← `Biology/Hindi/XII_044_MS_57_5_1HINDI.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_5_2HINDI.pdf` ← `Biology/Hindi/XII_044_MS_57_5_2HINDI.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_5_3.pdf` ← `Biology/XII_044_MS_57_5_3.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_044_MS_57_5_3HINDI.pdf` ← `Biology/Hindi/XII_044_MS_57_5_3HINDI.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_MS_044_57-1-3 HINDI.pdf` ← `Biology/Hindi/XII_MS_044_57-1-3 HINDI.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - XII_MS_044_57_1_2HINDI.pdf` ← `Biology/Hindi/XII_MS_044_57_1_2HINDI.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - hindi 57.3.1_Revised.pdf` ← `Biology/Hindi/hindi 57.3.1_Revised.pdf`
- `2026/Marking schemes/2026 Biology Marking Scheme - hindi 57.3.2_Revised.pdf` ← `Biology/Hindi/hindi 57.3.2_Revised.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026-COMPTT/XII/BIOLOGY.zip

- `2026/Marking schemes/2026 Compartment Biology Marking Scheme - MS 57(B) HINDI Supp 2026.pdf` ← `BIOLOGY/MS 57(B) HINDI Supp 2026.pdf`
- `2026/Marking schemes/2026 Compartment Biology Marking Scheme - MS-044-57-B-Supp 2026.pdf` ← `BIOLOGY/MS-044-57-B-Supp 2026.pdf`
- `2026/Marking schemes/2026 Compartment Biology Marking Scheme - XII_044_MS_ 57_7_3supp eng.pdf` ← `BIOLOGY/XII_044_MS_ 57_7_3supp eng.pdf`
- `2026/Marking schemes/2026 Compartment Biology Marking Scheme - XII_044_MS_57_7_1 HINDI.pdf` ← `BIOLOGY/XII_044_MS_57_7_1 HINDI.pdf`
- `2026/Marking schemes/2026 Compartment Biology Marking Scheme - XII_044_MS_57_7_1 supp eng.pdf` ← `BIOLOGY/XII_044_MS_57_7_1 supp eng.pdf`
- `2026/Marking schemes/2026 Compartment Biology Marking Scheme - XII_044_MS_57_7_2supp eng.pdf` ← `BIOLOGY/XII_044_MS_57_7_2supp eng.pdf`
- `2026/Marking schemes/2026 Compartment Biology Marking Scheme - ms 57-7-2 HINDI 2026 SUPP.pdf` ← `BIOLOGY/ms 57-7-2 HINDI 2026 SUPP.pdf`
- `2026/Marking schemes/2026 Compartment Biology Marking Scheme - अंकन योजना 57-7-3.pdf` ← `BIOLOGY/अंकन योजना 57-7-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026/XII/Biology.zip

- `2026/Question papers/2026 Biology - 2401-1_57-1-1_Biology.pdf` ← `Biology/2401-1_57-1-1_Biology.pdf`
- `2026/Question papers/2026 Biology - 2401-2_57-1-2_Biology.pdf` ← `Biology/2401-2_57-1-2_Biology.pdf`
- `2026/Question papers/2026 Biology - 2401-3_57-1-3_Biology.pdf` ← `Biology/2401-3_57-1-3_Biology.pdf`
- `2026/Question papers/2026 Biology - 2402-1_57-2-1_Biology.pdf` ← `Biology/2402-1_57-2-1_Biology.pdf`
- `2026/Question papers/2026 Biology - 2402-2_57-2-2_Biology.pdf` ← `Biology/2402-2_57-2-2_Biology.pdf`
- `2026/Question papers/2026 Biology - 2402-3_57-2-3_Biology.pdf` ← `Biology/2402-3_57-2-3_Biology.pdf`
- `2026/Question papers/2026 Biology - 57(B) Biology.pdf` ← `Biology/57(B) Biology.pdf`
- `2026/Question papers/2026 Biology - 57-3-1.pdf` ← `Biology/57-3-1.pdf`
- `2026/Question papers/2026 Biology - 57-3-2.pdf` ← `Biology/57-3-2.pdf`
- `2026/Question papers/2026 Biology - 57-3-3.pdf` ← `Biology/57-3-3.pdf`
- `2026/Question papers/2026 Biology - 57-4-1.pdf` ← `Biology/57-4-1.pdf`
- `2026/Question papers/2026 Biology - 57-4-2.pdf` ← `Biology/57-4-2.pdf`
- `2026/Question papers/2026 Biology - 57-4-3.pdf` ← `Biology/57-4-3.pdf`
- `2026/Question papers/2026 Biology - 57-5-1.pdf` ← `Biology/57-5-1.pdf`
- `2026/Question papers/2026 Biology - 57-5-2.pdf` ← `Biology/57-5-2.pdf`
- `2026/Question papers/2026 Biology - 57-5-3.pdf` ← `Biology/57-5-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026-COMPTT/XII/BIOLOGY.zip

- `2026/Question papers/2026 Compartment Biology - 57(B)-7_Biology.pdf` ← `BIOLOGY/57(B)-7_Biology.pdf`
- `2026/Question papers/2026 Compartment Biology - 57-7-1.pdf` ← `BIOLOGY/57-7-1.pdf`
- `2026/Question papers/2026 Compartment Biology - 57-7-2.pdf` ← `BIOLOGY/57-7-2.pdf`
- `2026/Question papers/2026 Compartment Biology - 57-7-3.pdf` ← `BIOLOGY/57-7-3.pdf`

Total: 260 PDF files (100 question papers, 160 marking schemes).