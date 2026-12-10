# Test cases B: Guide and Study tools

Tester B. Scope: Guide tab (eligibility, documents, course explorer, NIOS / drop year, calm space, interest quiz, photo checker, board-exam guides, money tools) and Study tab (practice by chapter, timed mocks, planner / Today / focus timer / school dates, college predictor and compare).

How to run:
- Node: `node exam-app/tools/test_qab_<feature>.mjs` (predictor, mock, money, planner, guides). Node built-ins only.
- Browser: serve the app with the QA test server, open it in a tab, set `window.__PHASE` to A, P, F, G1, G2, G3, S1, S0 or L, and run `exam-app/research/tests/suite-B.js` with the standard `/__suite.js` snippet. Before each phase: clean reset (clear localStorage, sessionStorage, caches, service workers on /__last). Phase P runs straight after A without clearing. G phases seed garbled ea-* values on /__last before loading (seed values are in the Setup column). L runs once at 375x812 and once at 320x700.
- The suite wraps console.error (modules that crash are hidden by ddSafe), listens for errors and unhandled rejections, records fetch / XHR / sendBeacon and resource timing, stubs confirm(), and blocks target=_blank / download links so nothing opens.

Results: browser 292 checks, 280 pass; Node 220 checks, 219 pass. Every failure below was reproduced at least twice.

## Bugs found

