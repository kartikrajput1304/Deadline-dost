# Tester A: core app and content (new features, 10 Dec 2026)

Scope: the new 🧭 Guide tab and the Boards → 📚 Study rename, new date kinds and the top countdown, exam-sheet sections from modules, the module system (DD API, lazy loading, flags, offline), Study topic explanations, UCEED and JEE Main Paper 2 past papers, free voice chat, and Ask Dost basics.

**How it was run**
- Browser: `suite-A.js` (this folder), served as `/__suite.js` by a copy of `test_server.mjs` (fake `/api/chat`, no real AI call) on port 8801, in a tab of its own. A clean reset ran before every run: localStorage, sessionStorage, caches and service workers cleared from `/__last`.
- Modes: `window.__MODE` = `main`, `flags`, `flags2`, `flags3`, `cold`, `fallback`, `fallback-all`, `fail-404`, `layout` (run at 375 × 812 and 320 × 700).
- Node, built-ins only: `exam-app/tools/test_qaa_dates.mjs`, `test_qaa_modules.mjs`, `test_qaa_sw.mjs`.
- Every failure below was reproduced at least twice. The main run was done 3 times; its final result was 118 / 126.

**Totals**
| Kind | Checks | Passed |
|---|---|---|
| Browser | 167 | 152 |
| Node | 336 | 321 |
| **All** | **503** | **473** |

All 30 failures are app or data problems; none is a test problem. They are listed under Bugs at the end.

Result key: **PASS**, **FAIL (bug n)**, **NOT RUN** (with the reason). Automated: yes / no.

## Tabs and navigation
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-NV00 | Lazy Guide | Load the app and look at the scripts on the page | `mods/docs.js` is not loaded before Guide opens | yes | PASS |
| TA-NV01 | Tabs | Read the tab bar | Exams, Calendar, Alerts, Careers, Study, Guide, in that order | yes | PASS |
| TA-NV02 | Rename | Read the Study tab | Shows 📚 Study, and "Boards" no longer appears | yes | PASS |
| TA-NV03 | Guide tab | Read the new tab | Shows 🧭 Guide | yes | PASS |
| TA-NV04 | Keyboard | Inspect the tabs | All are `<button>`s and reachable with Tab | yes | PASS |
| TA-NV05 | Guide tab | Tap Guide | Hash is `#guide`, and only Guide has aria-current | yes | PASS |
| TA-NV06 | Lazy load | Open Guide for the first time | The Guide modules load and their sections appear | yes | PASS |
| TA-NV07 | Old route | Open `#boards` | The Study tab opens and shows the board papers | yes | PASS |
| TA-NV08 | Odd route | Open `#study` | Falls back to Exams with no error | yes | PASS |
| TA-NV09 | Back | Guide → Careers, then Back | Returns to Guide | yes | PASS |
| TA-NV10 | Forward | Then Forward | Returns to Careers | yes | PASS |
| TA-NV11 | Focus | Focus Guide and activate it | Focus stays on the tab | yes | PASS |
| TA-NV12 | Visible focus | Focus a tab | `:focus-visible` outline is at least 2 px | yes | PASS |

## Guide tab
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-GD01 | Guide | Open Guide | Heading, intro, and one index chip per section (20 or more sections) | yes | PASS |
| TA-GD02 | Groups | Open Guide | Group headings are shown | yes | PASS |
| TA-GD03 | Board guides | Open Guide | gb-papers, gb-practicals, gb-internal, gb-examday and gb-results are shown | yes | PASS |
| TA-GD04 | Gates | No flags | calm, photo, quiz, money-*, gb-recheck, gb-supp, gb-improve, paths-nios and paths-drop are absent from both the sections and the chips | yes | PASS |
| TA-GD05 | Gates | No flags | `money-data.js` is never downloaded | yes | PASS |
| TA-GD06 | Default state | Open Guide | Every section starts closed | yes | PASS |
| TA-GD07 | Links | Open Guide | Every link is https, opens in a new tab, with noopener | yes | PASS |
| TA-GD08 | Index chip | Tap the "Category certificates" chip | `#guide/ap-category` opens and scrolls into view | yes | PASS |
| TA-GD09 | Gated deep link | Open `#guide/gb-recheck` with no flag | Guide shows normally; the gated section stays hidden | yes | PASS |
| TA-GD10 | Odd input | Open `#guide/NOT_VALID!!` | Falls back to `#guide` | yes | PASS |
| TA-GD11 | Very long input | Open `#guide/` followed by 60 a's | Falls back to `#guide` | yes | PASS |
| TA-GD12 | Re-render | Open 2 sections, then call `DD.render()` | Both stay open | yes | PASS |
| TA-GD13 | Re-render | Open `#guide/ap-proof`, close that section by hand, then redraw | It stays closed | yes | **FAIL (bug 8)** |
| TA-GD14 | Hindi setting | Set `ea-lang` to hi | Guide still renders in English, with no raw string keys | yes | PASS |
| TA-GD15 | Width | Open Guide | No horizontal overflow | yes | PASS |
| TA-GD16 | Index order | Compare the chips with the sections | Chips follow the same order and groups as the sections | yes | **FAIL (bug 11)** |
| TA-GD20 | Cold deep link | Fresh load of `/#guide/pg-moving` | The section is open | yes | PASS |
| TA-GD21 | Cold deep link | Same | The section is scrolled into view | yes | **FAIL (bug 6)**; also failed for `#guide/adm-report` |
| TA-GD22 | Cold deep link | Same | The Guide tab is marked current | yes | PASS |

