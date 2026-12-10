# New dated events: research proposals (checked 9 Dec 2026)

Items 1, 53, 54, 55, 56, 78, 88. **Data only. Nothing in `data.js` or the app was changed.**

`proposals.json` holds 54 proposed events as `{exam, key, a, b, text, status, src, quote}`. Every date was read on the official site or official PDF named in `src`. `quote` is the exact line from that source. Scanned PDFs (JEE Main correction notice, NIFT correction notice, CBSE date sheet, CBSE practicals circular) were read page by page as images. No aggregators were used.

## Status rules used
- `o`: the official document states the date as fixed.
- `r`: the official document gives exact dates but calls the schedule tentative. This covers JEE Main Session 2 (the 24 Oct 2026 notice says the Session 2 schedule in the bulletin is "tentative") and VITEEE (the site says "Tentatively").
- `e` with empty `a`/`b`: an undated placeholder. It is used only where the official document says the step exists but gives no date ("To be announced", "likely May 2027"). Per PHASE-1-PLAN 3.1 Q2, `upcoming()` skips these.
- **One exception, flagged:** `nda` `akey1` (13–17 Apr 2027, `e`). The UPSC notice gives a rule ("from the 3rd day of the Examination date to 06.00 P.M. of the 7th day"), not dates. I worked the dates out myself by counting exam day (11 Apr) as day 1. The rule could also be read as 14–18 Apr. Drop the event or keep it undated if you don't want worked-out dates.

## Per exam

| Exam | Proposed | What was found | Source |
|---|---|---|---|
| jeemain | 6 | S1 correction 27–29 Nov 2026 (`o`, closed); S1 admit card 13 Jan 2027 (`o`); S2 correction 8–10 Feb 2027 and S2 admit card 25 Mar 2027 (`r`, bulletin). Answer keys say only "Will be displayed on the NTA website", so they are undated placeholders. The bulletin's dates table gives no result date, so no result event. | Bulletin `…/2026/10/202610241890224107.pdf`; notice `…/2026/10/20261024390682350.pdf`; correction notice `…/2026/11/20261127653356155.pdf` (all on cdnbbsr.s3waas.gov.in, linked from jeemain.nta.nic.in) |
| neet | 0 | Nothing for NEET (UG) 2027 on neet.nta.nic.in. The NTA exam calendar "December 2026 Cycle onwards" (nta.ac.in/Download/Notice/ExamcalendarRevised.pdf) runs only to April 2027 and doesn't list NEET. | neet.nta.nic.in, nta.ac.in |
| cuet | 0 | The real id is `cuet`. Only CUET (UG) 2026 items are on cuet.nta.nic.in; nothing for 2027. | cuet.nta.nic.in |
| jeeadv | 0 | Only the exam date: "JEE (Advanced) 2027 will be held on May 23, 2027 (Sunday)" (posted 13 Nov 2026). There are no corr/admit/key/result dates yet. | jeeadv.ac.in |
| nda | 3 | No correction window: the notice says the Commission "has decided not to extend the facility of making any correction(s)". There is an admit-card rule (undated placeholder), a key-representation rule (see the exception above) and "result … likely … May, 2027" (undated). | upsc.gov.in/uploads/2026/09/Notif-NDANA-I-27-Engl-02122027.pdf |
| clat | 1 | CLAT 2027 was held on 6 Dec 2026. The provisional key and objection window is 9 Dec 10 AM to 11 Dec 10 AM 2026 (`o`). No result date has been notified. ⚠ The `clat` entry's `form`/`exam` events in data.js point to the **next** cycle (Dec 2027), so this event belongs to the cycle that just finished. The text says "CLAT 2027 (held 6 Dec 2026)" to make that clear. | consortiumofnlus.ac.in (notification list from its public API `/api/v1/external/anonymousCall`); PDF in `src` |
| bitsat | 0 | bitsadmission.com shows only BITSAT-2026 ("Admission cycle … is now closed"). Nothing for 2027. | bitsadmission.com |
| cbse12 | 28 | **The date sheet is out** (CBSE/Date Sheet/X-XII/2026-27, dated 06.11.2026). 27 main Class XII subjects are proposed as `exam-<code>` (the key format from PHASE-3-PLAN A). All are 10:30 AM–1:30 PM except AI (843), which is 10:30–12:30. Also proposed: practicals, project work and internal assessment, 1 Jan – 13 Feb 2027 (`exam-prac`; circular dated 04/07 Dec 2026). The other ~94 Class XII subjects (regional and foreign languages, most vocational subjects, music and dance) are **not** transcribed; they are on pages 8–12 of the PDF. There is no admit-card, result or supplementary date for 2027 yet. | cbse.gov.in/cbsenew/documents/Datesheet_ClassX _XII_2027_Main_06112026.pdf; …/Guidelines_SOP_Conduct_Practical_Examinations_07122026.pdf |
| viteee | 3 | Admit card 25–30 Apr 2027 (`r`, "Tentatively"). Result in the 2nd week of May and counselling starting the 2nd week of May are both tentative and week-level, so they are undated placeholders. | viteee.vit.ac.in (Important Dates block) |
| nift | 4 | Correction window 30 Nov – 2 Dec 2026 (`o`, closed; UG/PG regular & NLEA row); admit card 4 Jan 2027 (`o`). The answer key ("To be announced later") and Stage 1 result ("To be notified") are undated. | NTA public notices 16 Oct 2026 and 30 Nov 2026 (exams.nta.nic.in/niftee) |
| nid | 7 | Edit window 1–3 Dec 2026 (closed); Prelims admit card **10 Dec 2026, 4 pm**; one-time category-certificate edit 16–28 Feb 2027 (`corr2`); Prelims result 16 Mar 2027; re-totalling 16–17 Mar 2027 (`recheck`). The Mains admit card and result are "To be announced later" (undated). All dated items are `o` (the handbook adds "NID reserves the right to modify"). | NID B.Des/Integrated Admissions Handbook 2027-28 (admissions.nid.edu) |
| cafnd | 1 | Correction window 20–22 Nov 2026 (`o`, closed). Admit card and result dates are not announced. | resource.cdn.icai.org/94423exam290926.pdf |

