# Review log

Every feature behind a review flag is listed here. A flag is switched on for everyone only after the named kind of reviewer has checked it and this table says **approved**, with who checked it and when.

- **Source of truth for flags:** `GATES` in `exam-app/pwa/mods/kit.js`. `tools/test_kit.mjs` checks that this table lists exactly those flags.
- **Turning a flag on to review it:** open the app with `?flags=<flag>`, e.g. `?flags=f120,f121`. This **replaces** the saved list (`ea-flags`), so list every flag you want on at once. `?flags=` (empty) turns all of them off.
- **Idea numbers** are from [FEATURE-IDEAS-2.md](FEATURE-IDEAS-2.md); the R marks are from [FEATURE-PLAN-2.md](FEATURE-PLAN-2.md).
- **Reviewer:** the plan names reviewer kinds per area (mental health, law and money, safety and fraud, translation). The kind for each idea is a proposal until a person confirms it.
- **Status values:** "not reviewed"; "built, not reviewed" (the code is in the app, hidden behind its flag); "in review"; "changes asked"; "approved". Fill in "Reviewed by" (name and role) and "Date" (YYYY-MM-DD) when it changes.

| Idea | Feature | Flag | Reviewer needed | Status | Reviewed by | Date |
|---|---|---|---|---|---|---|
| – | Scholarship finder, loans, cost calculator, refund and fee-waiver explainers | `money` | Checks figures against official PDFs | not reviewed | | |
| – | Calm space | `calm` | Counsellor or psychologist | not reviewed | | |
| – | Interest quiz | `quiz` | Career counsellor | not reviewed | | |
| – | Photo and signature checker | `photo` | Privacy review | not reviewed | | |
| – | Timed mocks | `mock` | Copyright and licence check | not reviewed | | |
| – | College predictor and compare | `predictor` | Wording, data accuracy and privacy | not reviewed | | |
| – | NIOS / repeat / drop-year / compartment guides | `planb` | Board and exam rules check | not reviewed | | |
| 120 | Is this message real? check | `f120` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 121 | Official-link checker | `f121` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 149 | Fake-university search offline | `f149` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 139 | Spam admission calls: what to do | `f139` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 122 | Where to report a scam | `f122` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 123 | Scholarship and loan scam warning | `f123` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 176 | Fraud warning for parents | `f176` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 195 | Part-time work: safe or scam | `f195` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 140 | Help reply in the search box | `f140` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 153 | Plan B with forms open today | `f153` | Board and exam rules check (proposed) | built, not reviewed | | |
| 129 | Result-day plan card | `f129` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 144 | Counselling status tracker | `f144` | Checks figures against official PDFs (proposed) | built, not reviewed | | |
| 145 | Choice-list builder | `f145` | Checks figures against official PDFs (proposed) | built, not reviewed | | |
| 177 | Answer-key challenge cost | `f177` | Lawyer or CA (proposed) | built, not reviewed | | |
| 124 | Admission-cancellation refund card and reminder | `f124` | Lawyer or CA (proposed) | built, not reviewed | | |
| 148 | Leaving one seat for another | `f148` | Lawyer or CA (proposed) | built, not reviewed | | |
| 150 | Compartment and entrance eligibility | `f150` | Board and exam rules check (proposed) | built, not reviewed | | |
| 154 | Second-chance exam calendar | `f154` | Board and exam rules check (proposed) | built, not reviewed | | |
| 135 | Safe travel to the exam | `f135` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 102 | Exam-centre trip planner | `f102` | Privacy review (proposed) | built, not reviewed | | |
| 142 | Pressure-free planner check | `f142` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 113 | Low-energy study list | `f113` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 112 | Attempt history for repeaters | `f112` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 151 | Drop-year month plan with attempts left | `f151` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 116 | Application numbers list | `f116` | Privacy review (proposed) | built, not reviewed | | |
| 115 | Same on every form card | `f115` | Privacy review (proposed) | built, not reviewed | | |
| 117 | Payment proof tracker | `f117` | Lawyer or CA (proposed) | built, not reviewed | | |
| 118 | Fees month by month | `f118` | Lawyer or CA (proposed) | built, not reviewed | | |
| 126 | Certificate renewal reminders | `f126` | Lawyer or CA (proposed) | built, not reviewed | | |
| 127 | Bank-account readiness for scholarships | `f127` | Lawyer or CA (proposed) | built, not reviewed | | |
| 128 | First-year money diary | `f128` | Lawyer or CA (proposed) | built, not reviewed | | |
| 125 | Coaching before-you-pay checklist | `f125` | Lawyer or CA (proposed) | built, not reviewed | | |
| 133 | Anti-ragging quick help | `f133` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 130 | Manodarpan beside Tele-MANAS | `f130` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 131 | My trusted people | `f131` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 179 | Talking about results: parent card | `f179` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 137 | Talking to parents: starter lines | `f137` | Counsellor or psychologist (proposed) | built, not reviewed | | |
| 132 | Know your rights at coaching | `f132` | Lawyer or CA (proposed) | built, not reviewed | | |
| 134 | Safe-stay checklist for hostels and PGs | `f134` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 138 | Online safety basics | `f138` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 184 | Help contacts for schools | `f184` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 141 | Disability support guide and exam fact row | `f141` | Lawyer or CA (proposed) | built, not reviewed | | |
| 155 | Bilingual term list | `f155` | Fluent translator (proposed) | not reviewed | | |
| 157 | First regional languages for the top screens | `f157` | Fluent translator (proposed) | not reviewed | | |
| 175 | Counselling week checklist for parents | `f175` | Checks figures against official PDFs (proposed) | built, not reviewed | | |
| 178 | Attendance warning for parents | `f178` | Board and exam rules check (proposed) | built, not reviewed | | |
| 171 | Shared-phone profiles | `f171` | Privacy review (proposed) | not reviewed | | |
| 190 | Job difficulty line on each career | `f190` | Checks figures against official PDFs (proposed) | built, not reviewed | | |
| 186 | Apprenticeship explainer | `f186` | Checks figures against official PDFs (proposed) | built, not reviewed | | |
| 187 | Government internship schemes | `f187` | Checks figures against official PDFs (proposed) | built, not reviewed | | |
| 191 | Add a subject through NIOS | `f191` | Board and exam rules check (proposed) | built, not reviewed | | |
| 192 | APAAR and credits explained | `f192` | Checks figures against official PDFs (proposed) | built, not reviewed | | |
| 199 | Moving-city first week | `f199` | Someone who knows the official reporting routes (proposed) | built, not reviewed | | |
| 194 | Turning-18 admin list | `f194` | Lawyer or CA (proposed) | built, not reviewed | | |
| 198 | Year in review | `f198` | Privacy review (proposed) | built, not reviewed | | |