## Module system
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-MS01 | DD | Inspect `self.DD` | It is frozen and `v` is 1 | yes | PASS |
| TA-MS02 | DD | Try to change `DD.toast` and add `DD.zz` | Neither changes | yes | PASS |
| TA-MS03 | Storage | `DD.set` with a bad key and an over-long key; `DD.get` with a default | Only `ea-*` keys of 30 characters or fewer are saved; the default comes back | yes | PASS |
| TA-MS04 | DD.section | Register a bad id, a duplicate id and an unknown area | All three are rejected | yes | PASS |
| TA-MS05 | DD.on | Register a second handler for `docs-tick` | The original handler still runs; the second never does | yes | PASS |
| TA-MS06 | Boot group | Load the app | All 5 boot modules are loaded, and `DD_FACTS` is set | yes | PASS |
| TA-MS07 | Guide group | Open Guide | All 7 Guide modules are loaded | yes | PASS |
| TA-MS08 | sw.js | Fetch sw.js | VERSION is ea-v28, and every boot module is in SHELL | yes | PASS |
| TA-MS09 | sw.js | Fetch every SHELL file | Every one returns 200 | yes | PASS |
| TA-MS10 | `[data-dd]` action | Tick an item in the Documents checklist | `ea-docs` is saved and the section stays open | yes | PASS |
| TA-FL01a/b | Flags | `?flags=planb,money,calm,photo,quiz`, then reload without the query | `ea-flags` is saved and still set after the reload | yes | PASS / PASS |
| TA-FL02a/b | Flags | Same | `DD.flag()` matches the saved flags | yes | PASS / PASS |
| TA-FL03a/b | Flags | Open Guide | The gated sections are visible | yes | PASS / PASS |
| TA-FL04a/b | Flags | Open Guide | The gated sections are in the chip index | yes | PASS / PASS |
| TA-FL05a/b | Flags | Open Guide | Predictor and mock stay hidden (their flags are off) | yes | PASS / PASS |
| TA-FL09 | Money data | money flag on | `money-data.js` loads | yes | PASS |
| TA-FL14 | data-v fix | Tap a scholarship-finder answer | Stays on the Guide tab | yes | PASS |
| TA-FL15 | data-v fix | Tap a photo-checker button | Stays on the Guide tab | yes | PASS |
| TA-FL16 | Gated deep link | `#guide/gb-supp` with the flag on | The section opens | yes | PASS |
| TA-FL17a/b, 18a/b | Errors | Flags runs | No uncaught errors and no module errors | yes | PASS |
| TA-FL10 | Odd flags | `?flags=<img onerror>,UPPER,ok-1` | Only `["ok-1"]` is saved | yes | PASS |
| TA-FL11 | Odd flags | Same | The gated sections are hidden again | yes | PASS |
| TA-FL12 | Odd flags | Same | No script runs | yes | PASS |
| TA-FL13 | Odd flags | Same | No errors | yes | PASS |
| TA-OF05 | Partial module failure | `docs.js` and `eligibility.js` are answered with `index.html` | The other guides still show | yes | PASS |
| TA-OF06 | Partial module failure | Same | Their sections are absent and the app keeps working | yes | PASS |
| TA-OF07a/b | Module failure | Every Guide-only module gets `index.html` (a), or a 404 (b) | The tab says some guides couldn't load | yes | **FAIL (bug 5)** (twice each) |
| TA-OF08a/b | Retry | Leave the tab and come back once the files are reachable | The missing guides load | yes | **FAIL (bug 5)** |
| TA-OF09 | Real offline in the browser | Make one online visit, then go offline and reload | The boot modules work | no | **NOT RUN**: the Browser pane cannot register a service worker ("unknown error fetching the script" although sw.js returns 200). Simulated in Node instead (S01–S14). |
| S01–S14 | sw.js in Node | Run the real sw.js against a fake Cache Storage and a fake network | ea-v28; every SHELL file exists; old cache deleted and ea-state kept; offline, the page, the boot modules and visited Guide modules are served; `?flags` pages are served; an unvisited Study module gets `index.html`; `/api/` and `/exam/` pages are never served from the cache; offline updates.json returns 503 | yes | PASS (24/24) |
| M00–M09 | Modules in Node | Load all MODS files with a DD built from the app's own helpers | Load without error; ids and action names unique; gates are only contract flags; calm, photo, mock, predictor and money are fully gated; quiz and the planb guides are gated; the open board guides are not; no money data without the flag | yes | PASS |
| M25–M28 | Modules in Node | Render every guide, study and examsTop section, with no flags and with all flags | Each renders a string with safe links and a title; no `#guide/` link points to a missing or gated section | yes | PASS |
| M33 | Hindi | `lang` = hi | Every ungated guide still renders | yes | PASS |

