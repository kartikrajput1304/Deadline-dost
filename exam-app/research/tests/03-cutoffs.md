# 03 - Previous cut-offs tests

Browser cases: NOT RUN. The built-in browser pane was at its tab cap (9 tabs, all owned by others) so no own tab could be opened; other tabs were not touched.
Substitute: the real render functions (`cutBody`, `cutTable`, `esc`, `safeUrl`, index.html lines 488-489 and 1236-1275) were run in node against the real and hostile data. Scripts in the scratchpad t3 dir.

| ID | What | Steps | Expected | Actual | Result |
|---|---|---|---|---|---|
| CUT-01 | cutoffs.js parses, sets self.CUTOFFS | vm-load file | object | 55 exams, 170 rows, 16 `none` entries | PASS |
| CUT-02 | Every key is a real data.js exam id | compare keys to self.EXAMS | all known | all 55 known (88 exams in data.js, 33 have no entry) | PASS |
| CUT-03 | Years well-formed | integer 2000-2100, newest first | ok | ok; only icgnav has 2027 (CGEPT 01/2027 advert, Oct 2026), valid | PASS |
| CUT-04 | Values: no NaN/empty/negative, percentile <=100, rank >0, marks <= stated max | node check per unit | none bad | none bad (NDA written<=900, final<=1800 checked separately) | PASS |
| CUT-05 | No empty rows / no rows without values | check | none | none | PASS |
| CUT-06 | Duplicate row identity | same year+label twice | unique | sscgd 2024 and 2023 each have two rows with identical year+label ("GD 2024 · All-India SSF vacancies, male"), different values and sources (two result sets). Reader cannot tell them apart | FAIL (low) |
| CUT-07 | Sources are https links | URL parse | all https | all 170 rows have https src; app also drops non-https via safeUrl | PASS |
| CUT-08 | Official vs News labels | render | s:o -> "Official", else "News" | 41 Official, 129 News | PASS |
| CUT-09 | "unverified/approx" labels | search data for unverified/approx flags | label shown where data says so | The data has no unverified/approx flag. Only `c:1` (sources conflict, 24 rows) and `s:"r"` (News). c:1 renders "Check:" prefix in app; static pages also (checked) | PASS (n/a for unverified) |
| CUT-10 | Generator reproduces cutoffs.js | backup, run make_cutoffs.mjs, cmp | identical | md5 identical (65c1ac55...), no warnings | PASS |
| CUT-11 | App render of all 55 entries | cutBody per id | no throw, no NaN/undefined, balanced tags, https hrefs only | clean | PASS |
| CUT-12 | Exam with `none` | render isi | one-line reason | shows reason only, no table | PASS |
| CUT-13 | Exam with no entry | cutBody cbse12 | empty string, no section | "" | PASS |
| CUT-14 | Empty `years` array in data | render {years:[]} | nothing | shows an empty "Previous cut-offs" box with only the disclaimer. Generator never emits this | PASS (low note) |
| CUT-15 | Junk rows (null, no values) | render | no throw | no throw | PASS |
| CUT-16 | HTML injection via every string field | `<img onerror>`, quotes in kind/what/unit/year/label/key/value/note/src | escaped | no raw tag; javascript: and http: src dropped; quote in https src escaped | PASS |
| CUT-17 | Missing cell | row lacking a column | dash with aria-label | rendered | PASS |
| CUT-18 | Numeric / null / 5000-char values | render | no throw | no throw | PASS |
| CUT-19 | Static pages: section present iff data exists | fetch 88 exam pages on 8803 | match | 88/88 match, no missing or extra | PASS |
| CUT-20 | Static pages: rows, none text, disclaimer, conflict "Check:", no http links/script | scan | all present | all present | PASS |
| CUT-21 | Static page table scroll CSS | check `.cutw{overflow-x:auto}` | present | present in page CSS | PASS (code only) |
| CUT-22 | sw.js SHELL contains cutoffs.js; cache version bumped | read | yes | yes, VERSION ea-v19. Note: install precaches it, so the 66 KB is downloaded at SW install, not truly lazy on the network | PASS |
| CUT-23 | Lazy load by code | read loadCutoffs/fillCut | loaded on first sheet open, retry on failure, race-safe | script injected only in sheet open; cutP reset on fail; fillCut guards shownExam | PASS (code only) |
| CUT-24 | Lazy load observed in browser (no request on home page) | network panel | not requested | NOT RUN (no browser) | NOT RUN |
| CUT-25 | `<details>` opens, content visible | open #exam/jeemain | table | NOT RUN | NOT RUN |
| CUT-26 | 375px: wide tables scroll inside box, no page overflow; >6 columns use cards | resize 375 | no horizontal page scroll | NOT RUN (CSS reviewed: .cut .cutw overflow-x:auto, cards for >6 cols: jeeadv, nest, neet, aiimsnur, statepol) | NOT RUN |
| CUT-27 | Offline after first load | go offline, reopen exam | cut-offs from cache | NOT RUN | NOT RUN |
