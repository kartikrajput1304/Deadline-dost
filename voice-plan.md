# Talk to Dost (voice): improvement plan

Status: plan only, written 8 Dec 2026. Nothing below is built yet. This file is not pushed to the live site.

## Where we are today

- **Home page:** the "Talk to Dost (Free, New)" card is the main feature. It has two buttons, *Talk by voice* and *Type a question*.
- **Voice loop:** listen → send to `/api/chat` → read the answer aloud → listen again. It runs in `exam-app/pwa/index.html` (the `TALK` block).
  - The browser turns speech into text (in Chrome, Google does this) and reads the answer aloud.
- **Chatbot:** `netlify/functions/chat.mjs` uses Groq (`openai/gpt-oss-20b`), with Gemini as a fallback.
  - The system prompt is `RULES`, with answers of at most about 120 words and bullet points for options.
  - `max_tokens` is 900.
- **Limits:**
  - 20 questions a day per phone (counted in the browser).
  - 30 a day per IP address (server).
  - 800 replies a day per running server instance (`CHAT_DAILY_CAP`).
  - Voice and typed questions share all three limits.
- **Problems:**
  - Voice only works where the browser can turn speech into text (mostly Chrome on Android). On iPhone, and in some installed apps, the voice button is hidden.
  - Answers are written for reading, so they sound long and list-like when spoken.

## Order of work

