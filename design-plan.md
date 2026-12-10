# Deadline Dost – design plan (lessons from well-designed apps)

Plan only, nothing built yet. Each item says which app the idea comes from, what changes on the site, and why it helps a student.
All of it works with the current free setup (no server, no login).

## What the site looks like today

- Every exam card shows **all** its dates as text lines, plus stars and difficulty. 62 cards of 4–6 lines each is a lot to scan.
- The big countdown ticket shows **one** deadline. Followed exams have no "my exams at a glance" view.
- Reminders and notifications are plain ("Form closes in 3 days").
- Nothing tells you an exam's dates **changed** recently, apart from the Alerts tab.
- No keyboard shortcuts; no text-size option; motion is minimal.

## Colour (research + check of the current palette)

**What the research says** (sources read in full: Apple Human Interface Guidelines – Color; Linear's UI redesign write-up; IBM Carbon status indicators; Okabe-Ito colour-universal-design page; WCAG 2.2 "Use of color" and "Non-text contrast"):
- Mostly neutral screens, **one accent colour for actions**, and colour **reserved for meaning** (Apple, Linear).
- **Never use one colour for two meanings** (Apple). Never rely on colour alone: pair it with an icon and a word (Apple, Carbon, WCAG 1.4.1).
- About 1 in 12–20 men can't tell red from green well (Okabe-Ito, figures by population; no India-specific figure found). Avoid red-vs-green as the only difference.
- Contrast: text needs 4.5:1; borders of controls and status icons need 3:1 (WCAG).
- Dark mode: no pure black, off-white text, softer (less saturated) accents.
- Colour meanings in India (red = auspicious as well as danger): only blog-level sources; doesn't matter much if warnings always carry an icon and words. Avoid saffron as a warning colour.
- "Blue calms students" / "red hurts exam performance": **not supported** (the red-performance effect failed a 2020 meta-analysis). Don't design or write copy around it.

**Check of the current site** (measured contrast ratios):

| Element | Now | Needed | Verdict |
|---|---|---|---|
| Body text, muted text, Official/Reported/Expected labels, pink links (light + dark) | 4.8 – 16.5 : 1 | 4.5 : 1 | ✅ pass |
| **White text on pink buttons** ("Follow", "View exam") | **3.53 : 1** | 4.5 : 1 | ❌ fail |
| **Borders of search box, dropdown, chips** | **1.46 : 1** | 3 : 1 | ❌ fail (hard to see the controls) |
| Pink is used for actions **and** for the big countdown **and** "unread" | – | one meaning per colour | ⚠️ mixed meanings |

**Proposed colour changes** (every value below was contrast-checked against the card and page background):

| # | Change | Light mode | Dark mode |
|---|---|---|---|
| C1 | Pink buttons a little deeper so white text passes | `#e0005f` (4.84 : 1) | same |
| C2 | Visible borders on inputs, dropdown, chips, outline buttons (card borders stay soft) | `#668f9f` (3.0–3.5 : 1) | `#5a8a9c` (3.6–4.4 : 1) |
| C3 | **Urgency scale** for countdown chips, ticket number, urgent banner — always with icon + words | 🔴 ≤2 days "Closes tomorrow" `#b34700` (4.7–5.5) · ⏰ 3–7 days "Closes in 5 days" `#8a5a00` (5.1–5.9) · 📅 later: normal grey text | `#ff8a4c` (5.9–7.1) · `#f2b84b` (7.7–9.2) · grey |
| C4 | **Pink = actions only** (buttons, links, focus ring, "unread" marker). The big countdown number uses the urgency scale instead of pink. | | |
| C5 | Official / Reported / Expected also differ **without colour**: ✓ Official (solid badge), Reported (outlined badge), ~ Expected (dashed outline, "~" before the date) | keep today's green / blue / grey | same |
| C6 | No green in the urgency scale (green is already "Official"), so no red-vs-green pairs | | |

Note: the orange "urgent" and the pink are similar in brightness, so they're told apart by hue, icon and words, not by colour alone — fine because pink only appears on buttons/links and urgency only on countdowns.

## Phase 1 – Clarity (biggest win, do first)

| # | Change | Idea from | What it looks like |
|---|---|---|---|
| 1 | **Countdown chip on every card** | Flighty: key info where it's needed | Top-right of each card: "Form closes in 12 days" / "Exam in 40 days". Red at ≤3 days, amber at ≤7, grey otherwise. Expected dates say "~" ("~40 days") so they don't look exact. |
| 2 | **Calmer cards** | Things 3, Crouton: one clear thing per screen | Card shows only the **next** date (plus its label). Other dates, stars and difficulty move to the details sheet. "+2 more dates" link opens details. Cards get shorter, so ~2× more fit on a phone screen. |
| 3 | **"My exams" strip at the top** (when you follow exams) | Flighty's trip list | A horizontal row of small tiles, one per followed exam, each with its next countdown, sorted by soonest. Tap opens details. Replaces hunting through 62 cards. |
| 4 | **"Updated" badge** | Flighty: highlight what changed | Cards and detail rows whose date was announced/changed in the last 7 days (from `updates.json`) get a small pink "Updated 2 days ago" badge. |
| 5 | **Urgent banner** | Watch Duty: clear, reliable info | If a followed exam's form closes today or tomorrow, a full-width banner at the top: "NDA-I form closes tomorrow – Apply on upsc.gov.in ↗". Dismissable for the day. |

## Phase 2 – Kind, useful nudges

| # | Change | Idea from | What it looks like |
|---|---|---|---|
| 6 | **Supportive wording** | Gentler Streak: reminders that care | Rewrite reminder/notification/toast text, e.g. "NDA-I form closes in 3 days. Keep your photo, signature and ID ready 👍" instead of "Form closes in 3 days". Exam-day: "JEE Main is today. All the best – carry your admit card." |
| 7 | **Application checklist per followed exam** (saved on the phone) | Duolingo's progress, without punishing streaks | In details: ☐ Registered ☐ Fee paid ☐ Form submitted ☐ Admit card downloaded. Progress ring on the "My exams" tile (2/4). Reminders stop nagging about a form once "Form submitted" is ticked. No streaks, nothing lost if you skip a day. |
| 8 | **Small celebration** | Duolingo / Bears Gratitude delight, in moderation | Ticking "Form submitted" shows a short confetti burst + "Nice! One less thing to worry about." Skipped when "reduce motion" is on. |

## Phase 3 – Speed and polish

| # | Change | Idea from | What it looks like |
|---|---|---|---|
| 9 | **Keyboard shortcuts (computer)** | Linear: keyboard-first speed | `/` jumps to search, `Esc` closes, `f` follows the open exam, `←`/`→` move between exams in details. A small "?" shows the list. |
| 10 | **Text size option** | Speechify / accessibility awards | "Aa" button in the header: Normal / Large / Extra large, remembered on the phone. Check every label still fits. |
| 11 | **Subtle motion** | Sequel, (Not Boring) Camera: fluid but functional | Star "pops" when you follow, cards fade in when filters change, a light vibration on follow (Android). All off with "reduce motion". |
| 12 | **Friendlier empty states** | Things / Crouton calm | Short, helpful lines with one button, e.g. Alerts with nothing followed: "Follow your exams and we'll tell you the moment dates are out." + "Choose exams" button. |

## Not recommended

- **Daily streaks** (Duolingo): students don't need to open a deadline app every day; research the agent found shows broken streaks make people quit.
- **Mascot/characters**: nice, but needs illustration work and adds weight; maybe later for Instagram.
- **Command palette** (Linear): overkill for 62 exams; search + shortcuts cover it.

## Effort and order

| Phase | Items | Effort | Risk |
|---|---|---|---|
| Colour | C1–C6 | Small (mostly CSS values + label icons) | Low; fixes two accessibility failures |
| 1 Clarity | 1–5 | Medium (cards and top of Exams tab change) | Low; data already has everything |
| 2 Nudges | 6–8 | Medium (checklist is new saved data) | Low |
| 3 Polish | 9–12 | Small–medium | Low |

Suggested: build Colour + Phase 1 together (the countdown chips need the urgency colours), test on phone, push; then Phase 2; then Phase 3.
Each phase: test locally at phone and desktop width, then ask before pushing.
