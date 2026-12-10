# What a Class 12 student needs, and what Deadline Dost could add

Researched 9 Dec 2026. Sources are listed at the end. Where sources disagreed or were only coaching or aggregator blogs, this says so: check the official notice before you put a figure on the site.

Already on the site: dates for 87 exams marked Official / Reported / Expected, Follow and reminders, a calendar with .ics export, per-exam checklist, careers and pay, past cut-offs, syllabus, the Boards tab (11 subjects), past papers for 10 exams, Ask Dost (English and Hindi, with the Tele-MANAS 14416 safety reply), install and offline use.

---

## Part 1: Everything a Class 12 student needs

### A. Before and during Class 12
1. Board exam timetable, syllabus, sample papers, past papers and marking scheme.
2. A study plan that balances board exams and entrance exams.
3. Practice: chapter-wise questions, mock tests, past entrance papers with answers.
4. Knowing which chapters carry the most marks (topic weightage).
5. Practical and project deadlines, and internal assessment.
6. Help with stress, sleep and pressure. The 2025–26 IC3 / CISCE pulse report found anxiety rises sharply by Class 12. Exam and admission anxiety also came up in the 2022 NCERT survey.

### B. Choosing what to do next
7. Which streams and courses exist after 12th: Science (PCM / PCB), Commerce, Arts, plus design, law, defence, government jobs.
8. Which exams lead to which courses and colleges.
9. Eligibility for each exam: subjects, minimum marks, age limits, number of attempts.
10. Careers, pay and the job outlook for each path.

### C. Applying for exams
11. Form open and close dates, fee, correction window, admit card, exam date, answer key, result.
12. Photo and signature specs (size, format, background). This is the most common reason forms get rejected or need a correction request. One report says photo and signature made up about 31% of JEE Main 2026 correction requests (aggregator source, unverified).
13. The same details on every form: Aadhaar name and date of birth matching the Class 10 certificate, category, and exam city choice.
14. Fee payment, and saving the confirmation page.

### D. Documents, needed at counselling and admission
15. Class 10 and Class 12 marksheets and certificates (from DigiLocker; CBSE now issues them there and they are linked to the APAAR ID).
16. Transfer or leaving certificate, and a migration certificate if moving to another board or state.
17. Category certificate (SC / ST / OBC-NCL / EWS) in the central or state format, plus caste validity where the state needs it.
18. Domicile certificate for state-quota seats.
19. Income certificate (needed for scholarships, fee waivers and EWS).
20. A gap certificate if there was a gap year.
21. PwD certificate, if applicable.
22. Passport-size photos, admit card and scorecard.
Category, domicile and income certificates can take weeks to get, so students need to start early.

### E. After results: counselling and seats
23. A rank or score predictor, and a "which colleges could I get" tool based on past closing ranks.
24. The counselling calendar: JoSAA / CSAB, MCC (NEET AIQ), state counselling, CUET university portals, round dates, and the deadlines to report.
25. Help with choice filling: how many choices, what order, and what float, slide and freeze mean.
26. Seat acceptance fee, refund rules, withdrawal deadlines.
27. College comparison: fees, NIRF rank, placements, location, hostel.

### F. Money
28. Scholarships:
   - PM-USP / Central Sector Scheme: above the 80th percentile of the student's board and stream, applied for on the National Scholarship Portal.
   - INSPIRE-SHE: top 1% of the board or a top JEE / NEET rank, for B.Sc / BS / Int. M.Sc in natural sciences, in the same year as passing Class 12, with no gap year allowed.
   - State and minority scholarships.
29. Education loans: PM-Vidyalaxmi gives collateral-free, guarantor-free loans for merit admission to listed institutions, with interest help below an income limit. The limit and loan cap differ between sources, so check the official guidelines.
30. Total cost: fees plus hostel plus coaching.

### G. Moving and starting college
31. Hostel or PG, travel, settling in a new city.
32. Bank account, and a phone number linked to Aadhaar for OTPs.

### H. Wellbeing
33. Someone to talk to: Tele-MANAS 14416 (free, 24×7). NTA promoted it before NEET 2026.
34. A Plan B, so a single exam doesn't feel like everything.

---

## Part 2: Feature ideas for Deadline Dost

Ranked by **value to students ÷ effort**, with no new dependencies unless noted. Each one fits the site's no-login, no-ads, official-sources-first approach.

