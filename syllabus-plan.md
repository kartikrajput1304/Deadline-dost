# Deadline Dost – syllabus plan

Researched 6 Dec 2026 from official bulletins and notices where they could be opened. **Nothing has been added to the app.**
This document is the plan: what to show for each exam, where the data comes from, and how it could be added later.

## Summary

| | Exams |
|---|---|
| Researched with an own syllabus | 52 |
| ↳ from official documents | 41 |
| ↳ from secondary sites only (official site blocked or not found) | 11 |
| Same syllabus as another exam (alias) | 4 |
| Varies by state / body (pointer only) | 6 |
| **Total** | **62** |

The full research (topics per subject, notes, sources) is in `exam-app/research/syllabus-A…D.json`.

## How to show it in the app (proposal)

1. **Data file `syllabus.js`** next to `data.js`: one short entry per exam, keyed by exam id:
   `{ year, status: "o"|"r", url, pattern, basis, subjects: [{ n, t }], note }`
   plus `{ alias: "neet", note }` for alias exams and `{ varies: true, note }` for state-level rows.
2. **Exam details pop-up:** a collapsible **"📚 Syllabus & exam pattern"** block under Dates, showing the pattern line, "Based on",
   subject → topics list, notes, an **Official syllabus / bulletin ↗** link, and the same Official / Reported label the dates use,
   with "Summary for the 2026/2027 cycle – always check the latest bulletin".
   Alias exams show one line and a button to open the parent exam (e.g. "Open NEET-UG syllabus").
3. **Offline:** add `syllabus.js` to the service worker's cache list and bump its version so installed apps download it.
4. **Size:** about 60–90 KB extra (the full research is ~87 KB; trimmed summaries would be smaller). Fine for a phone.
5. **Keeping it fresh:** re-check each exam when its new bulletin comes out (the same moment you add form dates).
   Show the cycle year so students can see if a summary is from last year.
6. **Later ideas:** "Download official syllabus PDF" buttons, a chapter checklist students can tick (saved on the phone),
   and Instagram posts "JEE Main 2027 syllabus in 1 slide".

## Link fixes found during research

These official links in the app's data are wrong or moved and should be fixed whatever you decide about syllabus:

| Exam | Link in app now | Working link |
|---|---|---|
| JIPMAT | exams.nta.ac.in/JIPMAT (404) | https://exams.nta.nic.in/jipmat/ |
| NIFT | exams.nta.ac.in/NIFT (404) | https://exams.nta.nic.in/niftee/ |
| NCHM JEE | exams.nta.ac.in/NCHM (404) | https://exams.nta.nic.in/nchm-jee/ |
| NCET | exams.nta.ac.in/NCET (404) | https://exams.nta.nic.in/ncet/ |
| Agniveervayu | agnipathvayu.cdac.in (does not load) | https://iafrecruitment.edcil.co.in |
| BITSAT | bitsadmission.com (redirects) | https://admissions.bits-pilani.ac.in |

## Exam-by-exam

### Engineering & Architecture

