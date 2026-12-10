# Facts file: sources and gaps (checked 2026-12-09)

File: `exam-app/pwa/mods/facts-data.js`, which sets `self.DD_FACTS[examId]`. The groups are `fee`, `photo`, `marking`, `elig` and `mock`, and every leaf is a `{v, st, src, ck}` fact.

How to read the status:
- **`st:"o"`**: we opened the official URL in `src` ourselves and read the figure there, in a 2026-27 (current-cycle) document.
- **`st:"r"`**: we read the figure on an official URL, but the document is **last cycle's** notice. The group's `note`/`text` fact says "2026 notice".
- **`st:"e"` with `v:null`**: the figure is not on file. Either the notice does not state it, the current notice is not out, or the official site could not be opened. The reasons are given per exam below.
- **A null numeric leaf does not mean "no limit".** For example, "no upper age limit" is written in `elig.text` and `ageMax` stays null. UI code should show the `text`/`note` fact next to any null numbers.
- Fees are in rupees for one paper, one session or one programme, at centres in India, as each notice states. Negative marks are stored as negative numbers.
- Sources: only exam-body sites. `cdnbbsr.s3waas.gov.in` is the Government of India (S3WaaS) CDN that NTA uses for its bulletin PDFs, linked from NTA's own sites. It is not on the brief's source list, but it is a `*.gov.in` domain and is allowed by the contract. No aggregator or coaching sites were used.
- Access limits this cycle: `jeemain.nta.nic.in` and `upsc.gov.in` returned **HTTP 403** to the automated fetch, so those sites could not be opened. NTA PDFs were reached through `nta.ac.in` and the S3WaaS CDN.

Counts below are per exam, out of 30 leaves: o = official current cycle, r = last cycle, null = not on file.

## jeemain: 21 o / 0 r / 9 null
- Source: JEE (Main) 2027 Information Bulletin, https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf. Also the public notice of 24.10.2026, https://nta.ac.in/Download/Notice/Notice_20261024220013.pdf.
- Filled:
  - Fees: Paper 1, India: Gen ₹1000, OBC and EWS ₹900, SC/ST/PwD ₹500, female ₹800. Female SC/ST/PwD and third gender pay ₹500, as given in the note.
  - Photo: 10–200 kB, JPG, white background.
  - Signature: 10–100 kB.
  - Marking: +4/−1/0.
  - Eligibility text: no age limit; Class 12 passed in 2025 or 2026, or appearing in 2027.
  - Mock: https://nta.ac.in/Quiz (NTA Test Practice Centre; JEE-Main is in its list).
- Null:
  - Photo and signature pixel sizes: the bulletin gives none.
  - `elig` stream, minPct, ageMin, ageMax and attempts: the bulletin sets no subject or percentage rule to *sit* the exam, and no age limit. The 75% Class 12 rule is a JoSAA/NIT admission rule, not an entry rule, so it is left out of `minPct` on purpose.

## neet: 1 o / 21 r / 8 null
- Source: NEET (UG) **2026** Information Bulletin, https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf. The NEET (UG) 2027 bulletin is not out (NEET bulletins come out around February).
- Filled (r):
  - Fees: Gen ₹1700, EWS and OBC ₹1600, SC/ST/PwD ₹1000.
  - Photo: 10–200 kB, JPG, white background.
  - Signature: 10–100 kB.
  - Marking: +4/−1/0.
  - Eligibility: PCB with English; minimum age 17 by 31 December; no upper age limit; qualifying percentiles.
- Filled (o): mock https://nta.ac.in/Quiz (NEET is in its list).
- Null:
  - female: the notice has no separate fee for girls.
  - Pixel sizes: none given.
  - minPct: the bulletin's qualifying-exam percentage rule was not read clearly enough to record.
  - ageMax: no upper age limit.
  - attempts: no limit stated.

## cuet (CUET UG): 1 o / 20 r / 9 null
- Source: CUET (UG) **2026** Information Bulletin, https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf. The 2027 bulletin is not out.
- Filled (r):
  - Fees, up to 3 subjects: Gen ₹1000, OBC and EWS ₹900, SC/ST/PwD/third gender ₹800. The per-extra-subject fees are in the note.
  - Photo: 10–200 kB, white background.
  - Signature: 10–**50** kB.
  - Marking: +5/−1/0.
  - Eligibility: any stream; no age limit.