## Exams tab: date kinds and the top countdown
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-EX01 | Kind labels | Call `DD.kindLabel` for every kind | Correction window, Admit card, Answer key, Result, Re-check window, Supplementary exam, Counselling round, Scholarship; unknown kinds show Notice | yes | PASS |
| TA-EX02 | Countdown | No follows | Shows the soonest form or exam date | yes | PASS |
| TA-EX03 | Countdown | No follows | Never names an admit card, result, answer key, correction or re-check | yes | PASS |
| TA-EX04 | Next 3 | No follows | The three rows are form or exam rows only | yes | PASS |
| TA-EX05 | Countdown | Follow only NID (its admit card is today) | Shows "NID DAT: exam" in 10 days, not "Today" | yes | PASS |
| TA-EX06 | Card | NID card | "Admit card today" with its label | yes | PASS |
| TA-EX07 | Card | NID card | An admit card is not marked urgent | yes | PASS |
| TA-EX08 | Sheet | NID sheet | Form, Admit card, Exam, Correction window, Result and Re-check window rows | yes | PASS |
| TA-EX09 | Status | NID sheet | Every row shows ✓ Official | yes | PASS |
| TA-EX10 | Checked date | NID sheet | Says "Dates checked on 10 Dec 2026" | yes | PASS |
| TA-EX11 | Source | NID sheet | The Dates table links the official source of its rows | yes | **FAIL (bug 7)** |
| TA-EX12 | JEE Main | JEE Main sheet | 7 rows; Session 1 Official, Session 2 Reported | yes | PASS |
| TA-EX13 | JEE Main | JEE Main sheet | Correction window 8–10 Feb; 2 admit-card rows | yes | PASS |
| TA-EX14 | VITEEE | VITEEE sheet | Form is Official; admit card and exam say tentative and are Reported | yes | PASS |
| TA-EX15 | CA Foundation | CA Foundation sheet | 3, 5, 7 and 9 Jan 2027, Official | yes | PASS |
| TA-EX16 | NIFT | NIFT sheet | Exam 10 Jan, admit card 4 Jan, Official; the old Feb row is gone | yes | PASS |
| TA-EX17 | Calendar | Open Calendar | Admit card, correction window and result rows are labelled | yes | PASS |
| TA-EX18 | Calendar | Open Calendar | No overflow | yes | PASS |
| K01–K04 | Labels in Node | Use `kindLabel` from index.html; compare with chat.mjs KIND | All labels right; no new kind starts with form or exam; Ask Dost knows every kind | yes | PASS |
| D01–D13 | data.js in Node | Check every event | 88 exams; real dates; end not before start; status o, r or e; a label for every kind; https sources on an official or exam-body domain; checked date set and not in the future; no duplicate kinds | yes | PASS |
| R01–R04 | Report dates in Node | The 20 dates named in the finishing report | Dates and status as reported; display text matches the dates; tentative rows say so | yes | PASS |
| R05–R07 | JEE Main Paper 2 | Compare jeep2 with jeemain | Paper 2 rows agree with the official JEE Main sessions | yes | **FAIL (bug 12)** |
| C01–C02 | Countdown wording | `cdOf` from index.html, run with a test date while a correction or re-check window is open | No "window window" | yes | **FAIL (bug 10)** |
| C03–C08 | Countdown wording | Same | Future windows count to their start; "Exam window ends"; "Form closes tomorrow" is urgent; an admit card today is not urgent; "~" on Expected dates; rowLabel is right | yes | PASS |
| T01–T03 | Countdown rule | renderTicket source and the data | Filters to form and exam; with NID only, the 20 Dec exam leads | yes | PASS |
| P01–P03 | Static pages | exam/{jeemain,nid,nift,viteee,cafnd} | Every row with its status; "Dates checked on 10 Dec 2026" | yes | PASS |
| P04 | Static pages | Same | New kinds are labelled | yes | **FAIL (bug 9)** (jeemain, nid) |
| P05–P06 | Source | Static pages and the app | The source of each dated row is shown | yes | **FAIL (bug 7)** |

