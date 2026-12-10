# Cut-offs: medical and other exams (checked 2026-12-08)

Data: `cutoffs-med-oth.json`. Every number has a source URL. **All sources are education or news sites (`"s":"r"`). No number comes from an official PDF.** The official sites we tried either blocked our fetcher (neet.nta.nic.in returned 403) or had no archive of past cut-offs (uceed.iitb.ac.in, icai.org). The web-search budget ran out partway through, so 5 exams were not researched.

| Exam | Kind | Years found | Years missing | Source quality |
|---|---|---|---|---|
| NEET-UG | qualifying (score range at percentile) and AIIMS Delhi GEN closing AIR | 2022-2026 qualifying; ranks 2022-2024 | ranks 2025, 2026 | r (PW, Careers360) |
| AIIMS B.Sc Nursing | 'cut-off overall rank' by category | 2022-2026 | paramedical not covered | r (Careers360) |
| State nursing / paramedical | - | none | all (not researched) | - |
| Pharmacy (state CETs) | - | none | all (not researched) | - |
| CLAT | closing rank, NLSIU and NALSAR, GEN | 2022-2026 | CLAT 2027 not out yet | r (Careers360) |
| AILET | closing rank by round, NLU Delhi, GEN | 2022-2026 | final round for 2022, 2023 and 2026 | r (Careers360) |
| IPMAT (Indore) | sectional PI-shortlist cut-offs, all categories | 2022-2026 | overall total only for 2023; Rohtak not covered | r (adda247; Career Launcher coaching blog for 2026) |
| JIPMAT | closing score | 2023 (IIM Bodh Gaya GEN only) | 2022, 2024, 2025, 2026 | r (PW), weak |
| UCEED | Part A qualifying marks | 2023, 2024, 2025 | 2022, 2026 | r (Careers360) |
| NID DAT | prelims shortlist score | 2024, 2025 | 2022, 2023, 2026 | r (Careers360) |
| NIFT | closing rank, NIFT Delhi B.Des Fashion Design, GEN | 2024, 2025 (R1-R2), 2026 (R1-R2) | 2022, 2023; final rounds for 2025 and 2026 | r (Careers360) |
| NCHM JEE | closing rank, IHM Pusa B.Sc HHA, Open | 2026 (R1-R2) | 2022-2025 | r (Careers360) |
| NCET (ITEP) | - | none | all (not researched) | - |
| CA Foundation | pass criteria and pass % | none | all (no fetched page stated them) | - |
| IGRUA | - | none | all (not researched) | - |

Exams with all 5 years filled: **5** (NEET-UG, AIIMS Nursing, CLAT, AILET, IPMAT Indore). All of them come from secondary sources.

## Uncertain points (check before showing in the app)
- **NEET 2024:** the revised result gives UR/EWS 720-162. Some news pages still show the pre-revision 720-164. NEET 2026 is the Re-NEET (re-exam held 21 Jun 2026). For ST-PwD, the article text says 191-178 but its table says 191-177.
- **AIIMS Delhi MBBS GEN closing rank:** 2022 is 55 on one page and 61 on others. For 2025 the source gives 47 with no category label, and Shiksha gives 48, so 2025 was left out.
- **AIIMS Nursing:** the 'cut-off overall rank' values (1,380 rising to 21,648) look more like the rank of the last qualified candidate than an admission closing rank. The meaning is unclear.
- **CLAT/AILET year labels:** the year is the exam edition. For example, CLAT 2026 was held in Dec 2025. NLSIU 2026 shows 108 for rounds 2-3 but has no value for rounds 4-5. The final AILET 2026 rank is not confirmed: round 3 shows '71' and a 4th list of about 78 is reported elsewhere.
- **IPMAT 2022:** another site lists GEN VA as 70 instead of 112. The 2026 figures come only from a coaching-institute blog.
- **UCEED:** one Careers360 page labels 69.89 as 2024, but it matches the 2023 mean and SD, so it is recorded as 2023. 2024 shows 55.42 or 55.43 depending on the page. The 2026 cut-off (about 83.74) and the 2022 cut-off (85.05) were seen only in search summaries or on a dead page, so they were not recorded.
- **JIPMAT:** several Bodh Gaya GEN figures (342, 338, 316, 313, 292) circulate without a year or list number, so they were not recorded.
- **NID:** the source page says no cut-off is released after the prelims under the new process, which contradicts its own tables.
- **NIFT 2022/2023 and NCHM 2022:** the pages say these come partly from 'predictive models', so they were not recorded.
- **Not researched (search budget exhausted):** state nursing, pharmacy, NCET, IGRUA, CA Foundation pass %, IIM Rohtak and AIIMS paramedical. `"published": null` means not researched. It does not mean the exam doesn't publish cut-offs.
