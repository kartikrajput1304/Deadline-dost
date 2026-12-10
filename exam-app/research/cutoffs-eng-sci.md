# Cut-offs: engineering and science exams (checked 2026-12-08)

Data: `cutoffs-eng-sci.json` (21 entries). Each year entry has `src`, `s` ("o" = official, "r" = news/education site) and a `quote` field: verbatim text from the source, kept for checking.

| Exam | Kind | Years found | Years missing | Sources |
|---|---|---|---|---|
| JEE Advanced | qualifying (min. aggregate marks /360, per rank list) | 2022-2026 | none | 2026 official; 2022-25 Careers360 |
| JEE Main | qualifying (percentile for JEE Advanced, GEN/EWS/OBC/SC/ST/PwD) | 2022-2026 | none | 2025-26 official NTA; 2022-24 news |
| JEE Main Paper 2 | closing-rank (JoSAA last round, NIT Trichy B.Arch, OPEN GN, OS/HS) | 2022-2026 | none | all official (JoSAA) |
| BITSAT | closing-score (CS at Pilani and Goa, /390) | 2022-2026 | none | all official |
| NATA | qualifying | 2026 | 2022-2025 | official |
| MHT CET | closing-score (GOPENS percentile, VJTI and COEP Computer) | 2022-2026 | none | all official |
| WBJEE | closing-rank (Jadavpur CSE, Home State Open) | 2022-2026 | none | all official |
| KCET | closing-rank (RVCE CSE, GM) | 2022-2026 | none | all official |
| AP / TS EAPCET | qualifying (25% = 40/160; SC/ST none) | AP 2022-26, TS 2023-26 | TS 2022; no closing ranks | 2026 official; rest news |
| Other state CETs | not collected (published: false) | none | all | n/a |
| COMEDK UGET | closing-rank (RVCE CSE, GM) | 2022-2026 | none | all official |
| VITEEE | published: false | none | n/a | official FAQ: no cut-off |
| MET (Manipal) | closing-rank: published but not collected | none | all (data gap) | n/a |
| SRMJEEE | published: false | none | n/a | n/a |
| Other private exams | published: false | none | n/a | n/a |
| IMU CET | qualifying: announced but not collected | none | all (data gap) | n/a |
| IAT (IISER) | closing-rank (IISER Pune / Kolkata, GEN) | 2024-2026 | 2022, 2023 | news only |
| NEST | qualifying (section-wise minimum score + percentile) | 2023-2026 | 2022 | 2026 official; rest news |
| ISI | published: false | none | n/a | official policy gives rules only |
| CMI | published: false | none | n/a | n/a |
| CUET-UG | closing-score (DU CSAS, SRCC B.Com and Economics, UR) | 2024-2026 | 2022, 2023 | news only |

**Full 5-year data:** 8 of 21 (JEE Advanced, JEE Main, JEE Main P2, BITSAT, MHT CET, WBJEE, KCET, COMEDK). EAPCET has all 5 years for AP and only 4 for TS.

## Uncertain or worth re-checking

- **JEE Advanced 2025, Common Rank List:** Careers360 says 74 in one article and 76 in another. 74 is kept because it matches the stated percentage rule. Max marks for 2022, 2023 and 2025 are assumed to be 360 but no fetched page confirms it. Official press releases for 2022-25 are no longer on jeeadv.ac.in.
- **JEE Main 2022-2024:** values come from news copies of the NTA notice, not nta.ac.in.
- **NATA 2022-2025:** missing. The 2026 brochure says there is no minimum raw score; earlier years had a different rule, which could not be verified.
- **MHT CET:** the "final" round differs by year (General Open seats fill early). Each year's note names the round. COEP 2025 (99.67) is low but is what the official Round IV list shows.
- **WBJEE:** the number of rounds in the official report varies (2 or 3). 2022 (rank 81) is from Round 2 only.
- **COMEDK:** 2025 and 2026 are Round 4 lists, not "after all rounds". 2022 (1314) is an outlier, but two official lists confirm it.
- **KCET, MHT CET, COMEDK:** values were read by column position from wide PDF tables, with no second source.
- **EAPCET:** each year has separate AP and TS objects, so a year can appear twice. One news page says TS OBC candidates have no minimum; the official 2026 booklet exempts only SC/ST.
- **NEST:** there is no single cut-off; you need the section minimum (SMAS) in 3 of the 4 sections plus a minimum percentile. 2023/2024 values are "Shift I / Shift II". 2023 GEN Physics "5 / 5" looks misprinted. The meaning of "80 ~ 40" in the 2026 percentile rule is not stated.
- **IAT:** the "last round with a value" is round 3-5, not a labelled final round.
- **CUET / DU:** the scale changed in 2025 (values above 900) and no fetched page states the new maximum. 2024 is from Testbook, round unlabelled. 2025 is round 1 and 2026 is round 2, so the years are not like-for-like.
- **MET and IMU CET:** both institutions publish or announce cut-offs, but no numbers were found (data gap). They are marked `published: true` with empty `years`.
- The shared web-search budget ran out during the research, so several of these could not be cross-checked.
