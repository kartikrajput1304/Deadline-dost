# Plan: mic and read-aloud in Ask Dost (Dec 2026)

Goal: students can speak a question instead of typing, and hear Dost's answer, with no new paid service and no new server code.

## Phase 1: browser-only (build now)
**🎤 Mic button** sits in the chat form, between the input and Send.
- Uses the browser's built-in speech recognition (`SpeechRecognition` / `webkitSpeechRecognition`). It's shown only where the browser supports it: Chrome and Edge, and Android Chrome. It's hidden elsewhere, such as Firefox and some iPhones.
- **Language toggle:** a small "EN / हिं" switch next to the mic, set to `en-IN` or `hi-IN` and remembered in localStorage. `en-IN` copes with Hinglish.
- **Tapping:**
  - Tap to start, and the button turns red with "Listening…".
  - Words appear in the box as you speak.
  - It stops by itself when you stop talking, or when you tap again.
- **It never sends by itself.** The student reads the text and taps Send, so they can remove anything personal such as their name or marks.
- **Error messages:**
  - Mic blocked: "Allow the microphone in your browser settings, or type instead."
  - No speech heard: "Didn't catch that. Try again."
  - Offline: "Voice typing needs internet."
- **Privacy:** the first time, a one-line note says "Your browser (e.g. Google in Chrome) turns your voice into text. Nothing is recorded by Deadline Dost." The chat warning line is updated to match.

**🔊 Read aloud** appears as a small button under each Dost answer, including safety replies.
- Uses `speechSynthesis`. A Hindi voice is used when the text has Devanagari, otherwise an English (India) voice, with the device default as a fallback.
- Strips formatting before reading, reading exam links as their names and "•" as a pause.
- Reads long answers sentence by sentence, because Chrome cuts off long speech.
- **Controls:** tap again to stop. Opening another answer, closing the chat or hiding the tab stops speech.
- Hidden if the browser has no speech or no voices.

**Accessibility and mobile:**
- Buttons have `aria-label` and `aria-pressed`, and the listening state is announced through the existing `aria-live` area.
- Touch targets are at least 44 px. Hover styles are gated behind the hover media query, matching the paper-notebook styles.

## Phase 2: later, only after a privacy review
- Groq Whisper as a fallback for browsers without speech recognition, mainly iPhone Safari. It would need a new `/api/stt` function, an upload size limit, rate limits, and a DPDP and lawyer sign-off for minors' voice data.
- Groq's Orpheus text-to-speech isn't planned: it has no Hindi voices, and the browser's speech already covers this.

## Tests
- Add suite checks VR01–VR08:
  - Buttons are hidden when the APIs are missing.
  - The mic fills the input from a mocked recognition result and doesn't send.
  - The language toggle persists.
  - Read aloud calls a mocked `speechSynthesis` with cleaned text, and stops on close.
  - Errors show the right message.
- The real mic and voices need a phone check: Android Chrome in Hindi and English, and an iPhone to confirm the buttons hide correctly.
