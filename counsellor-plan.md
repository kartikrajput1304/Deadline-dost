# "Talk to counsellor" tab — can the calling agent do it? (research, nothing built)

**Short answer: yes.** Your calling agent already has most of what this needs. The open questions are cost (voice is not free), quotas (free models allow ~1,000 chats-turns a day or less), and safety for students who are mostly minors.

## What the calling agent already has (read from `C:\Users\acer\calling_assistant`)

| Need | Already there? | Where |
|---|---|---|
| Talk in a browser, no phone call | ✅ Browser voice transport (16 kHz audio over WebSocket) | `agent/transports/browser.py`, `/web-call` route in `run_phone.py` |
| A public "click and talk" link | ✅ `/call/<link>` opens one live persona for anyone, with a daily cap (`PUBLIC_LINK_DAILY_CAP`, default 50) and the shared concurrent-call limit | `agent/web/public_call.py` |
| A "counsellor" personality | ✅ Personas, created and approved in the inbox | `agent/persona/` |
| Knowing all the exam info | ✅ Upload `.md` / `.txt` / `.docx` → split into passages → `kb_lookup` tool answers from approved passages only | `agent/persona/ingest.py`, `agent/tools.py` |
| Free model | ✅ Groq, and Gemini / Sarvam through the OpenAI-compatible client; "free path" runs both tiers on Groq | `agent/llm/router.py`, `agent/llm/openai_compat.py` |
| Free always-on server | ✅ Oracle Cloud Always Free plan already written | `deploy/README.md` |
| Hindi / Indian languages | ✅ Sarvam speech, Devanagari handling | `agent/speech/sarvam.py`, `agent/devanagari.py` |

The code itself marks `public_call.py` and `ingest.py` **"NEEDS HUMAN SECURITY REVIEW"** — that review matters more once the link sits on a public student site.

## What is free and what isn't (checked Dec 2026)

| Part | Free option | Limit / cost | Source |
|---|---|---|---|
| AI model | Groq free plan | The only table on the page shows ~30 requests/min, **1,000 requests/day**, 200K tokens/day per model (gpt-oss-120b/20b, qwen3.8-27b). The page doesn't clearly say if that table is the free or Developer plan — check your Groq console. Llama models were not in the table. | [Groq rate limits](https://console.groq.com/docs/rate-limits) |
| AI model | Gemini (AI Studio key) | Google no longer publishes per-model free limits; see them in AI Studio. Third-party figures conflict (20 to 1,500 requests/day). | [Gemini rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) |
| AI model | OpenRouter `:free` models | **50 requests/day**, or 1,000/day after buying 10 credits once | [OpenRouter limits](https://openrouter.ai/docs/api-reference/limits) |
| Speech → text | Groq Whisper | 28,800 audio-seconds/day (~8 hours) in the same unlabeled table | Groq page above |
| Speech → text | Browser's own speech recognition | Free, runs in Chrome/Android; partial on iPhone Safari (not in home-screen apps); off in Firefox. Hindi support not confirmed — must test. | [caniuse](https://caniuse.com/speech-recognition), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API) |
| Speech (Sarvam, Indian voices) | ₹100 free credit only | STT ₹30/hour; TTS ₹15–30 per 10K characters. ₹100 ≈ 3 hours of listening, then paid. | [Sarvam pricing](https://docs.sarvam.ai/api-reference-docs/getting-started/pricing) |
| Server | Oracle Always Free | Free, always on (needed for voice WebSockets) | `deploy/README.md` |

**One model turn per student message.** At 1,000 requests/day, that's roughly **100–200 short conversations a day** before the free quota runs out (more if `kb_lookup` causes extra hops).

## Three ways to build it

| | A. Text chat on the site (recommended first) | B. Your calling agent's voice link | C. Both: text by default, "🎙 Speak" button |
|---|---|---|---|
| How | New "Counsellor" tab in Deadline Dost; messages go to a tiny Netlify Function that holds the API key and calls Groq/Gemini with the exam + career data | Make a "Career counsellor" persona in your agent, upload the career report as knowledge, press "Make public", the tab opens `/call/<link>` | A's chat, plus browser speech-to-text for the mic and browser voice to read answers aloud |
| Cost | ₹0 within free quota | Server free; **speech is paid after ₹100 Sarvam credit** (or use Groq Whisper + a free TTS) | ₹0 within quota |
| Server to run | None (Netlify) | Oracle VM must stay up | None |
| Works offline / on slow 3G | Text is light | Voice needs a good connection | Text works, voice optional |
| Effort | Small–medium | Small on the agent side (config + persona), plus the security review | Medium |
| Reuses your agent | Prompt + knowledge ideas only | Fully | Partly |

**Recommendation:** start with **A** (or C), because it's actually free, needs no server, and suits students on phones with poor data. Keep **B** for later, when you have budget for speech or want the real "talk to a person" feel — your agent's turn-taking and barge-in work is the part that makes voice feel natural, and A can't match that.

## How the counsellor would "know" all the exams

- **Exam facts:** the site's `data.js` (dates, eligibility, links) + `syllabus.js` — already in the site.
- **Career facts:** the careers research now being compiled (`exam-app/research/careers-*.json`): salaries, fees, packages, placements, paths — each with sources and a confidence level.
- 62 exams fit in one compact system prompt (a few thousand tokens), so option A doesn't even need search. Option B uses your existing `kb_lookup`.
- Rule for the model: **answer only from this data, say "I don't know — check the official site" otherwise, and show the source link.** Several research figures are marked low-confidence; the counsellor should say "about" / "reported" for those, or they should be left out.

## Things to settle before it goes live (not optional)

1. **Students are mostly under 18.** Don't ask for names, phone numbers or marks; don't save chats (or say clearly if you do). India's data-protection law has special rules for children's data — **please check with someone qualified (a lawyer) before collecting anything**; I can't advise on that.
2. **Say it's an AI**, not a certified counsellor, at the top of the tab, and that decisions should be checked with parents/teachers and official notices.
3. **No API key in the page.** The key lives only in the Netlify Function's environment variables (or your agent's `.env`).
4. **Abuse limits:** per-visitor limit (e.g. 20 messages/day), a daily global cap below the free quota, short max answer length, and a friendly "the counsellor is resting, try tomorrow" message when the quota is used up.
5. **Safety replies:** if a student talks about exam stress, failure or self-harm, the counsellor should respond kindly and show a helpline (e.g. Tele-MANAS 14416) instead of carrying on with career talk.
6. **Security review** of `public_call.py` (if using B) — the code itself asks for one.

## Suggested next step

Build option A as a prototype tab, tested locally with a free Groq or Gemini key that **you** add to Netlify's settings (I won't handle the key). Then decide whether to add voice (C) or connect your agent (B).
