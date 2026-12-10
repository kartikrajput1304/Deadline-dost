# Defence exam cut-offs (checked 2026-12-08)

Data: `cutoffs-def.json`. "r" = news/education site, "o" = official notice read by us.

| Exam | Kind | Found | Missing | Source quality |
|---|---|---|---|---|
| nda - UPSC NDA & NA | final-merit (written min + last recommended) | NDA-I & II 2022, 2023, 2024, 2025; NDA-I 2026 (9 sittings) | NDA-II 2026 (not found) | r (SSBCrack). UPSC PDFs exist but upsc.gov.in returned 403 |
| navybt - Navy 10+2 B.Tech | shortlisting (JEE Main CRL) | none | all years | not published (SSBCrack's 89716/52677 is a 2020-cycle figure repeated in 2022) |
| tes - Army TES | shortlisting (60% PCM + CRL rank) | TES-49, 50 (2023), 51, 52 (2024), 54 (2025), 56 (2026) | TES-53, TES-55, TES-47/48 (2022) | r (SSBCrack, Defence Direct) |
| afmc - AFMC MBBS | shortlisting (NEET marks, boys/girls) | 2023, 2024 (initial + revised) | 2022, 2025 (sources conflict), 2026 (not found) | r (PW) |
| mns - MNS B.Sc Nursing | shortlisting (NEET) | none | all years | not published |
| agvayu - Agniveervayu | pass-marks | none (rule only, in notes: pass each paper; state-wise cut-off) | all | not published; rule from official advert 02/2027 |
| navyssr - Navy Agniveer SSR | pass-marks | none (rule only, in notes) | all | not published; rule from official SSR (Medical) advert |
| agtech - Army Agniveer Technical | pass-marks | none | all | not published |
| agclerk - Army Agniveer Clerk/SKT | pass-marks | none | all | not published |
| aggd - Army Agniveer GD | pass-marks | none (one unattributed PW 2023 "50%" kept in notes only) | all | not published |
| icgnav - Coast Guard Navik GD | pass-marks (published:true) | official pass marks 40 (UR/EWS/OBC) / 35 (SC/ST), CGEPT 01/27 & 02/27 advert (outside 2022-26) | zone-wise cut-offs, all years | o (advert via ssc.gov.in) |

Full 5-year data: only NDA (2022-2025 both sittings + NDA-I 2026), and only at "r" quality.

## Uncertain / conflicts not resolved
- NDA-I 2026 last recommended male: 557.00 (3 SSBCrack pages) vs 577.00 (1 ssbcrackexams.com page). Same publisher family; stored as "557.00 or 577.00 (sources conflict)". Check the UPSC PDF (https://www.upsc.gov.in/uploads/2026/11/CutOff-NDA-NA-I-2026-Hindi-061126.pdf) by hand.
- NDA-II 2025 final: one coaching site says 699.01; SSBCrack pages say 666.01 (male); a KollegeApply search snippet agreed but was not opened. 666.01 used.
- NDA pre-2025 figures are whole numbers from SSBCrack's table (UPSC uses decimals).
- TES rank wording "CRL rank above X" is quoted as published; it is ambiguous (probably means rank number up to X).
- AFMC 2022: 616/641 vs 647/661 (two PW pages). AFMC 2025: 535/559 vs 670/685 on the same page. Both omitted.
- Army Agniveer, Agniveervayu, Navy SSR, Coast Guard: no zone/state cut-off lists are published publicly; coaching-site "cut-offs" are mostly estimates and were not used.
- Search budget ran out before TES-47/48/53/55 and per-batch Navy B.Tech searches could be done.
- Rule used in the JSON: published:false always means years is empty.
- joinindianarmy.nic.in (CAPTCHA page, checked 2026-12-08), upsc.gov.in (403), afmc.nic.in (certificate error) and agnipathvayu.cdac.in (does not resolve) could not be read.
