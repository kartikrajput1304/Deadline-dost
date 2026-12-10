# 07 - Support with Rs 15 (tester 7)

Method note: the Browser pane tab cap was full (other testers), so I did not touch other tabs. I drove a separate headless Edge over CDP against http://localhost:8807 (desktop 1280, mobile 375 and 320 with touch emulation, offline emulation, and data.js response overrides in the browser only, no project file edited). Fake VPA "test.user@..." used for override cases. The real UPI ID is never printed; leak checks were boolean. Code refs: pwa/index.html 457-468, 1449-1475; tools/make_pages.mjs 31-42; pwa/sw.js 4, 16-39.

| ID | What | Steps | Expected | Actual | Result |
|---|---|---|---|---|---|
| SUP-01 | supOK rejects bad VPAs | node regex on "", "abc", "a@b", "x y@bank", "name@ok-bank", "<script>@x", "ab@1bank", newline, non-ASCII | all false | all false | PASS |
| SUP-02 | supOK accepts good VPAs | "ab@ok", "ab@okbank", "a.b-c_d@oksbi" | true | true | PASS |
| SUP-03 | Hidden when invalid (in browser) | override SUPPORT: empty, abc, a@b, space, hyphen domain, script, amount 0, SUPPORT missing | #supline hidden, no crash | hidden in all 8 | PASS |
| SUP-04 | Shown when valid | real config + fake valid | #supline visible, button "Support with Rs15" | visible | PASS |
| SUP-05 | Link params | read #supupi href (real config, regex shape) | upi://pay?pa=..&pn=Deadline%20Dost&am=15.00&cu=INR&tn=Support%20Deadline%20Dost, "@" raw | exact match, "@" unencoded, spaces %20 | PASS |
| SUP-06 | Special chars in name | name "Dost & Co" | & encoded %26, spaces %20 | pn=Dost%20%26%20Co | PASS |
| SUP-07 | Amount format | amount 15 and 15.5 | am=15.00 / 15.50 | correct; label shows "Rs15" / "Rs15.5" | PASS |
| SUP-08 | Pay link only on coarse pointer | desktop vs 375 touch emulation | hidden on desktop, shown on phone | .suppay hidden=true desktop; false on touch | PASS |
| SUP-09 | Pay link opens UPI app | tap on real phone | UPI app opens with prefilled payee | needs real phone; no UPI link was opened | NOT RUN |
| SUP-10 | QR loads, aspect kept, alt | open dialog | natural 522x545, shown 200x208 (ratio kept), alt present | as expected | PASS |
| SUP-11 | Fits at 375 and 320 | open dialog, check doc/dialog overflow | no horizontal overflow; dialog inside viewport | none at 375 or 320; dialog 16px margins, no inner scroll at 375x812 | PASS |
| SUP-12 | Open/close by button, Close, Esc, backdrop | desktop click flow | opens; each closes | all work | PASS |
| SUP-13 | Focus in and return | open, then close each way | focus inside dialog; returns to #supbtn | desktop: Close button; phone: pay link; returned to #supbtn after Esc, Close, backdrop | PASS |
| SUP-14 | Click on dialog's own padding | click 6px inside dialog edge | stays open | dialog CLOSES (ev.target.id==="supdlg" is also true for the dialog's padding/border, not just backdrop) | FAIL (minor) |
| SUP-15 | Click on dialog text | click inside a paragraph | stays open | stays open | PASS |
| SUP-16 | Themes readable | Auto/Light/Dark/Doom, contrast of body text on card | >= 4.5 | 9.3 / 10.0 / 9.3 / 12.5 | PASS |
| SUP-17 | ID not visible: dialog and page (desktop, phone) | innerText/textContent contain ID or local part | false | false everywhere, incl. toast area | PASS |
| SUP-18 | ID not visible: About page text, exam page (aaccet) | innerText | false | false; 88 exam pages: no occurrence in HTML at all | PASS |
| SUP-19 | ID absent from About page HTML source | grep about/index.html | none (owner: "nowhere as text") | ID present in the pay link href (pa=...) in the static HTML: visible on long-press/hover, view-source, and harvestable by crawlers/scrapers. Not visible text. | FAIL (minor, privacy) |
| SUP-20 | ID in app source | data.js | n/a | in data.js (served) and in runtime href; unavoidable for a static site, same exposure class as SUP-19 | NOTE |
| SUP-21 | qr regex | javascript:x, ../x.png, http://evil/x.png, //evil.example/x.png, /etc/x.png, data: | rejected | javascript:/http:/data: rejected. "../x.png" ACCEPTED, "//evil.example/x.png" ACCEPTED (browser set src to it = third-party request) | FAIL (low; config is owner-controlled) |
| SUP-22 | Missing qr | qr unset | QR hidden, rest works | hidden | PASS |
| SUP-23 | About section only when valid, QR/alt | make_pages supOK same regex; page rendered | section present with img (alt, loads, 200px, no overflow at 375) | present, ok. Pay link has no rel (same-document scheme upi:, no target=_blank) | PASS |
| SUP-24 | Offline after 2+ visits | load twice, go offline, reload, open dialog | QR shows | in SW cache (ea-v19) and loads | PASS |
| SUP-25 | Offline after first visit only | fresh profile, one load, offline reload | QR in SW cache | NOT in SW cache after first load (not in SHELL, sw.js:4; img fetched before SW controlled the page). Rendered offline only thanks to the browser HTTP cache, not guaranteed. | FAIL (low) |
| SUP-26 | No third-party requests | list origins during loads | only localhost:8807 | only http://localhost:8807 | PASS |
| SUP-27 | noopener | no external links added by feature | n/a | no target=_blank used in feature | PASS |