### Do first (small effort, big help)
| # | Feature | Why | Effort |
|---|---|---|---|
| 1 | **Photo and signature checker**: the student picks their photo, and the site checks its size in KB, pixel dimensions and format against the exam's rules, then offers a correctly sized copy, all inside the browser with nothing uploaded | The most common reason forms are rejected (§C12). Nothing leaves the phone | Medium: canvas resize; per-exam specs to collect from official notices |
| 2 | **Documents checklist with lead times**: Class 10/12 marksheets, TC, category, domicile, income, gap and PwD certificates, each with "where to get it" and "takes about X weeks", plus a tick-off list saved on the device | Students find missing certificates only at counselling (§D) | Small: static content plus localStorage |
| 3 | **Scholarship finder**: 5 questions (board percentile, stream, course, family income, category, state), then matching central schemes with official links and dates | Money is a top worry, and PM-USP and INSPIRE-SHE have clear rules (§F28) | Small to medium: start with about 5 central schemes |
| 4 | **"After result" counselling timeline**: per exam, show counselling body, rounds, reporting deadlines, and what float, slide and freeze mean | The site stops at the exam date, but the most confusing part comes after it (§E24–26) | Small: same data shape as the exam dates |
| 5 | **Form-filling mistakes card** on every exam sheet: name and date of birth must match the Class 10 certificate, category format, city choice, save the payment page, and when the correction window opens | §C13 | Small |

### Next (medium effort)
| # | Feature | Why | Effort |
|---|---|---|---|
| 6 | **College predictor from past closing ranks**: enter rank, category and home state, see a list of possible institutes from official JoSAA / MCC round-wise closing ranks | Students currently pay for this or put up with ad-heavy aggregator sites (§E23) | Medium to large: data extraction from official seat-allotment PDFs; label it "estimate from past data" |
| 7 | **Board plus entrance study planner**: pick followed exams, and the site builds a week-by-week plan from today to each exam date using syllabus and topic weightage already on the site | §A2/A4; uses data the site already has | Medium |
| 8 | **Past-paper practice mode**: questions from the 10 extracted exams, filtered by chapter and topic, with the official answer where a key exists | §A3; the papers are already extracted | Medium |
| 9 | **Eligibility filter: "Which exams can I take?"**: enter stream, subjects, marks and age, and see only the exams the student is eligible for | §B9; the eligibility data already exists per exam | Small to medium |
| 10 | **Total cost calculator** per course path: fees, hostel and coaching, with a loan and scholarship offset | §F30 | Medium |
| 11 | **Hindi version of the whole site** (Ask Dost is already bilingual) | Reach beyond English-medium students | Medium: translation of UI strings; dates stay the same |

### Later or careful
| # | Feature | Note |
|---|---|---|
| 12 | WhatsApp or Telegram channel for date alerts | Students use these more than push notifications; it needs someone to run it. **Draft messages need human approval** |
| 13 | Calm-down corner: breathing timer, sleep tips, Tele-MANAS button, "Plan B paths" from each exam | Wellbeing is a real need (§H); avoid anything that looks like medical advice. **Needs review** |
| 14 | Parent view: simple shareable summary of followed exams and next deadlines | Parents often handle fees and documents |
| 15 | College compare: fees, NIRF and official placement report links | NIRF data is public; keep to official numbers only |

---

## Suggested first batch
1, 2, 4 and 5 are mostly content plus small UI, with no server and no new dependencies. 3 is next, starting with 5 central schemes. Together they cover the questions students have before the form, at counselling and about money. Before any of these goes live, every figure must come from an official notice, following the site's Official / Reported / Expected rule.

---

