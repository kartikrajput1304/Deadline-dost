# Board study resources: instructions for research agents

BASE = C:\Users\acer\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\scratch-workspaces\527effb7-3517-4ddd-a069-bc46327553da\f07a57af-b9f2-4864-9c3d-2e350ce53cfb\scratch-2026-12-05-83f0f7\exam-app\research\board-resources

Goal: for one CBSE Class 12 subject, find the **best free study resources** for every chapter and every topic in `BASE\<subject>\input.json`, and write `BASE\<subject>\resources.json`. A later step turns it into a PDF study guide for students. Students are 16–18, many on phones with limited data, in English or Hindi medium.

## Input
`input.json` has: `name`, `code`, `syllabus` (official CBSE syllabus link), `units`, `chapters` (number → name, as in the CBSE syllabus), `chAvg` (average board marks per chapter by year), and `topics` (name, `ch` chapter number, `years` it appeared in, `papers`, `recent`, `avg` marks). Topics come from our analysis of past CBSE papers.

## Which sources (in this order of preference)
All must be **free to use, no payment, preferably no login**.
1. **NCERT** (ncert.nic.in): the textbook chapter PDF (e.g. `https://ncert.nic.in/textbook/pdf/leph101.pdf`), the Hindi-medium chapter where it exists, NCERT Exemplar problems, NCERT lab manuals.
2. **CBSE Academic** (cbseacademic.nic.in): syllabus, sample question papers + marking schemes, competency-based / question bank material, support material.
3. **Government e-learning**: DIKSHA (diksha.gov.in), ePathshala, PM eVidya / NCERT Official YouTube channel, NIOS Senior Secondary study material (nios.ac.in), SWAYAM / NROER.
4. **Non-profit / university**: Khan Academy (incl. Khan Academy India), PhET simulations (Physics/Chemistry/Maths/Biology interactives), OpenStax, MIT OCW only where it clearly fits Class 12 level.
5. Other well-known free sites only if nothing above covers the topic well, and only if not ad-spam, not a pirated textbook copy, not a paid coaching funnel. State why in `why`.

Never link: pirated or re-uploaded textbooks/guides, paid courses, sites that need payment to see the answer, Telegram/WhatsApp groups, file-sharing sites, URL shorteners.

## ADDED: student favourites for every topic (videos and web explainers)
The editor wants each topic to also link to the **free lesson students like most**, not only official sources.
- For **every topic**, add at least **one video** (a specific YouTube video, or a playlist entry for that chapter) from a channel Indian Class 12 students widely use, where watching is free. Examples include Magnet Brains, Physics Wallah, Vedantu, Unacademy, Khan Academy India, LearnoHub, Shobhit Nirwan, Dear Sir and Commerce Wallah. Choose by popularity: prefer the video with clearly more views or likes for that exact topic, in the subject's main language (English, or Hinglish/Hindi where that is what most students watch).
- Where it helps, also add **one web explainer** page students commonly use (for example a free topic page on BYJU'S, Toppr, Vedantu, GeeksforGeeks for maths, or Khan Academy). Never link pages that host copies of textbooks or guides, or that need a login or payment to read.
- Mark these resources with `"pick": "popular"`, and official ones with `"pick": "official"`. If you saw a view count on the page, add `"popular": "1.2M views"` exactly as shown. **Never estimate or invent view counts or likes**: leave the field out if you didn't see it.
- **How to verify a YouTube video:** fetch `https://www.youtube.com/oembed?url=<video url>&format=json`. It must return 200 with the expected title and channel. Record the title and channel name in the resource's `title`/`source`. If the watch page shows views, use them; if not, leave `popular` out.
- Topic `resources` can now hold up to 4 items: best official first, then the student-favourite video, then the web explainer.

## Verify every link
- **Open every URL you write** (WebFetch, or curl from Bash for PDFs: `curl -sIL -o /dev/null -w "%{http_code} %{content_type}" URL`). Keep only links that return 200 and contain what you say. For NCERT chapter PDFs, check the chapter by opening it or the NCERT book index page.
- **Never invent or guess a URL.** If you can't verify one, leave it out.
- For YouTube, link only official channel pages or playlists you verified (NCERT Official, PM eVidya, Khan Academy India). Videos are fine where the page loads with the expected title.
- Some government sites block automated fetches; if a page fails, try once with curl, otherwise skip it and note it in `notes`.

## Output: `BASE\<subject>\resources.json` (UTF-8)
```json
{
  "subject": "physics",
  "checked": "9 Dec 2026",
  "general": [ {"title": "...", "url": "https://...", "source": "NCERT|CBSE|DIKSHA|NIOS|Khan Academy|PhET|...", "type": "textbook|exemplar|sample-paper|marking-scheme|question-bank|syllabus|video|interactive|notes|lab", "lang": "en|hi|both", "why": "one short line, our own words"} ],
  "chapters": {
    "1": { "resources": [ same object shape, 2–5 items: always the NCERT chapter PDF first (English, then Hindi if found), then Exemplar, then the best explainer/practice ] }
  },
  "topics": [
    { "name": "<exactly as in input.json>", "ch": 1,
      "tip": "one line study tip in our own words (what to practise / common trap), max 25 words, no copied text",
      "resources": [ 1–3 items, the most specific ones for this topic; may reuse a chapter link if nothing more specific exists ] }
  ],
  "notes": "anything the editor should know: blocked sites, topics with weak resources, Hindi gaps"
}
```
- Every topic in `input.json` must appear in `topics`, with the name copied exactly and the same `ch`.
- `general`: 4–8 items (syllabus link from input, sample papers + marking schemes page, NCERT textbook book pages Part I/II, Exemplar, Hindi-medium book, one good free video channel).
- Prefer specific pages (the exact PhET sim, the exact Khan Academy lesson, the exact NCERT chapter) over home pages.
- All `why`/`tip` text in your own words, short, plain English. No copied text from the sources.
- Then run a check: every URL in the file was verified (keep a list in `BASE\<subject>\verified.txt`, one line `code url`), all topics present, valid JSON.

## Report back
Counts (chapters covered, topics covered, unique URLs, verified URLs), any topics with only chapter-level resources, Hindi-medium availability, and sites that blocked you. Do not edit any other files.
