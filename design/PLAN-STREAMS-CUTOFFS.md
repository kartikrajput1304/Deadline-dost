# Plan: all streams + previous cut-offs (Dec 2026)

Source research: `exam-app/research/` (stream-*.json, careers-*.json, syllabus-*.json, cutoffs-*.json).
Rule for every number shown: keep its source link and its o / r / e tag. Never show a figure the research marked unknown or conflicting.

## Part A: Commerce and Arts streams (agent 1)
1. **New exams into `pwa/data.js`.**
   - Add 12 Commerce and 16 Arts exams, merging the 3 that appear in both (`set`, `christ`, `ipucet`) into one entry each, so 25 new exams and 87 in total.
   - Add 2 new categories: `com` (Commerce, Finance & Management) and `hum` (Arts, Humanities, Media & Law).
   - Never invent a form-open date. Symbiosis SET's guessed 15 Dec date becomes an empty start ("expected mid-Dec"), so no false reminder fires.
2. **Streams.**
   - Add `self.STREAMS = { com:[ids], hum:[ids] }`: the new exams plus each file's `alsoFor` list.
   - The stream chips become All / PCM / PCB / Commerce / Arts. Commerce and Arts show the exams listed for that stream.
3. **Careers and syllabus.** Feed the new careers files through `make_careers.py`, keeping pay "not found" where it wasn't found. Add the new syllabus entries to `syllabus.js`.
4. **Wording.** Change "after 12th Science" to "after Class 12 (Science, Commerce, Arts)" in index.html meta and hero, `make_pages`, about, and the manifest description. Update the exam count.
5. **Styling.** Add pastel category colours for `com` and `hum`, at AA contrast like the others.

## Part B: Previous cut-offs (agent 2)
1. **Build `tools/make_cutoffs.mjs`.**
   - Reads the 4 cutoffs-*.json files and writes `pwa/cutoffs.js` (`self.CUTOFFS = {id: {kind, what, unit, years:[{year, values, note, src, s}]}}`).
   - Drops the `quote` field and exams with no years. Keeps "published:false" reasons as a one-line note.
2. **App sheet.**
   - Add a "Previous cut-offs" section in the exam sheet: a year × category table, with an official or news badge and a source link per row.
   - Add a plain line: "Cut-offs change every year. These are past figures; most are from news sites. Check the official notice."
   - Lazy-load `cutoffs.js` the way `careers.js` is loaded.
3. **Exam pages.** `make_pages.mjs` prints the same table on `/exam/<id>/`, which is good for SEO.

## Part C: Integration (main session)
- Bump sw.js VERSION, add cutoffs.js to SHELL, then run `make_pages.mjs`.
- Extend the test suite to cover the new exams, the stream chips and the cut-off table, and run it. Check mobile and desktop screenshots.
- Ask before pushing, and bundle everything into one deploy with the restyle and SEO work already waiting.
