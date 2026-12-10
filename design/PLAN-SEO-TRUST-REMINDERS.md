# Plan: 1) Google search  2) Trust  4) Reminders that arrive

Written 8 Dec 2026 after reading the current code (`exam-app/pwa`). Nothing here is built yet.
Rule for all three: build and test locally, then ship in **one push** (each production deploy = 15 Netlify credits).

---

## What the code has today (checked)
- Exam pages exist only as `#exam/<id>` inside `index.html`. There is no `robots.txt`, no `sitemap.xml`, and one title/description for the whole site. The meta tags hard-code "62".
- `data.js`: 62 exams, each event marked o/r/e (official / reported / expected), with an official link `u`. There is **no per-exam "last checked" date**: only the site-wide "Dates last updated 5 Dec 2026".
- No contact address anywhere. Several voice-payment messages say "contact us" but give no way to do it.
- **Reminders only fire while the app is open.** `notifyNew()` runs on load, when the tab becomes visible, and every 30 min while open (`index.html:415–420`, `:1217`, `:1242`). There is no server push, so a closed app never reminds anyone. This is the main gap behind item 4.
- Already there: an iPhone "Add to Home Screen" hint (`#iosHint`), and `.ics` export with a 1-day-before alarm (`VALARM TRIGGER:-P1D`, `index.html:925`). Calendar alarms **do** work with the app closed.

---

## 1. Get found on Google

**Goal:** a search like "JEE Main 2027 form date" can land on a Deadline Dost page.

### Phase 1a: static exam pages (main work)
- New build script `exam-app/research/make_pages.mjs`. It uses Node with no packages, like the existing scripts, and reads `data.js`, `careers.js` and `syllabus.js`.
- It writes 62 pages to `exam-app/pwa/exam/<id>/index.html`. Each page has:
  - a unique `<title>`, e.g. "JEE Main 2027: form dates, exam date, eligibility | Deadline Dost";
  - a unique meta description, a canonical URL and OG tags;
  - a dates table that keeps the Official / Reported / Expected labels, so no date is presented as more certain than it is;
  - eligibility, the official website link, a short careers and pay summary (with the same "approx." note) and a link to the syllabus;
  - a big button, "Follow for alerts in the app", that opens `/#exam/<id>`;
  - small inline CSS and no JS, so the pages load fast on cheap phones.
- The same script writes `sitemap.xml` (lastmod from data) and `robots.txt`. It also puts the real exam count into the meta tags instead of "62".
- In the app, the Share button shares `/exam/<id>/` (a nicer link preview, and indexable).
- Service worker: leave `/exam/` pages out of the app cache, or cache them network-first, so an old date is never shown offline as current.
- **JSON-LD:** start without any. Add `FAQPage`/`Event` markup later only for official dates; marking expected dates as events would mislead.

### Phase 1b: optional, later
- Category pages (`/engineering/`, `/medical/`, `/defence/`, `/govt-jobs/`) and a month page ("Exam forms in January 2027").