- Filled (o): mock https://nta.ac.in/Quiz.
- Null: female (no separate fee), pixel sizes, minPct, age and attempts (none set by NTA).

## nda: 0 o / 0 r / 30 null
- The NDA & NA (I) 2027 notice (No. 03/2027, dated 2 Dec 2026) exists: https://www.upsc.gov.in/uploads/2026/09/Notif-NDANA-I-27-Engl-02122027.pdf. However, **upsc.gov.in returned HTTP 403** for the notice, the 2026 notice and the exam page, and upsconline.nic.in showed only a title. Nothing was read, so every leaf is null, and `src` points to the notice.
- Needs a person to open the PDF and copy the figures: fee (usually General/OBC only; SC/ST, girls and JCO/NCO/OR wards exempt), photo and signature specs, marking (the notice uses fractions, such as −1/3 of the marks per question), and age/eligibility.

## clat: 11 o / 0 r / 19 null
- Sources: CLAT 2027 UG instructions, https://consortiumofnlus.ac.in/clat-2027/ug-instructions.html. NLSIU's CLAT 2027 brochure (AY 2027-28), https://consortiumofnlus.ac.in/clat-2027/nlus/brochure/NLSIU.pdf.
- Filled:
  - Fees: ₹4000 Gen/OBC, ₹3500 SC/ST/BPL/PwD.
  - Photo background: plain. Photo note: front-facing passport photo; no size given.
  - Eligibility: minPct 45 (40 for SC/ST, in the text); any stream; no upper age limit.
- Null:
  - ews: EWS is not named in the fee line.
  - female: no separate fee.
  - Photo and signature file and pixel sizes: not stated on the page.
  - Marking: the CLAT 2027 marking scheme was not found on the Consortium pages opened. The exam was held on 6 Dec 2026.
  - mock: the Consortium sells past papers but gives no free mock URL.

## jeeadv: 3 o / 0 r / 27 null
- Source: https://jeeadv.ac.in/eligibility.html (2027). Also the press release, https://jeeadv.ac.in/documents/JEEAdv2027PressRelease.pdf (exam on 23 May 2027).
- Filled:
  - Stream: PCM.
  - Attempts: 2 (in 2 consecutive years).
  - Eligibility text: top 2,50,000 in JEE Main; born on or after 1 Oct 2002 (1997 for SC/ST/PwD); Class 12 first taken in 2026 or 2027.
- Null:
  - Fee, photo and marking: the 2027 information brochure is not out. The FAQ page says "will be updated shortly". The 2025 brochure URL returns 404, and no 2026 brochure PDF was found on jeeadv.ac.in.
  - ageMin and ageMax: the age rule is a birth-date cut-off, so it is given in the text.
  - mock: none listed.

## bitsat: 0 o / 15 r / 15 null
- Source: BITSAT-**2026** brochure, https://www.bitsadmission.com/FD/downloads/BITSAT-2026_brochure.pdf. BITSAT 2027 is not out; it is usually released in December or January.
- Filled (r):
  - Fees, one session: ₹3600 male, ₹3100 female/transgender. The fee depends on gender only, so every category key holds ₹3600.
  - Marking: +3/−1/0.
  - Eligibility: minPct 75 (PCM aggregate, plus 60% in each subject); stream.
- Null:
  - All photo fields: the brochure says only that photo and fingerprint are taken at the test centre.
  - Age and attempts: none stated; candidates may sit both sessions.
  - mock: not checked.

## cafnd (CA Foundation): 2 o / 4 r / 24 null
- Sources: ICAI FAQ on the CA course (last updated 27 Sep 2024), https://icai-call-sahayata.icai.org/assets/pdf/About-CA-Course-Oro-FAQ.pdf, marked `r` because it is not a current-cycle notice. ICAI provisional-admission FAQ (updated 9 Apr 2026), https://www.icai.org/post/faqs-provisional-admission-to-foundation-course, marked `o`.
- Filled:
  - Fees: gen ₹9000. This is the one-time **registration** fee, not the exam fee.
  - Marking: wrong −0.25 in Papers 3 and 4.
  - Eligibility: any stream. Register after Class 10; sit the exam after Class 12; deadlines of 1 January and 1 July.
