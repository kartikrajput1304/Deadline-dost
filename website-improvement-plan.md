# Deadline Dost – website analysis and improvement plan

Checked 6 Dec 2026. Competitor findings are only what was seen on the pages opened that day.

## Sites compared

| Site | Page checked | What it is |
|---|---|---|
| Careers360 | careers360.com/exams, engineering.careers360.com/exams/jee-main | Exam + college portal, 679 exams listed |
| Shiksha | shiksha.com/engineering/jee-main-exam | Exam + college portal |
| Collegedunia | collegedunia.com/exams/jee-main | Exam + college portal |
| Testbook | testbook.com/ssc-cgl-exam | Govt-exam prep (paid courses) |
| Adda247 | adda247.com/jobs | Govt-exam news, 7 languages |
| SarkariResult | sarkariresult.com | Govt job / result link list |
| NTA (official) | nta.ac.in | Conducts JEE Main, NEET, CUET |

Jagran Josh could not be opened by the research tools.

## Feature comparison

| Feature | Deadline Dost | Big portals (Careers360, Shiksha, Collegedunia) | Govt-exam sites (Testbook, Adda247, SarkariResult) | NTA |
|---|---|---|---|---|
| All exams' dates in one list / calendar | ✅ | Sortable list (Careers360); per-exam pages | Calendar links / link walls | PDF calendar |
| Official / Reported / Expected labels | ✅ **only you** | ❌ | ❌ | – |
| Follow + push alerts without login | ✅ **only you** | Alerts need mobile number / sign-up + promo consent | WhatsApp / Telegram / app | ❌ |
| Works offline, installable | ✅ **only you** | ❌ | Native apps (SarkariResult) | ❌ |
| No ads, no pop-ups | ✅ | Promo pop-up, login modal, ad trackers | Trial banners, dense links | ✅ |
| Stream filter (PCM/PCB) | ✅ | ✅ (Careers360) | ❌ | ❌ |
| Difficulty rating | ✅ **only you** | ❌ | ❌ | ❌ |
| Syllabus / exam pattern | ❌ → being added | ✅ | ✅ | via each exam's bulletin |
| Admit card / answer key / result / cut-off stages | ❌ | ✅ | ✅ | ✅ |
| Per-exam web page (shareable, Google-searchable) | ❌ (pop-up only) | ✅ | ✅ | ✅ |
| Share button | ❌ | ✅ | ✅ (Testbook) | ❌ |
| Add to calendar | ❌ | ❌ | ❌ | ❌ |
| Hindi / regional language | ❌ | Partial | ✅ Adda247 (7 languages) | Partial |
| Predictors, mock tests, Q&A | ❌ | ✅ | ✅ | Mock app |

## Where you already win

1. **Trust labels.** Nobody else says how sure a date is. Their "expected" dates look like facts.
2. **No login, no ads.** Competitors want your mobile number and email, often with consent to promotional WhatsApp/SMS.
3. **One "my deadlines" view across all exams.** Competitors are built one exam at a time.
4. **Installable and offline.**

Keep these. Don't add predictors, mock tests or forums: they need lots of data and moderation and would make the app cluttered like the others.

> **Update 9 Dec 2026:** the owner decided to add a college predictor and mock tests after all, with strict honest labels. See `design/ROADMAP.md` and `design/PHASE-3-PLAN.md`. Forums are still out.

## What to add (ranked)

"Static" = works with the current free Netlify setup. "Backend" = needs a server or serverless function.

| # | Feature | Why | Type | Effort |
|---|---|---|---|---|
| 1 | **Syllabus & exam pattern** in each exam's details | Every competitor has it; students look it up right after the dates | Static | M (research done separately) |
| 2 | **Add to calendar** (.ics per exam and for all followed exams) | Nobody offers it; reminders land in Google Calendar even if push fails | Static | S |
| 3 | **Share button** (native share / WhatsApp) with exam name + next date | Free word-of-mouth growth in student groups | Static | S |
| 4 | **Own link per exam** (`#exam/jee-main`, later real `/exam/jee-main` pages with titles) | Shareable links; Google can list each exam page | Static | M |
| 5 | **"Closing this week" strip** with countdown chips at the top | The most useful thing on day one | Static | S |
| 6 | **Exam life-cycle stages**: city slip, admit card, answer key, result, counselling, with official links | Brings students back after the form deadline | Static (data work) | M |
| 7 | **"Last checked" date + source link** on every date | Builds on your trust labels | Static | S |
| 8 | **Eligibility quick-check**: stream, Class 12 %, date of birth, category → exams you can give | Unique, fast, no login | Static | M |
| 9 | **Sort & filter**: by next deadline, "open now", "Official only", by state | Easier browsing of 62 exams | Static | S |
| 10 | **Application fee + helpline** per exam | Students ask this right before applying | Static | S |
| 11 | **Report a wrong date** link (pre-filled email / Google Form) | Crowd-checks your data | Static | S |
| 12 | **Hindi version** (toggle + translated data) | Huge audience, especially for SSC/RRB/police exams | Static | M |
| 13 | **Real push from a server** so alerts arrive even when the app has not been opened | Today alerts depend on the app checking `updates.json` | Backend (free serverless + Web Push) | M |
| 14 | **Reminder settings** (7 / 3 / 1 days before) that fire with the app closed | Reliable reminders | Backend | M |
| 15 | **Weekly email / WhatsApp digest** (still no account: just an email or number) | Reaches students who never install | Backend + messaging provider | L |

Also:
- **Own domain** (e.g. deadlinedost.in, a yearly fee; check prices before buying) looks more trustworthy than netlify.app. *(Costs money – your call.)*
- **Instagram link inside the app** ("Follow @deadline__dost for updates").
- **Basic SEO**: a page title and description per exam, `og:image` for nice WhatsApp previews, a sitemap.

## Note on the research

The competitor researcher reported an "Admin" tab as publicly visible. I checked the code: the Admin tab is hidden unless the page is opened with `?admin`, so that is not an issue.