### Phase 1c: your part
- Verify the site in Google Search Console: add the HTML file or meta tag it gives you (I'll add it to the build), then submit `sitemap.xml`.

### Done when
- 62 pages build, each with a unique title and description, and every internal link works.
- No page shows a date without its status label.
- Lighthouse SEO is 100 on 3 sample pages, and the app still passes the 64-check browser suite.
- The pages are re-generated whenever `data.js` changes. Rebuilding is part of the update routine, so the pages can't drift from the app.

**Effort:** about 1 session. **Risk:** low (new static files; the app is barely touched).

---

## 2. Trust

### 2a: contact and "Report a wrong date" (needs your input)
- **I need from you:** a contact email to show publicly (a separate address for the app is best). I won't make one up.
- Add a footer link, **Contact / report a mistake**, on the app and the static pages, and turn every "contact us" text into a link.
- Add a **Report a wrong date** button on each exam. It sends the exam, which date is wrong, and an optional source link.
  - Option A: `mailto:` (no backend, no data stored).
  - Option B: a Netlify Form (stored on Netlify; I'd need to check the free-tier limits).
  - Recommendation: **A first**.
  - Don't ask for name, phone or class: users are minors. ⚠️ Anything that stores submissions needs the lawyer/DPDP check.

### 2b: per-exam "last checked"
- Add a `ck:"YYYY-MM-DD"` field to each exam in `data.js`. Show "Dates checked on 5 Dec 2026 against jeemain.nta.nic.in" in the exam sheet and on the static page.
- Optional: an `src` link per official event, pointing to the actual notice.
- Exams not checked for more than 30 days get a quiet "may be out of date, check the official site" line.

### 2c: About and how-we-work page
- One static page (`/about/`) covering:
  - who runs it;
  - what Official / Reported / Expected mean;
  - how often dates are checked;
  - "not affiliated with NTA, UPSC or any exam body";
  - what is stored: only on your phone (localStorage), no account.
- ⚠️ Have the lawyer read the privacy wording.

### 2d: careers figures (ongoing, not code)
- 0 of 23 exams are fully verified. Verify 3–4 a week against official sources and the NIRF data, then drop the `u:1` flag for each verified exam. That removes the "some figures aren't checked" note exam by exam.

**Effort:** 2a–2c in about 1 session, alongside item 1 (same push). **Risk:** low. **Blocked on:** the contact email.

---

## 4. Reminders that actually arrive

**The problem:** the app promises reminders, but they only show when the student opens it. Three fixes, cheapest first.

### 4a: calendar reminders as the main path (quick, no backend)
- After the student taps **Follow**, show: "Get reminders even when the app is closed → Add to calendar".
  - This uses the existing `.ics` export, which already has a 1-day-before alarm.
  - Add a second alarm 3 days before each form closes (`TRIGGER:-P3D`).
- **Change the wording** in the app and the Instagram copy, from "Reminders before forms close" to "Reminders in your calendar, and in the app when you open it". That way we don't over-promise.
- **Done when:**
  - the `.ics` imports with both alarms in Google Calendar (Android) and Apple Calendar (iPhone), tested on real phones;
  - the prompt shows once per exam, not every time.

### 4b: broadcast channel (no code)
- Start a **WhatsApp Channel** and/or a **Telegram channel**, "Deadline Dost alerts". Post each new official date there; it's the same text as `updates.json`.
- Link the channel from the Alerts tab: "Want alerts without opening the app? Join our channel".
- I can add a small script that prints a ready-to-paste message whenever `updates.json` changes.

### 4c: real push notifications (later, needs review)
- **How it would work:**
  - VAPID keys go in Netlify env vars.
  - Subscriptions (with the exams each student follows) are stored in Netlify Blobs.
  - A daily Netlify scheduled function sends "form closes in 3 days" to followers.
  - On iPhone it works only if the app is installed to the home screen.
- **Why later:**
  - Push subscriptions plus followed exams are personal data of minors: ⚠️ lawyer (DPDP) and security review first.
  - The usual library (`web-push`) is a **new dependency** and needs your approval.
  - Writing the encryption by hand is possible, but it's crypto code: ⚠️ human review.
- Cost is likely small (function runs, not deploys), but I'd need to check Netlify's current limits.
- **Done when:** a test device with the app closed gets a notification at the right time, and unsubscribe deletes the stored record.

**Recommendation:** ship **4a + 4b now** (with items 1 and 2, in one push). Start 4c only after the reviews.

---

## Order and pushes
| Step | What | Needs from you | Push |
|---|---|---|---|
| 1 | Static exam pages, sitemap, robots, share links (1a) | — | together |
| 2 | Contact link, report button, last-checked, About page (2a–2c) | contact email | together |
| 3 | Calendar prompt, extra alarm, honest wording (4a) | — | together |
| 4 | Search Console verification and sitemap submit (1c) | your Google login | after the push |
| 5 | WhatsApp/Telegram channel (4b) | create the channel | any time |
| 6 | Careers verification batches (2d) | — | bundle with later pushes |
| 7 | Real push (4c) | lawyer + security review, dependency approval | separate, later |

Steps 1–3 in one local build, tested with the browser suite plus new checks, then **one push** (15 credits).
