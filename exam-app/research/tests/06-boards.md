# 06 Boards tab tests (tester 6)

Method: node vm-load of boards/physics.js; make_boards.mjs rerun; browser cases driven through my own headless Chrome (CDP, port 9333, 375px mobile emulation) against http://localhost:8806 because the shared browser pane had hit its tab cap and I did not touch other testers' tabs.

| ID | what | steps | expected | actual | result |
|---|---|---|---|---|---|
| BRD-01 | Counts | vm-load physics.js | 909 q, 31 papers, 68 topics | 909 / 31 / 68 (fams 68, topics 68) | PASS |
| BRD-02 | Chapters exist in meta | check r[7], r[11] in B.chapters | all | 1 row has chapter 0: 2025 55/6/1 Q15 (AR on X-rays); make_boards.mjs warns "no chapter" and the row is not listed under any chapter in the UI | FAIL |
| BRD-03 | Main paper totals | sum marks per main paper | 35 (2022), 70 (2023-26) | all 26 main papers OK; 5 compartment papers 35/70/70/70/70 | PASS |
| BRD-04 | Gists | non-empty, <=160, no "(garbled"/"(lost" | none bad | 0 bad | PASS |
| BRD-05 | Links | all https cbse.gov.in / cbseacademic.nic.in | only those | 23 urls, 0 bad; UI: 23 links all noopener + _blank | PASS |
| BRD-06 | Link reachability | HEAD 5 links | 200 | 5/5 HTTP 200 (qp 2024, ms 2023, ms 2026, qp page, syllabus PDF) | PASS |
| BRD-07 | Rebuild reproducible | backup, run make_boards.mjs physics, cmp | byte-identical | IDENTICAL (one warning for row 595) | PASS |
| BRD-08 | Lazy load | open / (exams view), count physics.js requests; click Boards | 0 then 1 | 0, then 1; hash #boards | PASS |
| BRD-09 | Tab renders | open Boards | heading, subject picker, units, topics, chapters, files | present | PASS |
| BRD-10 | Year 2023/2026/2022 unit values | click chips, compare to node | equal incl. "of 70"/"of 35" | exact match all three | PASS |
| BRD-11 | Avg resets | click Average chip | 2023-26 mean | matches node (9.9, 6.5, 8.3...) | PASS |
| BRD-12 | Chapter averages follow year filter | pick 2023, read "~N marks" for ch 1-3 | 5.8 / 3.8 / 6.6 | still shows avg 3.2 / 6.7 / 6.5 for every year | FAIL |
| BRD-13 | Top topics / all | count 15, click all, click again | 15, 64, 15 | 15, 64, 15 | PASS |
| BRD-14 | Details lazy fill | open Ch 9 | empty then 114 questions | 0 then 114 (= node); all 14 open gives 981 rows = expected incl. OR duplicates | PASS |
| BRD-15 | Soon subjects | click disabled chips | no crash | 10 disabled with aria-disabled; click ignored | PASS |
| BRD-16 | Escaping | gist containing ">" / "<" ; count injected elements | literal text | literal text shown, 0 injected elements | PASS |
| BRD-17 | 375px overflow | scrollWidth, wide elements, all chapters open | none | 375 = 375, 0 wide | PASS |
| BRD-18 | Keyboard | focus 2025 chip, Enter | pressed, focus kept | pressed=true, but focus is lost (activeElement not the chip) because render() rebuilds the view | FAIL |
| BRD-19 | State kept on filter change | open ch 9, change year | stays open | details collapse (re-render) | FAIL (minor) |
| BRD-20 | Deep link | load #boards, reload | Boards view | Boards view, hash kept | PASS |
| BRD-21 | Offline | after visit, offline reload on #boards | renders from cache | renders, 9 units, 14 chapters; physics.js cached at runtime (not in SHELL) | PASS |
| BRD-22 | 2022 note text, compare-table, tab-focus ring visual | - | - | not checked | NOT RUN |