| Exam | Cycle | Source | Pattern | Subjects / sections | Official link |
|---|---|---|---|---|---|
| JEE Advanced | 2026 | Official | CBT · 2 compulsory papers × 3 h (Paper 1 & Paper 2), each with Physics, Chemistry, Maths · question count & marking scheme not pre-announced (given in exam instructions; negative marking for some questions) | Physics, Chemistry, Chemistry (organic), Mathematics | https://jeeadv.ac.in (not opened) |
| JEE Main (B.E./B.Tech) | 2027 | Official | CBT · 3 h · 75 Q (25 each in Maths, Physics, Chemistry: 20 MCQ Sec A + 5 numerical Sec B) · 300 marks · +4/−1 (MCQ and numerical) | Mathematics, Physics, Chemistry | https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024683680768.pdf |
| JEE Main Paper 2 (B.Arch/B.Plan) | 2027 | Official | 2A B.Arch: Maths + Aptitude CBT, Drawing on paper (A4) · 3 h · 77 Q · 400 marks / 2B B.Planning: all CBT · 3 h · 100 Q · 400 marks · +4/−1 (Drawing: 2 Q out of 100) · 2A + 2B together: 3 h 30 min | Mathematics (Part I), Aptitude Test (Part II), Drawing Test (Part III, B.Arch), Planning (Part III, B.Planning) | https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024683680768.pdf |
| BITSAT | 2026 | Official | CBT · 3 h · 130 MCQs (Physics 30, Chemistry 30, English 10, Logical Reasoning 20, Maths/Biology 40) + 12 optional extra Q if all 130 answered · +3/−1 | Physics, Chemistry, English Proficiency, Logical Reasoning, Mathematics, Biology (B.Pharm etc.) | https://admissions.bits-pilani.ac.in/FD/downloads/BITSAT-2026_Brochure.pdf |
| NATA | 2026 | Official | Part A offline drawing 90 min, 3 Q, 80 marks + Part B computer-based adaptive 90 min, 50 Q (42 MCQ + 8 NCQ), 120 marks · total 200 marks | Part A – Drawing & Composition, Part B – MCQ/NCQ | https://www.nata.in/assets/pdf/Final-NATA-BROCHURE-2026.pdf |
| MHT CET | 2027 | Official | CBT · 180 min (Phy+Chem 90 min, then Maths or Bio 90 min) · PCM 150 Q: P50+C50 @1, M50 @2 · PCB 200 Q: P50+C50+B100 @1 · 100 marks/paper · no negative marking | Physics, Chemistry, Mathematics, Biology | https://cetcell.mahacet.org/wp-content/uploads/2026/11/Cet_2027_28.pdf |
| WBJEE | 2026 | Official | OMR (offline) · Paper I Maths 2 h, Paper II Phy+Chem 2 h · Maths 75 Q/100, Phy 40 Q/50, Chem 40 Q/50 · Cat-1 +1/−¼, Cat-2 +2/−½, Cat-3 (multi-correct) +2, no negative, partial credit | Mathematics, Physics, Chemistry | https://cdnbbsr.s3waas.gov.in/s3d2a27e83d429f0dcae6b937cf440aeb1/uploads/2026/03/202603101506582412.pdf |
| KCET | 2027 | Official | Offline OMR (reported) · 3 papers of 60 MCQs each (Maths, Physics, Chemistry; Biology paper also listed in syllabus) · 80 min per paper · +1 per correct, no negative marking (reported) | Physics, Physics (XII), Chemistry, Chemistry (XII contd.), Mathematics, Mathematics (XII), Biology | https://cetonline.karnataka.gov.in/kea/ugcet2027 |
| AP EAPCET / TS EAPCET | 2026 | Official | CBT · 3 h (180 min) · 160 MCQs (E stream: Maths 80, Physics 40, Chemistry 40) · 1 mark each · no negative marking | Mathematics, Physics, Chemistry, Botany & Zoology (A&P stream) | https://eapcet.tgche.ac.in/TGEAPCET/Doc2026/Syllabus-E.pdf |
| Other state CETs | – | – | Varies | Each state CET publishes its own syllabus (usually that state's Class 11–12 PCM/PCB). | state sites |
| COMEDK UGET | 2026 | Official | CBT · 180 MCQs (Physics 60, Chemistry 60, Mathematics 60) · +1 each, max 180 · no negative marking · duration 3 h (reported; not stated on the official page) | Physics, Physics (XII), Chemistry, Chemistry (XII contd.), Mathematics, Mathematics (XII contd.) | https://www.comedk.org/about-uget-and-notification-2026 |
| VITEEE | 2027 | Official | CBT · 2 h · 100 MCQs (English only): Maths/Biology 40, Physics 25, Chemistry 25, Aptitude 5, English 5 · +4 / −1, 0 for unanswered · sectional timers (M/B 50, P 30, C 30, Eng+Apt 10 min) | Mathematics, Physics, Chemistry, Biology (for B-stream), Aptitude & English | https://viteee.vit.ac.in/ |
| MET (Manipal) | 2026 | Official | CBT (online) · 120 min · 60 Q: MCQ Maths 15, Phy 10, Chem 10, English 10 + NAT Maths 5, Phy 5, Chem 5 · max 240 · MCQ +4/−1; NAT +4, no negative | Mathematics, Physics, Chemistry, English | https://mahe-ci-edu-prod-media-ep-eha8cxagb0awagaa.a01.azurefd.net/app/uploads/btech_met_syllabus_2026_MIT_Manipal_de35fb91c9.pdf |
| SRMJEEE | 2027 | Official | Online test · 2 h 30 min · 130 Q: Physics 35, Chemistry 35, Maths/Biology 40, English & Aptitude 20 · 130 marks · no negative marking | Physics, Chemistry, Mathematics, Biology, English & Aptitude | https://webstor.srmist.edu.in/web_assets/downloads/2027/srmjeee-syllabus.pdf |
| Other private university exams | – | – | Varies | Each university publishes its own syllabus (usually Class 11–12 PCM + English/aptitude). | state sites |
| IMU CET | 2026 | Official | CBT · 3 h (11 AM–2 PM, single batch) · 200 MCQs · −0.25 per wrong answer · section split not given in prospectus | English, General Aptitude, Physics, Chemistry, Mathematics | https://www.imu.edu.in/imunew/uploads/files/admissions/2026/Prospectus_2026-27_19032026.pdf |

### Medical & Health

| Exam | Cycle | Source | Pattern | Subjects / sections | Official link |
|---|---|---|---|---|---|
| NEET-UG | 2026 | Official | Pen & paper (OMR) · 3 h (180 min) · 180 compulsory MCQs (Physics 45, Chemistry 45, Biology 90) · 720 marks · +4/−1 | Physics, Chemistry, Biology | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf |
| AIIMS B.Sc Nursing / Paramedical | 2026 | Official | CBT · B.Sc (Hons) Nursing: 1 paper, 2 h, 100 marks (Phy 30, Chem 30, Bio 30, GK 10) · B.Sc Allied & Health Care: 1.5 h, 30 Q each Phy, Chem + Bio or Maths · +1 / −1/3 | Physics, Chemistry, Biology, General Knowledge, Mathematics (Allied & Health Care, optional) | https://www.aiimsexams.ac.in/advertisement/69c7bcb19edaf0a2bc4ca013 |
| State nursing / paramedical tests | – | – | Varies | Set by each state body or university; usually Class 11–12 PCB + general knowledge. | state sites |
| Pharmacy (via state CETs) | – | – | Varies | Pharmacy admission uses the state CET (e.g. MHT CET PCB/PCM, AP/TS EAPCET); follow that exam's syllabus. | state sites |

### Science & Research

| Exam | Cycle | Source | Pattern | Subjects / sections | Official link |
|---|---|---|---|---|---|
| IAT (IISER Aptitude Test) | 2026 | Official | CBT · 180 min · 60 MCQs (15 each Biology, Chemistry, Mathematics, Physics) · +4 / −1, 0 unanswered · max 240 | Biology, Chemistry, Mathematics, Physics | https://www.iiseradmission.in/assets/pdfs/IISER_Aptitude_Test_Syllabus_2026.pdf |
| NEST | 2026 | Official | CBT · 3 h · 4 sections (Bio, Chem, Maths, Phy) × 20 MCQs, 60 marks each · +3 / −1, 0 unanswered · at least 3 sections must be attempted to be scored | Biology, Chemistry, Mathematics, Physics, Physics (XII) | https://www.nestexam.in/docs/26/NEST2026_Brochure_Syllabus_Updated_12Jan2026.pdf |
| ISI Admission Test | 2026 | Official | Written tests · UGA (multiple-choice) 10:30–12:30 + UGB (short-answer/descriptive) 14:00–16:00, 2 h each · no. of questions & marking not stated in syllabus/prospectus | Mathematics – Algebra, Mathematics – Geometry, Mathematics – Trigonometry, Mathematics – Calculus | https://admission.isical.ac.in/Syllabus/BStat-BMath-Syllabus-UGA-UGB-2026.pdf |
| CMI Entrance | 2026 | Official | Written exam · Part A 40 pts (short/objective answers, no negative marking; used for screening) + Part B 6 proof-style problems, 80 pts · duration not stated in the documents seen | Mathematics | https://www.cmi.ac.in/admissions/syllabus/ugmath-syllabus.pdf |
| CUET-UG | 2026 | Official | CBT · 60 min per test · 50 compulsory MCQs per test · up to 5 subjects (languages, domain, General Aptitude) · +5/−1 | Physics (322), Chemistry, Mathematics / Applied Maths, Biology, English (101), General Aptitude Test (501) | https://cuet.nta.nic.in/cuetug-2026-syllabus/ |

### Law, Design, Management & more

| Exam | Cycle | Source | Pattern | Subjects / sections | Official link |
|---|---|---|---|---|---|
| CLAT | 2027 | Official | 2 h · 120 MCQs × 1 mark · −0.25 per wrong answer · 5 passage-based sections (mode and per-section split not stated on syllabus page) | English Language, Current Affairs incl. General Knowledge, Legal Reasoning, Logical Reasoning, Quantitative Techniques | https://consortiumofnlus.ac.in/clat-2027/ug-syllabus.html |
| AILET | 2027 | Official | 120 min · 150 MCQs · 150 marks (English 50, Current Affairs & GK 30, Logical Reasoning 70) · −0.25 per wrong answer (mode not stated on page) | English Language, Current Affairs & General Knowledge, Logical Reasoning | https://nationallawuniversitydelhi.in/ballb/exam-details.html |
| IPMAT | 2026 | Official | Indore IPM AT: 3 sections × 40 min (QA-MCQ, QA-Short Answer, Verbal Ability-MCQ), 120 min total · +4 each · −1 per wrong (no negative in QA-SA) · fixed section order | Quantitative Ability (MCQ), Quantitative Ability (Short Answer), Verbal Ability (MCQ) | https://iimidr.ac.in/wp-content/uploads/2026/01/AdmissionProcedure_IPM-2026-31_-Domestic-Applicants.pdf |
| JIPMAT | 2026 | Official | CBT · 150 min · 100 MCQs (QA 33, DILR 33, VARC 34) · 400 marks · +4/−1 | Quantitative Aptitude, Data Interpretation & Logical Reasoning, Verbal Ability & Reading Comprehension | https://cdnbbsr.s3waas.gov.in/s388a839f2f6f1427879fc33ee4acf4f66/uploads/2026/04/20260416666062493.pdf |
| UCEED | 2027 | Official | 3 h · 300 marks · Part A CBT 2 h, 57 Q (14 NAT +4/0, 15 MSQ +4 partial/−1, 28 MCQ +3/−0.71) · Part B 1 h, 2 Q (sketching 50, design aptitude 50) drawn in answer booklet | Part A, Part B | https://www.uceed.iitb.ac.in/2027/question-paper.html |
| NID DAT | 2027 | Official | DAT Prelims: pen & paper, English, 20 Dec 2026, duration on admit card, question count & marks not published · DAT Mains: Studio Sensitivity Test + In-Person Sensitivity Test (details & weightage TBA) | DAT Prelims, DAT Mains | https://admissions.nid.edu/NIDA2027/download/BDES_IntegratedPathway_AdmissionsHandbook2027_28.pdf |
| NIFT Entrance | 2027 | Official | B.Des: GAT Sec-A CBT 120 min 100 Q + CAT pen-paper 180 min 3 Q / B.FTech: GAT Sec-A 120 min 100 Q + Sec-B 60 min 50 Q (CBT) · GAT +1/−0.25 · exam 10 Jan 2027 | GAT Section A (B.Des & B.FTech), GAT Section B (B.FTech only), Creative Ability Test (B.Des), Situation Test (B.Des shortlist) | https://nift.ac.in/sites/default/files/2026-10/Information%20Bulletin%20-NIFTEE%202027%20-16.10.2026.pdf |
| NCHM JEE | 2026 | Official | CBT · 120 min · 120 MCQs · +4/−1 | Numerical Ability & Analytical Aptitude, Reasoning & Logical Deduction, General Knowledge & Current Affairs, English Language, Aptitude for Service Sector | https://cdnbbsr.s3waas.gov.in/s388a839f2f6f1427879fc33ee4acf4f66/uploads/2025/12/20260102470139941.pdf |
| NCET (4-year ITEP) | 2026 | Official | CBT · 180 min · 181 MCQs, attempt 160 (2 languages 23/20 each, 3 domain subjects 28/25 each, General Test 28/25, Teaching Aptitude 23/20) · +4/−1 | Languages (2), Domain subjects (3), General Test, Teaching Aptitude | https://exams.nta.nic.in/ncet-2026-syllabus/ |
| ICAI CA Foundation | 2026 | Official | 4 papers × 100 marks · Papers 1-2 subjective, Papers 3-4 objective with −0.25 per wrong answer · pass 40% each paper + 50% aggregate in one sitting · held Jan/May/Sep | Paper 1: Accounting, Paper 2: Business Laws, Paper 3: Quantitative Aptitude, Paper 3 detail: Reasoning & Statistics, Paper 4: Business Economics | https://resource.cdn.icai.org/74845bos60515-foundation.pdf |
| IGRUA / pilot training | 2026 | Official | Online test (conducted via TCS) · one paper of 2 h · 10+2 standard · question count and marking not stated on page | General English, Mathematics, Physics, Reasoning | https://igrua.gov.in/selection-procedure |

### Defence officer entries

| Exam | Cycle | Source | Pattern | Subjects / sections | Official link |
|---|---|---|---|---|---|
| UPSC NDA & NA | 2027 | Official | Offline objective (OMR) · Maths 2.5 h 300 marks + GAT 2.5 h 600 marks · −1/3 of question's marks per wrong answer · no calculators | Mathematics (300), Mathematics, GAT Part A: English (200), GAT Part B: General Knowledge (400), GK detail | https://www.upsc.gov.in/uploads/2026/09/Notif-NDANA-I-27-Engl-02122027.pdf |
| Indian Navy 10+2 B.Tech Cadet Entry | – | – | Shortlisting on JEE Main (Paper 1) rank, then SSB interview. | Same as **JEE Main (B.E./B.Tech)** | https://www.joinindiannavy.gov.in |
| Army TES (10+2 Technical Entry) | – | – | Shortlisting on JEE Main (Paper 1) score, then SSB interview. | Same as **JEE Main (B.E./B.Tech)** | https://joinindianarmy.nic.in |
| AFMC MBBS | – | – | Selection via NEET-UG score, then AFMC screening and interview. | Same as **NEET-UG** | https://afmc.nic.in |
| Military Nursing Service B.Sc Nursing | – | – | Selection via NEET-UG score, then a general-ability test, interview and medical. | Same as **NEET-UG** | https://joinindianarmy.nic.in |

### Defence other ranks (Agnipath)

| Exam | Cycle | Source | Pattern | Subjects / sections | Official link |
|---|---|---|---|---|---|
| Agniveervayu (Air Force) | 2027 | Official | Online objective test, bilingual (except English) · Science 60 min; Other than Science 45 min; both 85 min · +1 correct, 0 unattempted, −0.25 wrong · marks normalised · must pass each paper | Physics, Mathematics, English, Reasoning & General Awareness (RAGA) | https://iafrecruitment.edcil.co.in/agniveervayu/pdffiles/Advt%20Agniveervayu%2002%20of%2027.pdf |
| Navy Agniveer SSR | 2027 | Official | Stage I INET: computer-based, 100 MCQs × 1 mark, 1 h, bilingual, 10+2 standard (English, Science, Maths, GA) · −0.25 per wrong · pass each section + aggregate | Science, Mathematics, English, General Awareness | https://www.joinindiannavy.gov.in/files/agniveers/SYLLABUS_AGNIVEERS_SSR.pdf |
| Army Agniveer (Technical) | 2027 | Reported | Online CEE (CBT, objective MCQ, 13 languages) · 50 Q in 1 h or 100 Q in 2 h depending on category · full marks correct, nil unattempted · normalised (officially stated) | General Knowledge, Mathematics, Physics, Chemistry | https://joinindianarmy.nic.in (not opened) |
| Army Agniveer (Clerk / Store Keeper) | 2027 | Reported | Online CEE (CBT, objective MCQ, 13 languages) · 50 Q in 1 h or 100 Q in 2 h depending on category · full marks correct, nil unattempted · typing test 30 wpm English during CEE (officially stated) | Part I: General Knowledge, Part I: General Science, Part I: Mathematics, Part I: Computer Science, Part II: General English | https://joinindianarmy.nic.in (not opened) |
| Army Agniveer (General Duty) | 2027 | Reported | Online CEE (CBT, objective MCQ, 13 languages) · 50 Q in 1 h or 100 Q in 2 h depending on category · full marks correct, nil unattempted · normalised (officially stated) | General Knowledge, General Science, Mathematics, Logical Reasoning | https://joinindianarmy.nic.in (not opened) |
| Coast Guard Navik (GD) | 2027 | Reported | Stage I CBE: 100 MCQs × 1 mark · 1 h · bilingual · no negative marking · pass 40 (UR/EWS/OBC), 35 (SC/ST) · normalised (officially stated) | Mathematics, Science / Physics, English, Reasoning, General Awareness | https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/advertisement_06102026.pdf |

### Central govt (SSC, Railways)

| Exam | Cycle | Source | Pattern | Subjects / sections | Official link |
|---|---|---|---|---|---|
| SSC CHSL (10+2 level) | 2026 | Official | Tier 1 CBT · 60 min · 100 Q · 200 marks · −0.5 / Tier 2 CBT · 2 h 15 min · Sec I 60 Q + Sec II 60 Q (3 marks each) + Computer 15 Q · −1 | English Language, General Intelligence / Reasoning, Quantitative Aptitude / Mathematical Abilities, General Awareness, Computer Knowledge (Tier 2, qualifying) | https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_chsl_2026.pdf |
| SSC Stenographer Gr. C & D | 2026 | Official | CBT · 2 h · 200 Q · 200 marks · −0.25 (GI&R 50, GA 50, English 100) | General Intelligence & Reasoning, General Awareness, English Language & Comprehension | https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_steno_2026.pdf |
| SSC GD Constable | 2026 | Official | CBT · 60 min · 80 Q · 160 marks (2 each) · −0.25 | General Intelligence & Reasoning (20 Q), General Knowledge & General Awareness (20 Q), Elementary Mathematics (20 Q), English / Hindi (20 Q) | https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_CTGD_2026.pdf |
| SSC MTS & Havaldar | 2025 | Official | CBT · 2 sessions × 45 min · 90 Q · 270 marks (3 each) · Session 1 no negative, Session 2 −1 | Numerical & Mathematical Ability (S1, 20 Q), Reasoning Ability & Problem Solving (S1, 20 Q), General Awareness (S2, 25 Q), English Language & Comprehension (S2, 25 Q) | https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_mts_2025.pdf |
| SSC Selection Post (12th level) | 2026 | Official | CBT · 60 min · 100 Q · 200 marks · −0.5 (4 parts × 25 Q) | General Intelligence, General Awareness, Quantitative Aptitude, English Language | https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_RHQ_2026_phase_xiv.pdf |
| Delhi Police Constable (Exe.) | 2025 | Reported | CBT · 90 min · 100 Q · 100 marks · −0.25 (GK 50, Reasoning 25, Numerical 15, Computer 10) | General Knowledge / Current Affairs (50 Q), Reasoning (25 Q), Numerical Ability (15 Q), Computer Fundamentals (10 Q) | https://ssc.gov.in (not opened) |
| RRB NTPC (Undergraduate) | 2026 | Reported | CBT 1 · 90 min · 100 Q · 100 marks · −1/3 / CBT 2 · 90 min · 120 Q · 120 marks · −1/3 | Mathematics (CBT1 30 / CBT2 35), General Intelligence & Reasoning (CBT1 30 / CBT2 35), General Awareness (CBT1 40 / CBT2 50) | https://www.rrbcdg.gov.in (not opened) |
| RRB Group D (Level 1) | 2026 | Reported | CBT · 90 min · 100 Q · 100 marks · −1/3 (Sci 25, Maths 25, Reasoning 30, GA 20) | Mathematics, General Intelligence & Reasoning, General Science, General Awareness & Current Affairs | https://www.rrbcdg.gov.in (not opened) |
| RRB ALP / Technician | 2026 | Reported | CBT 1 · 60 min · 75 Q · 75 marks · −1/3 / CBT 2 · 2 h 30 min · Part A 100 Q (90 min) + Part B 75 Q (60 min, qualifying 35%) · −1/3 | Mathematics, General Intelligence & Reasoning, General Science (CBT 1), Basic Science & Engineering (CBT 2 Part A), Trade paper (CBT 2 Part B) | https://www.rrbcdg.gov.in (not opened) |

### Police, paramilitary & state

| Exam | Cycle | Source | Pattern | Subjects / sections | Official link |
|---|---|---|---|---|---|
| CISF Constable / Fire | 2024 | Official | OMR/CBT · 120 min · 100 Q · 100 marks · no negative marking (4 parts × 25 Q) | General Intelligence & Reasoning, General Knowledge & Awareness, Elementary Mathematics, English / Hindi | https://cisfrectt.cisf.gov.in/file_open.php?fnm=Ma8bWODk-x8ObfQnehcgohQNwx0y1Fic6wfOUmFssWZeLRaR-nhbmIH7nriKvyJBEggsSzhSzOyxrk2yUuIIoshLU3AFcNuwDqpKr9-FU-A |
| CAPF Head Constable (Ministerial) | 2024 | Reported | CBT · 100 min · 100 Q · 100 marks (5 × 20) · negative marking not confirmed | Hindi / English Language, General Intelligence, Numerical Aptitude, Clerical Aptitude, Basic Computer Knowledge | https://rectt.bsf.gov.in (not opened) |
| BSF / ITBP HC Radio Operator & RM | 2025 | Reported | CBT · 2 h · 100 Q · 200 marks · −0.25 (Physics 40, Maths 20, Chemistry 20, English & GK 20) | Physics, Mathematics, Chemistry, English & General Awareness | https://rectt.bsf.gov.in (not opened) |
| State Police Constable | – | – | Varies | Each state police board publishes its own scheme (usually general studies, reasoning, maths, Hindi/English, plus physical tests). | state sites |
| State SSC / subordinate exams | – | – | Varies | Each state commission sets its own (e.g. UPSSSC PET, HSSC CET); check the state notification. | state sites |
| India Post GDS | 2026 | Reported | No written exam · system-generated merit list on Class 10 marks (percentage to 4 decimals) · DV | No exam | https://indiapost.gov.in/gdsonlineengagement |

## Things to double-check before publishing

- **JEE Advanced**: official content, but the link could not be opened. 2027 cycle (organised by IIT Delhi): jeeadv.ac.in syllabus & brochure pages say 'Coming soon' as of 6 Dec 2026. 2026 data read from official PDFs jeeadv.ac.in/documents/jee-advanced-2026-syllabus.pdf and IBEnglish_2026_1.pdf, which now 404 on the live site; re
- **Army Agniveer (Technical)**: secondary source only. joinindianarmy.nic.in is CAPTCHA-gated. Pattern from ARO Silchar RY2027 notice (Agnipath; reg 13 Feb-1 Apr 2026) via tripura.gov.in/sites/default/files/Recruitment_4.pdf; the notice does not mention negative marking. PW reports +4/−1, pass 80. Phase II: rally 
- **Army Agniveer (Clerk / Store Keeper)**: secondary source only. Same RY2027 ARO notice (tripura.gov.in mirror); JIA site CAPTCHA-gated. Typing test must be qualified for Phase II. Duration for this category reported variously (60/90 min); negative marking reported −1 but not in official notice. Phase II: rally PFT, medical
- **Army Agniveer (General Duty)**: secondary source only. RY2027 ARO notice via tripura.gov.in mirror; JIA site CAPTCHA-gated. PW reports 50 Q/100 marks, +2/−0.5, pass 35 (negative marking not in official notice). Phase II rally: 1.6 km run, pull-ups, 9 ft ditch, zig-zag balance; then medical. GD eligibility is Class
- **Coast Guard Navik (GD)**: secondary source only. Official ICG CGEPT 01/2027 & 02/2027 advert via SSC (apply 6-21 Oct 2026). New single 100-Q paper; syllabus 'on portal' (cgept.parikshasaarthi.in unreachable). Topics from 2025 two-section format (60+50 Q) via PW. Stage II: PFT, assessment test, medical; Stage
- **Delhi Police Constable (Exe.)**: secondary source only. Later stages: PE&MT by Delhi Police (male 1600 m in 6 min for ≤30 yrs + long/high jump; age-wise), DV, medical. Content is from the official SSC Notice of Constable (Executive) M&F in Delhi Police Exam 2025 (dated 22.09.2025, para 12), but read via a copy host
- **RRB NTPC (Undergraduate)**: secondary source only. Latest UG cycle reported as CEN 07/2026 (Oliveboard/PW/Aglasem); previous CEN 07/2025 (apps 28.10–04.12.2025, CBT-1 May–June 2026, CBT-2 Sept 2026) had the same CBT 1 (100 Q) / CBT 2 (120 Q) structure per aggregator search results. Section split per Oliveboard
- **RRB Group D (Level 1)**: secondary source only. CEN 09/2025 (Level 1, published 31.01.2026; CBT held Aug 2026). Later: PET (male carry 35 kg 100 m in 2 min + 1000 m in 4 min 15 s; female 20 kg + 1000 m in 5 min 40 s), DV, medical. Section split & PET from Adda247, which does not cite CEN 09/2025 and says de
- **RRB ALP / Technician**: secondary source only. CEN 01/2026 (ALP, 11,127 posts; apps from 15.05.2026). CBT 1 screening only; merit via CBT 2 Part A (if Part B ≥35%) and CBAT (computer-based aptitude test, T-score ≥42 per battery, no negative marking), then DV & medical (A-1). Technician has a separate CEN –
- **CAPF Head Constable (Ministerial)**: secondary source only. Latest cycle found: CAPF HC (Ministerial) & ASI (Steno) 2024 conducted by BSF for all CAPFs/AR (1,526 posts; apps 09.06–08.07.2024); CBT reportedly from Sept 2026. Stages: PST/PET (male 1.6 km in 6:30, female 800 m in 4:45), CBT, qualifying typing test (HCM 35
- **BSF / ITBP HC Radio Operator & RM**: secondary source only. BSF HC (RO/RM) 2025: 1,121 posts (RO 910, RM 211); apps 24.08–23.09.2025. Stages: PST/PET (male 1.6 km in 6:30, long & high jump), CBT (reported 02.11.2026), DV, dictation & paragraph reading for RO, medical. Adda247 has internal inconsistencies (dictation mar
- **India Post GDS**: secondary source only. Confirmed: Notification No. 17-12/2026-GDS dated 20.08.2026, GDS Online Engagement Schedule-II July-2026 (para 8 Selection Criteria); age 18–40. The official portal page loaded (lists Schedule-II, List-I of shortlisted candidates published) but the notificatio

Exams marked 2026 still use last year's bulletin because the 2027 one is not out yet; update them when it is.
