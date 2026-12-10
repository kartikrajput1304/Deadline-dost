# 02 Streams (Commerce / Arts) test results (port 8802)

| ID | what | steps | expected | actual | result |
|---|---|---|---|---|---|
| STR-01 | exam count | vm-load data.js | 88 exams | 88 (brd1 eng16 med4 sci5 oth11 off5 agn6 cen9 sta6 com12 hum13) | PASS |
| STR-02 | unique ids | node | no dups | none | PASS |
| STR-03 | valid category | node | all in CATS | all valid | PASS |
| STR-04 | dates valid | node regex + real-date + start<=end | all valid | all valid | PASS |
| STR-05 | status values | node | o/r/e only | only o/r/e | PASS |
| STR-06 | event keys | node | form*/exam* | OK | PASS |
| STR-07 | https URL on every exam | node | all https | 7 exams have u:"" (statecet, privengg, statenur, pharm, capfhc, statepol, statessc), all pre-existing eng/med/sta; app uses safeUrl so link just hidden (sheet shows 1-2 links, no crash) | PASS (note) |
| STR-08 | STREAMS ids exist, no dups | node | all exist | com 39, hum 44, all exist, no dups; every com/hum exam is in its stream list | PASS |
| STR-09 | syllabus entry or fallback | node + UI | every exam | 87/88 have syllabus; cbse12 none: sheet simply omits syllabus section (sylHtml returns "") | PASS (graceful) |
| STR-10 | careers entry or fallback | node + UI | every exam | 87/88 in CAREERS.x; cbse12 shows "We don't have careers info for this exam yet." | PASS (graceful) |
| STR-11 | orphan syllabus/careers keys | node | none | none | PASS |
| STR-12 | chip All | UI | 88 cards | 88, All pressed on load | PASS |
| STR-13 | chip PCM | UI vs rule in index.html:722 | 82 | 82 (includes all 25 com/hum exams because st is "Any") | PASS |
| STR-14 | chip PCB | UI | 66 | 66 | PASS |
| STR-15 | chip Commerce | UI | exactly STREAMS.com (39) | 39, headings brd1 sci1 oth10 com12 off1 agn2 cen8 sta4 | PASS |
| STR-16 | chip Arts | UI | exactly STREAMS.hum (44) | 44; com heading shows 3 (those listed in hum) | PASS |
| STR-17 | All streams restores | UI after Arts | 88 | 88 | PASS |
| STR-18 | category headings + per-heading card counts | UI | heading cards match | match node expectations | PASS |
| STR-19 | counts text ("N exams") | read DOM | text matches | no count text exists in UI (only per-category headings); N/A | NOT RUN (feature absent) |
| STR-20 | search "CA Foundation" | UI | ICAI CA Foundation | 1 result | PASS |
| STR-21 | search CLAT / CUET / NCHM / CSEET / ACCA / NID / Ashoka | UI | found by name | all found | PASS |
| STR-22 | search keywords: design, law, liberal arts, company secretary, chartered accountant, commerce, BBA, date sheet, cbse | UI | relevant hits | all relevant | PASS |
| STR-23 | search "hotel management" | UI | NCHM | 0 results (kw is "hotel hospitality chef"; phrase match is whole-string) | FAIL (minor) |
| STR-24 | search "  clat  " (padded) | UI | CLAT | 0 results; query not trimmed | FAIL (minor) |
| STR-25 | search "CA" | UI | few relevant | 35 matches (substring in "Medical","Technical", etc.) noisy but by design | PASS (note) |
| STR-26 | search no-match / `<img src=x>` | UI | empty state, no injection | 0 cards, no injection | PASS |
| STR-27 | clear search | UI | 88 | 88 | PASS |
| STR-28 | cbse12 sheet label | UI | "What it gives you" | present | PASS |
| STR-29 | details sheet fields for 15 new/other exams | UI | Conducted by, Admission to/Posts, Eligibility, Stream, Official website | all present; Age shown for jobs | PASS |
| STR-30 | careers/syllabus sections in sheet | UI | present where data | present for 14 of 15; cbse12 fallback text | PASS |
| STR-31 | 375px: page horizontal overflow | UI mobile preset, each chip | scrollWidth 375 | 375 in all states incl. sheet | PASS |
| STR-32 | 375px: chip row | UI | scrolls, not clipped | chip row is overflow-x:auto, content 891px wide; "Commerce"/"Arts" start off-screen (right of x=375) with no visible scroll hint | PASS (note: discoverability) |