| Phase | What | Size | New service? | Needs review first? |
|---|---|---|---|---|
| A | 1. Short spoken answers · 2. Language choice in the panel · 3. Example questions on the home card | Small | No | No |
| B | 4. Bigger voice screen with clear states, tap-to-interrupt | Medium | No | No |
| C | 6. Separate daily voice allowance · 7. Simple usage counts | Small–medium | No | 7 needs a privacy check of the wording |
| D | 5. Voice on every phone (record audio → Groq speech-to-text) | Large | Yes: Groq audio API, same key | **Yes: privacy review (children's voice data)** |

Phases A–C only touch our own code and use what we already have. Phase D waits for the review.

---

## Phase A: quick wins

### 1. Short spoken answers
- **Browser:** voice questions send `voice: true` with `/api/chat` (in `sendChat`, only when `TALK.on`).
- **`chat.mjs`:** when `voice === true`, add these rules after `RULES`:
  - "This answer will be read aloud. Answer in 2–3 short spoken sentences (at most ~50 words). No bullet points, no lists, no markdown, no links. Say exam names plainly. Offer one follow-up question the student could ask."
  - Lower `max_tokens` to about 300 for voice. Replies come back faster and use less of the free quota.
- **Exam links:** keep them working in the chat text. Read-aloud already speaks link text as plain names, so the server can still use `[Name](#exam/id)`. The rule above only forbids web addresses.
- **Safety:** the distress check and `SAFE_REPLY` stay exactly as they are.
- **Tests:**
  - With `voice: true` the system prompt has the spoken rules; without it, nothing changes. This needs a hook in the test server that captures the prompt (`/__last` already exists).
  - Voice replies have no bullets.

### 2. Language choice in the voice panel
- **Panel:** add "I'll speak in: English · हिंदी" to the voice panel shown before *Start talking*, as two toggle buttons, with the current one pressed.
- **Storage:** use the same saved setting as the mic button (`SPK.lang`, `ea-vlang`), so the two always match.
- **While talking:** show the current language in the status line ("🎙 Listening (हिंदी)…").
- **Hinglish:** a mixed-language speaker picks the language they mostly use. The browser's recognition can only use one at a time (Phase D improves this).
- **Tests:** the toggle saves the choice, and recognition uses the chosen language (with the faked recogniser).

### 3. Example questions on the home card
- **Chips:** add 3 tappable questions under the two buttons, such as "Which exams can I take after PCB?", "NEET or AIIMS Nursing?" and "कौन सा exam सबसे पहले है?". Reuse `CHAT_CHIPS` so the home card and the chat stay in step.
- **Tap:** opens the chat and sends that question (`openChat("")` then `sendChat(q)`). It counts as one of the 20 daily questions, like typing it.
- **Layout:** chips wrap on small phones and must cause no sideways scroll.
- **Tests:** a chip opens the chat and the question appears. No overflow at 375 px.

---

## Phase B: a better voice screen

### 4. Big voice screen with clear states
- **Layout:** while voice is on, the voice panel becomes a large area at the top of Ask Dost:
  - a big round mic button (at least 96 px);
  - a state label: **Listening** (pulsing ring), **Thinking** (dots), **Speaking** (wave);
  - a large **Stop** button.
- **Tap-to-interrupt:** tapping the big mic while Dost is speaking stops the speech and starts listening at once. Students can cut Dost off.
- **Motion:**
  - Only gentle animations that respect "reduce motion" (no movement when it's set).
  - The state is also announced to screen readers (`aria-live`), not shown by colour alone.
- **Phone fixes** (from the mobile-native checklist): press feedback on pointer-down, `touch-action: manipulation`, no sticky hover, and the screen stays inside the safe area.
- **Optional:** "Keep screen awake during voice chat" (Wake Lock API, where supported), released on Stop.
- **Tests:**
  - States change in order (listening → thinking → speaking → listening) with the faked recogniser.
  - Interrupt stops speech and starts listening.
  - No overflow.
  - Escape and Close stop everything.

---

## Phase C: limits and counts

### 6. Separate daily voice allowance
- **Why:** a voice chat uses up questions quickly, and it shouldn't eat into typed questions.
- **Browser:** add a separate counter, `ea-voicen` (for example, 10 voice questions a day), shown in the voice panel ("7 of 10 voice questions left today").
- **Server:** count voice requests separately per IP (for example, 15 a day). Keep a share of the overall daily cap for voice, so typed chat never gets starved.
- **Free-quota check:** before choosing the numbers, look at Groq's limits page for our key (console.groq.com/settings/limits) and set the caps safely below them. Gemini stays the fallback.
- **Tests:** the voice limit stops voice chat with a clear message, while typing still works.

### 7. Simple usage counts (no content)
- **What we count, per day, no content and no IDs:**
  - voice chats started;
  - questions asked by voice;
  - why voice chats ended: user stopped, silence, mic blocked, no internet, limit reached, server busy.
- **How:**
  - A tiny `POST /api/stats` with only `{event: "voice_start" | "voice_q" | "voice_end", why}`.
  - The server adds 1 to a counter in Netlify Blobs or similar. **Check first:** our functions use the Node standard library only, so pick the simplest storage that needs no npm package.
  - No IP addresses, no text, no audio, no device IDs.
- **Viewing:** add a small "Voice usage" table in the Admin tab.
- **Privacy:** mention the counts in the About page's privacy text. Include the wording in the privacy review.
- **Tests:** each event sends only the allowed fields, and nothing is sent while offline.

---

## Phase D: voice on every phone (needs review first)

### 5. Record audio → Groq speech-to-text
- **Why:** iPhone Safari and installed apps often can't use the browser's speech recognition, so the voice button is hidden for many students. Recording the audio ourselves works almost everywhere (MediaRecorder). It may also handle Hinglish better.
- **Browser:** when the browser can't do speech-to-text but can record and speak:
  - Record one question with MediaRecorder: `audio/webm` on Chrome and Android, `audio/mp4` on iPhone.
  - Stop recording automatically after about 1.5 s of silence (measured with the Web Audio API) or after 20 s at most, whichever comes first.
  - Send it to `POST /api/voice-text` and get text back.
  - Show the text in the chat, then continue exactly like today (`sendChat` → read aloud → record again).
- **Server:** a new `netlify/functions/voice-text.mjs`, Node standard library only (built-in `fetch`, `FormData` and `Blob`).
  - **Input checks:** same-site requests only (Origin check, as in chat.mjs). Audio types limited to webm, mp4/m4a and ogg. At most 1 MB a request (about 20 s), and the request is rejected if it's bigger.
  - **Groq call:** sends to `https://api.groq.com/openai/v1/audio/transcriptions` with `model=whisper-large-v3-turbo`, `language=hi` or `en` from the student's choice, and `response_format=json`. It uses `GROQ_API_KEY`, the key the chat already uses.
  - **Limits:** a per-IP daily limit, plus a share of the voice cap from Phase C.
  - **Distress check:** the returned text goes through the same distress check before anything else.
  - **Never stored:** no audio, no text and no logs.
  - **Kill switch:** `VOICE_STT_ENABLED=0`.
- **Groq facts checked on 8 Dec 2026** (console.groq.com/docs):
  - The endpoint and form fields are as above.
  - Accepted audio: flac, mp3, mp4, mpeg, mpga, m4a, ogg, wav, webm.
  - Free tier: files up to 25 MB.
  - Billing: Groq bills a minimum of 10 seconds per request.
  - Models: `whisper-large-v3-turbo` and `whisper-large-v3`, both "multilingual".
- **Still to verify before building:**
  - **Hindi:** the docs don't name Hindi. Test with a few real Hindi and Hinglish clips.
  - **Free-tier limits for Whisper:** the docs table shows 20 requests a minute, 2,000 a day, 7,200 audio seconds an hour and 28,800 a day. The page says these may be the paid "Developer" plan figures, so check the Free tab or our account's limits page.
  - **Training on audio:** the docs don't say whether Groq trains on API audio. Read Groq's terms and privacy policy.
- **Data handling (Groq docs, "Your data"):**
  - By default Groq does not keep request data.
  - It may keep inference logs for up to 30 days for reliability and abuse checks.
  - Data is held in the United States.
  - **Zero Data Retention** can be switched on in Groq's Data Controls. **Turn it on before launch.**
- **Privacy review: must happen before Phase D goes live:**
  - Students' voices would leave the phone and go to Groq in the US. Many students are minors, so this falls under DPDP children's data.
  - Update the voice note before the first recording: "Your voice is sent to our speech service (Groq) to turn it into text. It isn't stored."
  - The review should cover consent wording, whether a parent or guardian needs to agree, ZDR switched on, and the About/privacy page text.
- **Fallback order:**
  1. Browser speech recognition, where it works.
  2. Groq recording, if switched on.
  3. Typing only.
- **Tests:**
  - A fake MediaRecorder and server: the recording is sent, the text appears, and the loop continues.
  - Oversized or wrong-type audio is rejected.
  - Requests from other sites are refused.
  - The kill switch hides the recording path.
  - Distress text in the transcript gets the safety reply.

---

## What stays the same everywhere
- Voice stays free, with no payment anywhere.
- No audio, transcripts or chat text are stored on our server.
- API keys stay only in Netlify environment variables (`GROQ_API_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`).
- The distress check runs first and always answers, even offline or after the daily limit.
- Every phase ends with a reset browser and the full local test suite, plus a check at phone width. Real-phone testing (Android Chrome and iPhone Safari) is needed for anything involving the mic or speaker, because the preview browser blocks the microphone.
- Nothing goes live without your yes. Push only site files (`exam-app/pwa`, `netlify/functions`).

## Open questions for you
1. Voice allowance numbers (Phase C): 10 voice questions a day per phone is my suggestion. OK?
2. Usage counts (Phase C): fine to keep simple daily counts with no content?
3. Phase D: who does the privacy review, and should we wait for it before building, or build it switched off?
