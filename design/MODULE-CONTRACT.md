# Module contract (self.DD, version 1)

Every new feature is its own file under `exam-app/pwa/mods/`. A module never edits `index.html`, `sw.js`, `data.js`, `chat.mjs` or another agent's files. It talks to the app only through `self.DD`, defined in `index.html` (search for `self.DD = Object.freeze`).

## Files
- **Feature code:** `exam-app/pwa/mods/<name>.js`, plain browser JS with no imports and no libraries. Wrap everything in `(() => { … })();` and touch only `self.DD`, plus your own data global if you need one.
- **Data:**
  - Put it in `exam-app/pwa/mods/<name>-data.js`, setting `self.DD_<NAME> = {…}` (e.g. `self.DD_FACTS`, `self.DD_MONEY`).
  - Load it from your module with `DD.load("mods/<name>-data.js")`, or list both files together; the app loads module files in order.
- **Size:** keep each file under about 120 KB, and lazy-load big data.
- **Build scripts:** if you need one, it's `exam-app/tools/<name>.mjs` (Node, no npm packages).

## Where a module can show things
`DD.section(where, def)`, where `where` is one of:
| where | Shows | When the file loads |
|---|---|---|
| `"guide"` | Guide tab (🧭). Each section is a collapsible `<details>`; deep link `#guide/<id>` | First time the Guide tab opens |
| `"study"` | Study tab (📚, was Boards), below the board papers. Deep link `#boards/<id>` | First time the Study tab opens |
| `"sheet"` | Inside each exam's details sheet, after the checklist; `ctx.x` is the exam object | After first paint ("boot") |
| `"examsTop"` | Top of the Exams tab (keep it tiny: one card) | After first paint ("boot") |

The section definition looks like this:
```js
DD.section("guide", {
  id: "docs-checklist",        // a-z 0-9 -, unique across all modules
  title: "Documents checklist", // plain text; the app escapes it
  group: "Documents",          // guide tab only: heading it is listed under
  order: 20,                    // lower comes first (default 50)
  gated: "money",               // optional: hidden unless this review flag is on (see below)
  html(ctx) { return "…"; },     // return an HTML string; return "" to hide (e.g. no data for this exam)
  after(root, ctx) {},          // optional: runs after the HTML is in the page; root is your section body element
});
```
- **Escaping:** escape every piece of data you put in HTML with `DD.esc()`. Links must be `https://` (use `DD.safeUrl()`) and open with `target="_blank" rel="noopener"`.
- **Clicks:** add `data-dd="<action>"` to a button and register the handler with `DD.on("<action>", (el, ev) => {…})`. Action names follow the same rule as ids and must be unique, so prefix them with your module name, e.g. `docs-tick`.
- **Inputs:** attach your own listeners to inputs in `after(root)`. The view is redrawn often, so never keep references to DOM nodes between renders.
- **Redraw:** call `DD.render()` after a change. It keeps open sections and the focused element (give it an `id`).

## Helpers
`DD.esc, DD.safeUrl, DD.fmt(date) → "9 Dec 2026", DD.short, DD.days(date) → days from today, DD.isDate, DD.TODAY ("YYYY-MM-DD"), DD.stTag("o"|"r"|"e"), DD.kindLabel(key)`
`DD.exams` (the exam list, read-only), `DD.byId[id]`, `DD.cats`, `DD.events(x) → [{k, a, b, t, s}]`, `DD.upcoming(SetOfIds|null)`
`DD.follows() → [ids]`, `DD.isFollowed(id)`, `DD.toast(msg)`, `DD.go("guide/<id>")`, `DD.openExam(id)`, `DD.view()`
`DD.get(key, default)`, `DD.set(key, value)`: localStorage, keys must match `ea-[a-z0-9-]+`. Use your own new keys only. Existing keys you must not write: `ea-state, ea-theme, ea-tsize, ea-bsub, ea-vlang, ea-lang, ea-flags, ea-chat*`.
`DD.t(key, englishFallback, vars)` and `DD.strings("hi", {key: "हिंदी"})`: **every user-facing string goes through `DD.t`**, with a key prefixed by your module name, so Hindi can be added later without touching your code.
`DD.flag(name)`, `DD.fact(f, formatFn)`, `DD.load(src)`

## Facts (any figure that can change: fees, sizes, amounts, limits, dates, rules)
Every fact uses one shape:
```js
{ v: <value or null>, st: "o" | "r" | "e" | "c", src: "https://<official page or PDF>", ck: "YYYY-MM-DD" }
```
- `o` Official, `r` Reported, `e` Expected, `c` conflicting sources.
- **`v` stays `null` unless you opened an official-domain URL yourself and read the figure there.** Official means: the exam body, board, ministry or `*.gov.in`, `*.nic.in` or `*.ac.in`. Record that URL in `src` and today's date in `ck`. Never take figures from aggregator or coaching sites (Careers360, Shiksha, CollegeDekho, PW, Collegedunia and so on), even if they quote the notice.
- Show a fact with `DD.fact(f, fmt)`. It shows the number only when `st === "o"`; otherwise it says "Not on file yet / Not confirmed yet. Check the official notice."
- `node exam-app/tools/check_facts.mjs` checks every fact in `mods/`. It fails if `st` is invalid, if an `o` fact lacks an https `src` or a valid `ck`, or if `ck` is in the future. Run it before you finish.

## Review-gated features (built, but hidden by default)
`gated: "<flag>"` hides a section until a reviewer turns it on with `?flags=<flag>` (saved in `ea-flags`). The flags:
| flag | Covers | Reviewer |
|---|---|---|
| `money` | Scholarship finder, loans, cost calculator, refund and fee-waiver explainers | Person who fills figures from official PDFs |
| `calm` | Calm space | Someone qualified in mental health |
| `quiz` | Interest quiz | Career counsellor |
| `photo` | Photo and signature checker | Privacy review (children's images; nothing uploaded) |
| `mock` | Timed mocks | Copyright and licence check per exam body |
| `predictor` | College predictor and compare | Wording, data accuracy and privacy |
| `planb` | NIOS / repeat / drop-year / compartment guides | Board rules check |

## Rules for every agent
- **Your files only.** Create only the files your brief names. Don't edit `index.html`, `sw.js`, `data.js`, `chat.mjs`, other modules or design docs.
- **No git or deploys.** Don't run git, deploy or push. Don't open `.env` files. Don't install packages.
- **Testing.** Don't run the browser or the shared test suite; there is one browser and the lead runs it. Do run `node --check` on your files, `node exam-app/tools/check_facts.mjs`, and any pure-function tests you write as Node scripts in your own `exam-app/tools/test_<name>.mjs`.
- **Personal data stays on the phone.** Never put it in a URL, never send it to the network or Ask Dost, and save it only if the student asks. Default off.
- **Wording.**
  - Write plain, short English. Say "estimate" for anything predictive and "may be eligible" rather than "you qualify".
  - Give no guarantees, and no financial, medical or legal advice.
  - Link every factual guide to its official source.
- **Hand-back.** Finish with a wiring note containing:
  - the files you created
  - each `DD.section` id and where it shows
  - the `MODS` group for each file (`boot`, `guide` or `study`)
  - your storage keys and gates
  - the facts left `null`, and why
  - anything that needs human review