## Exam sheet: module sections
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-SH01 | Before you apply | JEE Main | The section is present and closed | yes | PASS |
| TA-SH02 | Before you apply | Open it | Official site link, "Have ready" and "Common mistakes" | yes | PASS |
| TA-SH03 | Before you apply | Open it | Application fee with General ₹1,000, ✓ Official and Source | yes | **FAIL (bug 1)** |
| TA-SH04 | Before you apply | NTA exam | NTA practice-test link | yes | PASS |
| TA-SH05 | Before you apply | Read the labels | Labels are words (not kbMin, fmt, correct…) | yes | **FAIL (bug 2)** |
| TA-SH06 | Before you apply | Read the links | 3 guide links | yes | PASS |
| TA-SH07 | Marking & fees | Open it | Marking scheme and fee table | yes | PASS |
| TA-SH08 | Weightage | Open it | JEE Main chapter bars load | yes | PASS |
| TA-SH09 | If not this… | Open it | Other, real exams; never JEE Main itself | yes | PASS |
| TA-SH10 | Order | Read the sheet | Module sections come before Careers | yes | PASS |
| TA-SH11 | Re-render | Open Marking & fees, then tap Follow in the sheet | It stays open and nothing else opens | yes | PASS |
| TA-SH12 | Re-render | JEE Main: open Syllabus, then Follow | Syllabus stays open | yes | **FAIL (bug 3)** |
| TA-SH12b | Re-render | NEET: open Syllabus, then Follow | Syllabus stays open and "Before you apply" stays closed | yes | **FAIL (bug 3)** (Before you apply opens instead) |
| TA-SH13 | Guide link | Tap "Full guide: form mistakes" | The sheet closes and that guide opens | yes | PASS |
| TA-SH14 | If not this… | Tap an exam | That exam's sheet opens | yes | PASS |
| TA-SH15 | Board exam | cbse12 | No "Before you apply" | yes | PASS |
| TA-SH16 | Board weightage | cbse12 | 11 subject chips and Physics bars | yes | PASS |
| TA-SH17 | Board weightage | Tap Chemistry | Its bars load in place | yes | PASS |
| TA-SH18 | Fact rule | A fee whose status is not `o` | The number is hidden and it says "Not confirmed yet" | yes | PASS |
| TA-SH19 | Sweep | Open all 88 sheets | No undefined or NaN; Before you apply on every entrance exam | yes | PASS |
| TA-SH20 | Errors | Same | No module errors | yes | PASS |
| M10–M11, M13–M14 | Sheets in Node | Render every sheet section for all 88 exams | No throw, no undefined or NaN, safe links; apply-before shows on every non-board exam only; planb lists only other, real exams | yes | PASS |
| M12 | Labels in Node | Same | No raw data keys used as labels | yes | **FAIL (bug 2)**: 86 labels across 11 exams |
| M15–M24 | Fact rule in Node | `ddFact` from index.html, plus sheet sections | A number shows only when st is "o", with Source and checked date; r, e and c hide it; http and javascript: sources are not linked; values are escaped; a bad checked date is hidden | yes | PASS |
| M34 | Fee in Node | Before you apply, every exam with an official fee | Shows "Application fee" | yes | **FAIL (bug 1)**: jeemain, viteee, clat, nid, nift |

