// Read-aloud text (sayText in pwa/index.html): no emojis, markdown, links or dotted short forms; money, "~" and
// helpline numbers said the way a person says them; Hindi answers get Hindi words. Run: node exam-app/tools/test_say.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const src = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pwa", "index.html"), "utf8");
const a = src.indexOf("const SAY_WORDS"), b = src.indexOf("function pickVoice");
if (a < 0 || b < a) { console.log("test_say: sayText not found"); process.exit(1); }
const ctx = vm.createContext({}); vm.runInContext(src.slice(a, b) + "\nthis.sayText = sayText;", ctx);
let pass = 0, fail = 0;
const eq = (input, want) => { const got = ctx.sayText(input); if (got === want) pass++; else { fail++; console.log("  x " + JSON.stringify(input) + "\n    got  " + JSON.stringify(got) + "\n    want " + JSON.stringify(want)); } };

eq("📅 **[JEE Main](#exam/jeemain)** Session 1 is ~22 Jan 2027 (official).", "JEE Main Session 1 is about 22 Jan 2027, official.");
eq("- Fee: ₹1,000 approx.", "Fee: about 1,000 rupees");
eq("Pay is ~₹6 lakh a year.", "Pay is about 6 lakh rupees a year.");
eq("Rs. 250 for SC", "250 rupees for SC");
eq("Courses: B.Tech/B.E. at NITs etc. → apply early 🎯", "Courses: B Tech or B E. at NITs and so on, then apply early");
eq("Tele-MANAS: 14416 (free, 24×7) — you are not alone 💚 Or call 112.", "Tele-MANAS: 1 4 4 1 6, free, 24 hours a day, 7 days a week, you are not alone Or call 1 1 2.");
eq("NEET-UG e.g. MBBS & BDS… see https://neet.nta.nic.in", "NEET-UG for example MBBS and BDS.");
eq("Hello! How can I help? 😊", "Hello! How can I help?");
eq("फीस ~₹500 है 🙂", "फीस लगभग 500 रुपये है");
eq("Cut-off 2024 was 93.2 percentile.", "Cut-off 2024 was 93.2 percentile.");
eq("Line one\n\nLine two", "Line one. Line two");
const emo = ctx.sayText("✅ Done 👍🏽 🇮🇳 1️⃣ ok ❤️");
if (/[\p{Extended_Pictographic}️⃣\u{1F1E6}-\u{1F1FF}]/u.test(emo)) { fail++; console.log("  x emojis left: " + JSON.stringify(emo)); } else pass++;

console.log(`test_say: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
