# 08 Chat server, service worker, regression (tester 8)

Scripts: scratchpad t8/chat.test.mjs (stubbed fetch, fake env keys), t8/sw.test.mjs (sw.js run in a vm with in-memory caches, real HTTP to localhost:8808). Browser: own tab, port 8808.
Note: the Browser pane cannot register service workers (register() fails "unknown error fetching the script", server returns 200 text/javascript). So real offline in-browser was NOT possible; SW cases are node-simulated + code-reviewed.

| ID | What | Steps | Expected | Actual | Result |
|---|---|---|---|---|---|
| XC-01 | topExams "when is IGRUA exam" | stub fetch, POST, read FACTS | igrua first | igrua only | PASS |
| XC-02 | "pilot exam" | same | igrua in top | igrua, rrbalp | PASS |
| XC-03 | "CA foundation date" | same | cafnd first | cbse12 first, cafnd second (cbse12 matches "ca" as substring of other words and "date" in "dates"; tie 2-2) | FAIL (minor) |
| XC-04 | "CBSE board physics date" | same | cbse12 first | cbse12, cmi | PASS |
| XC-05 | "what exam after 12th commerce" | same | commerce exams | cbse12, cafnd, sscsel, cseet, cmafnd | PASS |
| XC-06 | generic "exam"/"exams" not ranking | "exam" alone; "exams date" | no matches / only via other words | "exam" gives none (falls back to the full list); "exams date" gives cbse12 only via "date" | PASS (see XC-03 re "date") |
| XC-07 | Groq 500 -> Gemini | groq 500, gem ok | gem reply | 200 "gem reply", calls groq,gem | PASS |
| XC-08 | Groq 429 -> Gemini | groq 429 | gem reply | 200 gem reply | PASS |
| XC-09 | both fail | 500/500 | friendly error | 503 {error:"busy"} (client maps to text) | PASS |
| XC-10 | groq 429 + gem 500 | | resting | 503 resting | PASS |
| XC-11 | Groq ok never calls Gemini | | only groq | calls=groq | PASS |
| XC-12 | Gemini only (no Groq key) | delete GROQ key | gem used | 200 gem reply, calls=gem | PASS |
| XC-13 | no Groq key, no GEMINI_MODEL | | off | 503 off | PASS |
| XC-14 | CHAT_ENABLED=0 | | 503 off | 503 off | PASS |
| XC-15 | kill switch + distress text | | safety reply still served | 200 safety reply | PASS |
| XC-16 | CHAT_DAILY_CAP | cap=1 after earlier calls | 429 resting | 429 resting | PASS |
| XC-17 | per-IP limit 30/day | 32 posts same IP | 429 after 30 | 429 from 31st | PASS |
| XC-18 | input limits | 501 chars; 500; blank; last=assistant; empty; bad JSON; GET; foreign Origin; 20 turns | 413;200;400;400;400;400;405;403;200 | all as expected | PASS |
| XC-19 | exam focus | focus igrua; focus unknown id | facts include igrua; unknown ignored | OK, 200 both | PASS |
| XC-20 | no key leaks | scan captured console + system prompt | none | none | PASS |
| XC-21 | SHELL files exist | fetch each listed file | 200 | all 10 SHELL files plus boards/physics.js, icons/upi-qr.jpg, updates.json, sw.js, robots, sitemap: 200 | PASS |
| XC-22 | install caches SHELL, VERSION ea-v19 | run sw.js install in vm | 10 entries in ea-v19 | 10 entries incl. cutoffs.js, careers.js | PASS (simulated) |
| XC-23 | activate deletes old caches | pre-seed ea-v18, ea-v1, ea-state | only ea-v19 + ea-state | exactly that | PASS (simulated) |
| XC-24 | runtime caching | fetch physics.js, upi-qr.jpg, updates.json online | cached on use | cached | PASS (simulated) |
| XC-25 | /api/, /exam/, /about/, sitemap, robots bypass SW | | passthrough | passthrough | PASS |
| XC-26 | query pages (?voice=back&razorpay_...) not cached | | not stored | not stored | PASS |
| XC-27 | offline: shell, data, cutoffs, careers, syllabus, manifest, updates.json, visited boards/physics.js, upi-qr.jpg | network off, vm | 200 from cache | all 200 | PASS (simulated) |
| XC-28 | offline, unvisited board subject (e.g. chemistry) | | graceful | SW returns index.html with 200; loadBoard onload sees no BOARDS and fails cleanly (code-reviewed). Boards physics is not in SHELL, so offline Boards works only if opened once online | NOTE |
| XC-29 | real in-browser offline | | | pane cannot register SW | NOT RUN |
| XC-30 | existing suite 125/125 | reset, run __suite.js | 125/125 | 125/125 pass | PASS |
| XC-31 | tabs Exams/Calendar/Alerts/Careers/Boards/Chat render, no overflow at 375 | hash to each | content differs, scrollWidth 375 | all 375, content distinct | PASS |
| XC-32 | no JS errors on every tab | error and unhandledrejection hooks | none | none (console only shows SW register failure from pane, vibrate before a tap, and 404/503 from suite chat/feed tests) | PASS |
| XC-33 | follow / unfollow | click card Follow, then Following | state saved, removed | saved ("nid"), then 0 following | PASS |
| XC-34 | search + "/" shortcut + "?" help | | focus search; neet gives 8 cards; help toast | OK | PASS |
| XC-35 | deep link #exam/igrua, #exam/jeemain | | sheet opens | OK; cut-offs section loads text | PASS |
| XC-36 | .ics export | follow in sheet, Add to calendar, capture Blob | valid VCALENDAR, CRLF, lines <=75 bytes | valid, 1 event, max line 74 bytes | PASS |
| XC-37 | Aa text size | click Aa | --z changes, no overflow | --z 1.15 then cycles; no overflow | PASS |
| XC-38 | Esc closes sheet | | closed | closed | PASS |
| XC-39 | Boards tab | open #boards | physics chapters shown | 15 chapter rows; other subjects "soon" | PASS |
| XC-40 | manifest valid | fetch, icons | JSON ok, icons 200 | ok, 3 icons 200 image/png | PASS |

Counts: 38 PASS, 1 FAIL (minor), 1 NOTE, 1 NOT RUN (XC-29); XC-22 to XC-27 are node-simulated.