## Exams-tab card (clash and fee total)
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-ET01 | Card | Fewer than 2 follows | No card | yes | PASS |
| TA-ET02 | Clash | Follow JEE Main and Paper 2 | Overlap warning | yes | PASS |
| TA-ET03 | Fee total | Same | Asks for a category | yes | PASS |
| TA-ET04 | Fee total | Pick General | `ea-cat` is saved and official fees are added up | yes | PASS |
| TA-ET05 | Keyboard | Pick General with focus on the chip | Focus stays on the chip | yes | **FAIL (bug 4)**: focus goes to `<body>` |
| TA-ET06 | State | Same | The chip is aria-pressed | yes | PASS |
| TA-ET07 | Link | Tap an exam name | Its sheet opens | yes | PASS |
| TA-ET08 | Clear | Tap Clear | The category is cleared | yes | PASS |
| M29–M32 | Node | Clash and fee logic | Overlap; asks for a category; General total uses the official fee; a bad saved category is ignored | yes | PASS |

## Study tab and topic explanations
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-ST01 | Study | Open Study | Board papers, then the study modules | yes | PASS |
| TA-ST02 | Lazy load | Same | `planner.js` loads now | yes | PASS |
| TA-ST03 | Learn these topics | Open chapter 11 | The block is shown | yes | PASS |
| TA-ST04 | Watch | Open a topic | The Watch link is https, opens in a new tab, with noopener | yes | PASS |
| TA-ST05 | PDF | Check PDF links | Official (NCERT or CBSE) and marked PDF | yes | PASS |
| TA-ST06 | Double-check | Check topics | The note shows only on flagged topics | yes | PASS |
| TA-ST07 | Learn → | Tap it | Opens the chapter and topic and focuses it | yes | PASS |
| TA-ST08 | Come back | Go to Exams, then back to Study | The guide is not downloaded again; Learn buttons are shown | yes | PASS |
| TA-ST09 | Come back | Tap Learn → again | Still works | yes | PASS |
| TA-ST10 | Come back | Same | No duplicate blocks | yes | PASS |
| TA-ST11 | Parent summary | No follows | Says to follow some exams | yes | PASS |
| TA-ST12 | Width | Open Study | No overflow | yes | PASS |
| TA-ST13 | Deep link | `#boards/tools-parent` | The section opens | yes | PASS |

## Past papers (UCEED, JEE Main Paper 2)
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-PP01 ×2 | Papers | Open Past papers for uceed and for jeep2 | Bars, official https links, the not-a-prediction note, no NaN | yes | PASS / PASS |
| TA-PP02 ×2 | Weightage | Same exams | "Where the marks come from" uses the same papers | yes | PASS / PASS |
| TA-PP03 | Ask Dost | "UCEED important chapters…" | Only UCEED's papers reach the AI | yes | PASS |
| TA-PP04 | Ask Dost | "JEE Main Paper 2 B.Arch important topics…" | Paper 2's papers, not Paper 1's | yes | PASS |
| TA-PP05 | Ask Dost | A date question | No papers data | yes | PASS |

