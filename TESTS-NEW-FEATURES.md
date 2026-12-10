# Deadline Dost: new features (8 Dec 2026) and test results

All of this is local only (not pushed). It was tested on 8 Dec 2026 by 8 Sonnet testers, each against its own local server (ports 8801–8808), plus checks in the main session. Full case tables, with steps, expected and actual results, are in `exam-app/research/tests/01…08-*.md`.

## New features built today

| # | Feature | What it is |
|---|---|---|
| 1 | Google-friendly pages | A static page per exam (88 pages), an About page, sitemap.xml (90 URLs) and robots.txt, built by `tools/make_pages.mjs` |
| 2 | Commerce and Arts streams | Catalogue grows from 62 to 88 exams, with Commerce and Arts stream chips, new categories, and the CBSE Class 12 board exam entry |
| 3 | Previous cut-offs | `cutoffs.js` (55 exams, 170 rows), loaded only when needed. Shown in the exam details sheet and on the exam pages |
| 4 | Mic and read-aloud | Ask Dost takes spoken questions (English or Hindi) and reads replies aloud. Runs in the browser only |
| 5 | Theme switch | Auto, Light, Dark and Doomsday, remembered between visits, also on the static pages |
| 6 | 📚 Boards tab | CBSE Class 12 Physics 2022–2026: 909 questions, 31 papers, chapter and unit weightage, top topics, official file links |
| 7 | ₹15 UPI support button | Pay link on phones and a QR code. The UPI ID is never shown as text |
| 8 | Chat and offline updates | Gemini backup when Groq fails, better exam matching (common words like "exam" no longer count), offline cache version ea-v19 |

## Results

| Area | Cases | Pass | Fail | Not run | Details |
|---|---|---|---|---|---|
| 1 Google-friendly pages | 24 | 19 | 0 | 3 (+2 info) | 01-seo-pages.md |
| 2 Streams | 32 | 28 | 2 | 1 | 02-streams.md |
| 3 Cut-offs | 27 | 22 | 1 | 4 | 03-cutoffs.md |
| 4 Mic and read-aloud | 34 | 28 | 2 | 4 | 04-voice.md |
| 5 Themes | 20 | 17 | 3 | 0 | 05-themes.md |
| 6 Boards | 22 | 17 | 4 | 1 | 06-boards.md |
| 7 Support button | 27 | 20 | 4 | 1 | 07-support.md |
| 8 Chat, offline, older features | 40 | 38 | 1 | 1 | 08-chat-offline-regression.md |
| Main-session checks | 8 | 7 | 1 | 0 | below |
| **Total** | **234** | **196** | **18** | **15** | |

The older automated suite still passes 125 of 125.

Main-session checks:
- 6 exam pages at 375px in Light and Doomsday: no sideways scroll. This covers the narrow-screen checks the page and cut-off testers could not run.
- Cut-off table inside the exam details sheet: it scrolls inside its own box.
- **One new failure** (in the table below as M-1).

No failure is a crash or data loss. All are small, but four should be fixed before the push (marked **fix first**).

## Failures

