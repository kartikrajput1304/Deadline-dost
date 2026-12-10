# 05 Themes (Auto / Light / Dark / Doomsday) test report

Tested at http://localhost:8805 in own tab, 375x812 emulation (reset to desktop at end). Contrast computed from getComputedStyle with alpha/opacity blending, animations/transitions frozen, all visible text nodes on each view.

| ID | what | steps | expected | actual | result |
|---|---|---|---|---|---|
| THM-01 | Cycle order + label/aria | Clear LS, click #theme 4x | Auto>Light>Dark>Doom>Auto; icon and aria-label per state | 🌓/☀️/🌙/☢️, aria "Theme: <name>. Tap to change", data-theme null/light/dark/doom/null | PASS |
| THM-02 | Button title per state | read title | title reflects state (nice-to-have) | title is static "Theme" (index.html:424); aria-label carries state | PASS (note) |
| THM-03 | Persistence | set each theme, reload | restored, icon right | dark and doom restored after reload; LS stores JSON string ("light"/"dark"/"doom"/"auto") | PASS |
| THM-04 | Bad stored values | LS = `garbage{`, "purple", 42, null, "", "DOOM", ["dark"], {"a":1} then load in iframe | no throw, Auto | all: data-theme null, 0 errors; valid values apply | PASS |
| THM-05 | Click after garbage | LS garbage, reload, click | goes Auto->Light | Light, LS rewritten | PASS |
| THM-06 | theme-color meta | each state | light #f7f4ec, dark #06222e, doom #0d0b0a, Auto restores media pair | exact | PASS |
| THM-07 | Contrast Light, all 5 tabs + sheet + chat + support | audit text >=4.5 (3 large) | no failures | one: `span.st.e` ("Expected" tag, --e #5b6b72) = 4.49 | FAIL (marginal) |
| THM-08 | Contrast Dark, same views | same | none | none | PASS |
| THM-09 | Contrast Doom, same views | same | none | none (ticket label yellow, muted, chips, tags, links all >=4.5) | PASS |
| THM-10 | Token ratios (vs --bg/--card) | compute --mute,--pinkink,--o,--r,--e,--urg,--soon,--c-* | text tokens >=4.5 | Light all text tokens 4.98-6.8; Dark 5.1-12; Doom 7-12.8. Light --c-* are pastel fills (1.2-1.7), used as backgrounds with dark text, not text | PASS |
| THM-11 | Non-text: --line / --ctl borders | ratio vs bg | >=3 for input borders (WCAG 1.4.11) | --ctl 1.7 Light, 2.1-2.2 Dark/Doom; --line ~1.3-1.5 (decorative) | FAIL (minor, all themes incl. pre-existing Light/Dark) |
| THM-12 | Screenshots 375px: Exams, Calendar, Alerts, Careers, Boards in each theme | visual | readable, borders visible | Looked right; Doom hazard stripes, red header rule, ember glow ok; no white flashes seen | PASS |
| THM-13 | Sheet (JEE Main), chat, support dialog in Light/Dark/Doom | screenshots + audit | readable | all fine; QR on white in every theme | PASS |
| THM-14 | Doom wording | Doom on | "Doomsday clock", "until doom", "No escape." | present; reverts when leaving Doom | PASS |
| THM-15 | Auto follows OS | emulate dark / light | Auto tracks; explicit Light/Dark override OS | Auto+dark OS bg #06222e, Auto+light OS #f7f4ec; Light under dark OS light; Dark under light OS dark | PASS |
| THM-16 | Static pages (/exam/acet/, /about/) honour saved theme | LS doom, load; force each theme and audit | applied before paint, contrast ok | data-theme=doom on load (about), all three themes 0 low-contrast, no overflow | PASS |
| THM-17 | Static page theme-color | read meta | per theme | static pages have a single `<meta name=theme-color content="#06222e">` regardless of saved theme (Light/Doom get a dark/teal bar). No theme toggle on static pages (by design) | FAIL (minor) |
| THM-18 | Reduced motion | code review (cannot emulate prefers-reduced-motion with available tools) | ember animation off | index.html:416 wraps ember in `prefers-reduced-motion:no-preference` | PASS (code review only, NOT run live) |
| THM-19 | Horizontal overflow | 3 themes x 5 tabs + sheet + support dialog + static pages at 375 | scrollWidth == viewport | 0 overflow everywhere | PASS |
| THM-20 | Toast on switch | click | "Theme: X icon" | shown; legible in all themes | PASS |

Notes: `.big.u` showed 1.6 mid-animation only (pop keyframe opacity .3 frozen in background pane); settled value is ~5:1, not a bug. Disabled "soon" board chips (opacity .55, index.html:377) read 3.8 but disabled controls are exempt.

Counts: 20 cases, 17 PASS (1 code-review only), 3 FAIL (all minor), 0 NOT RUN.
