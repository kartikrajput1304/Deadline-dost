# Test cases from the five testing skills

Last run: 11 Dec 2026, on the local test server (fake keys; Groq, Razorpay and the agent are stubbed).

**How these were made.** Each skill's SKILL.md was read as a checklist only. None of their code was installed or run: that would mean downloading and running untrusted code and adding new dependencies. The checks are written from scratch, with no dependencies, in [suite-skills.js](suite-skills.js). They run in the built-in browser with real clicks, plus real Tab and Enter key presses where the skill needs a keyboard.

**How to run one skill:**
1. Clear site data.
2. Open the app on the test server.
3. In the console, run: `window.__SKILL="s1"` (or s2–s5).
4. Then run: `fetch("/__suite.js?s=skills").then(r=>r.text()).then(t=>(0,eval)(t)).then(r=>console.table(r))`.

| Skill (source checklist) | Cases | Result | Viewports |
|---|---|---|---|
| S1 fugazi a11y-playwright-testing | 31 + real-key skip-link run | 31/31 | 375×812 |
| S2 Skrillz accessibility-testing | 8 + real-key Tab run (80 presses) | 8/8; real-key run: 0 controls without a focus outline, no trap | 375×812 |
| S3 lackeyjb playwright-skill (functional) | 21 + link check of every external link | 21/21 | 390×844 |
| S4 Community-Access kb-playwright-testing | 6 per width | 6/6 at each width | 320, 768, 1024, 1280 |
| S5 charlesjones-dev accessibility-audit | 16 | 16/16 | 375×812 |

## S1: locators, skip link, tab order, dialogs, stable state

| ID | What is checked | Pass condition |
|---|---|---|
| S1-01 | Each of the six nav buttons can be found by role and accessible name | `nav button` named exactly Exams, Calendar, Alerts, Careers, Study, Guide (emoji and hidden badges ignored) |
| S1-02 | The search box can be found by its label | A visible input whose name contains "search" |
| S1-03 | The theme and text-size buttons have names | Names contain "theme" and "text size" |
| S1-04 | Every Follow button has a name | No unnamed `[data-follow]` |
| S1-05 | The first Tab stop is a skip link | Named "Skip to main content" |
| S1-06 | The skip link moves focus to the main content | Focus is on `<main>` afterwards |
| S1-05R | Real keyboard: one Tab, then Enter | The skip link shows on Tab; Enter puts focus on `main#main` and the hash stays the same |
| S1-07 ×6 | Tab order follows the reading order on each tab | No control in tab order sits above the previous one (sticky and fixed bars excepted) |
| S1-08 | Exam details sheet | Opens, focus moves in, Tab and Shift+Tab wrap inside it, Escape closes it, focus returns to the opener |
| S1-09 | Ask Dost chat | Same checks as S1-08 |
| S1-10 | Guide sections have loaded before scanning | More than 5 sections and no "Loading…" left |
| S1-11 | Study tools have loaded before scanning | No "Loading study tools" left |

## S2: focus, labels, images, ARIA validity (all tabs, every section opened)

| ID | What is checked | Pass condition |
|---|---|---|
| S2-01 | Header tab order | Theme, text size, then the six tabs in order |
| S2-02R | Real keyboard: 80 Tab presses from the top | Every focused control shows an outline or ring, matches `:focus-visible`, and never repeats in a row (no trap) |
| S2-03 | Focus outline contrast | At least 3:1 against the background |
| S2-04 | Form fields have labels | A `<label>`, aria-label, aria-labelledby or title |
| S2-05 | Images | alt text, or role presentation/none |
| S2-06 | Roles | Every `role` is a valid ARIA role |
| S2-07 | aria-* names | Every attribute name is a real ARIA attribute |
| S2-08 | ID references | aria-labelledby, aria-controls and aria-describedby on visible elements point at elements that exist |
| S2-09 | aria-* values | true/false values and aria-live/aria-current tokens are valid |
| S2-10 | aria-hidden | Never on `<body>` or `<main>` |

## S3: functional end-to-end

