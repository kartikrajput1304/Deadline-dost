# 01 SEO pages test results

Scripts: scratchpad t1/seo.mjs (checks against files + http://localhost:8801). Browser pane tab cap was reached (all tabs belong to other testers), so browser cases are NOT RUN.

| ID | what | steps | expected | actual | result |
|---|---|---|---|---|---|
| SEO-01 | exam <-> page parity | compare data.js ids with exam/ dirs | 88 = 88, no extras, no dup ids | 88/88, match, no dups | PASS |
| SEO-02 | title/desc/canonical/OG | regex every page | all present, canonical = site + path, desc <= 200 chars, no undefined/NaN, one h1 | all ok (89 pages) | PASS |
| SEO-03 | uniqueness | group titles, descriptions | no duplicates | none | PASS |
| SEO-04 | JSON-LD | grep ld+json | parses if present | none present (n/a, no structured data) | PASS (n/a) |
| SEO-05 | escaping | every data.js field with & < > quote appears escaped; no raw "<" in text | escaped | ok | PASS |
| SEO-05b | hostile data | copy of build in scratch, exam name with script tag/quotes, updates.json text with img onerror | escaped in title, meta, h1, table | escaped everywhere | PASS |
| SEO-06 | dates match data.js | every event text in page; row count | present | all 88 present | PASS |
| SEO-06b | updates.json override | scratch copy with updates (form override, bogus status, unknown exam) | override text shown escaped, lastmod/updated date follow feed, unknown exam ignored | as expected | PASS |
| SEO-07 | app deep links | /#exam/<id> and /#exam/<id>/careers in each page; index.html routes them (index.html:1432) | present | present | PASS |
| SEO-08 | sitemap | 90 unique urls, files exist, all exams covered, lastmod format | yes | yes | PASS |
| SEO-09 | robots.txt | contains Sitemap line, no Disallow / | yes | yes | PASS |
| SEO-10 | internal links | fetch all 76 distinct internal href/src from all pages | all 200 | all 200 | PASS |
| SEO-11 | external links | https only, rel=noopener; 258 distinct | yes | yes (not fetched, no external contact) | PASS |
| SEO-12 | each exam page served | GET /exam/<id>/ x88 | 200 text/html | all ok | PASS |
| SEO-13 | unknown exam | GET /exam/nope/ | 404 | 404 | PASS |
| SEO-13b | no trailing slash | GET /exam/cbse12 | 200/redirect | 404 on this dev server (Netlify serves a redirect; not a code bug) | INFO (not counted) |
| SEO-14 | cut-off sections | pages with cutoffs.js entry (55) have section, others none | match | match | PASS |
| SEO-15 | theme script + doom CSS | grep each page | present | present | PASS |
| SEO-16 | deterministic build | hash all pages, sitemap, robots, index.html; rerun make_pages x2 | identical | identical (date comes from updates.json, not clock) | PASS |
| SEO-17 | stale page cleanup | make_pages removes dirs for dropped exams (code read, exam dir removal at make_pages.mjs ~line 228) | n/a | not executed on real tree | NOT RUN |
| SEO-18 | 375px no horizontal overflow | open pages at 375 wide | no h-scroll | no browser tab available; static check: no unbreakable word > 28 chars, cutoff tables in overflow-x:auto wrapper | NOT RUN |
| SEO-19 | dark/doom render, click Follow btn into app | browser | works | no browser | NOT RUN |
| SEO-20 | offline | sw.js:21 bypasses /exam, /about, sitemap, robots (always network) | by design | code read only; offline exam pages not served from cache | INFO |

Observations (not failures): the "Dates checked on" branch (make_pages.mjs, uses x.ck) never fires because no exam has a `ck` field, so every page says "Dates last updated 5 Dec 2026". Pages have no JSON-LD.