## Sources
- [NCERT mental health survey: board exam and admission anxiety (Careers360)](https://news.careers360.com/ncert-mental-health-class-6-12-board-exam-admission-anxiety-education-ministry-manodarpan/amp)
- [59% of Class 12 students report low satisfaction with school life (Education Post)](https://educationpost.in/news/education/59-of-class-12-students-report-low-satisfaction-with-school-life)
- [IC3 2025 student mental health report (CollegeSearch)](https://www.collegesearch.in/news/indian-student-mental-health-crisis-ic3-report-2025)
- [DU college: documents required at registration](https://www.bcas.du.ac.in/uploads/admissions/documents-required/Document-Required-at-the-time-of-registration.pdf)
- [Documents for counselling (findurcollege)](https://findurcollege.com/documents-for-counselling)
- [MHT CET CAP documents checklist (Collegedunia)](https://collegedunia.com/articles/e-452-mht-cet-2026-cap-counselling-documents-required-full-checklist)
- [JoSAA documents list (CollegeDekho)](https://www.collegedekho.com/articles/josaa-documents-list-verification-submission/)
- [Official CSSS guidelines PDF](https://scholarships.gov.in/public/schemeGuidelines/CSSS_GUIDLINES_06022024.pdf) · [CSSS FAQ](https://Scholarships.Gov.In/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf) · [myScheme CSSS](https://myscheme.gov.in/schemes/csss-cus)
- [INSPIRE-SHE on myScheme](https://myscheme.gov.in/schemes/inspire-she) · [INSPIRE eligibility (Careers360)](https://school.careers360.com/articles/inspire-scholarship-eligibility) · [Vikaspedia INSPIRE](https://vikaspedia.in/schemesall/schemes-for-students/scholarship/inspire-scholarship-for-higher-education)
- [PM-Vidyalaxmi guidelines (education.gov.in)](https://education.gov.in/sites/upload_files/mhrd/files/document-reports/PM_Vidyalaxmi_Scheme_Guidelines.pdf) · [PIB 2026 note](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jul/doc2026729936401.pdf) · [myScheme PMVS](https://www.myscheme.gov.in/schemes/pmvs)
- [CBSE DigiLocker and APAAR (Careers360)](https://news.careers360.com/cbse-class-10-result-2026-soon-steps-create-digilocker-account-apaar-id-download-marksheet-otp-sms-login-details-digiresult-app)
- [NEET UG choice filling explained (Careers360)](https://news.careers360.com/neet-ug-2026-counselling-choice-filling-process-explained-mbbs-bds-ayush-nursing-govt-private-medical-colleges-admissions) · [AIQ choice filling guide](https://neet2seat.com/guides/all-india-quota/aiq-choice-filling)
- [Careers360 college predictor](https://www.careers360.com/college-predictor) · [Compare colleges](https://www.careers360.com/compare-colleges) · [College search engines reviewed](https://gauravtiwari.org/best-college-search-engines-directories-india/) · [CollegeDekho course selection](https://www.collegedekho.com/articles/college-and-course-selection-made-easy)
- [SATHEE app (Play Store)](https://play.google.com/store/apps/details?id=com.sathee_app) · [TopAll app](https://apps.apple.com/us/app/-/id6747238960)
- [JEE Main 2026 registration mistakes (Collegedunia)](https://collegedunia.com/articles/e-301-top-5-jee-main-2026-registration-mistakes) · [SSC photo and signature advisory (Careers360)](https://news.careers360.com/ssc-issues-advisory-for-photo-and-signature-uploading-while-applying-for-different-vacancies/amp) · [JEE Main photo guidelines (PW)](https://www.pw.live/exams/jee/jee-mains-2025-photo-and-signature-guidelines)
- [NTA promotes Tele-MANAS before NEET (Organiser)](https://organiser.org/2026/04/27/350734/bharat/ahead-of-neet-nta-promotes-tele-manas-helpline-issues-mental-health-advisory-no-exam-is-more-important-than-life/) · [Tele-MANAS exam calls (Deccan Chronicle)](https://www.deccanchronicle.com/southern-states/telangana/tele-manas-steps-in-to-guide-students-through-exams-1932545) · [Kota coaching support measures (Careers360)](https://news.careers360.com/coaching-in-kota-students-fight-homesickness-stress-amid-cut-throat-competition-measures-taken-by-authorities/amp)

---

## Part 3: 100 student needs, and what the site could do for each

Key: **Have** = already on the site · **S / M / L** = small / medium / large effort · ⚠ = needs human review (money, health, or law) before it goes live. All figures must come from official notices.

### 1. Board exams (Class 12)
| # | Student need | Feature idea | Status |
|---|---|---|---|
| 1 | Board date sheet | Board exam dates in the calendar, with Follow | M |
| 2 | Syllabus per subject | Boards tab syllabus | Have |
| 3 | Chapter weightage (marks per unit) | Weightage bar per subject | Have / S |
| 4 | Sample papers and marking scheme | Links to official sample papers for each subject | S |
| 5 | Past board papers | Board past-paper list with official links | M |
| 6 | Practical and project deadlines | Personal "school deadlines" list the student adds themself (saved on device) | S |
| 7 | Practical file and viva tips | Short per-subject practical guide | S |
| 8 | Internal assessment rules | One-screen explainer per board | S |
| 9 | Admit card from school | Reminder: "collect admit card" before the first exam | S |
| 10 | Exam-day rules (what to carry, timing) | Exam-day checklist card | S |
| 11 | Result date and where to check | Result date in the calendar, plus official result and DigiLocker links | S |
| 12 | Marksheet download | DigiLocker / APAAR how-to | S |
| 13 | Verification of marks, photocopy, re-evaluation | Post-result timeline: apply windows, fees and steps | S |
| 14 | Compartment or supplementary exam | "Failed a subject?" guide: the route for each board | S |
| 15 | Improvement exam | Improvement rules per board, and when it helps admission | S |
| 16 | Changing to NIOS or repeating Class 12 | Plan B explainer with eligibility limits | S ⚠ |
| 17 | State board students (not CBSE) | State board pages: dates, results, links | L |
| 18 | ISC / CISCE students | CISCE pages | M |

### 2. Study and preparation
| # | Student need | Feature idea | Status |
|---|---|---|---|
| 19 | A plan that balances boards and entrance exams | Week-by-week planner up to each followed exam | M |
| 20 | Daily target | "Today" card: 3 chapters to do, from the planner | M |
| 21 | Overlap between board and entrance syllabus | Syllabus overlap view (NCERT chapter vs JEE / NEET / CUET) | M |
| 22 | Past entrance papers | Past papers for 10 exams | Have |
| 23 | Topic-wise practice | Filter past questions by chapter | M |
| 24 | Most-asked topics | Topic frequency chart from extracted papers | M |
| 25 | Mock tests with timer | Timed practice from past papers (official keys only) | L |
| 26 | Marking scheme and negative marks | Shown on each exam page | Have / S |
| 27 | Revision before the exam | Last-30-days revision checklist per exam | S |
| 28 | Formula sheets | Self-written NCERT-based formula pages (nothing copied from books) | M |
| 29 | Tracking progress | Chapter tick-off with % done, saved on device | S |
| 30 | Study streak and motivation | Gentle streak counter (no shaming) | S |
| 31 | Focus timer | Built-in Pomodoro timer | S |
| 32 | Free official resources | Links: NCERT, SWAYAM, NTA, DIKSHA, SATHEE | S |
| 33 | Doubts | Ask Dost (exam info), and later a study-doubt mode | Have / L |
| 34 | Offline use | Installable PWA, works offline | Have |

### 3. Choosing a path
| # | Student need | Feature idea | Status |
|---|---|---|---|
| 35 | What courses exist after 12th | Course explorer by stream | M |
| 36 | Which exam leads where | Exam → courses → colleges map | M |
| 37 | Science, Commerce, Arts coverage | All three streams | Have |
| 38 | "Which exams can I take?" | Eligibility filter: stream, subjects, marks, age | S |
| 39 | Careers and pay | Careers tab | Have |
| 40 | Real job outlook | Official sources only (PLFS, govt pay scales) | Have / M |
| 41 | Interest or aptitude quiz | Short quiz, then suggested paths (labelled "a starting point") | M ⚠ |
| 42 | Lesser-known options (design, law, hotel management, aviation) | "Paths you may not know" list | S |
| 43 | Government job route after 12th | Govt exams list | Have |
| 44 | Defence route | NDA / Agniveer / TES pages | Have |
| 45 | Integrated courses (BS-MS, 5-year law, IPM) | Tag and filter "integrated" | S |
| 46 | Distance or online degrees | IGNOU / SWAYAM explainer | S |
| 47 | Skill and diploma courses | ITI / polytechnic / NSDC links | M |
| 48 | Study abroad basics | Abroad explainer: SAT, IELTS / TOEFL, passport, funds | M |
| 49 | Gap or drop year decision | Drop-year pros and cons, plus attempt limits per exam | S ⚠ |
| 50 | Plan B for every exam | "If not this, then…" on each exam page | S |

### 4. Applying for exams
| # | Student need | Feature idea | Status |
|---|---|---|---|
| 51 | Form open and close dates | Dates marked Official / Reported / Expected | Have |
| 52 | Reminders | Follow plus alerts plus .ics | Have |
| 53 | Correction window dates | Add as a dated event | S |
| 54 | Admit card date | Add as a dated event | S |
| 55 | Answer key and objection window | Add as a dated event | S |
| 56 | Result date | Add as a dated event | S |
| 57 | Application fee by category | Fee table per exam | Have / S |
| 58 | Photo and signature specs | Photo and signature checker and resizer (on device) | M |
| 59 | Documents to upload | Per-exam upload list | S |
| 60 | Common form mistakes | Mistakes card on each exam | S |
| 61 | Name and date of birth matching across documents | Name-match checklist (Class 10 certificate, Aadhaar) | S |
| 62 | Category certificate format (central vs state) | Explainer per exam | S |
| 63 | Choosing an exam city | Tip card | S |
| 64 | Saving the confirmation page | "Save your proof" reminder | S |
| 65 | Clashing exam dates | Clash warning when two followed exams share a date | S |
| 66 | Total fee for all followed exams | Fee total on My exams | S |
| 67 | Official mock tests | Links to the exam body's own mock tests | S |

### 5. Documents
| # | Student need | Feature idea | Status |
|---|---|---|---|
| 68 | Full list of documents for admission | Documents checklist with tick-off | S |
| 69 | How long each certificate takes | Lead time per document | S |
| 70 | Where to get each certificate | State e-district / service portal links | M |
| 71 | Caste / OBC-NCL / EWS validity period | Validity reminder | S |
| 72 | Domicile for state quota | Explainer | S |
| 73 | Income certificate | Explainer plus link | S |
| 74 | Migration and transfer certificates | Explainer | S |
| 75 | Gap certificate | Explainer | S |
| 76 | PwD certificate (UDID) | Explainer plus link | S |
| 77 | DigiLocker and APAAR | How-to card | S |

### 6. Counselling and admission
| # | Student need | Feature idea | Status |
|---|---|---|---|
| 78 | Counselling calendar | JoSAA / CSAB / MCC / state / CUET rounds as dated events | M |
| 79 | Past cut-offs | Cut-offs | Have |
| 80 | "Which colleges could I get?" | Predictor from official past closing ranks (labelled estimate) | L |
| 81 | Choice-filling help | Explainer: order, float, slide, freeze, no gaps | S |
| 82 | Seat acceptance fee and refunds | Per-counselling explainer | S ⚠ |
| 83 | Reporting to the college | Reporting checklist | S |
| 84 | College comparison | Compare: NIRF, fees, official placement report links | M |
| 85 | Fake colleges and agents | "Check UGC / AICTE / NMC approval" card with official lists | S |
| 86 | Management quota warnings | Honest explainer | S ⚠ |

### 7. Money
| # | Student need | Feature idea | Status |
|---|---|---|---|
| 87 | Scholarships | Scholarship finder (central first, then states) | M ⚠ |
| 88 | Scholarship deadlines | Scholarship dates in the calendar, with Follow | M |
| 89 | Education loans | PM-Vidyalaxmi explainer plus official link | S ⚠ |
| 90 | Total cost of a course | Cost calculator: fees, hostel, coaching | M ⚠ |
| 91 | Fee waivers by family income | Per-institute waiver notes from official pages | M ⚠ |
| 92 | Free coaching options | Govt free coaching list (e.g. SATHEE, state schemes) | S |

### 8. Life, wellbeing and moving
| # | Student need | Feature idea | Status |
|---|---|---|---|
| 93 | Stress and anxiety support | Tele-MANAS 14416 in Ask Dost | Have |
| 94 | A calm space | Breathing timer, sleep tips, one-tap helpline | S ⚠ |
| 95 | Talking to parents about choices | Parent summary to share (followed exams, dates, costs) | S |
| 96 | Hostel / PG and city info | "Moving to college" checklist | S |
| 97 | Bank account and Aadhaar-linked phone | Pre-admission life checklist | S |
| 98 | Hindi | Ask Dost in Hindi | Have |
| 99 | More languages | Whole site in Hindi, then regional languages | M / L |
| 100 | Trusting the information | Official link and "last checked" date on every fact, plus a "report a wrong date" button | Have / S |

### Count
- **Already on the site (fully or partly):** 18.
- **Small effort:** 56. Mostly explainers, dated events and checklists, with no server and no new dependencies.
- **Medium / large:** 26. The big ones are the college predictor, timed mock tests, state board pages, and translation.
- **Needs human review (⚠):** 10, covering money, health or legal claims.

### Sources added for Part 3
- [CBSE re-evaluation and verification](https://www.cbse.gov.in/cbsenew/rchk/rchk.html) · [CBSE guidance for students and parents, 21 Jun 2026](https://www.cbse.gov.in/cbsenew/documents/GUIDANCE_STUDENTS_PARENTS_21062026.pdf)
- [CBSE improvement exam 2026 (Careers360)](https://school.careers360.com/boards/cbse/cbse-improvement-exam-2026) · [Who can appear for the second board exam (PW)](https://www.pw.live/news/who-can-appear-for-cbse-second-board-exam)
- [NIOS Class 12 after failing CBSE / state board (Careers360)](https://school.careers360.com/boards/nios/am-i-eligibility-nios-class-12-after-failing-cbse-state-board) · [Options after a low Class 12 score (Careers360)](https://school.careers360.com/articles/career-options-after-low-score-in-class-12) · [Repeating Class 12 in 2026 (Career Plan B)](https://www.careerplanb.co/can-you-repeat-class-12-in-2026-rules-options-what-to-do-next/)
- [Study abroad after 12th (IDP)](https://www.idp.com/india/blog/study-abroad-after-12th-guide) · [Entrance exams to study abroad (Careers360)](https://studyabroad.careers360.com/articles/entrance-exams-to-study-abroad)
