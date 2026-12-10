# Plan: easy topic explanations in the board study PDFs

Status: written 9 Dec 2026, being carried out now. These are local files only; nothing goes on the website without a yes.

## What the PDFs have today
- 11 subject PDFs with 767 topics in all.
- Every topic has at least one text resource:
  - 939 NCERT textbook chapter links
  - 168 free notes pages (Vedantu, BYJU'S, GeeksforGeeks, NIOS)
  - 38 PhET simulations
  - CBSE sample papers and marking schemes
- 764 topics have a video. The 3 without one are "outside the syllabus" or "unreadable" catch-all topics.

## What we add, for every topic
1. **New words first**: 1–4 terms a Class 12 student may not know, each with a one-line meaning in plain English. They come before the explanation, so the explanation never uses an undefined word.
2. **Easy explanation**: about 80–160 words, in our own words, based on the topic's **text resources**.
   - The NCERT chapter is the main source, because board answers follow it. Notes pages are used where linked.
   - Short sentences, everyday examples, and step-by-step reasoning.
   - Formulas are written in plain text (for example `F = qE`, `pH = −log[H⁺]`).
3. **Remember**: 2–3 one-line points the board exam checks, such as a formula, a definition, a common trap or a diagram to practise.
4. **Example** (optional): a tiny worked example or "how it's asked", where it helps (numericals, accounting entries, map work).
5. **Video**: the topic's ⭐ student-favourite video, already verified, copied from `resources.json`. No new links.
6. The existing official and notes links stay under each topic.

Topics with no chapter (ch 0: out-of-syllabus or unreadable buckets) get one honest line instead of an explanation.

## Rules for accuracy and copyright
- **Facts only from the text sources.** Agents download each NCERT chapter PDF (curl, then pdftotext) and read the part on the topic before writing. Nothing is made up: no invented dates, numbers, formulas or case names.
- **Our own words.** Never copy more than 8 words in a row from any source, and never paste NCERT text.
- **Flag doubt.** If the source is unclear or the topic isn't in the current NCERT book, set `"check": true` with a reason instead of guessing.
- **Language:** English, simple enough for a 16-year-old. Hindi-medium students still get the Hindi NCERT links. A Hindi version of the explanations would be a later step.
- **Disclaimer in the PDF:** "Explanations are short summaries written from the NCERT chapter to help you start; always read the NCERT chapter and check with your teacher."

## How (11 agents in parallel, one per subject)
- **Input:** `<subject>/input.json` (topics) and `<subject>/resources.json` (links, videos).
- **Output:** `<subject>/explanations.json`:
  ```json
  { "subject": "physics", "written": "9 Dec 2026",
    "topics": [ { "name": "...exact...", "ch": 1,
      "terms": [ {"term": "...", "meaning": "..."} ],
      "explain": "...", "remember": ["...", "..."], "example": "... or empty",
      "video": {"title": "...", "url": "...", "source": "..."},
      "based_on": ["url of NCERT chapter / notes page actually read"],
      "check": false, "check_why": "" } ] }
  ```
- **Agent self-check:** valid JSON, all topics present, word limits, every video URL copied from `resources.json`, and every `based_on` URL present in `resources.json`.

## My checks before building
- A script confirms: every topic is present, the word counts, terms are present, video URLs match the verified list, and no long phrases are copied from the downloaded NCERT text. The overlap test looks for runs of 9 or more words.
- Spot-read about 5 explanations per subject for accuracy and readability, and fix any that are wrong.

## PDF changes (`make_pdfs.mjs`)
- The topic table becomes topic cards: name and "seen in" → **New words** box → explanation → **Remember** → example → **▶ Watch** (video) → other links.
- The cover becomes "study guide: easy explanations + free resources" and gets the disclaimer.
- Rebuild all 11 PDFs, check layout (page breaks, long words, emoji in video titles), and send them to you.

## Not in this round
- Hindi translations of the explanations.
- Putting the PDFs on the website (Boards tab downloads). That needs your yes.
