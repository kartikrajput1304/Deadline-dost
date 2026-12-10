# Talk to Dost: 20 new features and plan

Written 11 Dec 2026.

**What exists today:**
- The typed chat, limited to 20 questions a day on each phone.
- Starter chips, and "Sources" under answers with each linked exam's official site and next date.
- Read-aloud, voice typing (English or Hindi), and hands-free voice chat.
- The distress reply, which works even offline or when the chat is off.
- The server (`netlify/functions/chat.mjs`) answers only from the app's own facts.

**Rules kept:**
- No login, and nothing personal is sent or stored on the server.
- Facts come only from the app's data. The AI is never asked for numbers it doesn't have.
- No medical, legal or financial advice.
- Anything near mental health or fraud ships behind a flag until reviewed.

## The 20 features

| # | Feature | What it does | Why it helps | Where | Gate |
|---|---|---|---|---|---|
| D1 | Starter chips for my exams | The empty chat suggests questions about the exams the student follows, or the exam they opened it from | The first question is the hardest to type | client | |
| D2 | Follow-up chips | Under the latest answer: "Next dates for X", "Eligibility for X", "Explain more simply" | Keeps the conversation going with one tap | client | |
| D3 | Follow from the chat | A ☆ Follow button beside each exam in Sources | No need to leave the chat to follow an exam | client | |
| D4 | Add to calendar from the chat | A 📅 button beside each exam in Sources (the existing .ics file) | Turns an answer into a reminder | client | |
| D5 | Share or copy an answer | The phone's share sheet, or copy, with "AI answer: check the official site" added | Students forward answers to parents and friends | client | |
| D6 | "Wrong answer?" | Says the AI can be wrong, gives the exam's official site and how to report a wrong date in the app | Builds trust and corrects mistakes | client | |
| D7 | Reply language | Choose Auto, English, हिंदी or Hinglish for replies | Students read best in their own language | client + server | |
| D8 | Explain more simply | Asks Dost to repeat its last answer in shorter, simpler words | Helps first-generation and Hindi-medium students | client | |
| D9 | Read-aloud speed | Slow, normal or fast, saved on the phone | Slower speech helps listening in a second language | client | |
| D10 | Voice stop words | In voice chat, saying "stop", "bas" or "ruko" ends the chat without using a question | Hands-free control, and saves the daily limit | client | |
| D11 | Instant answers from the app's data | Next dates, eligibility and official website for a named exam, answered on the phone with no AI. Works offline and doesn't count toward the limit | Fast and exact, and saves questions for harder ones | client | |
| D12 | Use my followed exams | Sends only the ids of up to 5 followed exams, so answers cover them. It can be switched off | Better answers without typing exam names | client + server | |
| D13 | Save answers | 📌 keeps up to 20 answers on the phone, with a "Saved" list in the chat | Useful answers stay available after the tab closes | client | |
| D14 | New chat | Clears the conversation in this tab | Start fresh on a new topic | client | |
| D15 | Length counter | Shows "430 / 500" near the limit | No surprise "too long" error | client | |
| D16 | Compare two exams | A chip that drafts "Compare A and B: eligibility, dates and careers" from followed exams | A common question, made one tap | client | |
| D17 | "Dates checked" in Sources | Shows when each exam's dates were last checked | Students can see how fresh the facts are | client | |
| D18 | Stress care card | Words like "tension" or "nervous" (not crisis words) add a short calm card with Tele-MANAS 14416 under the answer | Exam stress is common, and help should be one tap away | client | flag `calm` (mental-health review) |
| D19 | Scam-question guard | Questions about buying a "leaked" paper or a paid "guaranteed seat" get a fixed warning first, not counted, with "Ask Dost anyway" | Students are targeted by paper-leak and seat scams | client | flag `scam` (fraud review) |
| D20 | Personal-details guard | If a message looks like it holds a phone number, email or 12-digit ID, it isn't sent. Dost asks to remove it first | Keeps personal data away from the AI provider | client | |

## Build order

1. **Privacy and safety first:** D20, D19 and D18.
2. **Free instant answers:** D11. The D2 chips use it.
3. **Actions on answers:** D3, D4, D5, D6, D13 and D17.
4. **Conversation helpers:** D1, D2, D8, D14, D15 and D16.
5. **Voice:** D9 and D10.
6. **Server:** D7 and D12. Only the ids of followed exams are sent, never personal data.

## Tests

- The browser suite `exam-app/research/tests/suite-dost.js` runs on the QA test server with a stubbed AI. Its `/__last` endpoint shows the prompt the server built, which proves D7 and D12.
- The chat suites (A, and the s1 and s3 skill suites) and the a11y suite are rerun.
- `node --check` on `chat.mjs`.

## Needs review before switching on

- **D18:** wording near mental health, by a counsellor.
- **D19:** fraud wording, by someone who knows the official reporting routes.
