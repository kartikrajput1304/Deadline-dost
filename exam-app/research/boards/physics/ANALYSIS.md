# CBSE Class 12 Physics (042): board papers 2022–2026, analysis

Prepared 8 Dec 2026. Every paper and marking scheme in this folder comes from the official CBSE site, **cbse.gov.in** ([Question Papers](https://www.cbse.gov.in/cbsenew/question-paper.html), [Marking Schemes](https://www.cbse.gov.in/cbsenew/marking-scheme.html)). No third-party site was used. The official syllabus PDF on **cbseacademic.nic.in** was used only to map chapters to units and for the official unit marks.

## How this was done (read this first)

- **Downloaded:** every Class 12 Physics question paper CBSE has published for 2022–2026: the main exam (all series and sets, plus the paper for visually impaired candidates) and the compartment/supplementary exam. Also every official marking scheme, in English and Hindi where CBSE published both. That is 103 question papers and 98 marking-scheme PDFs. The full list with source URLs is at the end.
- **Tabulated question by question (31 papers):** set 1 of every main-exam series, and set 1 of each compartment exam:
  - 2022: 55/1/1, 55/2/1, 55/3/1, 55/4/1, 55/5/1, 55/6/1 (compartment)
  - 2023: 55/1/1, 55/2/1, 55/3/1, 55/4/1, 55/5/1, 55/C/1 (compartment)
  - 2024: 55/1/1, 55/2/1, 55/3/1, 55/4/1, 55/5/1, 55/S/1 (compartment)
  - 2025: 55/1/1, 55/2/1, 55/4/1, 55/5/1, 55/6/1, 55/7/1, 55/S/1 (compartment)
  - 2026: 55/1/1, 55/2/1, 55/3/1, 55/4/1, 55/5/1, 55/7/1 (compartment)
- **Downloaded but not tabulated:** sets 2 and 3 of each series, the visually impaired papers, and compartment sets 2 and 3. Sets 2 and 3 are not just reshuffles of set 1. Comparing extracted text lines for four series, only about 61–75% of lines were shared between set 1 and sets 2/3. So the per-question tables below are a **sample of one set per series**, not the full exam.
- **How the reading was done:** text was pulled from the PDFs with `pdftotext`. 29 question papers are scanned images with no text layer (all sets of 2022 series 1/3/5, 2023 series 2/5, 2024 series 4/5 and 2025 series 1/2, plus the 2022 compartment and 2025 main visually impaired papers). For the tabulated ones, set 1 of each of those series, the PDF was rendered to page images and read visually. Four Sonnet subagents tabulated the 31 papers, one row per question: section, marks, type, NCERT chapter, concept, gist, nature, internal choice. **For every one of the 31 papers, the tabulated marks add up to the maximum printed on the paper and the row count equals the printed number of questions** (31/31 checks passed).
- **Known gaps** (flagged row by row in `data/questions.tsv`):
  - The text layer loses figures (circuits, graphs) and occasionally an English stem. In those cases the question was classified from the remaining text or from the official marking scheme.
  - 2025 55/7/1 Q7 and 2023 55/2/1 Q6–Q11 were first missed or read from the Hindi page. They were then checked against the English page images and corrected.
  - A sample of rows and all the near-identical pairs in section 4 were spot-checked against the source text.
  - 2024 55/5/1 prints its section labels swapped (D = long answer, E = case study). The tables classify by actual content: Q29–30 are case studies, Q31–33 long answers.
  - 2025 55/6/1 Q15 (X-ray production) fits no listed chapter.
  - Within a 3- or 5-mark question that spans two chapters, all marks go to the main chapter.
- **How internal choice (OR) is counted:** an OR question's marks are counted once, under the first alternative's chapter. The alternative's topic is recorded separately and counted as an appearance in the repeat analysis.
- **Difficulty is a judgement, not a measurement.** The proxy used below is the share of marks the tabulators classed as numerical or derivation. The four subagents split the papers by year, so some rater differences are mixed into the year-to-year trend. Where two agents rated papers from the same year (2023, 2024, 2025), their numbers were broadly similar for *numerical* marks (2024: 22–29 from one agent, 25–29 from the other). They were less similar for *derivation* marks (2024: 23–26 vs 17–18). So the trend below rests on numerical marks.

## 1. Paper format by year (as printed)

| Year | Max marks / time | Questions | Sections (as printed) |
|---|---|---|---|
| 2022 | 35 / 2 h | 12 | A: 3 × 2 marks; B: 8 × 3 marks; C: 1 case study × 5 (five 1-mark MCQs). No MCQ or assertion-reason section. Only Ch 8–14 appear in the tabulated main papers (the reduced syllabus of that year; the paper does not print a term name). |
| 2023 | 70 / 3 h | 35 | A: 18 × 1 (15 MCQ + 3 assertion-reason); B: 7 × 2; C: 5 × 3; D: 3 × 5 (long answer); E: 2 × 4 (case study) |
| 2024–2026 | 70 / 3 h | 33 | A: 16 × 1 (12 MCQ + 4 assertion-reason); B: 5 × 2; C: 7 × 3; D: 2 × 4 (case study, four 1-mark parts); E: 3 × 5 (long answer) |

Internal choice (2024–26): none in Section A. Usually 1 question in B, 1–2 in C, the last part of both case studies, and all three long answers.

**Average marks per main paper by question type:**

| Type | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| MCQ | 0 | 15 | 12 | 12 | 12 |
| Assertion–reason | 0 | 3 | 4 | 4 | 4 |
| Very short answer (2 marks) | 6 | 14 | 10 | 10 | 10 |
| Short answer (3 marks) | 24 | 15 | 21 | 21 | 21 |
| Case-based | 5 | 8 | 8 | 8 | 8 |
| Long answer (5 marks) | 0 | 15 | 15 | 15 | 15 |

## 2. Unit-wise weightage per year

Average marks per tabulated **main-exam** paper. n = the number of set-1 papers averaged; the per-paper breakdown is in the appendix. 2022 is a 35-mark reduced-syllabus paper, so its numbers are out of 35.

| Unit | 2022 (n=5) | 2023 (n=5) | 2024 (n=5) | 2025 (n=6) | 2026 (n=5) |
|---|---|---|---|---|---|
| I. Electrostatics (Ch 1-2) | 0 | 9.6 | 10.4 | 9 | 10.4 |
| II. Current Electricity (Ch 3) | 0 | 6.6 | 5.8 | 7.2 | 6.4 |
| III. Magnetic Effects & Magnetism (Ch 4-5) | 0 | 8 | 8.8 | 9 | 7.2 |
| IV. EMI & AC (Ch 6-7) | 0 | 9.4 | 8.4 | 8 | 9.2 |
| V. EM Waves (Ch 8) | 2.4 | 3 | 4 | 3.5 | 3.6 |
| VI. Optics (Ch 9-10) | 14.6 | 14.6 | 14 | 14 | 14.4 |
| VII. Dual Nature (Ch 11) | 3 | 4.4 | 4.4 | 5.7 | 5.4 |
| VIII. Atoms & Nuclei (Ch 12-13) | 8 | 7.6 | 7.4 | 6.5 | 6.6 |
| IX. Electronic Devices (Ch 14) | 7 | 6.8 | 6.8 | 7 | 6.8 |
| Unassigned | 0 | 0 | 0 | 0.2 | 0 |
| **Total** | 35 | 70 | 70 | 70 | 70 |

**Compared with the official unit-group marks.** The table below sets the papers against the 2025-26 CBSE syllabus (source: cbseacademic.nic.in, Physics_SrSec_2025-26.pdf, Class XII course structure):

| Unit group | Official marks | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| I+II | 16 | 16.2 | 16.2 | 16.2 | 16.8 |
| III+IV | 17 | 17.4 | 17.2 | 17 | 16.4 |
| V+VI | 18 | 17.6 | 18 | 17.5 | 18 |
| VII+VIII | 12 | 12 | 11.8 | 12.2 | 12 |
| IX | 7 | 6.8 | 6.8 | 7 | 6.8 |

From 2023 to 2026 the papers follow the official unit-group marks to within about 1 mark per group. Within a group, though, the split between chapters moves from year to year. For example, Ch 1 vs Ch 2 inside Electrostatics, and Ch 6 vs Ch 7 inside EMI & AC.

**Chapter-wise average marks per main paper:**

| Ch | Chapter | 2022 | 2023 | 2024 | 2025 | 2026 | Avg 2023–26 |
|---|---|---|---|---|---|---|---|
| 1 | Electric Charges & Fields | 0 | 5.8 | 2.4 | 1.5 | 3 | 3.2 |
| 2 | Electrostatic Potential & Capacitance | 0 | 3.8 | 8 | 7.5 | 7.4 | 6.7 |
| 3 | Current Electricity | 0 | 6.6 | 5.8 | 7.2 | 6.4 | 6.5 |
| 4 | Moving Charges & Magnetism | 0 | 6.6 | 8.4 | 8.3 | 6.6 | 7.5 |
| 5 | Magnetism & Matter | 0 | 1.4 | 0.4 | 0.7 | 0.6 | 0.8 |
| 6 | Electromagnetic Induction | 0 | 5.4 | 3.2 | 5.7 | 4.6 | 4.7 |
| 7 | Alternating Current | 0 | 4 | 5.2 | 2.3 | 4.6 | 4.0 |
| 8 | Electromagnetic Waves | 2.4 | 3 | 4 | 3.5 | 3.6 | 3.5 |
| 9 | Ray Optics & Optical Instruments | 9 | 7.4 | 10.2 | 10 | 9.4 | 9.2 |
| 10 | Wave Optics | 5.6 | 7.2 | 3.8 | 4 | 5 | 5.0 |
| 11 | Dual Nature of Radiation & Matter | 3 | 4.4 | 4.4 | 5.7 | 5.4 | 5.0 |
| 12 | Atoms | 5.2 | 4 | 5 | 3.2 | 2.2 | 3.6 |
| 13 | Nuclei | 2.8 | 3.6 | 2.4 | 3.3 | 4.4 | 3.4 |
| 14 | Semiconductor Electronics | 7 | 6.8 | 6.8 | 7 | 6.8 | 6.8 |

**Compartment papers** (one set each, chapter-wise marks):

| Ch | 2022 55/6/1 | 2023 55/C/1 | 2024 55/S/1 | 2025 55/S/1 | 2026 55/7/1 |
|---|---|---|---|---|---|
| 1. Electric Charges & Fields | 0 | 2 | 4 | 6 | 4 |
| 2. Electrostatic Potential & Capacitance | 0 | 6 | 5 | 5 | 4 |
| 3. Current Electricity | 0 | 8 | 6 | 5 | 8 |
| 4. Moving Charges & Magnetism | 0 | 5 | 7 | 5 | 10 |
| 5. Magnetism & Matter | 0 | 3 | 1 | 0 | 0 |
| 6. Electromagnetic Induction | 0 | 4 | 8 | 2 | 1 |
| 7. Alternating Current | 0 | 5 | 2 | 10 | 6 |
| 8. Electromagnetic Waves | 2 | 3 | 4 | 4 | 3 |
| 9. Ray Optics & Optical Instruments | 8 | 10 | 12 | 12 | 15 |
| 10. Wave Optics | 6 | 5 | 2 | 2 | 0 |
| 11. Dual Nature of Radiation & Matter | 3 | 6 | 8 | 4 | 7 |
| 12. Atoms | 5 | 4 | 2 | 4 | 2 |
| 13. Nuclei | 3 | 2 | 2 | 4 | 3 |
| 14. Semiconductor Electronics | 8 | 7 | 7 | 7 | 7 |

## 3. Difficulty trend (qualitative proxy)

Average marks per main paper by the nature of the question (the tabulators' classification):

| Nature | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| numerical | 11.8 | 18.8 | 25.4 | 30.2 | 28.2 |
| derivation | 2.4 | 15.8 | 22 | 13.2 | 18 |
| conceptual | 10.4 | 20.6 | 13.8 | 18.2 | 14.6 |
| diagram/graph | 6.4 | 7.8 | 3.2 | 2.5 | 2.8 |
| recall | 4 | 7 | 5.6 | 6 | 6.4 |
| **numerical + derivation, % of paper** | 41% | 49% | 68% | 62% | 66% |

What the data shows:
- **Numerical marks rose** from about 19 per paper in 2023 to 25 in 2024 and about 28–30 in 2025–26. This is the clearest trend.
- **Diagram/graph-type marks fell** from about 8 in 2023 to about 3 from 2024. Conceptual marks show no clear trend (20.6, 13.8, 18.2, 14.6). Derivation marks vary with the rater (see the caveat above), so the combined % row is only indicative.
- **Long answers are mixed:** from 2024 on, they usually combine a derivation with a multi-step numerical.
- **Case studies** are four 1-mark MCQ parts, mostly conceptual or one-step calculations.
- **The tabulators' per-paper judgements** (in their notes) mostly range from moderate to moderate-hard. They singled out 2025 55/1/1 and 55/5/1 and 2026 55/1/1 and 55/3/1 as the more demanding sets, and 2026 55/5/1 as the most NCERT-standard. This is judgement, not a measurement.

## 4. Most-repeated topics across years

Each question was given a short concept label, and labels were then grouped into topic families by chapter (rules in `data/families.py`). Labelling by four different agents is not perfectly consistent, so treat the counts as **approximate lower bounds**.

"Papers" counts the tabulated papers in which the concept appears, as a main question or an OR alternative, out of **all 31**. "Years" counts calendar years out of 5. "Avg marks" is the marks per main-exam paper, 2023–26 (main questions only, not OR alternatives), averaged over the 21 papers.

| # | Topic | Ch | Years (of 5) | Papers (of 31) | Avg marks / paper 2023–26 |
|---|---|---|---|---|---|
| 1 | Photoelectric effect / Einstein equation, graphs | 11 | 5 | 30 | 3.2 |
| 2 | Interference / Young's double slit (fringes, intensity) | 10 | 5 | 28 | 2.7 |
| 3 | p-n junction: formation, biasing, I-V | 14 | 5 | 28 | 3.4 |
| 4 | Lenses: lens maker, thin lens, combinations | 9 | 5 | 26 | 2.5 |
| 5 | Microscope & telescope | 9 | 5 | 25 | 2.0 |
| 6 | EM spectrum: identify waves, uses, order | 8 | 5 | 23 | 1.7 |
| 7 | Bohr model: radius, energy, angular momentum | 12 | 5 | 23 | 1.9 |
| 8 | AC circuits: reactance, series LCR, phasors, resonance, power | 7 | 4 | 23 | 3.1 |
| 9 | Capacitors: energy, dielectric, combinations | 2 | 4 | 23 | 3.2 |
| 10 | Drift velocity, current density, I = neAv_d | 3 | 4 | 22 | 2.0 |
| 11 | Rutherford alpha-scattering, distance of closest approach | 12 | 5 | 21 | 0.9 |
| 12 | Total internal reflection / critical angle | 9 | 5 | 20 | 1.9 |
| 13 | de Broglie wavelength | 11 | 5 | 20 | 1.3 |
| 14 | Intrinsic & doped semiconductors, carrier concentration | 14 | 5 | 20 | 1.5 |
| 15 | Self / mutual inductance | 6 | 4 | 20 | 2.4 |
| 16 | Charged particle in a magnetic field (path, radius, cyclotron) | 4 | 4 | 19 | 1.6 |
| 17 | Rectifiers (half/full wave) | 14 | 5 | 18 | 1.2 |
| 18 | EM wave properties | 8 | 5 | 18 | 1.0 |
| 19 | Moving coil galvanometer; conversion to ammeter/voltmeter | 4 | 4 | 18 | 1.8 |
| 20 | Single-slit diffraction | 10 | 5 | 17 | 1.2 |
| 21 | Current loop / magnetic dipole: moment, torque | 4 | 4 | 17 | 1.5 |
| 22 | Gauss's law (sheet, shell, line, flux) | 1 | 4 | 17 | 0.8 |
| 23 | Huygens' principle (wavefronts) | 10 | 5 | 16 | 1.0 |
| 24 | Cells: emf, internal resistance, combinations | 3 | 4 | 16 | 1.1 |
| 25 | Faraday's law, motional emf, flux | 6 | 4 | 16 | 0.9 |
| 26 | Binding energy per nucleon, mass defect | 13 | 5 | 15 | 1.2 |
| 27 | Hydrogen spectrum (series, lines) | 12 | 5 | 15 | 0.8 |
| 28 | Electric dipole: field, potential, torque, PE | 1 | 4 | 14 | 2.0 |
| 29 | Coulomb's law, superposition, field of charge distributions | 1 | 4 | 14 | 1.2 |
| 30 | Fission, fusion, Q-value | 13 | 5 | 13 | 0.9 |
| 31 | Prism: deviation, minimum deviation | 9 | 5 | 13 | 0.8 |
| 32 | Energy bands; conductors, insulators, semiconductors | 14 | 4 | 13 | 0.8 |
| 33 | Electrostatic potential, equipotentials, E-V relation | 2 | 4 | 13 | 1.7 |
| 34 | Kirchhoff's rules (network problems) | 3 | 4 | 13 | 1.4 |
| 35 | Magnetic materials (dia/para/ferro), bar magnet | 5 | 4 | 12 | 0.5 |
| 36 | AC generator, emf in a rotating coil | 6 | 4 | 12 | 0.7 |
| 37 | Biot-Savart law (loop, wire, current element) | 4 | 4 | 12 | 1.4 |
| 38 | Force between parallel currents | 4 | 4 | 12 | 1.1 |
| 39 | Lenz's law | 6 | 4 | 12 | 1.2 |
| 40 | Resistivity and its temperature dependence | 3 | 4 | 10 | 0.5 |
| 41 | Nuclear size and density | 13 | 4 | 10 | 0.6 |
| 42 | Refraction at a spherical surface | 9 | 5 | 9 | 0.4 |
| 43 | Mirror formula, magnification | 9 | 4 | 9 | 1.0 |
| 44 | Potential energy of a system of charges | 2 | 4 | 9 | 0.5 |
| 45 | Nuclear force, PE vs separation | 13 | 4 | 9 | 0.5 |
| 46 | Transformer | 7 | 3 | 9 | 0.1 |
| 47 | Photon energy and momentum | 11 | 5 | 8 | 0.5 |
| 48 | Displacement current | 8 | 4 | 8 | 0.8 |
| 49 | Electric power and heating | 3 | 4 | 8 | 0.5 |
| 50 | Refraction at a plane surface, apparent depth | 9 | 4 | 8 | 0.5 |
| 51 | AC: rms/peak values, waveforms | 7 | 3 | 8 | 0.3 |

**Near-identical questions the tabulators found** (paper code, question number):

- Hydrogen electron in the −3.4 eV level, find its angular momentum: 2026 55/5/1 Q10 and 2026 compartment 55/7/1 Q8 (same question).
- 1 cm current element, field at the point (1 m, 1 m, 0): 2025 55/2/1 Q3 (MCQ) and 2026 55/5/1 Q23 (3-mark version).
- Two identical coils in the XY and YZ planes, net field at the centre: 2025 55/7/1 Q23(a) and 2026 compartment Q19.
- Kirchhoff network, current in arm FC: 2026 55/4/1 Q22 and 2026 compartment Q12.
- Bulb at the bottom of a tank, area through which light emerges: 2025 55/7/1 Q30(i), 2026 55/4/1 Q19 and 2026 compartment Q33(a).
- Two wavelengths in YDSE, where bright fringes coincide: 2025 55/2/1 Q33(b), 2026 55/1/1 Q18 and 2026 55/2/1 Q21 (OR); also 2025 55/5/1 (two-wavelength YDSE).
- Series LCR with the same L, C, R values (only the source voltage differs): 2026 55/3/1 Q32(a)(ii) and 55/4/1 Q32(a)(ii).
- Plane wavefront incident on a concave mirror (Huygens): 2023 55/4/1 Q11 and 2023 compartment Q13.
- Magnetic moment of an electron revolving round the nucleus: 2024 55/4/1 Q33 (OR), 2024 compartment Q29 (OR) and 2025 55/5/1 Q26.
- Mutual inductance of coaxial solenoids, derivation: 2024 55/4/1 Q28(a) and 2025 55/5/1 Q32(b); solenoid + coil numerical in 2026 55/2/1 Q25 and 55/5/1 Q24.
- Capacitor with a dielectric slab, battery disconnected: 2026 55/1/1 Q23, 55/5/1 Q22 and 2026 compartment Q23. A capacitor or dielectric case study appears in most 2024–25 papers.
- Doped semiconductor, n·p = n_i²: 2026 55/2/1 Q29(ii), 55/4/1 Q21 and 55/5/1 Q21.
- 2022: distance of closest approach in 3 of 5 main sets plus the compartment paper; the Geiger–Marsden N vs θ graph in 3 sets.

## 5. High-priority topics for 2027 (from this data only)

This list uses only the 2023–2026 main papers (the 2022 papers were 35-mark, reduced-syllabus papers, so they are left out of the ranking). It ranks topics by how many of those papers they appeared in and by average marks. It is a statement about the past papers, not a prediction or official guidance. Check it against the CBSE syllabus and sample paper for 2026-27 when they are published.

| Rank | Topic | Ch | Appeared in (of 21 main papers, 2023–26) | Avg marks / paper |
|---|---|---|---|---|
| 1 | Photoelectric effect / Einstein equation, graphs | 11 | 21 | 3.2 |
| 2 | p-n junction: formation, biasing, I-V | 14 | 19 | 3.4 |
| 3 | Capacitors: energy, dielectric, combinations | 2 | 19 | 3.2 |
| 4 | AC circuits: reactance, series LCR, phasors, resonance, power | 7 | 19 | 3.1 |
| 5 | Interference / Young's double slit (fringes, intensity) | 10 | 19 | 2.7 |
| 6 | Self / mutual inductance | 6 | 18 | 2.4 |
| 7 | Drift velocity, current density, I = neAv_d | 3 | 18 | 2.0 |
| 8 | Intrinsic & doped semiconductors, carrier concentration | 14 | 18 | 1.5 |
| 9 | Lenses: lens maker, thin lens, combinations | 9 | 17 | 2.5 |
| 10 | Bohr model: radius, energy, angular momentum | 12 | 17 | 1.9 |
| 11 | Microscope & telescope | 9 | 16 | 2.0 |
| 12 | EM spectrum: identify waves, uses, order | 8 | 16 | 1.7 |
| 13 | Moving coil galvanometer; conversion to ammeter/voltmeter | 4 | 15 | 1.8 |
| 14 | Charged particle in a magnetic field (path, radius, cyclotron) | 4 | 15 | 1.6 |
| 15 | Total internal reflection / critical angle | 9 | 14 | 1.9 |
| 16 | Current loop / magnetic dipole: moment, torque | 4 | 14 | 1.5 |
| 17 | Cells: emf, internal resistance, combinations | 3 | 14 | 1.1 |
| 18 | Electric dipole: field, potential, torque, PE | 1 | 13 | 2.0 |
| 19 | de Broglie wavelength | 11 | 13 | 1.3 |
| 20 | Binding energy per nucleon, mass defect | 13 | 13 | 1.2 |
| 21 | Hydrogen spectrum (series, lines) | 12 | 13 | 0.8 |
| 22 | Gauss's law (sheet, shell, line, flux) | 1 | 13 | 0.8 |
| 23 | Rectifiers (half/full wave) | 14 | 12 | 1.2 |
| 24 | EM wave properties | 8 | 12 | 1.0 |
| 25 | Rutherford alpha-scattering, distance of closest approach | 12 | 12 | 0.9 |

**Chapters by average marks, 2023–26:** Ray Optics & Optical Instruments 9.2, Moving Charges & Magnetism 7.5, Semiconductor Electronics 6.8, Electrostatic Potential & Capacitance 6.7, Current Electricity 6.5, Wave Optics 5.0, Dual Nature of Radiation & Matter 5.0, Electromagnetic Induction 4.7, Alternating Current 4.0, Atoms 3.6, Electromagnetic Waves 3.5, Nuclei 3.4, Electric Charges & Fields 3.2, Magnetism & Matter 0.8.

**Low-weight chapters.** Magnetism & Matter has averaged under 1.5 marks a paper since 2023. Electric Charges & Fields averaged 1.5–3 marks in 2024–26 (5.8 in 2023). Even so, Gauss's law derivations (infinite sheet, spherical shell) keep turning up as OR alternatives in long answers.

**Patterns by section** (from the tabulated papers):
- **Section E (long answers), 2023–26 main papers:** there were 63 long-answer questions in 21 papers. Counting both OR alternatives, they drew on Ray Optics 25 times, Wave Optics 17, Ch 1 16, Ch 2 15, Ch 4 15, AC 14, Current Electricity 11, EMI 9 and Semiconductors 4. **Ch 5, 8, 11, 12 and 13 had no long answer** in the tabulated 2023–26 main papers.
- **Semiconductors:** 6.8 marks on average (7 in most papers), mostly p-n junction biasing, rectifiers and doping.

## Appendix A. Unit-wise marks for every tabulated paper

| Paper | Src | I | II | III | IV | V | VI | VII | VIII | IX | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2022 55/1/1 | image | 0 | 0 | 0 | 0 | 0 | 17 | 3 | 8 | 7 | 35 |
| 2022 55/2/1 | text | 0 | 0 | 0 | 0 | 3 | 14 | 3 | 8 | 7 | 35 |
| 2022 55/3/1 | image | 0 | 0 | 0 | 0 | 3 | 14 | 3 | 8 | 7 | 35 |
| 2022 55/4/1 | text | 0 | 0 | 0 | 0 | 3 | 14 | 3 | 8 | 7 | 35 |
| 2022 55/5/1 | image | 0 | 0 | 0 | 0 | 3 | 14 | 3 | 8 | 7 | 35 |
| 2022 Comp 55/6/1 | text | 0 | 0 | 0 | 0 | 2 | 14 | 3 | 8 | 8 | 35 |
| 2023 55/1/1 | text | 9 | 7 | 9 | 8 | 3 | 15 | 4 | 8 | 7 | 70 |
| 2023 55/2/1 | image | 11 | 5 | 5 | 12 | 3 | 15 | 5 | 7 | 7 | 70 |
| 2023 55/3/1 | text | 11 | 5 | 10 | 8 | 3 | 15 | 5 | 7 | 6 | 70 |
| 2023 55/4/1 | text | 9 | 8 | 8 | 9 | 3 | 14 | 4 | 8 | 7 | 70 |
| 2023 55/5/1 | image | 8 | 8 | 8 | 10 | 3 | 14 | 4 | 8 | 7 | 70 |
| 2023 Comp 55/C/1 | text | 8 | 8 | 8 | 9 | 3 | 15 | 6 | 6 | 7 | 70 |
| 2024 55/1/1 | text | 10 | 6 | 7 | 10 | 4 | 14 | 5 | 7 | 7 | 70 |
| 2024 55/2/1 | text | 6 | 10 | 10 | 7 | 4 | 14 | 5 | 7 | 7 | 70 |
| 2024 55/3/1 | text | 11 | 5 | 12 | 5 | 4 | 14 | 4 | 8 | 7 | 70 |
| 2024 55/4/1 | image | 10 | 7 | 6 | 11 | 4 | 14 | 4 | 8 | 6 | 70 |
| 2024 55/5/1 | image | 15 | 1 | 9 | 9 | 4 | 14 | 4 | 7 | 7 | 70 |
| 2024 Comp 55/S/1 | text | 9 | 6 | 8 | 10 | 4 | 14 | 8 | 4 | 7 | 70 |
| 2025 55/1/1 | image | 10 | 6 | 10 | 7 | 4 | 14 | 5 | 7 | 7 | 70 |
| 2025 55/2/1 | image | 11 | 6 | 10 | 7 | 4 | 13 | 6 | 6 | 7 | 70 |
| 2025 55/4/1 | text | 10 | 6 | 7 | 10 | 4 | 14 | 6 | 6 | 7 | 70 |
| 2025 55/5/1 | text | 8 | 8 | 11 | 6 | 2 | 15 | 8 | 5 | 7 | 70 |
| 2025 55/6/1 | text | 9 | 7 | 7 | 10 | 3 | 14 | 4 | 8 | 7 | 70 |
| 2025 55/7/1 | text | 6 | 10 | 9 | 8 | 4 | 14 | 5 | 7 | 7 | 70 |
| 2025 Comp 55/S/1 | text | 11 | 5 | 5 | 12 | 4 | 14 | 4 | 8 | 7 | 70 |
| 2026 55/1/1 | text | 16 | 3 | 8 | 6 | 2 | 16 | 7 | 5 | 7 | 70 |
| 2026 55/2/1 | text | 10 | 6 | 6 | 11 | 4 | 14 | 4 | 8 | 7 | 70 |
| 2026 55/3/1 | text | 10 | 6 | 8 | 9 | 4 | 14 | 5 | 7 | 7 | 70 |
| 2026 55/4/1 | text | 7 | 10 | 5 | 11 | 4 | 14 | 6 | 6 | 7 | 70 |
| 2026 55/5/1 | text | 9 | 7 | 9 | 9 | 4 | 14 | 5 | 7 | 6 | 70 |
| 2026 Comp 55/7/1 | text | 8 | 8 | 10 | 7 | 3 | 15 | 7 | 5 | 7 | 70 |

Src: `text` = read from the PDF text layer; `image` = scanned paper, read from page images. The full question-level data (909 rows) is in `data/questions.tsv`. The subagents' notes are in `data/notes-agent-*.md`, and their marks-sum checks are in `data/checks-agent-*.txt`.

## Appendix B. Every downloaded file and its source

All files came from zip archives on cbse.gov.in. Each file was extracted and renamed; the original name inside the zip is shown. Where a marking scheme covers sets 1, 2 and 3 in one PDF, CBSE published it that way. The 2024 compartment zip had two different English PDFs, both labelled 55(B)/S (visually impaired). Both are kept, and the second is named "second version in CBSE zip". It is not clear which one is final.

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2022-COMPTT/XII/Physics.zip

- `2022/Marking schemes/2022 Compartment Physics Marking Scheme 55-6-1.pdf` ← `Physics/55-6-1.pdf`
- `2022/Marking schemes/2022 Compartment Physics Marking Scheme 55-6-2.pdf` ← `Physics/55-6-2.pdf`
- `2022/Marking schemes/2022 Compartment Physics Marking Scheme 55-6-3.pdf` ← `Physics/55-6-3.pdf`
- `2022/Marking schemes/2022 Compartment Physics Marking Scheme 55-B-6 (visually impaired).pdf` ← `Physics/55-B-6.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2022/XII/Physics.zip

- `2022/Marking schemes/2022 Physics Marking Scheme 55-1 (sets 1,2,3).pdf` ← `Physics/XII_042_MS__55_1-(1 & 2 & 3).pdf`
- `2022/Marking schemes/2022 Physics Marking Scheme 55-2 (sets 1,2,3).pdf` ← `Physics/XII_042_MS__55_2-(1 & 2 & 3) (1).pdf`
- `2022/Marking schemes/2022 Physics Marking Scheme 55-3 (sets 1,2,3).pdf` ← `Physics/XII_042_MS__55_3-(1 & 2 & 3).pdf`
- `2022/Marking schemes/2022 Physics Marking Scheme 55-4 (sets 1,2,3).pdf` ← `Physics/55-4-1,2,3 ammended.pdf`
- `2022/Marking schemes/2022 Physics Marking Scheme 55-5 (sets 1,2,3).pdf` ← `Physics/XII_042_MS__55_5-(1 & 2 & 3).pdf`
- `2022/Marking schemes/2022 Physics Marking Scheme 55-B-5 (visually impaired).pdf` ← `Physics/XII_042_MS__55_B_5.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022-COMPTT/XII/PHYSICS.zip

- `2022/Question papers/2022 Compartment Physics 55-6-1.pdf` ← `PHYSICS/55-6-1 PHYSICS.pdf`
- `2022/Question papers/2022 Compartment Physics 55-6-2.pdf` ← `PHYSICS/55-6-2 PHYSICS.pdf`
- `2022/Question papers/2022 Compartment Physics 55-6-3.pdf` ← `PHYSICS/55-6-3 PHYSICS.pdf`
- `2022/Question papers/2022 Compartment Physics 55-B-6 (visually impaired).pdf` ← `PHYSICS/55-B-6 Physics Blind.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022/XII/Physics.zip

- `2022/Question papers/2022 Physics 55-1-1.pdf` ← `Physics/55-1-1 Physics.pdf`
- `2022/Question papers/2022 Physics 55-1-2.pdf` ← `Physics/55-1-2 Physics.pdf`
- `2022/Question papers/2022 Physics 55-1-3.pdf` ← `Physics/55-1-3 Physics.pdf`
- `2022/Question papers/2022 Physics 55-2-1.pdf` ← `Physics/55-2-1 Physics.pdf`
- `2022/Question papers/2022 Physics 55-2-2.pdf` ← `Physics/55-2-2 Physics.pdf`
- `2022/Question papers/2022 Physics 55-2-3.pdf` ← `Physics/55-2-3 Physics.pdf`
- `2022/Question papers/2022 Physics 55-3-1.pdf` ← `Physics/55-3-1 Physics.pdf`
- `2022/Question papers/2022 Physics 55-3-2.pdf` ← `Physics/55-3-2 Physics.pdf`
- `2022/Question papers/2022 Physics 55-3-3.pdf` ← `Physics/55-3-3 Physics.pdf`
- `2022/Question papers/2022 Physics 55-4-1.pdf` ← `Physics/55-4-1 Physics.pdf`
- `2022/Question papers/2022 Physics 55-4-2.pdf` ← `Physics/55-4-2 Physics.pdf`
- `2022/Question papers/2022 Physics 55-4-3.pdf` ← `Physics/55-4-3 Physics.pdf`
- `2022/Question papers/2022 Physics 55-5-1.pdf` ← `Physics/55-5-1 Physics.pdf`
- `2022/Question papers/2022 Physics 55-5-2.pdf` ← `Physics/55-5-2 Physics.pdf`
- `2022/Question papers/2022 Physics 55-5-3.pdf` ← `Physics/55-5-3 Physics.pdf`
- `2022/Question papers/2022 Physics 55-B-5 (visually impaired).pdf` ← `Physics/55-B-5 Physics for VI candidates.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2023-COMPTT/XII/Physics.zip

- `2023/Marking schemes/2023 Compartment Physics Marking Scheme 55-B (visually impaired).pdf` ← `Physics/042, Blind.pdf`
- `2023/Marking schemes/2023 Compartment Physics Marking Scheme 55-C-1.pdf` ← `Physics/042, Set-1.pdf`
- `2023/Marking schemes/2023 Compartment Physics Marking Scheme 55-C-2.pdf` ← `Physics/042, Set-2.pdf`
- `2023/Marking schemes/2023 Compartment Physics Marking Scheme 55-C-3.pdf` ← `Physics/042, Set-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2023/XII/Physics.zip

- `2023/Marking schemes/2023 Physics Marking Scheme 55-1 (sets 1,2,3).pdf` ← `Physics/Marking scheme 55-1-1,2,3 meged.pdf`
- `2023/Marking schemes/2023 Physics Marking Scheme 55-2 (sets 1,2,3).pdf` ← `Physics/Marking Scheme 55-2-1,2,3 merged.pdf`
- `2023/Marking schemes/2023 Physics Marking Scheme 55-3 (sets 1,2,3).pdf` ← `Physics/Marking Scheme 55-3-1,2,3.pdf`
- `2023/Marking schemes/2023 Physics Marking Scheme 55-4 (sets 1,2,3).pdf` ← `Physics/Marking scheme 55-4-1,2,3 merged.pdf`
- `2023/Marking schemes/2023 Physics Marking Scheme 55-5 (sets 1,2,3).pdf` ← `Physics/Marking Scheme 55-5-1,2,3 merged.pdf`
- `2023/Marking schemes/2023 Physics Marking Scheme 55-B (visually impaired).pdf` ← `Physics/Marking Scheme 55-B Final.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023-COMPTT/XII/Physics.zip

- `2023/Question papers/2023 Compartment Physics 55-C-1.pdf` ← `Physics/55_C_1 Physics.pdf`
- `2023/Question papers/2023 Compartment Physics 55-C-2.pdf` ← `Physics/55_C_2 Physics.pdf`
- `2023/Question papers/2023 Compartment Physics 55-C-3.pdf` ← `Physics/55_C_3 Physics.pdf`
- `2023/Question papers/2023 Compartment Physics 55-C-B (visually impaired).pdf` ← `Physics/55_C_B Physics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023/XII/PHYSICS.zip

- `2023/Question papers/2023 Physics 55-1-1.pdf` ← `PHYSICS/55_1_1_Physics.pdf`
- `2023/Question papers/2023 Physics 55-1-2.pdf` ← `PHYSICS/55_1_2_Physics.pdf`
- `2023/Question papers/2023 Physics 55-1-3.pdf` ← `PHYSICS/55_1_3_Physics.pdf`
- `2023/Question papers/2023 Physics 55-2-1.pdf` ← `PHYSICS/55_2_1_Physics.pdf`
- `2023/Question papers/2023 Physics 55-2-2.pdf` ← `PHYSICS/55_2_2_Physics.pdf`
- `2023/Question papers/2023 Physics 55-2-3.pdf` ← `PHYSICS/55_2_3_Physics.pdf`
- `2023/Question papers/2023 Physics 55-3-1.pdf` ← `PHYSICS/55_3_1_Physics.pdf`
- `2023/Question papers/2023 Physics 55-3-2.pdf` ← `PHYSICS/55_3_2_Physics.pdf`
- `2023/Question papers/2023 Physics 55-3-3.pdf` ← `PHYSICS/55_3_3_Physics.pdf`
- `2023/Question papers/2023 Physics 55-4-1.pdf` ← `PHYSICS/55_4_1_Physics.pdf`
- `2023/Question papers/2023 Physics 55-4-2.pdf` ← `PHYSICS/55_4_2_Physics.pdf`
- `2023/Question papers/2023 Physics 55-4-3.pdf` ← `PHYSICS/55_4_3_Physics.pdf`
- `2023/Question papers/2023 Physics 55-5-1.pdf` ← `PHYSICS/55_5_1_Physics.pdf`
- `2023/Question papers/2023 Physics 55-5-2.pdf` ← `PHYSICS/55_5_2_Physics.pdf`
- `2023/Question papers/2023 Physics 55-5-3.pdf` ← `PHYSICS/55_5_3_Physics.pdf`
- `2023/Question papers/2023 Physics 55-B-5 (visually impaired).pdf` ← `PHYSICS/55_B_5_ Physics for VI candidates.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2024-COMPTT/XII/Physics.zip

- `2024/Marking schemes/2024 Compartment Physics Marking Scheme 55-B-S (visually impaired) - second version in CBSE zip.pdf` ← `Physics/55(B)_S.pdf`
- `2024/Marking schemes/2024 Compartment Physics Marking Scheme 55-B-S (visually impaired).pdf` ← `Physics/55(B)_S (1).pdf`
- `2024/Marking schemes/2024 Compartment Physics Marking Scheme 55-S (sets 1,2,3) (Hindi).pdf` ← `Physics/55-S-1 hindi_merged.pdf`
- `2024/Marking schemes/2024 Compartment Physics Marking Scheme 55-S (sets 1,2,3).pdf` ← `Physics/55-S-1_merged.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2024/XII/Physics.zip

- `2024/Marking schemes/2024 Physics Marking Scheme 55-1 (sets 1,2,3) (Hindi).pdf` ← `Physics/Physics_Hindi/55-1-1,2,3 Hindi Version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-1 (sets 1,2,3).pdf` ← `Physics/Physics_English/55-1-1,2,3 English Version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-2 (sets 1,2,3) (Hindi).pdf` ← `Physics/Physics_Hindi/55-2-1,2,3 Hindi Version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-2 (sets 1,2,3).pdf` ← `Physics/Physics_English/55-2-1,2.3  English Version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-3 (sets 1,2,3) (Hindi).pdf` ← `Physics/Physics_Hindi/55-3-1,2,3 Hindi Version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-3 (sets 1,2,3).pdf` ← `Physics/Physics_English/55-3-1,2,3 English Version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-4 (sets 1,2,3) (Hindi).pdf` ← `Physics/Physics_Hindi/55-4-1,2,3 Hindi Version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-4 (sets 1,2,3).pdf` ← `Physics/Physics_English/55-4 -1,2,3 English Version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-5 (sets 1,2,3) (Hindi).pdf` ← `Physics/Physics_Hindi/55-5-1,2,3 Hindi Version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-5 (sets 1,2,3).pdf` ← `Physics/Physics_English/55-5-1,2,3 English Version Updated.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-B (visually impaired) (Hindi).pdf` ← `Physics/Physics_Hindi/55-B Hindi version.pdf`
- `2024/Marking schemes/2024 Physics Marking Scheme 55-B (visually impaired).pdf` ← `Physics/Physics_English/55-B English Version.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024-COMPTT/XII/Physics.zip

- `2024/Question papers/2024 Compartment Physics 55-B-S (visually impaired).pdf` ← `55(B)-S Physics.pdf`
- `2024/Question papers/2024 Compartment Physics 55-S-1.pdf` ← `55-S-1 Physics.pdf`
- `2024/Question papers/2024 Compartment Physics 55-S-2.pdf` ← `55-S-2 PHYSICS.pdf`
- `2024/Question papers/2024 Compartment Physics 55-S-3.pdf` ← `55-S-3 PHYSICS.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024/XII/PHYSICS.zip

- `2024/Question papers/2024 Physics 55-1-1.pdf` ← `PHYSICS/55_1_1_Physics.pdf`
- `2024/Question papers/2024 Physics 55-1-2.pdf` ← `PHYSICS/55_1_2_Physics.pdf`
- `2024/Question papers/2024 Physics 55-1-3.pdf` ← `PHYSICS/55_1_3_Physics.pdf`
- `2024/Question papers/2024 Physics 55-2-1.pdf` ← `PHYSICS/55_2_1_Physics.pdf`
- `2024/Question papers/2024 Physics 55-2-2.pdf` ← `PHYSICS/55_2_2_Physics.pdf`
- `2024/Question papers/2024 Physics 55-2-3.pdf` ← `PHYSICS/55_2_3_Physics.pdf`
- `2024/Question papers/2024 Physics 55-3-1.pdf` ← `PHYSICS/55_3_1_Physics.pdf`
- `2024/Question papers/2024 Physics 55-3-2.pdf` ← `PHYSICS/55_3_2_Physics.pdf`
- `2024/Question papers/2024 Physics 55-3-3.pdf` ← `PHYSICS/55_3_3_Physics.pdf`
- `2024/Question papers/2024 Physics 55-4-1.pdf` ← `PHYSICS/55_4_1_Physics.pdf`
- `2024/Question papers/2024 Physics 55-4-2.pdf` ← `PHYSICS/55_4_2_Physics.pdf`
- `2024/Question papers/2024 Physics 55-4-3.pdf` ← `PHYSICS/55_4_3_Physics.pdf`
- `2024/Question papers/2024 Physics 55-5-1.pdf` ← `PHYSICS/55_5_1_Physics.pdf`
- `2024/Question papers/2024 Physics 55-5-2.pdf` ← `PHYSICS/55_5_2_Physics.pdf`
- `2024/Question papers/2024 Physics 55-5-3.pdf` ← `PHYSICS/55_5_3_Physics.pdf`
- `2024/Question papers/2024 Physics 55-B (visually impaired).pdf` ← `PHYSICS/55_B_Physics for VI candidates.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2025-COMPTT/XII/PHYSICS.zip

- `2025/Marking schemes/2025 Compartment Physics Marking Scheme 55-B (visually impaired) (Hindi).pdf` ← `PHYSICS/XII_042_MS(55-B-S)_Hindi_Unsigned.pdf`
- `2025/Marking schemes/2025 Compartment Physics Marking Scheme 55-B (visually impaired).pdf` ← `PHYSICS/XII_042_MS(55-B-S)_.pdf`
- `2025/Marking schemes/2025 Compartment Physics Marking Scheme 55-S-1 (Hindi).pdf` ← `PHYSICS/XII_042_MS(55-S-1)_Unsigned HINDI.pdf`
- `2025/Marking schemes/2025 Compartment Physics Marking Scheme 55-S-1.pdf` ← `PHYSICS/XII_042_MS(55-S-1)_.pdf`
- `2025/Marking schemes/2025 Compartment Physics Marking Scheme 55-S-2 (Hindi).pdf` ← `PHYSICS/XII_042_MS(55-S-2)_Hindi_Unsigned.pdf`
- `2025/Marking schemes/2025 Compartment Physics Marking Scheme 55-S-2.pdf` ← `PHYSICS/XII_042_MS(55-S-2)_.pdf`
- `2025/Marking schemes/2025 Compartment Physics Marking Scheme 55-S-3 (Hindi).pdf` ← `PHYSICS/XII_042_MS(55-S-3)_Hindi_Unsigned.pdf`
- `2025/Marking schemes/2025 Compartment Physics Marking Scheme 55-S-3.pdf` ← `PHYSICS/XII_042_MS(55-S-3)_.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/XII/Physics.zip

- `2025/Marking schemes/2025 Physics Marking Scheme 55-1 (sets 1,2,3) (Hindi).pdf` ← `Physics/042 Physics Hindi Medium/XII_042_Physics_MS_55_1_1,2,3_hindi_med.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-1 (sets 1,2,3).pdf` ← `Physics/042 Physics English Medium/XII_042_Physics_MS_55_1_1,2,3.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-2 (sets 1,2,3) (Hindi).pdf` ← `Physics/042 Physics Hindi Medium/XII_042_Physics_MS_55_2_1,2,3_hindi_med.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-2 (sets 1,2,3).pdf` ← `Physics/042 Physics English Medium/XII_042_Physics_MS_55_2_1,2,3.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-4 (sets 1,2,3) (Hindi).pdf` ← `Physics/042 Physics Hindi Medium/XII_042_Physics_MS_55_4_1,2,3_hindi_med.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-4 (sets 1,2,3).pdf` ← `Physics/042 Physics English Medium/XII_042_Physics_MS_55_4_1,2,3.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-5 (sets 1,2,3) (Hindi).pdf` ← `Physics/042 Physics Hindi Medium/XII_042_Physics_MS_55_5_1,2,3_hindi_med.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-5 (sets 1,2,3).pdf` ← `Physics/042 Physics English Medium/XII_042_Physics_MS_55_5_1,2,3.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-6 (sets 1,2,3) (Hindi).pdf` ← `Physics/042 Physics Hindi Medium/XII_042_Physics_MS_55_6_1,2,3_hindi _med_.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-6 (sets 1,2,3).pdf` ← `Physics/042 Physics English Medium/XII_042_Physics_MS_55_6_1,2,3_.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-7 (sets 1,2,3) (Hindi).pdf` ← `Physics/042 Physics Hindi Medium/XII_042_Physics_MS_55_7_1,2,3_hindi_med.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-7 (sets 1,2,3).pdf` ← `Physics/042 Physics English Medium/XII_042_Physics_MS_55_7_1,2,3.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-B (visually impaired) (Hindi).pdf` ← `Physics/042 Physics Hindi Medium/XII_042_Physics_MS_55B_HINDI_med.pdf`
- `2025/Marking schemes/2025 Physics Marking Scheme 55-B (visually impaired).pdf` ← `Physics/042 Physics English Medium/XII_042_Physics_MS_55_blind.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025-COMPTT/XII/Physics.zip

- `2025/Question papers/2025 Compartment Physics 55-B-S (visually impaired).pdf` ← `Physics/55(B)-S_Physics Blind.pdf`
- `2025/Question papers/2025 Compartment Physics 55-S-1.pdf` ← `Physics/55-S-1-Physics.pdf`
- `2025/Question papers/2025 Compartment Physics 55-S-2.pdf` ← `Physics/55-S-2_Physics.pdf`
- `2025/Question papers/2025 Compartment Physics 55-S-3.pdf` ← `Physics/55-S-3-physics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025/XII/PHYSICS.zip

- `2025/Question papers/2025 Physics 55-1-1.pdf` ← `PHYSICS/55-1-1_Physics.pdf`
- `2025/Question papers/2025 Physics 55-1-2.pdf` ← `PHYSICS/55-1-2_Physics.pdf`
- `2025/Question papers/2025 Physics 55-1-3.pdf` ← `PHYSICS/55-1-3_Physics.pdf`
- `2025/Question papers/2025 Physics 55-2-1.pdf` ← `PHYSICS/55-2-1_Physics.pdf`
- `2025/Question papers/2025 Physics 55-2-2.pdf` ← `PHYSICS/55-2-2_Physics.pdf`
- `2025/Question papers/2025 Physics 55-2-3.pdf` ← `PHYSICS/55-2-3_Physics.pdf`
- `2025/Question papers/2025 Physics 55-4-1.pdf` ← `PHYSICS/55-4-1_Physics.pdf`
- `2025/Question papers/2025 Physics 55-4-2.pdf` ← `PHYSICS/55-4-2_Physics.pdf`
- `2025/Question papers/2025 Physics 55-4-3.pdf` ← `PHYSICS/55-4-3_Physics.pdf`
- `2025/Question papers/2025 Physics 55-5-1.pdf` ← `PHYSICS/55-5-1_Physics.pdf`
- `2025/Question papers/2025 Physics 55-5-2.pdf` ← `PHYSICS/55-5-2_Physics.pdf`
- `2025/Question papers/2025 Physics 55-5-3.pdf` ← `PHYSICS/55-5-3_Physics.pdf`
- `2025/Question papers/2025 Physics 55-6-1.pdf` ← `PHYSICS/55-6-1_Physics.pdf`
- `2025/Question papers/2025 Physics 55-6-2.pdf` ← `PHYSICS/55-6-2_Physics.pdf`
- `2025/Question papers/2025 Physics 55-6-3.pdf` ← `PHYSICS/55-6-3_Physics.pdf`
- `2025/Question papers/2025 Physics 55-7-1.pdf` ← `PHYSICS/55-7-1_Physics.pdf`
- `2025/Question papers/2025 Physics 55-7-2.pdf` ← `PHYSICS/55-7-2_Physics.pdf`
- `2025/Question papers/2025 Physics 55-7-3.pdf` ← `PHYSICS/55-7-3_Physics.pdf`
- `2025/Question papers/2025 Physics 55-B (visually impaired).pdf` ← `PHYSICS/55 (B)_Physics for Visually Challenged Candidates.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026-COMPTT/XII/PHYSICS.zip

- `2026/Marking schemes/2026 Compartment Physics Marking Scheme 55-7-1 (Hindi).pdf` ← `PHYSICS/updatedmarkingschemeclassxiiphysics042supplementary.zip > CBSE XII  PHYSICS 2026 55.7.1 HINDI.pdf`
- `2026/Marking schemes/2026 Compartment Physics Marking Scheme 55-7-1.pdf` ← `PHYSICS/updatedmarkingschemeclassxiiphysics042supplementary.zip > CBSE XII  PHYSICS 2026 55.7.1 ENGLISH.pdf`
- `2026/Marking schemes/2026 Compartment Physics Marking Scheme 55-7-2 (Hindi).pdf` ← `PHYSICS/updatedmarkingschemeclassxiiphysics042supplementary.zip > CBSE XII  PHYSICS 2026 55.7.2 HINDI.pdf`
- `2026/Marking schemes/2026 Compartment Physics Marking Scheme 55-7-2.pdf` ← `PHYSICS/updatedmarkingschemeclassxiiphysics042supplementary.zip > CBSE XII  PHYSICS 2026 55.7.2  ENGLISH.pdf`
- `2026/Marking schemes/2026 Compartment Physics Marking Scheme 55-7-3 (Hindi).pdf` ← `PHYSICS/updatedmarkingschemeclassxiiphysics042supplementary.zip > CBSE XII  PHYSICS 2026 55.7.3 HINDI.pdf`
- `2026/Marking schemes/2026 Compartment Physics Marking Scheme 55-7-3.pdf` ← `PHYSICS/updatedmarkingschemeclassxiiphysics042supplementary.zip > CBSE XII  PHYSICS 2026 55.7.3  ENGLISH.pdf`
- `2026/Marking schemes/2026 Compartment Physics Marking Scheme 55-B-7 (visually impaired) (Hindi).pdf` ← `PHYSICS/CBSE_XII__PHYSICS_2026_55(B).7_Hindi.pdf`
- `2026/Marking schemes/2026 Compartment Physics Marking Scheme 55-B-7 (visually impaired).pdf` ← `PHYSICS/Class_XII_Physics_2026_55(B)7_-_English.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026/XII/Physics_UPD_U.zip

- `2026/Marking schemes/2026 Physics Marking Scheme 55-1-1 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-1-1_(Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-1-1.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-1-1.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-1-2 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-1-2 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-1-2.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-1-2.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-1-3 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-1-3 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-1-3.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-1-3.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-2-1 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-2-1 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-2-1.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-2-1.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-2-2 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-2-2 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-2-2.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-2-2.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-2-3 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-2-3 (HIndi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-2-3.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-2-3.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-3-1 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-3-1 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-3-1.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-3-1.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-3-2 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-3-2 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-3-2.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-3-2.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-3-3 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-3-3 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-3-3.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-3-3.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-4-1 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-4-1 (Hindi) (1).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-4-1.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-4-1.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-4-2 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-4-2 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-4-2.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-4-2.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-4-3 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-4-3 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-4-3.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-4-3.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-5-1 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-5-1 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-5-1.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-5-1.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-5-2 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-5-2 (HIndi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-5-2.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-5-2.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-5-3 (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-5-3 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-5-3.pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-5-3.pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-B (visually impaired) (Hindi).pdf` ← `Physics_UPD_U/Physics/Hindi/XII-2-042-B-0 (Hindi).pdf`
- `2026/Marking schemes/2026 Physics Marking Scheme 55-B (visually impaired).pdf` ← `Physics_UPD_U/Physics/English/XII-2-042-B-0.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026-COMPTT/XII/PHYSICS.zip

- `2026/Question papers/2026 Compartment Physics 55-7-1.pdf` ← `PHYSICS/55-7-1.pdf`
- `2026/Question papers/2026 Compartment Physics 55-7-2.pdf` ← `PHYSICS/55-7-2.pdf`
- `2026/Question papers/2026 Compartment Physics 55-7-3.pdf` ← `PHYSICS/55-7-3.pdf`
- `2026/Question papers/2026 Compartment Physics 55-B-7 (visually impaired).pdf` ← `PHYSICS/55(B)-7_Physics.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026/XII/Physics.zip

- `2026/Question papers/2026 Physics 55-1-1.pdf` ← `Physics/2383-1_55-1-1_Physics.pdf`
- `2026/Question papers/2026 Physics 55-1-2.pdf` ← `Physics/2383-2_55-1-2_Physics.pdf`
- `2026/Question papers/2026 Physics 55-1-3.pdf` ← `Physics/2383-3_55-1-3_Physics.pdf`
- `2026/Question papers/2026 Physics 55-2-1.pdf` ← `Physics/2384-1_55-2-1_Physics.pdf`
- `2026/Question papers/2026 Physics 55-2-2.pdf` ← `Physics/2384-2_55-2-2_Physics.pdf`
- `2026/Question papers/2026 Physics 55-2-3.pdf` ← `Physics/2384-3_55-2-3_Physics.pdf`
- `2026/Question papers/2026 Physics 55-3-1.pdf` ← `Physics/55-3-1.pdf`
- `2026/Question papers/2026 Physics 55-3-2.pdf` ← `Physics/55-3-2.pdf`
- `2026/Question papers/2026 Physics 55-3-3.pdf` ← `Physics/55-3-3.pdf`
- `2026/Question papers/2026 Physics 55-4-1.pdf` ← `Physics/55-4-1.pdf`
- `2026/Question papers/2026 Physics 55-4-2.pdf` ← `Physics/55-4-2.pdf`
- `2026/Question papers/2026 Physics 55-4-3.pdf` ← `Physics/55-4-3.pdf`
- `2026/Question papers/2026 Physics 55-5-1.pdf` ← `Physics/55-5-1.pdf`
- `2026/Question papers/2026 Physics 55-5-2.pdf` ← `Physics/55-5-2.pdf`
- `2026/Question papers/2026 Physics 55-5-3.pdf` ← `Physics/55-5-3.pdf`
- `2026/Question papers/2026 Physics 55-B (visually impaired).pdf` ← `Physics/55(B)_Physics (Theory).pdf`

Total: 201 PDF files (103 question papers, 98 marking schemes). Nothing that CBSE lists for Class 12 Physics 2022–2026 failed to download.

For 2022, the cbse.gov.in Question Papers page links one Class 12 Physics archive for the main exam (the 35-mark papers above) and one for the compartment exam. No other 2022 Physics paper is linked there. CBSE sample question papers (on cbseacademic.nic.in) were not part of this task and are not included.