## Scholarships (item 88)
- **INSPIRE-SHE:** the online-inspire.gov.in homepage says the 2025 call "has been extended till 14th December 2026 (23:59 hrs. IST). No further extension will be provided." This is proposed as `schol` under a suggested new id `inspireshe`. It needs the new `step` entry from PHASE-3-PLAN A, since no such exam exists in data.js. ⚠ This call is for students already in college, not current Class 12, so it may not be worth showing. I couldn't open the call PDF (it needs a portal session), so there is no opening date.
- **National Scholarship Portal:** the portal is open for AY 2026-27 "from 1'st June 2026 onwards". The PM-USP CSSS fresh-application last date was 30-11-2026, which has passed, so nothing is proposed. No 2027-28 dates are announced.

## Counselling (item 78)
- **JoSAA:** josaa.nic.in still shows the 2026 cycle only. **No 2027 schedule, so nothing proposed.**
- **MCC:** mcc.nic.in shows "MCC NEET UG Counselling 2026" only. **No 2027 schedule, so nothing proposed.**
- The only counselling event proposed is VITEEE's own "starts 2nd week of May 2027 (tentative)", as an undated placeholder.

## Corrections to existing data.js events (not in proposals.json; for whoever edits data.js)
- `jeemain` `exam1`: the official dates are 20, 21, 22, 23, 24 and 28 Jan 2027 (`o`; data says "~20–30 Jan (tentative)", `r`). The form had a late-fee window 23–26 Nov. `form2` is 5 Jan – 3 Feb 2027 (`r`, bulletin; data says Feb). `exam2` is 2–7 Apr 2027 (`r`, bulletin and NTA calendar).
- `jeeadv` `exam`: 23 May 2027 (`o`; data says mid/late May, `e`).
- `nift`: the form closed 29 Nov 2026 for UG/PG regular (data says 15 Dec – 15 Jan, `e`). The exam is **10 Jan 2027** (`o`; data says Feb 2027, `e`).
- `nid`: the form closed 30 Nov 2026. DAT Prelims is **20 Dec 2026** (`o`; data says a 20 Dec – 15 Jan window, `e`).
- `viteee`: form 20 Oct 2026 – 31 Mar 2027; exam 27 Apr – 2 May 2027 (tentative, `r`).
- `cafnd` `exam1`: Foundation papers on 3, 5, 7 and 9 Jan 2027 (`o`; data says 15–31 Jan, `e`).
- `clat`: see the warning above about the cycle.

## Key naming notes
- Used the task's prefixes: `corr`, `admit`, `akey`, `result`, `recheck`, `counsel`, `schol`. ⚠ PHASE-1-PLAN 3.1 names two of them differently (`ans` for answer key, `rchk` for re-check). Whoever wires `kindLabel` needs to pick one set.
- `nid` `corr2` is a category-certificate edit window, not a second application correction.
- CBSE subject keys `exam-<code>` start with `exam`, so the app will treat each one as an exam, with reminders and an urgent banner. PHASE-3-PLAN A wants them shown only for the subjects a student picks, so don't merge them blindly. The same applies to `exam-prac` (a 6-week window at the student's own school).
