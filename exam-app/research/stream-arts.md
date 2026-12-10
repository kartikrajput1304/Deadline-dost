# Class 12 Arts / Humanities: exam coverage research (2026-27 cycle)

Researched on 8 Dec 2026. The output files are:
- `stream-arts-exams.json`: 1 new category, 16 new exams and the `alsoFor` list
- `careers-arts.json`
- `syllabus-arts.json`

No app file was edited.

**How to read the data**
- Status: **o** means read on an official page for the 2027 cycle. **r** means reported by a news or education site. **e** means estimated from the 2026 cycle; the text gives the 2026 date.
- `d` (difficulty) and `r` (value) are editorial ratings, not sourced facts.
- **New category:** `hum: ["Arts, Humanities, Media & Law", "admission"]`. All 16 new exams use it. All are `st: "Any"`, because none of them is limited to the Arts stream.

**Spot checks.** On 8 Dec 2026 the lead researcher reopened the official 2027 pages for SLAT, NMIMS NLAT (text of the handbook PDF), CHRIST, Ashoka, FLAME and Azim Premji. The dates matched, with two corrections:
- Ashoka's page lists two opening dates. The 1 Sep 2026 date appears to belong to the early AMC round and 7 Oct 2026 to Round 1. This was read from a flattened table, so it is not certain.
- MAH-AAC-CET's 11 Apr 2027 was **downgraded from o to r**. The official CET Cell press release (16 Nov 2026) is in Marathi with a non-Unicode font, so it could not be read by machine. The date comes from Careers360's report of that release, which lists "AAC - Art Education" on 11 Apr 2027 (checked 8 Dec 2026).

**Forms with only a deadline (Ashoka, FLAME, Azim Premji).** These universities take applications on a rolling basis and publish only a last date per round.
- In the data, each later round's form start is the day after the previous round's deadline. The text says "apply by ...".
- Rounds that have already closed have empty dates plus "(closed)", so the app will not remind about them.

## New exams