| Bug | Severity | Where | Cases |
| --- | --- | --- | --- |
| Practice sections vanish (TypeError in examsFor) when ea-prac-sub is "constructor" or "__proto__"; no in-app way to recover | medium | mods/practice.js:204 (SUB[saved] is truthy for Object.prototype names), crash at practice.js:56 | TB-G2-GS01/GS02/ER01/ER02, TB-G3-GS01/GS02/ER01/ER02 |
| Mock section vanishes (hist.map is not a function) when ea-mock.hist is not an array | medium | mods/mock.js:65 (load keeps any hist), crash at mock.js:113 (vPick) | TB-G2-GS01/GS03/ER02 |
| Mock clock shows "NaN:NaN left" when ea-mock.cur.t0 is not a number | low | mods/mock.js:76 (left) | TB-G3-GS04 |
| Scholarship finder: closing the section resets answers in memory but leaves the old results on screen | medium | mods/money.js:109 (toggle handler sets fd = fresh() without re-rendering) | TB-F-MO07, TB-M-MO07 |
| Predictor: when the keyword filter hides every row, the page says no closing rank was at or beyond your rank and each table title reads ": 0" | medium | mods/predictor.js:166-173 (total counts filtered rows; 'none' and 'g.none' messages don't mention the filter) | TB-F-PD13, TB-M-PD13 |
| Revision checklist says "JEE Main: 0 days" on the exam day | low | mods/planner.js:670-673 (sessions(..., addD(t,-1)) includes today; only diff 1 has its own wording) | TB-N-PLAN |
| Mock clock scrolls out of view on a phone while answering (57 questions) | low | mods/mock.js:138 (clock in a static paragraph above the sheet) | TB-M-SS |

## Cases

| ID | Feature | Steps | Expected | Automated | Result |
| --- | --- | --- | --- | --- | --- |
| TB-A-GT01 | Gates (no flags) | Clean reset, load /?flags= (no flags); tab bar has 🧭 Guide and 📚 Study | as described | yes | pass |
| TB-A-GT02 | Gates (no flags) | Clean reset, load /?flags= (no flags); Guide tab opens with title and index | as described | yes | pass |
| TB-A-GT03 | Gates (no flags) | Clean reset, load /?flags= (no flags); every ungated Guide section shows with content | as described | yes | pass |
| TB-A-GT04 | Gates (no flags) | Clean reset, load /?flags= (no flags); no gated Guide section shows without flags | as described | yes | pass |
| TB-A-GT05 | Gates (no flags) | Clean reset, load /?flags= (no flags); index chips list no gated section | as described | yes | pass |
| TB-A-GT06 | Gates (no flags) | Clean reset, load /?flags= (no flags); money-data.js not downloaded without the money flag | as described | yes | pass |
| TB-A-GT07 | Gates (no flags) | Clean reset, load /?flags= (no flags); deep link to a gated section shows nothing | as described | yes | pass |
| TB-A-GT08 | Gates (no flags) | Clean reset, load /?flags= (no flags); deep link #guide/photo shows no photo checker | as described | yes | pass |
| TB-A-GT09 | Gates (no flags) | Clean reset, load /?flags= (no flags); every ungated Study section shows | as described | yes | pass |
| TB-A-GT10 | Gates (no flags) | Clean reset, load /?flags= (no flags); no gated Study section without flags | as described | yes | pass |
| TB-A-GT11 | Gates (no flags) | Clean reset, load /?flags= (no flags); mock and predictor data not downloaded without flags | as described | yes | pass |
| TB-A-EL01 | Eligibility | Clean reset, load /?flags= (no flags); asks for stream first; nothing listed yet | as described | yes | pass |
| TB-A-EL02 | Eligibility | Clean reset, load /?flags= (no flags); says answers stay on the phone; Remember is off by default | as described | yes | pass |
| TB-A-EL03 | Eligibility | Clean reset, load /?flags= (no flags); PCM: three groups add up to all 88 exams | as described | yes | pass |
| TB-A-EL04 | Eligibility | Clean reset, load /?flags= (no flags); UI counts match the matcher | as described | yes | pass |
| TB-A-EL05 | Eligibility | Clean reset, load /?flags= (no flags); PCM: NEET (PCB only) is under 'Not for your stream' | as described | yes | pass |
| TB-A-EL06 | Eligibility | Clean reset, load /?flags= (no flags); PCM: JEE Main is not under 'Not for your stream' | as described | yes | pass |
| TB-A-EL07 | Eligibility | Clean reset, load /?flags= (no flags); ea-me not written while Remember is off | as described | yes | pass |
| TB-A-EL08 | Eligibility | Clean reset, load /?flags= (no flags); Arts: JEE Main under 'Not for your stream', CLAT is not | as described | yes | pass |
| TB-A-EL09 | Eligibility | Clean reset, load /?flags= (no flags); Arts asks about Maths | as described | yes | pass |
| TB-A-EL10 | Eligibility | Clean reset, load /?flags= (no flags); PCB + Maths counts as PCMB: JEE Main not excluded | as described | yes | pass |
| TB-A-EL11 | Eligibility | Clean reset, load /?flags= (no flags); no DOB: NDA (age limit) is under 'Check the notice' with an age note | as described | yes | pass |
| TB-A-EL12 | Eligibility | Clean reset, load /?flags= (no flags); future DOB is refused (field cleared) | as described | yes | pass |
| TB-A-EL13 | Eligibility | Clean reset, load /?flags= (no flags); valid DOB kept | as described | yes | pass |
| TB-A-EL14 | Eligibility | Clean reset, load /?flags= (no flags); wording: 'may be eligible', never 'you qualify' / 'you are eligible' | as described | yes | pass |
| TB-A-EL15 | Eligibility | Clean reset, load /?flags= (no flags); 'Open exam' opens that exam's sheet | as described | yes | pass |
| TB-A-EL16 | Eligibility | Clean reset, load /?flags= (no flags); Remember on: stream, maths, dob saved to ea-me | as described | yes | pass |
| TB-A-EL17 | Eligibility | Clean reset, load /?flags= (no flags); Remember off: our fields removed from ea-me | as described | yes | pass |
| TB-A-EL18 | Eligibility | Clean reset, load /?flags= (no flags); left on for the reload test: ea-me stream PCM | as described | yes | pass |
| TB-A-EL19 | Eligibility | Clean reset, load /?flags= (no flags); radios and Remember have ≥44px tap rows | as described | yes | pass |
| TB-A-EL20 | Eligibility | Clean reset, load /?flags= (no flags); DOB never in a URL | as described | yes | pass |
| TB-A-DC01 | Documents checklist | Clean reset, load /?flags= (no flags); 14 documents, '0 of 14 ready' | as described | yes | pass |
| TB-A-DC02 | Documents checklist | Clean reset, load /?flags= (no flags); tick two: '2 of 14 ready', saved in ea-docs | as described | yes | pass |
| TB-A-DC03 | Documents checklist | Clean reset, load /?flags= (no flags); untick removes the key | as described | yes | pass |
| TB-A-DC04 | Documents checklist | Clean reset, load /?flags= (no flags); reporting tick: '1 of 8 done', documents still '2 of 14' | as described | yes | pass |
| TB-A-DC05 | Documents checklist | Clean reset, load /?flags= (no flags); Reset, then Cancel: ticks kept | as described | yes | pass |
| TB-A-DC06 | Documents checklist | Clean reset, load /?flags= (no flags); Reset, then OK: document ticks cleared, reporting tick kept | as described | yes | pass |
| TB-A-DC07 | Documents checklist | Clean reset, load /?flags= (no flags); 'More' link opens the validity guide | as described | yes | pass |
| TB-A-DC08 | Documents checklist | Clean reset, load /?flags= (no flags); validity guide shows 1 Apr 2026 as Official with source, next cycle not confirmed | as described | yes | pass |
| TB-A-DC09 | Documents checklist | Clean reset, load /?flags= (no flags); every document/admission link is https, new tab, noopener | as described | yes | pass |
| TB-A-DC10 | Documents checklist | Clean reset, load /?flags= (no flags); checkbox rows ≥44px | as described | yes | pass |
| TB-A-PA01 | Course explorer / map / outlook | Clean reset, load /?flags= (no flags); course explorer: PCM default lists B.Tech, not MBBS | as described | yes | pass |
| TB-A-PA02 | Course explorer / map / outlook | Clean reset, load /?flags= (no flags); Commerce: B.Com shown, B.Tech hidden | as described | yes | pass |
| TB-A-PA03 | Course explorer / map / outlook | Clean reset, load /?flags= (no flags); Any stream: only any-stream courses (law shown, B.Tech hidden) | as described | yes | pass |
| TB-A-PA04 | Course explorer / map / outlook | Clean reset, load /?flags= (no flags); exam chip in a course opens the exam sheet | as described | yes | pass |
| TB-A-PA05 | Course explorer / map / outlook | Clean reset, load /?flags= (no flags); map: Medical shows NEET with 'Leads to' and an official link | as described | yes | pass |
| TB-A-PA06 | Course explorer / map / outlook | Clean reset, load /?flags= (no flags); course chip in map jumps to that course, opened | as described | yes | pass |
| TB-A-PA07 | Course explorer / map / outlook | Clean reset, load /?flags= (no flags); job outlook loads careers when opened, lists official links | as described | yes | pass |
| TB-A-PA08 | Course explorer / map / outlook | Clean reset, load /?flags= (no flags); outlook says it is not a forecast | as described | yes | pass |
| TB-A-PA09 | Course explorer / map / outlook | Clean reset, load /?flags= (no flags); paths store nothing | as described | yes | pass |
| TB-A-GB01 | Board-exam guides | Clean reset, load /?flags= (no flags); marks split table: 11 subjects; Physics 70 / 30 / – / – | as described | yes | pass |
| TB-A-GB02 | Board-exam guides | Clean reset, load /?flags= (no flags); practicals window 1 Jan 2027 – 13 Feb 2027 with Official tag and source | as described | yes | pass |
| TB-A-GB03 | Board-exam guides | Clean reset, load /?flags= (no flags); exam-day ticks saved to ea-gb-day | as described | yes | pass |
| TB-A-GB04 | Board-exam guides | Clean reset, load /?flags= (no flags); ISC: seated 30 min and 15 min reading time shown | as described | yes | pass |
| TB-A-GB05 | Board-exam guides | Clean reset, load /?flags= (no flags); Clear ticks empties ea-gb-day | as described | yes | pass |
| TB-A-GB06 | Board-exam guides | Clean reset, load /?flags= (no flags); 'Open' jumps to Internal assessment | as described | yes | pass |
| TB-A-GB07 | Board-exam guides | Clean reset, load /?flags= (no flags); 'DigiLocker and APAAR' jumps to the document guide | as described | yes | pass |
| TB-A-GB08 | Board-exam guides | Clean reset, load /?flags= (no flags); every board-guide link https + noopener, official domain | as described | yes | pass |
| TB-A-GB09 | Board-exam guides | Clean reset, load /?flags= (no flags); no re-check/supplementary/improvement guide without planb | as described | yes | pass |
| TB-A-PR01 | Practice by chapter | Clean reset, load /?flags= (no flags); practice asks for a subject first | as described | yes | pass |
| TB-A-PR02 | Practice by chapter | Clean reset, load /?flags= (no flags); overlap explains it maps only P/C/M/B when History is picked | as described | yes | pass |
| TB-A-PR03 | Practice by chapter | Clean reset, load /?flags= (no flags); Physics: chapter list grouped, with counts | as described | yes | pass |
| TB-A-PR04 | Practice by chapter | Clean reset, load /?flags= (no flags); subject saved in ea-prac-sub | as described | yes | pass |
| TB-A-PR05 | Practice by chapter | Clean reset, load /?flags= (no flags); chapter shows its questions (≤40 at first), count line matches | as described | yes | pass |
| TB-A-PR06 | Practice by chapter | Clean reset, load /?flags= (no flags); 'Past papers only, not a prediction' shown | as described | yes | pass |
| TB-A-PR07 | Practice by chapter | Clean reset, load /?flags= (no flags); every paper link https + noopener | as described | yes | pass |
| TB-A-PR08 | Practice by chapter | Clean reset, load /?flags= (no flags); 'Show more' adds up to 40 | as described | yes | pass |
| TB-A-PR09 | Practice by chapter | Clean reset, load /?flags= (no flags); exam filter keeps only that exam | as described | yes | pass |
| TB-A-PR10 | Practice by chapter | Clean reset, load /?flags= (no flags); From > To gives 'No question matches' (zero results) | as described | yes | pass |
| TB-A-PR11 | Practice by chapter | Clean reset, load /?flags= (no flags); most-asked topics: ranked list with 'N of M papers' | as described | yes | pass |
| TB-A-PR12 | Practice by chapter | Clean reset, load /?flags= (no flags); overlap for Physics: chapters with entrance counts | as described | yes | pass |
| TB-A-PR13 | Practice by chapter | Clean reset, load /?flags= (no flags); subject with no board file (Statistics) still works | as described | yes | pass |
| TB-A-PL01 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); Today with no follows: asks to follow exams | as described | yes | pass |
| TB-A-PL02 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); followed JEE Main and CBSE 12 | as described | yes | pass |
| TB-A-PL03 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); no Today card on Exams before a plan | as described | yes | pass |
| TB-A-PL04 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); Today: 'No study plan yet' with a Make button | as described | yes | pass |
| TB-A-PL05 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); planner lists JEE Main ticked and board subject chips | as described | yes | pass |
| TB-A-PL06 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); subject chips toggle aria-pressed | as described | yes | pass |
| TB-A-PL07 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); plan saved (v1, made today, weeks, JEE Main + 2 board subjects) | as described | yes | pass |
| TB-A-PL08 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); Physics board paper on the date typed (20 Feb 2027) | as described | yes | pass |
| TB-A-PL09 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); JEE Main deadline is the first official Session 1 exam day (20 Jan 2027) | as described | yes | pass |
| TB-A-PL10 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); no planned chapter in the last week before JEE Main unless board-only | as described | yes | pass |
| TB-A-PL11 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); plan says it is a starting plan, not a promise | as described | yes | pass |
| TB-A-PL12 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); tick a planned chapter: saved with today's date, study day recorded | as described | yes | pass |
| TB-A-PL13 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); tick button labelled and ≥44px | as described | yes | pass |
| TB-A-PL14 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); Today card in Study shows up to 3 items, saved to ea-today | as described | yes | pass |
| TB-A-PL15 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); Today card on the Exams tab shows the same picks | as described | yes | pass |
| TB-A-PL16 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); 'Open my plan' goes to Study → Today | as described | yes | pass |
| TB-A-PL17 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); chapter ticks: progress goes up by 1 | as described | yes | pass |
| TB-A-PL18 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); timer preset 50/10 selected | as described | yes | pass |
| TB-A-PL19 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); start focus: saved with start time, clock shows ~50:00 | as described | yes | pass |
| TB-A-PL20 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); clock counts down | as described | yes | pass |
| TB-A-PL21 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); pause: left saved, Resume shown | as described | yes | pass |
| TB-A-PL22 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); resume: running again | as described | yes | pass |
| TB-A-PL23 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); reset clears the timer | as described | yes | pass |
| TB-A-PL24 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); finished session shows 'ended', offers the 5-minute break, records a study day | as described | yes | pass |
| TB-A-PL25 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); break started (5 min) | as described | yes | pass |
| TB-A-PL26 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); study days: 'Today counts', 35-cell grid | as described | yes | pass |
| TB-A-PL27 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); add with nothing typed: nothing saved | as described | yes | pass |
| TB-A-PL28 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); add without a date: nothing saved | as described | yes | pass |
| TB-A-PL29 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); Hindi text + date saved and listed 'in 12 days' | as described | yes | pass |
| TB-A-PL30 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); long and HTML text: stored as text (≤80 chars), not run, past date says 'past' | as described | yes | pass |
| TB-A-PL31 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); delete removes one row | as described | yes | pass |
| TB-A-PL32 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); school date inputs never in a URL | as described | yes | pass |
| TB-A-PL33 | Planner, Today, timer, days, school dates, revision | Clean reset, load /?flags= (no flags); revision checklist: '1 of 10 done', saved as r:list | as described | yes | pass |
| TB-A-NW01 | Network (nothing leaves the phone) | Clean reset, load /?flags= (no flags); nothing sent to another site | as described | yes | pass |
| TB-A-NW02 | Network (nothing leaves the phone) | Clean reset, load /?flags= (no flags); no fetch/XHR/beacon from the tools (only module scripts load) | as described | yes | pass |
| TB-A-ER01 | Console errors | Clean reset, load /?flags= (no flags); no uncaught errors | as described | yes | pass |
| TB-A-ER02 | Console errors | Clean reset, load /?flags= (no flags); no module errors logged (ddSafe) | as described | yes | pass |
| TB-P-PS01 | Reload persistence | Reload after phase A without clearing storage; documents ticks survive reload (2 of 14: c10 + photo) | as described | yes | pass |
| TB-P-PS02 | Reload persistence | Reload after phase A without clearing storage; reporting tick survives | as described | yes | pass |
| TB-P-PS03 | Reload persistence | Reload after phase A without clearing storage; exam-day tick survives | as described | yes | pass |
| TB-P-PS04 | Reload persistence | Reload after phase A without clearing storage; eligibility remembered (Remember on): PCM ticked, list shown | as described | yes | pass |
| TB-P-PS05 | Reload persistence | Reload after phase A without clearing storage; practice subject remembered (Physics) | as described | yes | pass |
| TB-P-PS06 | Reload persistence | Reload after phase A without clearing storage; plan survives reload with the ticked chapter | as described | yes | pass |
| TB-P-PS07 | Reload persistence | Reload after phase A without clearing storage; running timer continues after reload (under 25:00, over 0) | as described | yes | pass |
| TB-P-PS08 | Reload persistence | Reload after phase A without clearing storage; school date (Hindi) survives | as described | yes | pass |
| TB-P-PS09 | Reload persistence | Reload after phase A without clearing storage; study day survives | as described | yes | pass |
| TB-P-PS10 | Reload persistence | Reload after phase A without clearing storage; revision tick survives | as described | yes | pass |
| TB-P-PS11 | Reload persistence | Reload after phase A without clearing storage; Today card on Exams after reload | as described | yes | pass |
| TB-P-PS12 | Reload persistence | Reload after phase A without clearing storage; 'Clear my study data' then Cancel keeps everything | as described | yes | pass |
| TB-P-PS13 | Reload persistence | Reload after phase A without clearing storage; 'Clear my study data' then OK removes all six keys | as described | yes | pass |
| TB-P-PS14 | Reload persistence | Reload after phase A without clearing storage; Today card gone after clearing | as described | yes | pass |
| TB-P-PS15 | Reload persistence | Reload after phase A without clearing storage; docs/eligibility/practice keys untouched by planner clear | as described | yes | pass |
| TB-P-ER01 | Console errors | Reload after phase A without clearing storage; no uncaught errors | as described | yes | pass |
| TB-P-ER02 | Console errors | Reload after phase A without clearing storage; no module errors logged | as described | yes | pass |
| TB-F-FG01 | Gates (all flags) | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; ?flags saved to ea-flags | as described | yes | pass |
| TB-F-FG02 | Gates (all flags) | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; every gated Guide section shows with the flags on | as described | yes | pass |
| TB-F-FG03 | Gates (all flags) | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; ungated Guide sections still show | as described | yes | pass |
| TB-F-CM01 | Calm space | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; calm: Start, helplines as tel: links, official sources https | as described | yes | pass |
| TB-F-CM02 | Calm space | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; start: 'Breathe in', count, 'Round 1 of 10', Stop shown | as described | yes | pass |
| TB-F-CM03 | Calm space | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; after 4 s: 'Hold' | as described | yes | pass |
| TB-F-CM04 | Calm space | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; cue area is a polite live region | as described | yes | pass |
| TB-F-CM05 | Calm space | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Stop: back to 'Ready when you are' | as described | yes | pass |
| TB-F-CM06 | Calm space | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; leaving the tab stops the exercise | as described | yes | pass |
| TB-F-CM07 | Calm space | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; calm stores nothing | as described | yes | pass |
| TB-F-QZ01 | Interest quiz | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; 10 questions × Yes/Sometimes/No, 'not advice' warning | as described | yes | pass |
| TB-F-QZ02 | Interest quiz | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; answers show as pressed | as described | yes | pass |
| TB-F-QZ03 | Interest quiz | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; all 'Yes' → Science and research, Engineering and technology, Health and medicine (hand-scored) | as described | yes | pass |
| TB-F-QZ04 | Interest quiz | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; result course chip opens the course explorer at that course | as described | yes | pass |
| TB-F-QZ05 | Interest quiz | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; all 'No' → 'No clear pattern' (zero results) | as described | yes | pass |
| TB-F-QZ06 | Interest quiz | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Start again clears answers | as described | yes | pass |
| TB-F-QZ07 | Interest quiz | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; quiz stores nothing | as described | yes | pass |
| TB-F-ND01 | NIOS / drop year / re-check / improvement | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; NIOS: Transfer of Credit rule shown as Official; TOC fee and minimum age not given as figures | as described | yes | pass |
| TB-F-ND02 | NIOS / drop year / re-check / improvement | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; drop year: JEE (Advanced) two attempts (Official); others 'not confirmed' | as described | yes | pass |
| TB-F-ND03 | NIOS / drop year / re-check / improvement | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; re-check: 2027 fees and windows not on file; 2026 notice linked | as described | yes | pass |
| TB-F-ND04 | NIOS / drop year / re-check / improvement | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; improvement: 2026 rule '1' subject shown with its year | as described | yes | pass |
| TB-F-PH01 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; privacy line first: never uploaded or saved | as described | yes | pass |
| TB-F-PH02 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; exam mode lists only exams with Official limits (JEE Main first) | as described | yes | pass |
| TB-F-PH03 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; JEE Main spec card: 10 KB, 200 KB, JPG, Official with source | as described | yes | pass |
| TB-F-PH04 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Signature button switches item and stays on the Guide (data-v fix) | as described | yes | pass |
| TB-F-PH05 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; 'Type the limits' shows the form and stays on Guide | as described | yes | pass |
| TB-F-PH06 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; chosen image is checked: table with KB, pixels, format; fails shown | as described | yes | pass |
| TB-F-PH07 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; shape doesn't match 200×230 → explains 'Crop to fit' | as described | yes | pass |
| TB-F-PH08 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; copy made: exactly 200 × 230 px JPG, ≤30,000 bytes (safe under 1000- and 1024-byte KB) | as described | yes | pass |
| TB-F-PH09 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; download name my-photo.jpg; edges-cut note shown | as described | yes | pass |
| TB-F-PH10 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; nothing uploaded while checking or making the copy | as described | yes | pass |
| TB-F-PH11 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; photo never saved to storage | as described | yes | pass |
| TB-F-PH12 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Clear removes the image and result | as described | yes | pass |
| TB-F-PH13 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; smallest > largest KB: alert, Make disabled, field marked invalid | as described | yes | pass |
| TB-F-PH14 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; a non-image file gives a clear message | as described | yes | pass |
| TB-F-PH15 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; closing the section clears the photo | as described | yes | pass |
| TB-F-PH16 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; JEE Main limits (10–200 KB, JPG): copy lands between 10,240 and 200,000 bytes, or says why not | as described | yes | pass |
| TB-F-PH17 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; download name jeemain-photo.jpg | as described | yes | pass |
| TB-F-PH18 | Photo checker | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; leaving the Guide tab clears the photo | as described | yes | pass |
| TB-F-MO01 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; finder: 'Question 1 of 5', privacy line, Back disabled | as described | yes | pass |
| TB-F-MO02 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; tapping an answer moves on and stays on the Guide (data-v fix) | as described | yes | pass |
| TB-F-MO03 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Back returns to Q1 with the answer pressed | as described | yes | pass |
| TB-F-MO04 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; results: CSSS under 'May be eligible', INSPIRE-SHE under 'Probably not eligible' | as described | yes | pass |
| TB-F-MO05 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; CSSS amounts ₹12,000 / ₹20,000 and income ₹4,50,000 each with an official source | as described | yes | pass |
| TB-F-MO06 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; no advice wording in results | as described | yes | pass |
| TB-F-MO07 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; closing the finder clears the answers | as described | yes | FAIL (bug) |
| TB-F-MO08 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; cost (hand-worked): ₹2,50,000 a year, ₹10,25,000 total, ₹9,77,000 after scholarship, ₹6,77,000 after loan | as described | yes | pass |
| TB-F-MO09 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; says the loan must be repaid | as described | yes | pass |
| TB-F-MO10 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; negative number: alert names the box | as described | yes | pass |
| TB-F-MO11 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Devanagari digits: asked to check the box (not mis-read) | as described | yes | pass |
| TB-F-MO12 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; adding an exam fee adds the official figure to one-time costs | as described | yes | pass |
| TB-F-MO13 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Clear empties the calculator | as described | yes | pass |
| TB-F-MO14 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; loan: steps, bank questions, official guidelines link, 'not financial or legal advice' | as described | yes | pass |
| TB-F-MO15 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; seat fees: CSAB and MCC have no figures (not confirmed) | as described | yes | pass |
| TB-F-MO16 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; every ₹ figure in the money guides carries an official source link | as described | yes | pass |
| TB-F-MO17 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; management quota: warning signs and approved-college checks | as described | yes | pass |
| TB-F-MO18 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; no advice wording anywhere in money | as described | yes | pass |
| TB-F-MO19 | Money tools | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; money stores nothing and puts nothing in the URL | as described | yes | pass |
| TB-F-FS01 | Gates (Study, flags) | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; gated Study sections show with flags | as described | yes | pass |
| TB-F-MK01 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; picker: UCEED 2026 Part A, 120 minutes, 57 questions, 200 marks; official links | as described | yes | pass |
| TB-F-MK02 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; switching exam to ACET: 180 minutes, 70 questions, 100 marks | as described | yes | pass |
| TB-F-MK03 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; start: answer sheet, clock ~2:00:00, '0 of 57 answered' | as described | yes | pass |
| TB-F-MK04 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; number box strips letters ('3x' → '3') | as described | yes | pass |
| TB-F-MK05 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; '7 of 57 answered'; multi-answer buttons pressed | as described | yes | pass |
| TB-F-MK06 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; tapping again removes a choice | as described | yes | pass |
| TB-F-MK07 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; answers survive a redraw (saved in ea-mock) | as described | yes | pass |
| TB-F-MK08 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; answer buttons ≥44×44 | as described | yes | pass |
| TB-F-MK09 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Submit, Cancel: still on the sheet | as described | yes | pass |
| TB-F-MK10 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; score 14.29 / 200 (hand-worked: +4 +0 +2 +4 +2 −0.71 +3) | as described | yes | pass |
| TB-F-MK11 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; 'Right 3 · Part marks 2 · Wrong 2 · Unanswered 50' | as described | yes | pass |
| TB-F-MK12 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; per-section marks 4/56, 8/60, 2.29/84 | as described | yes | pass |
| TB-F-MK13 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; says it doesn't estimate rank | as described | yes | pass |
| TB-F-MK14 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; past attempts list shows 14.29 / 200 | as described | yes | pass |
| TB-F-MK15 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; time up (back-dated start): auto-scored with 'Time ran out' | as described | yes | pass |
| TB-F-MK16 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Stop without scoring: back to the picker, nothing current | as described | yes | pass |
| TB-F-MK17 | Timed mock | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Delete my attempts empties history | as described | yes | pass |
| TB-F-PD01 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; 'Past data only … not a prediction or a guarantee' shown before any search | as described | yes | pass |
| TB-F-PD02 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; no rank: asks for at least one rank | as described | yes | pass |
| TB-F-PD03 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; JEE Main without a state: asks for the state of Class 12 | as described | yes | pass |
| TB-F-PD04 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; JEE Adv CRL 67: IIT Bombay CSE OPEN shown, closing 67, '2026, round 5' (matches data file) | as described | yes | pass |
| TB-F-PD05 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; source and year shown with link to the JoSAA OR-CR page | as described | yes | pass |
| TB-F-PD06 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; no chance %, 'safe' or 'you will get' wording | as described | yes | pass |
| TB-F-PD07 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; CRL 68: IIT Bombay CSE OPEN (closed at 67) not shown | as described | yes | pass |
| TB-F-PD08 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; JEE Main CRL 4034, Telangana: NIT Warangal CSE Home-State OPEN shown, closing 4,034 | as described | yes | pass |
| TB-F-PD09 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Telangana student is not shown Warangal's Other-State seat | as described | yes | pass |
| TB-F-PD10 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Home-State note names the chosen state | as described | yes | pass |
| TB-F-PD11 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; keyword filter keeps only matching rows | as described | yes | pass |
| TB-F-PD12 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; keyword box keeps focus while typing (redraw) | as described | yes | pass |
| TB-F-PD13 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; filter with zero matches says no row matches the filter (not 'no closing rank beyond your rank') | as described | yes | FAIL (bug) |
| TB-F-PD14 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; nothing saved while Remember is off | as described | yes | pass |
| TB-F-PD15 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Remember on: rank, state saved on this phone only | as described | yes | pass |
| TB-F-PD16 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Remember off: removed | as described | yes | pass |
| TB-F-PD17 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; rank and state never in a URL or request | as described | yes | pass |
| TB-F-PD18 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; only same-origin predictor files loaded, only on search | as described | yes | pass |
| TB-F-PD19 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; rank 0 refused with a clear message | as described | yes | pass |
| TB-F-PD20 | College predictor | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; Clear empties the form and results | as described | yes | pass |
| TB-F-CP01 | Compare colleges | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; compare offers institute pickers (data already loaded) | as described | yes | pass |
| TB-F-CP02 | Compare colleges | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; same institute twice: asks for at least two | as described | yes | pass |
| TB-F-CP03 | Compare colleges | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; two institutes side by side: type, quota rule, NIRF/fee/placement 'not on file' | as described | yes | pass |
| TB-F-CP04 | Compare colleges | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; NIRF link is the official site | as described | yes | pass |
| TB-F-NW01 | Network (nothing leaves the phone) | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; nothing sent to another site | as described | yes | pass |
| TB-F-NW02 | Network (nothing leaves the phone) | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; no fetch/XHR/beacon carrying data | as described | yes | pass |
| TB-F-ER01 | Console errors | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; no uncaught errors | as described | yes | pass |
| TB-F-ER02 | Console errors | Clean reset, load /?flags=calm,quiz,photo,money,mock,predictor,planb; no module errors logged | as described | yes | pass |
| TB-G1-GG01 | Garbled storage (Guide) | Clean reset, every ea-* key = invalid JSON, all flags; every Guide section still renders with garbled storage | as described | yes | pass |
| TB-G1-GG02 | Garbled storage (Guide) | Clean reset, every ea-* key = invalid JSON, all flags; eligibility works after garbled ea-me | as described | yes | pass |
| TB-G1-GG03 | Garbled storage (Guide) | Clean reset, every ea-* key = invalid JSON, all flags; documents checklist recovers (tick saves a clean object) | as described | yes | pass |
| TB-G1-GG04 | Garbled storage (Guide) | Clean reset, every ea-* key = invalid JSON, all flags; exam-day checklist recovers | as described | yes | pass |
| TB-G1-GS01 | Garbled storage (Study) | Clean reset, every ea-* key = invalid JSON, all flags; every Study section still renders with garbled storage | as described | yes | pass |
| TB-G1-GS02 | Garbled storage (Study) | Clean reset, every ea-* key = invalid JSON, all flags; practice subject picker usable | as described | yes | pass |
| TB-G1-GS03 | Garbled storage (Study) | Clean reset, every ea-* key = invalid JSON, all flags; mock usable (picker or sheet) | as described | yes | pass |
| TB-G1-GS04 | Garbled storage (Study) | Clean reset, every ea-* key = invalid JSON, all flags; mock never shows NaN | as described | yes | pass |
| TB-G1-GS05 | Garbled storage (Study) | Clean reset, every ea-* key = invalid JSON, all flags; timer usable | as described | yes | pass |
| TB-G1-GS06 | Garbled storage (Study) | Clean reset, every ea-* key = invalid JSON, all flags; predictor form usable | as described | yes | pass |
| TB-G1-GS07 | Garbled storage (Study) | Clean reset, every ea-* key = invalid JSON, all flags; Exams tab still renders (Today card may be hidden) | as described | yes | pass |
| TB-G1-ER01 | Console errors | Clean reset, every ea-* key = invalid JSON, all flags; no uncaught errors | as described | yes | pass |
| TB-G1-ER02 | Console errors | Clean reset, every ea-* key = invalid JSON, all flags; no module errors logged | as described | yes | pass |
| TB-G2-GG01 | Garbled storage (Guide) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; every Guide section still renders with garbled storage | as described | yes | pass |
| TB-G2-GG02 | Garbled storage (Guide) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; eligibility works after garbled ea-me | as described | yes | pass |
| TB-G2-GG03 | Garbled storage (Guide) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; documents checklist recovers (tick saves a clean object) | as described | yes | pass |
| TB-G2-GG04 | Garbled storage (Guide) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; exam-day checklist recovers | as described | yes | pass |
| TB-G2-GS01 | Garbled storage (Study) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; every Study section still renders with garbled storage | as described | yes | FAIL (bug) |
| TB-G2-GS02 | Garbled storage (Study) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; practice subject picker usable | as described | yes | FAIL (bug) |
| TB-G2-GS03 | Garbled storage (Study) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; mock usable (picker or sheet) | as described | yes | FAIL (bug) |
| TB-G2-GS04 | Garbled storage (Study) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; mock never shows NaN | as described | yes | pass |
| TB-G2-GS05 | Garbled storage (Study) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; timer usable | as described | yes | pass |
| TB-G2-GS06 | Garbled storage (Study) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; predictor form usable | as described | yes | pass |
| TB-G2-GS07 | Garbled storage (Study) | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; Exams tab still renders (Today card may be hidden) | as described | yes | pass |
| TB-G2-ER01 | Console errors | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; no uncaught errors | as described | yes | FAIL (bug) |
| TB-G2-ER02 | Console errors | Clean reset, ea-* keys valid JSON of the wrong type (ea-prac-sub "constructor", ea-mock {cur:5,hist:"abc"} ...), all flags; no module errors logged | as described | yes | FAIL (bug) |
| TB-G3-GG01 | Garbled storage (Guide) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; every Guide section still renders with garbled storage | as described | yes | pass |
| TB-G3-GG02 | Garbled storage (Guide) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; eligibility works after garbled ea-me | as described | yes | pass |
| TB-G3-GG03 | Garbled storage (Guide) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; documents checklist recovers (tick saves a clean object) | as described | yes | pass |
| TB-G3-GG04 | Garbled storage (Guide) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; exam-day checklist recovers | as described | yes | pass |
| TB-G3-GS01 | Garbled storage (Study) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; every Study section still renders with garbled storage | as described | yes | FAIL (bug) |
| TB-G3-GS02 | Garbled storage (Study) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; practice subject picker usable | as described | yes | FAIL (bug) |
| TB-G3-GS03 | Garbled storage (Study) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; mock usable (picker or sheet) | as described | yes | pass |
| TB-G3-GS04 | Garbled storage (Study) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; mock never shows NaN | as described | yes | FAIL (bug) |
| TB-G3-GS05 | Garbled storage (Study) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; timer usable | as described | yes | pass |
| TB-G3-GS06 | Garbled storage (Study) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; predictor form usable | as described | yes | pass |
| TB-G3-GS07 | Garbled storage (Study) | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; Exams tab still renders (Today card may be hidden) | as described | yes | pass |
| TB-G3-ER01 | Console errors | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; no uncaught errors | as described | yes | FAIL (bug) |
| TB-G3-ER02 | Console errors | Clean reset, right shape but bad values (ea-prac-sub "__proto__", ea-mock cur.t0 "abc", HTML in ea-me, 500 long school dates ...), all flags; no module errors logged | as described | yes | FAIL (bug) |
| TB-S1-SF01 | Single flag / clear flags | Clean reset, /?flags=money; ?flags=money: money sections show | as described | yes | pass |
| TB-S1-SF02 | Single flag / clear flags | Clean reset, /?flags=money; ?flags=money: other gated sections stay hidden | as described | yes | pass |
| TB-S1-SF03 | Single flag / clear flags | Clean reset, /?flags=money; ?flags=money: mock and predictor hidden | as described | yes | pass |
| TB-S0-SF04 | Single flag / clear flags | After S1, load /?flags=; ?flags= (empty) clears saved flags | as described | yes | pass |
| TB-S0-SF05 | Single flag / clear flags | After S1, load /?flags=; after clearing: no gated section | as described | yes | pass |
| TB-L375-LY01 | Layout, tap targets, ids | 375x812 viewport, clean reset, all flags, every section open; Guide, all sections open at Wpx: no horizontal overflow | as described | yes | pass |
| TB-L375-LY02 | Layout, tap targets, ids | 375x812 viewport, clean reset, all flags, every section open; Guide controls ≥44px tall at Wpx | as described | yes | pass |
| TB-L375-LY03 | Layout, tap targets, ids | 375x812 viewport, clean reset, all flags, every section open; no duplicate ids on the Guide tab with every section open | as described | yes | pass |
| TB-L375-LY04 | Layout, tap targets, ids | 375x812 viewport, clean reset, all flags, every section open; Study, all sections open (mock mid-attempt, predictor results, compare ×3) at Wpx: no horizontal overflow | as described | yes | pass |
| TB-L375-LY05 | Layout, tap targets, ids | 375x812 viewport, clean reset, all flags, every section open; Study controls ≥44px tall at Wpx | as described | yes | pass |
| TB-L375-LY06 | Layout, tap targets, ids | 375x812 viewport, clean reset, all flags, every section open; no duplicate ids on the Study tab with every section open | as described | yes | pass |
| TB-L375-LY07 | Layout, tap targets, ids | 375x812 viewport, clean reset, all flags, every section open; wide tables scroll inside their box | as described | yes | pass |
| TB-L375-ER01 | Console errors | 375x812 viewport, clean reset, all flags, every section open; no uncaught errors | as described | yes | pass |
| TB-L375-ER02 | Console errors | 375x812 viewport, clean reset, all flags, every section open; no module errors logged | as described | yes | pass |
| TB-L320-LY01 | Layout, tap targets, ids | 320x700 viewport, clean reset, all flags, every section open; Guide, all sections open at Wpx: no horizontal overflow | as described | yes | pass |
| TB-L320-LY02 | Layout, tap targets, ids | 320x700 viewport, clean reset, all flags, every section open; Guide controls ≥44px tall at Wpx | as described | yes | pass |
| TB-L320-LY03 | Layout, tap targets, ids | 320x700 viewport, clean reset, all flags, every section open; no duplicate ids on the Guide tab with every section open | as described | yes | pass |
| TB-L320-LY04 | Layout, tap targets, ids | 320x700 viewport, clean reset, all flags, every section open; Study, all sections open (mock mid-attempt, predictor results, compare ×3) at Wpx: no horizontal overflow | as described | yes | pass |
| TB-L320-LY05 | Layout, tap targets, ids | 320x700 viewport, clean reset, all flags, every section open; Study controls ≥44px tall at Wpx | as described | yes | pass |
| TB-L320-LY06 | Layout, tap targets, ids | 320x700 viewport, clean reset, all flags, every section open; no duplicate ids on the Study tab with every section open | as described | yes | pass |
| TB-L320-LY07 | Layout, tap targets, ids | 320x700 viewport, clean reset, all flags, every section open; wide tables scroll inside their box | as described | yes | pass |
| TB-L320-ER01 | Console errors | 320x700 viewport, clean reset, all flags, every section open; no uncaught errors | as described | yes | pass |
| TB-L320-ER02 | Console errors | 320x700 viewport, clean reset, all flags, every section open; no module errors logged | as described | yes | pass |
| TB-N-PRED | College predictor | node exam-app/tools/test_qab_predictor.mjs: independent decoder of DD_PRED_ROWS vs unpack() for all files; IIT Bombay CSE OPEN 67/68, female 395/396, OBC-NCL 62/63, PwD 6; GEN never gets OBC rows; no preparatory rows; NIT Warangal HS 4034/4035, OS 2581/2582; 150 random inputs against an independent matcher; sorted by closing rank | 39 checks | yes (Node) | 39/39 pass |
| TB-N-MOCK | Timed mock | node exam-app/tools/test_qab_mock.mjs: hand-scored UCEED attempt 14.29/200 (sections 4/56, 8/60, 2.29/84); 7 wrong MCQs = -4.97; all correct = 200; garbled answers; NAT edges; ACET all wrong = 0 | 16 checks | yes (Node) | 16/16 pass |
| TB-N-MONEY | Money tools | node exam-app/tools/test_qab_money.mjs: cost hand totals; INR format; negative / 4.5 years / 11 years / 1e5 / Devanagari digits / >1e10 / paise; finder results (CSSS, INSPIRE-SHE); every official figure has an https government source and a past check date; CSAB/MCC seat fees null; no advice wording | 33 checks | yes (Node) | 33/33 pass |
| TB-N-PLAN | Planner | node exam-app/tools/test_qab_planner.mjs: date maths (leap day, year end), study days, plan build (revision week, Sundays, ticks, overflow), Today picks, V.* validators with garbled and prototype-named values, Hindi school dates, revision countdown rendered on the day before and on the exam day | 38 checks | yes (Node) | 37/38 pass (exam-day '0 days' bug) |
| TB-N-GUIDES | Board guides, documents, paths, calm, eligibility | node exam-app/tools/test_qab_guides.mjs: section ids and gates; marks split rows sum to 100; practicals window; ISC facts; every gb-* link https/noopener on an official domain; garbled ea-gb-day / ea-docs; docs progress; doc-validity 1 Apr 2026; calm stores nothing, tel links and safe phrases; quiz scoring; NIOS and drop-year facts | 94 checks | yes (Node) | 94/94 pass |
| TB-M-KB1 | Keyboard: money finder | 320 px, all flags: focus the finder summary, press Tab 4 times, then Enter | focus ring visible on every stop (solid outline); Enter answers and moves to Question 2; focus goes to the question block; hash unchanged | no (manual, real key presses) | pass |
| TB-M-KB2 | Keyboard: focus timer | 320 px: focus Start, press Enter | timer starts, focus moves to Pause with a visible outline | no (manual) | pass |
| TB-M-SS | Screens at 375 px | Screenshots of the mock answer sheet and predictor results at 375 px | no page overflow; tables scroll inside their box | no (manual) | pass; clock not visible while scrolling the mock sheet (low bug) |
| TB-M-MO07 | Money finder close | Answer all 5 questions, close the section with its summary, open it again (repeated twice by hand) | Question 1 of 5, no results | no (manual repro) | FAIL: results still shown |
| TB-M-PD13 | Predictor keyword filter | JEE Adv CRL 500 and JEE Main CRL 20000 (Kerala): type 'qqzzxx' in the filter | message says no row matches the filter | no (manual repro) | FAIL: says no closing rank was at or beyond your rank; titles show ': 0' |

## Not tested

- Data values against the live official PDFs and portals (JoSAA OR-CR, NTA, CBSE, NSP): the suite checks the app against its own data files and the sources they cite, and check_facts.mjs passed (435 facts, 0 problems).
- HEIC / iPhone photos, real camera input, and the actual download or share sheet on a real phone.
- Notifications and background timers when the phone is locked.
- Screen readers (only labels, aria-pressed, aria-live and focus order were checked).
- Hindi interface strings (only Hindi typed into inputs was tested).