| ID | Severity | Problem | Where | Suggested fix |
|---|---|---|---|---|
| BRD-02 | **fix first** | One 2025 question (55/6/1 Q15, X-rays assertion–reason) has chapter 0, so it never shows in any chapter list | `research/boards/physics/questions.tsv` row 595 | Set its chapter. Make `make_boards.mjs` fail on chapter 0 |
| BRD-12 | **fix first** | Chapter averages ignore the year filter. Picking 2023 still shows the 2023–26 average | `pwa/index.html:922` `chAvg` | Use the per-year value (`bVal`) and relabel the line when one year is picked |
| M-1 | **fix first** | Exam details sheet scrolls sideways on phones when the syllabus note holds a long link (JEE Main) | syllabus note `p.meta` in the sheet | Add `overflow-wrap:anywhere` to sheet text |
| SUP-19 | **fix first** (privacy) | The UPI ID is still inside the phone pay link (not visible, but crawlers and view-source can read it). The QR holds it too | `tools/make_pages.mjs:35,40`, `pwa/index.html` supLink | Drop the pay link from the About page. Decide whether to keep it in the app |
| STR-23 | minor | Searching "hotel management" finds nothing (NCHM keywords lack it) | `pwa/data.js:44`, `index.html:723` | Match each word of the search separately, or add keywords |
| STR-24 | minor | Search with leading or trailing spaces finds nothing | `pwa/index.html:720` | `S.q.trim().toLowerCase()` |
| XC-03 | minor | Chat ranks cbse12 above CA Foundation for "CA foundation date" (part-word matching) | `netlify/functions/chat.mjs:85` | Match whole words and add date/when to STOP |
| VOX-27 | minor | Read-aloud pauses at every dot ("B.E./B.Tech" is read in pieces) | `pwa/index.html:1108` | Split only at punctuation followed by a space |
| VOX-26 | minor | At 375px the chat box is cramped beside the mic and language buttons | chat form CSS | Shorter placeholder, or buttons on their own row |
| BRD-18 | minor | Picking a year with the keyboard loses focus | Boards render | Refocus the chip after render |
| BRD-19 | minor | Changing the year closes open chapter lists | Boards render | Remember the open chapters |
| THM-1 | minor | Light-mode "Expected" tag contrast 4.49:1 (needs 4.5) | `--e` in `index.html:26` | Darken slightly (#566870) |
| THM-2 | minor | Input borders low contrast (1.7–2.2:1, needs 3:1). Older issue | `--ctl` | Darken the border colour |
| THM-3 | minor | Static pages keep a teal browser bar in Light and Doomsday | `make_pages.mjs` head script | Set theme-color in the early script |
| SUP-14 | minor | Clicking the dialog's own padding closes it | `pwa/index.html:1473` | Check click position against the box |
| SUP-21 | low | QR path check allows `//other-site/x.png` (owner config only) | `index.html:1465`, `make_pages.mjs:36` | Stricter regex |
| SUP-25 | low | QR image not pre-cached for offline | `pwa/sw.js:4` | Add to SHELL and bump the version |
| CUT-06 | low | Two SSC GD rows per year with identical labels | `research/` sscgd data | Give each row a distinguishing label |

## Not run (needs a real phone or a person)

- Mic accuracy in English and Hindi, the permission prompt, Hindi voices, iPhone Safari, and behaviour with the screen locked.
- Tapping "Pay ₹15 with UPI" opens the UPI app with ₹15.
- Real offline mode in a browser (the built-in browser cannot register the service worker). Offline was simulated in Node instead.
- Reduced-motion for Doomsday (checked in code only).

## Fixes (8 Dec 2026, after testing)

All 18 failures were fixed and re-checked in the browser at 375px. The automated suite now passes 127 of 127 (2 new support checks added). Not pushed.

| ID | Fix | Re-check |
|---|---|---|
| BRD-02 | Unassigned questions now show under "Not in a listed chapter" (1 question); `make_boards.mjs` still warns | Row shows, 1 question |
| BRD-12 | Chapter marks follow the year filter; intro line says "Marks in the 2023 main paper" | Ch 1: ~3.2 average → ~5.8 for 2023 → back to ~3.2 |
| BRD-18/19 | Year and "all topics" buttons keep focus and open chapter lists | Focus stays on 2023; Ch 9 stays open with 114 questions |
| M-1 | `.sheet{overflow-wrap:anywhere}` | JEE Main sheet: no sideways scroll |
| SUP-19 | **QR-only support.** UPI ID removed from `data.js`; the button shows when a QR is set. Phones get a "screenshot, then scan from gallery" tip instead of the pay link. About page has no pay link | No UPI ID in the app, `data.js` or the About page |
| SUP-14 | Only taps outside the dialog box close it | Padding tap keeps it open; backdrop tap closes |
| SUP-21 | QR path must be a local relative file (no `/`, `//` or `..`) | Regex in both files |
| SUP-25 | QR added to the offline cache; cache version `ea-v20` | sw.js checked |
| STR-23/24 | Search trims spaces and matches each word; NCHM keywords include "hotel management" | "hotel management" finds NCHM; "  clat  " finds CLAT |
| XC-03 | Chat matches whole words (4+ letters may match a longer word); date/dates/when/last/kab ignored | "CA foundation date" → CA Foundation first; 9 sample questions ranked sensibly |
| VOX-27 | Read-aloud splits only at punctuation followed by a space | "B.E./B.Tech" stays whole |
| VOX-26 | Under 420px the chat input takes the full row; mic, language and Send sit below | Input 346px wide, no overflow |
| THM-1 | `--e` darkened to #566870 | Expected tag 5.3:1 |
| THM-2 | Inputs and chips use a darker border (58% of the text colour) | Darker in all themes |
| THM-3 | Static pages set the browser-bar colour from the saved theme | Doomsday page bar #0d0b0a |
| CUT-06 | SSC GD rows labelled "CBE, for PET/PST" or "Final" | Labels distinct on the page |