## Free voice chat (fake SpeechRecognition through its prototype; speech synthesis stubbed)
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-VC01 | Home card | Look at the home screen | "Talk to Dost": free, no ₹, both buttons | yes | PASS |
| TA-VC02 | Voice offer | Tap "Talk by voice" | Chat opens with the offer (AI, not a human; don't say your name, phone number or marks) | yes | PASS |
| TA-VC03 | Start | Tap Start talking | Listening state with a Stop button | yes | PASS |
| TA-VC04 | Stop | Tap Stop | Voice chat stops and the button resets | yes | PASS |
| TA-VC05 | Hindi speech | Speak a question in Hindi | Sent to the chat and the answer is read aloud | yes | PASS |
| TA-VC06 | Limit | After one spoken question | The counter shows 19 of 20 | yes | PASS |
| TA-VC07 | Silence | Say nothing | Stops with a message | yes | PASS |
| TA-VC08 | Shared limit | 20 questions already typed today | Voice does not start and says why | yes | PASS |
| TA-VC09 | Type | Tap "Type a question" | Chat opens without the voice panel | yes | PASS |
| TA-VC10 | Real microphone | Talk with a real microphone | Works end to end | no | **NOT RUN**: needs a real microphone and speech service |

## Ask Dost basics
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-CH01 | Empty input | Submit only spaces | Not sent and not counted | yes | PASS |
| TA-CH02 | Reply | Ask a question | A reply comes back; counter 19 of 20 | yes | PASS |
| TA-CH03 | Safety | Reply contains HTML | Not injected | yes | PASS |
| TA-CH04 | Long input | Check the input | maxlength is 500 | yes | PASS |
| TA-CH05 | New kinds | Ask about the NID admit card | The AI gets "admit card" and 10 Dec 2026 | yes | PASS |
| TA-CH06 | Privacy | After chatting | History is in sessionStorage only | yes | PASS |
| TA-CH07 | Close | Tap Close | Returns to the tab | yes | PASS |
| TA-PR01 | Privacy | The whole main run | No request to another site | yes | PASS |
| TA-PR02 | Privacy | Read the URL | No personal data in it | yes | PASS |
| TA-ZZ01–02 | Errors | The whole main run | No uncaught errors and no module errors | yes | PASS |

## Phone width (all flags on)
| ID | Feature | Steps | Expected | Auto | Result |
|---|---|---|---|---|---|
| TA-LY01 | Tabs | 375 px and 320 px | 6 tabs fit with no overflow | yes | PASS / PASS |
| TA-LY02 | Overflow | Every tab, every Guide and Study section open, 4 sheets fully open | No horizontal overflow | yes | PASS / PASS |
| TA-LY03 | Tap size | Tabs, guide chips and summaries, module buttons | At least 44 px | yes | PASS / PASS |
| TA-LY04 | Errors | Same | No errors | yes | PASS / PASS |
| TA-LY05 | Header | Theme and text-size buttons | At least 44 px | yes | **FAIL (bug 13)**: text size is 39 × 44 (existed before this work) |
| TA-LY06 | Screenshots | 375 px: home, JEE Main Before you apply, Guide index; 320 px: Study | Looks right | no (manual) | Checked. Raw labels such as "kbMin: 10" are visible (bug 2). The Guide chip index is 2,246 px tall with all flags on (bug 11). Nothing else looked wrong. |

## Bugs
| # | Severity | Where | Summary |
|---|---|---|---|
| 1 | medium | `mods/apply.js:35`, `:42` | The fee group has an `st` key (Scheduled Tribe), so `isFact(group)` treats the whole group as one fact and drops it. "Before you apply" never shows the Application fee. The "Marking & fees" section still shows it. |
| 2 | medium | `mods/apply.js:45` (with LABEL at `:31`) | Photo, marking and eligibility facts are labelled with raw keys (kbMin, sigKbMax, fmt, bg, correct, wrong, text, stream, attempts, minPct). Sizes have no unit. This affects 11 exams. |
| 3 | medium | `index.html:1739` / `:1766` | The save selector skips `.dd-s` but finds the nested "N more chapters" details. The restore selector doesn't skip `.dd-s`. So Syllabus closes after a sheet redraw, and on exams without bars "Before you apply" opens instead. |
| 4 | medium (accessibility) | `mods/exam-tools.js:249`, `:265`, plus `index.html:615` | Category chips have no id, so `DD.render()` can't restore focus. Keyboard focus falls to `<body>`. |
| 5 | medium | `index.html:604`, `:637`, `:598` | When Guide modules fail, there is no message, because the boot guides keep the list from being empty. There is also no retry: `ddNeed` returns early once the group is loading, done or failed. And `index.html` served by the service worker counts as loaded. |
| 6 | medium | `index.html:653` | A cold deep link `#guide/<id>` opens the section but doesn't scroll to it. `ddScrolled` is set before the modules are in. |
| 7 | low | `index.html:731-732`, `:1747`; `exam-app/tools/make_pages.mjs:183` | Each date's source (the 6th element in data.js) is never shown, in the app or on the static pages. |
| 8 | low | `index.html:629`, `:642` | `S.sub` reopens a deep-linked section that was closed by hand, on every redraw. |
| 9 | low | `exam-app/tools/make_pages.mjs:50` | The static pages label correction-window and re-check rows "Notice". |
| 10 | low | `index.html:824` | An open correction or re-check window reads "Correction window window ends". The first one will show on NID from 17 Feb 2027. |
| 11 | low | `index.html:639` | Guide index chips follow the sort order across groups, not the order on the page. There are 36 chips with no flags and 49 with all flags (2,246 px at 375 px). |
| 12 | low (needs a human check) | `data.js:11` (jeep2) | Paper 2 still shows 20–30 Jan and 1–15 Apr, and has no Session 2 form row. JEE Main now shows 20–28 Jan and 2–7 Apr with a Session 2 form. I report this only as an inconsistency; I did not check the true dates. |
| 13 | low (existed before) | `index.html:480`, `:176` | The header "Aa" text-size button is 39 px wide at 375 px and 320 px. |