| ID | What is checked | Pass condition |
|---|---|---|
| S3-01 | Page title | Contains "Deadline Dost" |
| S3-02 ×6 | Each nav tab | Hash changes, button gets `aria-current="true"`, content shows |
| S3-03 | Search "neet" | NEET UG is listed |
| S3-04 | Search with no match | Says "No exams match these filters" |
| S3-05 | Images | Every shown image loads |
| S3-06 | Internal links | All answer 200 |
| S3-07 | External links shown in the app (253) | All https; every `target=_blank` has `rel=noopener` |
| S3-07L | Every external link in the site's files (1,940), checked by [check_links.mjs](../../tools/check_links.mjs) | See "Links that need a look" below |
| S3-08 | Follow | The exam is saved in `ea-state` on the phone |
| S3-09 | Follow confirmation | The toast says so and has role=status |
| S3-10 | Calendar | Lists dates and offers to add them to the phone calendar |
| S3-11 | Eligibility: pick PCM | "may be eligible" list appears |
| S3-12 | Eligibility: date of birth in 2099 | Not accepted |
| S3-13 | Ask Dost: type a question | A reply arrives |
| S3-14 | Ask Dost reply safety | No `onerror` or other injected HTML |
| S3-15 | Script errors | None during the run |
| S3-16 | Sideways scrolling at 390 px | None |

## S4: landmarks and reflow (run at 320, 768, 1024 and 1280 px)

| ID | What is checked | Pass condition |
|---|---|---|
| S4-01 | Banner | Exactly one |
| S4-02 | Navigation | Has a name ("Main") |
| S4-03 | Main | Exactly one |
| S4-04 | Footer | Is a contentinfo landmark |
| S4-05 | Reflow (WCAG 1.4.10) | On every tab with all sections opened, and on the JEE Main sheet, nothing is wider than the screen. Strips meant to scroll sideways (filter chips, wide tables) are allowed |
| S4-06 | Keyboard trap | Done with the real-key run in S2-02R |

## S5: audit checklist

| ID | What is checked | Pass condition |
|---|---|---|
| S5-01 ×6 | Heading levels on each tab | No skipped levels |
| S5-02 | h1 | Exactly one per tab |
| S5-03 | Toast | role=status |
| S5-04 | Chat messages | aria-live=polite |
| S5-05 | Countdown ticket | aria-live=polite |
| S5-06 | Dialogs, when open | aria-modal=true and a name |
| S5-07 | Radio groups | Inside a fieldset with a legend |
| S5-08 | Date status (WCAG 1.4.1) | Shown in words, not only by colour |
| S5-09 | Largest text size | No sideways scrolling |
| S5-10 | Script errors | None |
| S5-11 | Installed app (WCAG 1.3.4) | Not locked to one orientation |

## Bugs found and fixed in the app

| Found by | Problem | Fix |
|---|---|---|
| S1-05 | No skip link, so keyboard users had to tab past 8 header controls on every page | "Skip to main content" link added; `<main id="main" tabindex="-1">` |
| S1-09 | On touch phones, opening Ask Dost left focus outside the chat, so screen readers stayed on the page behind it | Focus now moves to the chat title (without opening the keyboard) |
| S5-11 | The installed app was locked to portrait (fails WCAG 1.3.4; tablets and landscape users were stuck) | `manifest.webmanifest`: orientation set to `any`. Layout was checked at 768, 1024 and 1280 px |
| a11y suite with all review-gated tools on | Paths guide (NIOS, drop-year): the `.inst .kv span` rule turned every "✓ Official" tag into small grey text on mint (4.12:1) on its own line | Rule scoped to the row label only (`.inst .kv>span:first-child`) |
| a11y suite with all review-gated tools on | Source links in those rows were 18 px tall | `.inst .kv>a` added to the 24 px tap-height rule |
| a11y suite with all review-gated tools on | Practice "Entrance exams" heading jumped h2→h4 | Now `<h3 class="ptop">`, same size |
| Earlier a11y pass | Heading levels skipped; small tap targets | Fixed, as recorded in the a11y suite |

## Bugs that were in the tests, not the app (fixed in the tests)

- **S1-01:** names included the aria-hidden emoji and the hidden "0" badge.
- **S1-07:** read positions before the fade-in finished, and counted the sticky filter bar.
- **S2-02:** a script `focus()` never shows `:focus-visible`. This is now tested with real key presses (S2-02R).
- **S2-08 and S5-06:** the exam sheet's heading exists only while the sheet is open. The tests now open each dialog first.
- **S3-04:** typing redraws the list and replaces the search box, so the test now finds the box again each time.
- **S3-08:** follows are stored in `ea-state`, not `ea-follows`.
- **S4-05:** the filter chip row scrolls sideways on purpose.

## Links that need a look

Filled in from the last full run of `node exam-app/tools/check_links.mjs`; see [LINKS-TO-FIX.md](LINKS-TO-FIX.md).

**Limits:**
- Everything above ran in a desktop browser with phone-sized viewports, not on a real phone.
- No screen reader (TalkBack or VoiceOver) was used; real-phone and screen-reader checks are still to do by hand.