| Exam (id) | Conducting body | Eligibility | Next dates (status) | Sources |
|---|---|---|---|---|
| MH CET Law (5-yr LLB) (`mhlaw5`) | State CET Cell, Maharashtra | Class 12 any stream, 45% (42% OBC/VJNT/SBC, 40% SC/ST); Class 12 students can apply | Expected: Jan - Mar 2027 (2026: closed 15 Mar after extension) [e]<br>Attempt 1: 28-29 Mar 2027 (tentative) [r]<br>Attempt 2 (optional): 24 May 2027 (tentative) [r] | [1](https://law.careers360.com/articles/maha-cet-2027-two-attempts-announced-for-11-courses-llb-in-march-and-may) [2](https://law.careers360.com/articles/mh-cet-5-year-llb) [3](https://cetcell.mahacet.org/wp-content/uploads/2026/11/DATES-OF-COMMENCEMENT-OF-MAHA-CET-2027-16-NOV-2026.pdf) [4](https://news.careers360.com/mh-cet-2026-registration-deadline-extended-to-march-15-for-5-year-llb-law-exam-date-may-8-application-form-fee-eligibility-apaar/amp) |
| AP LAWCET / TS LAWCET (5-yr LLB) (`lawcet`) | APSCHE (AP) / TGCHE via Osmania University (TS) | Class 12 any stream, 45% (42% BC/OBC, 40% SC/ST); Class 12 students can apply | AP Expected: Feb - Mar 2027 (2026: 12 Feb - 12 Mar, late fee till 28 Mar) [e]<br>AP Expected: May 2027 (2026: 4 May) [e]<br>TS Expected: Feb - Apr 2027 (2026: 10 Feb - 10 Apr, late fee till 13 May) [e]<br>TS Expected: May 2027 (2026: 18 May) [e] | [1](https://news.careers360.com/ap-lawcet-2026-exam-date-may-4-registration-begins-for-llb-llm-admissions-in-andhra-pradesh-cets-apsche-ap-gov-in/amp) [2](https://law.careers360.com/articles/ts-lawcet-2026) [3](https://lawcet.tgche.ac.in/) |
| SLAT (Symbiosis) (`slat`) | Symbiosis International (Deemed University) | Class 12 pass/appearing, 45% (40% SC/ST) | Registration: 21 Aug - 4 Dec 2026 (closed) [r]<br>SLAT 01: 19 Dec 2026 [o]<br>SLAT 02: 26 Dec 2026 (result 12 Jan 2027) [o] | [1](https://news.careers360.com/slat-2027-registration-begins-slat-test-org-application-last-date-december-4-exam-date-admit-card-result-symbiosis-law-school/amp) [2](https://www.slat-test.org/) |
| NMIMS NLAT (Law) (`nlat`) | SVKM's NMIMS (Deemed University) | Class 12, 50% aggregate | Phase 1 registration: 30 Nov 2026 - 15 Feb 2027 (open now) [o]<br>Phase 1 tests: 6, 22, 26 Mar 2027 [o]<br>Phase 2 registration: 16 Feb - 30 Apr 2027 [o]<br>Phase 2 tests: 9, 11, 14 Apr and 9, 15, 17 May 2027 [o] | [1](https://nmims.edu/docs/2027/NPAT_NCET_MST_NLAT-2027.pdf) |
| Kerala KLEE (5-yr LLB) (`klee`) | Commissioner for Entrance Examinations (CEE), Kerala | Class 12, 45% (42% SEBC, 40% SC/ST) | Expected: Jun 2027 (2026: 10-17 Jun) [e]<br>Expected: late Jun 2027 (2026: 28 Jun) [e] | [1](https://law.careers360.com/articles/klee-2026) [2](https://cee.kerala.gov.in/) |
| JMI Entrance (Jamia) (`jmi`) | Jamia Millia Islamia (Central University), New Delhi | Class 12 pass. Most BA (Hons) and BFA: 50% (best 5 papers or in the subject). BA LLB: 50% in core subjects + English (2026 prospectus) | Expected: Feb - Mar 2027 (2026: 20 Feb - 25 Mar) [e]<br>Expected: late Apr - early Jun 2027, date depends on course (2026: English 26 Apr, Mass Media Hindi 9 May, Economics 2 Jun, BA LLB 4 Jun) [e] | [1](https://jmi.ac.in/upload/publication/pr2_English_2026February20.pdf) [2](https://jmi.ac.in/upload/publication/pr2_English_2026March17.pdf) [3](https://admission.jmi.ac.in/application/assets/pdfFile/notices/UniversityNotices/2026-27/University_Entrance_Test_Dates_2026_2027.pdf) |
| AMU Admission Test (`amu`) | Aligarh Muslim University (Controller of Examinations) | Class 12 pass (subject/percentage rules in AMU Guide to Admissions; 2027-28 guide not out) | Expected: Feb 2027 (2026: 1 - 28 Feb, late fee till 7 Mar) [e]<br>Expected: BA (Hons) test Apr 2027 (2026: 12 and 19 Apr) [e]<br>Expected: BA LLB test late Apr 2027 (2026: 26 Apr) [e] | [1](https://law.careers360.com/articles/amu-ba-llb) [2](https://news.careers360.com/amu-entrance-exam-2026-27-admission-test-schedule-pen-and-paper-dates-february-1-april-12-btech-bcom-bba-ug-pg-amucontrollerexams) |
| SET (Symbiosis Entrance Test) (`set`) | Symbiosis International (Deemed University) | Class 12 pass, 50% (45% SC/ST) for SCMC BA Mass Communication | Expected: opens mid-Dec 2026, closes mid-Apr 2027 (2026 cycle: opened 12 Dec 2025, closed 15 Apr 2026) [e]<br>Expected: SET Test 1, early May 2027 (2026: 2 May) [e]<br>Expected: SET Test 2, mid-May 2027 (2026: 10 May) [e] | [1](https://news.careers360.com/set-2026-registration-begins-for-btech-bba-bsc-apply-for-college-entrance-test-april-10-set-test-org-ug-admissions-cbt-exam-dates) [2](https://www.set-test.org) |
| CHRIST University Entrance Test (`christ`) | CHRIST (Deemed to be University), Bengaluru | Class 12 (or appearing); programme-wise rules on christuniversity.in | Session 1: 15 Oct - 25 Nov 2026 (closed) [o]<br>Session 1: test 5 Dec 2026 (held); interviews 11-13 Dec; final list 21 Dec 2026 [o]<br>Expected: later sessions if seats remain (2026 cycle had Session 2 and 3) [e]<br>Expected: Session 2 around Apr 2027 (2026: 6 Apr), Session 3 around May 2027 (2026: 7 May) [e] | [1](https://christuniversity.in/admission/ugpg-selection-process-dates-2027) [2](https://christuniversity.in/admission/2026-ugpgsp) |
| XET - St Xavier's Mumbai (BA MCJ / BMM) (`xet`) | St. Xavier's College (Empowered Autonomous), Mumbai | Class 12 passed in first attempt; 2026 rule: born on or after 1 Jun 2004 | Expected: late Feb - mid Apr 2027 (2026: 24 Feb - 17 Apr) [e]<br>Expected: early May 2027 (2026: 2-3 May in other cities, 6-8 May in Mumbai) [e] | [1](https://xaviers.edu/files/admission%202026/xet/notices/BAMCJ%20%28BMM%29%20BCom%20MS%20%28BMS%29%20Admission%20Notice%202026.pdf) |
| St Xavier's Kolkata Mass Comm Test (`sxcmc`) | St. Xavier's College (Autonomous), Kolkata | Class 12 pass (stream/percentage rule not found on page) | Expected: opens after Class 12 results, closes early Jun 2027 (2026: last date 3 Jun) [e]<br>Expected: early Jun 2027 (2026: 6 Jun, 1-3 PM) [e] | [1](https://admissions.sxccal.edu/ug2026/) [2](https://admissions.sxccal.edu/ug2026/infoBABSC.htm) |
| IPU CET (BA JMC / BJMC) (`ipucet`) | Guru Gobind Singh Indraprastha University, Delhi | Class 12 pass (percentage rule in GGSIPU brochure; not verified) | Expected: Feb - Mar 2027 (2026: 2 Feb - 31 Mar, extended to 11 Apr) [e]<br>Expected: late Apr - mid May 2027 (2026 CET window: 25 Apr - 17 May) [e] | [1](https://www.careerindia.com/news/ip-university-cet-2026-registration-extended-till-april-11-apply-online-at-ggsipu-057945.html) [2](https://ipu.ac.in/adm2026/adm2026undergraduate.php) |
| MAH-AAC-CET (BFA, Maharashtra) (`aaccet`) | State CET Cell, Maharashtra (Fine Art Education) | Class 12 any stream with English; 45% (40% reserved Maharashtra candidates) - per Careers360, verify in brochure | Expected: late Jan - early Mar 2027 (2026: 29 Jan - 3 Mar) [e]<br>11 Apr 2027 (tentative; reported from CET Cell's 16 Nov 2026 press release) [r] | [1](https://cetcell.mahacet.org/wp-content/uploads/2026/11/DATES-OF-COMMENCEMENT-OF-MAHA-CET-2027-16-NOV-2026.pdf) [2](https://news.careers360.com/mht-cet-exam-dates-2027-time-table-out-pcm-pcb-mba-llb-bba-mca-bbm-pgdm-pgcm-gnm-april-may-both-attempts-maharashtra-cell) [3](https://cetcell.mahacet.org/wp-content/uploads/2023/12/AAC-CET-Final-Exam-Date-Notice.pdf) [4](https://news.careers360.com/mah-aac-cet-2026-registration-begins-for-bfa-admission-apply-by-march-3-offline-exam-on-april-10-eligibility-application-fee) |
| Ashoka University UG (Ashoka Aptitude Assessment) (`ashoka`) | Ashoka University, Sonipat | Class 12 (any stream); application + essays + mandatory assessment in the same round | Round 1: forms opened 7 Oct 2026 (early AMC round from 1 Sep), deadline 23 Nov 2026 (closed) [o]<br>Round 1 assessment: 6 Dec 2026 (held) [o]<br>Round 2: apply by 20 Jan 2027 [o]<br>Round 2 assessment: 31 Jan 2027 [o]<br>Round 3: apply by 14 Apr 2027 [o]<br>Round 3 assessment: 25 Apr 2027 [o]<br>Round 4: apply by 23 May 2027 (may change) [o]<br>Round 4 assessment: 30 May 2027 (may change) [o] | [1](https://www.ashoka.edu.in/undergraduate-admissions-timelines) |
| FLAME University FEAT (UG) (`flamefeat`) | FLAME University, Pune | Class 12 (any stream); FEAT or SAT/ACT/JEE Main score + essay + online interview | Early Decision: apply by 29 Nov 2026 (closed) [o]<br>Early Decision FEAT: 4-6 Dec 2026 (held) [o]<br>Cycle I: apply by 3 Jan 2027 [o]<br>Cycle I FEAT: 8-10 Jan 2027 [o]<br>Cycle II: apply by 1 Feb 2027 [o]<br>Cycle II FEAT: 5-7 Feb 2027 [o]<br>Cycle III: apply by 28 Mar 2027 [o]<br>Cycle III FEAT: 2-4 Apr 2027 [o]<br>Cycle IV: apply by 2 May 2027 [o]<br>Cycle IV FEAT: 4-7 May 2027 (same page also says 16-18 Apr; check) [o] | [1](https://www.flame.edu.in/admissions/ug/admission-schedule) |
| Azim Premji University UG (National Entrance Test) (`apunet`) | Azim Premji University | Class 12; NET or CUET-UG/SAT score (BSc also JEE Main/NEET etc.); then interview | Round 1: apply by 24 Nov 2026 (closed) [o]<br>Round 1 NET: 20 Dec 2026 (interviews 4-8 Jan 2027) [o]<br>Round 2: apply by 2 Apr 2027 [o]<br>Round 2 NET: 2 May 2027 (interviews 17-21 May) [o] | [1](https://azimpremjiuniversity.edu.in/undergraduate/admissions-calendar) |

## Also for Arts students (already in data.js, not duplicated)

**Every existing entry whose `st` starts with "Any":**
`cuet, clat, ailet, ipmat, jipmat, uceed, nid, nift, nchm, ncet, cafnd, nda, agclerk, aggd, chsl, steno, sscgd, sscmts, dpcons, ntpc, rrbd, capfhc, statepol, statessc, gds`

**Added with conditions:**
- `agvayu`: the non-science (any-stream) entry. The app's own `el` already says non-science candidates can apply. This was not re-confirmed this time, because the IAF portal pages could not be read.
- `sscsel`: only the posts that do not need Science.

**Notes on some of these:**
- `nda`: Arts students can apply only for the Army wing.
- `nift`: B.Des is open to any stream; B.FTech is not.
- `cuet`: this is the route for many Arts and Humanities seats that have no test of their own:
  - BHU BA, and BHU BFA/BPA (CUET plus a practical test at BHU): https://admission.bhu.ac.in/en/faq
  - College of Art Delhi BFA (Delhi University: CUET plus a practical test, counted 50:50): https://www.du.ac.in/uploads/2026/06012026_BOI_UG_2026_27_compressed.pdf
  - Jamia's BA (Hons) Urdu, French and Spanish
  - Foreign-language and translation BAs at central universities (not individually verified)

## Gated out (checked, not added as exams)

| Candidate | Verdict | Reason | Source |
|---|---|---|---|
| IIMC | Exclude | PG only (needs a Bachelor's degree and CUET-PG) | https://www.iimc.gov.in/files/announcements/Admission-Notice-2026-27-Revised.pdf |
| Jamia AJK MCRC (Mass Communication) | Exclude | MA only. Jamia's UG media course, BA (Hons) Mass Media (Hindi), is inside the `jmi` entry | https://admission.jmi.ac.in/application/assets/pdfFile/notices/UniversityNotices/2026-27/University_Entrance_Test_Dates_2026_2027.pdf |
| XIC Mumbai | Exclude | XOET is for PG diplomas and needs graduation | https://www.xaviercomm.org/admissions/admissions.htm |
| FTII Pune | Exclude | MFA, a PG certificate and short courses only | https://www.ftii.ac.in/ |
| SRFTI Kolkata | Exclude | MFA only | https://srfti.ac.in/ |
| NSD | Exclude (unverified) | Believed to need graduation; the official PDF was unreadable | https://nsd.gov.in/delhi/wp-content/uploads/2026/03/nsd_admission_2026.pdf |
| LSAT-India | Drop | Discontinued from 2025 (news report) | https://www.pw.live/law/exams/lsat-india-2025-exam-discontinued |
| Jindal (JGLS) BA LLB | Note | Admits through LNAT-UK, not its own test. Late window 1 Dec 2026 - 28 Feb 2027 (LiveLaw report) | https://lawadmissions.jgu.edu.in/ |
| BHU BA / BFA / BPA | Note | CUET, plus a practical test for BFA and BPA | https://admission.bhu.ac.in/en/faq |
| College of Art Delhi BFA | Note | CUET plus a practical test, counted 50:50 | https://www.du.ac.in/uploads/2026/06012026_BOI_UG_2026_27_compressed.pdf |
| MSU Baroda BVA | Note | Has its own aptitude test, but the official page is outdated and gives no dates | https://msubaroda.ac.in/academics/FFA/Programs/190 |
| Krea University | Note | 2027 admissions are open (Rs 1,500 fee), but no official round or test dates were found | https://krea.edu.in/admission |

## Open questions / not verified

1. **Not researched at all.** The shared web-search budget ran out and the jobs/professional researcher could not be started. These are strong candidates for a follow-up:
   - ICSI **CSEET** (Company Secretary entrance, any stream)
   - ICMAI **CMA Foundation**
   - **Indian Navy Agniveer MR** (10th-level)
   - **Coast Guard Navik (Domestic Branch)** (10th-level)
   - Re-confirming Agniveervayu non-science eligibility
   - Manipal School of Communication
   - MICA (believed to be PG only)
   - Amity and other private media schools
   - Visva-Bharati Kala Bhavana
   - Jamia BFA: the 2026-27 JMI schedule lists its own BFA tests, but the BFA pattern and practical part were not read
2. **5-year LLB routes:** DU (believed CLAT) and BHU (believed CUET) are not verified. AMU's BA LLB own test (2026: 26 Apr) comes from Careers360 only; the official AMU guide was not opened. Jamia's BA LLB uses Jamia's own test, according to the 2026-27 JMI schedule (4 Jun 2026).
3. **`mhlaw5`:**
   - The 2027 test dates come from news reports of the official Marathi press release.
   - The 2027 registration window has not been announced.
   - The fee conflicts on Careers360: Rs 1,300/1,000 vs Rs 1,000/800.
4. **`lawcet`:**
   - The 2027 notices are not out, so all dates are estimates.
   - The AP official site gave no readable content, and the AP section split is assumed to match TS.
   - The number of TS 5-year seats conflicts: 2,880 vs 2,580.
5. **`klee`:**
   - The 2026 dates conflict: Careers360 says 10 Jun, the official portal says it opened 19 Jun.
   - The fee conflicts: Rs 950 vs Rs 900.
   - The pattern and the 3,120 seats come from Careers360 only.
6. **`slat`:**
   - The registration window comes from Careers360; the official site says only "applications closed".
   - The official homepage still has an old banner about results on 15 Jan 2026.
   - The official fee is Rs 2,550 per test plus Rs 1,000 per programme (checked 8 Dec 2026).
7. **`nlat`:** fees at campuses other than Mumbai are approximate, because the fee table in the PDF does not line up with the campus columns.
8. **`jmi`:**
   - The 2027-28 prospectus is not out, so all dates are estimates.
   - The test pattern (number of questions, marking) and the fees were not read.
9. **`amu`:**
   - All dates come from Careers360; the official guide could not be opened.
   - The 240 BA LLB seats, the negative marking and the BFA route are unverified.
10. **`set`:**
    - There is no 2027 notice yet. Forms are expected to open in mid-Dec 2026, as they did on 12 Dec 2025.
    - The SCMC fee conflicts: Rs 3.66 lakh vs Rs 14 lakh.
11. **`christ`:** the official 2027 page lists only Selection Process I. Sessions 2 and 3 are an assumption based on the 2026 cycle.
12. **`xet`:**
    - There is no 2027 notice yet.
    - A 2026 deadline-extension notice exists but was not read.
13. **`sxcmc`:** the required Class 12 stream is not stated.
14. **`ipucet`:**
    - The BJMC programme code and the test sections are unconfirmed, because the brochure table is misaligned.
    - The 2026 form window comes from a news report.
15. **`aaccet`:**
    - The eligibility, the fee (Rs 1,900/1,400) and the pattern (4 papers, 190 marks) come from Careers360 only.
    - It is not known whether Sir JJ School of Art still admits through AAC-CET.
16. **`flamefeat`:** for Cycle IV, the table on the official page says FEAT is on 4-7 May 2027, but a footnote on the same page says 16-18 Apr 2027.
17. **Careers figures:**
    - No verified placement or package figure was found for any of the 16 exams.
    - First-job salaries are given as "not found" or "approximate, not sourced"; no number was invented.
    - Fees are official only for Ashoka, FLAME, Azim Premji and NMIMS Mumbai.
    - Confidence is low or medium throughout.
