# 04 - Voice input and read-aloud (Ask Dost chat)

Method: page re-written via document.open/write with a stub (fake SpeechRecognition class, fake speechSynthesis and SpeechSynthesisUtterance) injected at the top of head, because `SR` and `TTS` are consts read once at load (index.html:1048-1049). Chat opened with hash `#chat`. Bot replies came from the fake chat server, extra replies (Hindi, URL, markdown, long) were seeded in sessionStorage `ea-chat`. No real microphone used.

| ID | What | Steps | Expected | Actual | Result |
|---|---|---|---|---|---|
| VOX-01 | Mic and language buttons hidden with no recogniser | Stub removes SpeechRecognition, webkitSpeechRecognition; open chat | `#cmic`, `#clang` display none | hidden, computed display none | PASS |
| VOX-02 | Mic/lang shown with recogniser | Stub present, open chat | Visible, aria-pressed=false, label "Speak your question" | As expected, `EN` label with aria-label "Voice language: English. Tap for Hindi" | PASS |
| VOX-03 | Mic never starts without click | Open chat, wait | 0 recogniser instances | 0 | PASS |
| VOX-04 | Mic start toggles state | Click `#cmic` | aria-pressed=true, label "Stop listening", start() called, status shown | As expected; interimResults true, lang en-IN | PASS |
| VOX-05 | Recognised text lands in input, appended to existing text, no auto-send | Type "hello", start, fire onresult | `hello what is JEE`; no /api/chat request | As expected, no chat request | PASS |
| VOX-06 | Mic stop | Click again | stop() called, aria-pressed=false, label restored, "Check the text, then tap Send.", focus to `#cin` | As expected | PASS |
| VOX-07 | Error messages | Fire onerror: not-allowed, service-not-allowed, no-speech, audio-capture, network, aborted, unknown | Friendly text; aborted silent | All friendly; aborted hides the status | PASS |
| VOX-08 | First-use privacy note once | Start twice | Note only first time (`ea-vnote`) | Second start shows only the listening text | PASS |
| VOX-09 | Language toggle + remembered | Click `#clang`; new recogniser | Label "हिं", `ea-vlang`=hi-IN, rec.lang hi-IN, status "Voice typing: Hindi", persists | As expected | PASS |
| VOX-10 | Toggle language while listening | Start, click `#clang` | Listening stops cleanly | stop() called, pressed=false, language switched | PASS |
| VOX-11 | Offline mic | navigator.onLine=false, click mic | Message, no recogniser | "Voice typing needs internet..." and no new recogniser | PASS |
| VOX-12 | 500 char cap | onresult with 700 chars | Input <=500 | 500 | PASS |
| VOX-13 | Read-aloud button on bot replies only | Seeded 4 bot msgs + 1 sys + user msgs | Button on bot replies, not user/sys | 4 buttons on bot replies; none on sys/user | PASS |
| VOX-14 | Read aloud speaks, second click stops | Click, click again | speak() called, "Stop"+aria-pressed=true; second click cancel(), reset | As expected | PASS |
| VOX-15 | Button resets on natural end | Fire onend on all utterances | Back to "Read aloud" | As expected | PASS |
| VOX-16 | Only one utterance at a time | Speak msg 0, click msg 1 | cancel() called, only msg 1 pressed; stale event from old utterance does not reset | As expected | PASS |
| VOX-17 | Links/markdown stripped | Reply with URL, bold, code, #, >, bullets, `[x](#exam/id)` links | No URL/symbols; exam links read as names | "Visit  now.", "Bold code  head  quote.", exam names only | PASS |
| VOX-18 | Hindi reply uses hi-IN voice | Devanagari reply, hi-IN voice present | lang hi-IN, HiIN voice | hi-IN / HiIN | PASS |
| VOX-19 | Hindi with no hi voice; no voices at all | Remove voices | Still speaks, lang set, no crash | Spoke with lang only | PASS |
| VOX-20 | Long reply chunked | 500-char reply | Chunks <=220 | 219/219/59 | PASS |
| VOX-21 | Reply with no speakable text ("***") | Click | Nothing, button not stuck | No utterance, state unchanged | PASS |
| VOX-22 | Speech stops on pagehide / visibility hidden / chat close | Speak, fire each | cancel(), buttons reset; mic stopped on pagehide and close | As expected; status cleared on close | PASS |
| VOX-23 | Mic stops speech and speech stops mic | Speak then mic; listen then speak | Each stops the other | cancel() on mic start; rec.stop() on speak | PASS |
| VOX-24 | No speechSynthesis / no SR: nothing breaks | Remove all; open chat, send, pagehide, close | No errors, no Read-aloud buttons | 0 console/page errors, chat works | PASS |
| VOX-25 | No overflow at 375px | 375x700, mic+lang+Send visible | No horizontal scroll, targets >=44px | scrollWidth 375; mic/lang 44/48 px | PASS |
| VOX-26 | Input still usable at 375px | Read placeholder | Placeholder readable | Input 167px wide, placeholder truncated ("Ask about exams, cc") | FAIL (minor, cosmetic) |
| VOX-27 | Abbreviations read naturally | Reply containing "B.E./B.Tech", "B.Arch/B.Plan" | Spoken as a sentence | Split into separate utterances at every dot: "B.", "E.", "/B.", "Tech) and ... (B.", "Arch/B." - choppy pauses; also stray `".` utterance after a closing quote | FAIL (minor) |
| VOX-28 | Accessible names | Inspect | Buttons have names and state | mic/lang aria-labels OK; Read aloud buttons named by text. Note: say buttons change text AND use aria-pressed, so a screen reader says "Stop, toggle button, pressed" (double state) | PASS (note) |
| VOX-29 | Network: nothing extra sent | Log fetch during all flows | Only /api/chat (plus existing updates.json and /api/voice/info on open) | Matches; no speech/audio data sent by app code | PASS |
| VOX-30 | recognizer constructor/start throws | Not run (stub never threw) | Friendly message | Code read only (index.html:1067, 1085) | NOT RUN |
| VOX-31 | Real microphone permission prompt, real recognition accuracy (en-IN/hi-IN) | - | - | - | NOT RUN (needs real phone) |
| VOX-32 | Real voices: Hindi voice quality, Android Chrome cut-off of long utterances, iOS Safari webkit prefix | - | - | - | NOT RUN (needs real phone) |
| VOX-33 | Real Chrome blocks recognition in background tab / screen lock behaviour | - | - | - | NOT RUN (needs real phone) |

Counts: 28 PASS (incl. 1 with note), 2 FAIL (minor), 4 NOT RUN.

## Failures
- VOX-27: index.html:1108. Sentence split regex `[^.!?।]+[.!?।]*` breaks on dots inside abbreviations (B.Tech, B.E.). Fix: split only on `[.!?।]` followed by whitespace/end, e.g. `/[^.!?।]+(?:[.!?।]+(?=\s|$)|$)/g` with the regex permitting inner dots, or split after `sayText` on `/(?<=[.!?।])\s+/`.
- VOX-26: index.html:476, CSS 397-398. At 375px the input shrinks to 167px with two 44-48px buttons. Fix: shrink placeholder text on small screens, or move mic/lang above Send on a second row below ~400px.
