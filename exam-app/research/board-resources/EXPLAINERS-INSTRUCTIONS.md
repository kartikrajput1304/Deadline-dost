# Instructions: write easy topic explanations for one CBSE Class 12 subject

BASE = C:\Users\acer\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\scratch-workspaces\527effb7-3517-4ddd-a069-bc46327553da\f07a57af-b9f2-4864-9c3d-2e350ce53cfb\scratch-2026-12-05-83f0f7\exam-app\research\board-resources

Read BASE\EXPLAINERS-PLAN.md first. You write `BASE\<subject>\explanations.json` for ONE subject. Edit no other files.

## Inputs
- `BASE\<subject>\input.json`: `chapters` and `topics` (name, ch).
- `BASE\<subject>\resources.json`: per chapter and per topic, the verified links. Text resources have a `type` of `textbook`, `notes`, `exemplar` or `interactive`. Videos have `type: "video"`.

## Steps
1. **Download the text sources.** For each chapter, download the English NCERT chapter PDF named in `resources.json` into a scratch folder OUTSIDE BASE, for example `C:\Users\acer\AppData\Local\Temp\ex-<subject>\`.
   - Use `curl -sL -o chN.pdf <url>`, then `pdftotext -layout chN.pdf chN.txt`.
   - **Long Windows paths break pdftotext,** so keep the scratch path short.
   - Also fetch any `notes` page linked for a topic (WebFetch), when the NCERT text doesn't cover the topic well.
2. **For each topic in `input.json`,** find the part of the chapter text about it and read it. Then write the entry.
   - **`terms`:** 1–4 words or phrases the topic needs that a 16–17-year-old may not know. Each `meaning` is one plain sentence, at most 25 words.
     - Order them so each meaning uses only earlier terms or everyday words.
     - Skip terms that are obvious.
   - **`explain`:** 80–160 words, our own words, simple and correct.
     - Short sentences. Explain what it is, why it happens or why it matters, and how it works step by step.
     - Use an everyday example where it helps.
     - Write formulas in plain text with Unicode (², ³, √, π, Δ, λ, θ, ∫, →, ⇌), for example `E = hν`, `ΔG = ΔH − TΔS`.
     - Do not use a term before defining it, unless it was defined in `terms`.
   - **`remember`:** 2–3 short points (each at most 20 words) that board answers need: key formula, definition wording, units, a common trap, or a diagram or map to practise.
   - **`example`:** optional, at most 60 words, for example a tiny worked numerical, a journal entry, a "how it's asked in the board exam" line or a case. Leave it empty if it doesn't help.
   - **`video`:** copy the first `type: "video"` item from that topic's `resources` in `resources.json`, copying `title`, `url` and `source` exactly. If the topic has none, use the chapter's video. Never add a new link.
   - **`based_on`:** the URLs (from `resources.json`) of the text sources you actually read for this topic.
   - **`check`:** true if the topic isn't in the current NCERT text, or if you weren't sure about a fact. Give the reason in `check_why`.
3. **Topics with `ch` 0** (outside the syllabus, or unreadable): write `explain` as one honest sentence saying the topic is not in the current chapter list and to check the syllabus. `terms` and `remember` are empty, and `video` is null unless the topic has one.

## Hard rules
- **Accuracy first.** Every fact, number, date, formula, name and definition must match the NCERT text, or the notes page you read. Never invent. If unsure, leave it out and set `check: true`.
- **Our own words.** Never copy 8 or more consecutive words from any source. Don't paste NCERT sentences. Rephrase and simplify.
  - Standard formula statements and official names (for example "Doctrine of Lapse" or "Accounting Standard 3") are fine.
- **Neutral and exam-focused.** For History and Political Science, describe events and views as NCERT presents them, without your own opinions.
- **Plain English.** No unexplained jargon. Avoid "obviously" and "simply".

## Output: `BASE\<subject>\explanations.json` (UTF-8, valid JSON)
```json
{ "subject": "<id>", "written": "9 Dec 2026",
  "topics": [ { "name": "<exactly as input.json>", "ch": 1,
     "terms": [ {"term": "...", "meaning": "..."} ],
     "explain": "...", "remember": ["...", "..."], "example": "",
     "video": {"title": "...", "url": "...", "source": "..."},
     "based_on": ["https://..."], "check": false, "check_why": "" } ] }
```
Every topic in `input.json` must appear once, with the same `name` and `ch`.

## Self-check before reporting (write a small script)
- The JSON parses, and topic count and names match `input.json`.
- Word counts: `explain` is 80–160 words (except ch 0), each `meaning` is at most 25 words, each `remember` item at most 20 words, `example` at most 60 words.
- Every `video.url` and every `based_on` URL appears in `resources.json`.
- **Copy check:** for each topic, no run of 9 or more consecutive words in `explain`/`terms`/`remember`/`example` also appears in the downloaded chapter text. Compare lowercased, with punctuation stripped. Rewrite any that do.

## Report back
- Topics written, and how many are flagged `check: true` (list them with reasons).
- Which chapters' text you could not download.
- Anything the editor should look at.