- Null:
  - Other categories: concessions were not checked.
  - Exam (per-attempt) fee: not read.
  - Photo: not read.
  - marking.correct: varies by question.
  - mock: ICAI's mock-test page was not opened.

## nift: 17 o / 0 r / 13 null
- Source: NIFTEE 2027 Information Bulletin, https://www.nift.ac.in/sites/default/files/2026-10/Information%20Bulletin%20-NIFTEE%202027%20-16.10.2026.pdf. Also the NTA notice of 16 Oct 2026, https://nta.ac.in/Download/Notice/Notice_20261016183525.pdf.
- Filled:
  - Fees: ₹2000 Open/EWS/OBC, ₹500 SC/ST/PwD. Two programmes and NRI fees are in the note.
  - Photo: 10–200 kB, white background.
  - Signature: 10–50 kB.
  - Eligibility: under 24 on 1 August (plus 5 years for SC/ST/PwD); B.F.Tech needs Maths.
  - Mock: https://nta.ac.in/Quiz (NIFT is in its list).
- Null:
  - female: no separate fee.
  - Pixel sizes: none given.
  - UG marking: the bulletin gives −0.25 only for the Ph.D. written test and defers UG marking to the programme rules.
  - Numeric age fields: given in the text.

## nid: 16 o / 0 r / 14 null
- Source: NID Admissions Handbook 2027-28 (5.5-year integrated M.Des / 4-year B.Des at NID AP, MP, Haryana and Assam), https://admissions.nid.edu/NIDA2027/download/BDES_IntegratedPathway_AdmissionsHandbook2027_28.pdf.
- Filled:
  - Fees: Gen/EWS/OBC ₹3000, female ₹2000, SC/ST ₹1500, PwD ₹500.
  - Photo and signature: each 50–200 kB, JPG.
  - Eligibility: any stream; birth-date cut-offs by category.
- Null:
  - Pixel sizes and background colour: not given.
  - Marking: DAT is a design test; no negative-marking rule was found.
  - mock: none.
  - Note: NID Ahmedabad's own B.Des may have a separate handbook. It was not opened.

## viteee: 21 o / 0 r / 9 null
- Sources: https://viteee.vit.ac.in/ (VITEEE 2027 page). Eligibility PDF: https://vit.ac.in/files/prospectus/VITEEE-2027-Admission-Eligibility.pdf.
- Filled:
  - Fees: ₹1450 for every category.
  - Signature: 20–300 kB, 3.5 x 1.5 cm.
  - Photo background: plain white or off-white.
  - Marking: +4/−1/0.
  - Eligibility: minPct 60 (PCM aggregate, 50% in Maths); 50% for SC/ST and J&K/Ladakh/North-East (in the text); no age limit.
- Null:
  - Photo kB, pixel size and format: the photo is captured live, not uploaded.
  - mock: VIT says it opens in March 2027.
- The fee, the signature spec, the marking and the 50% SC/ST rule (in `elig.text`) were re-read word for word on viteee.vit.ac.in in a second fetch. The 60%/50% rule was also read in the PDF. These come from WebFetch reading the page, not from a PDF.

## ipmat (IIM Indore IPM): 0 o / 12 r / 18 null
- Source: IPM **2026-31** Admission Procedure (Domestic), https://iimidr.ac.in/wp-content/uploads/2026/01/AdmissionProcedure_IPM-2026-31_-Domestic-Applicants.pdf. The 2027-32 procedure is not out.
- Filled (r):
  - Fees: ₹4130 Gen/OBC/EWS, ₹2065 SC/ST/PwD (including GST).
  - Marking: +4/−1; Quant short-answer questions have no negative marking.
  - Eligibility: born on or after 1 Aug 2006 (2001 for SC/ST/PwD).
- Null: photo (not stated), female (no separate fee), unanswered marking (not stated), minPct (none), mock (none).

## Not done this cycle
None of the 12 exams in the brief was skipped. Exams outside the brief (for example `ncet`, `nchm`, `jipmat`, `comedk`) have no entry, so for them `DD_FACTS[id]` is `undefined`.
