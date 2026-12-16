/* Tuition centres listed on Deadline Dost (design/TUITION-CENTRES-PLAN.md, stage 1: the owner adds centres here by hand).
   Shown in Study → "Tuition centres", behind the review flag "centres". Checked by tools/test_centres.mjs (run it after every edit).

   Add a centre only after checking its contact details (a working phone number, a real address, a website or social page).
   Never add: student names, roll numbers, photos, individual marks or ranks, "100% selection" or topper claims.

   {
     id: "abc-classes-jaipur",          // a-z, 0-9 and "-", unique
     name: "ABC Classes",
     city: "Jaipur", state: "Rajasthan", area: "Malviya Nagar",   // area optional
     exams: ["jeemain", "neet"],        // exam ids from data.js
     subjects: ["Physics", "Chemistry"],
     phone: "+91 98xxxxxxxx",           // optional, the centre's own published number
     site: "https://…",                 // optional, https only
     checked: "2027-01-10",             // date Deadline Dost checked the contact details ("" = not checked yet)
     videos: [{ t: "Kinematics in one shot", url: "https://www.youtube.com/watch?v=…", subject: "Physics" }],   // YouTube links only
     notes: [{ t: "Electrostatics notes (PDF)", url: "https://…/notes.pdf", subject: "Physics" }],            // https links the centre owns
     quizzes: [{ t: "Units and dimensions: 5 questions", subject: "Physics",
                 qs: [{ q: "…?", o: ["A", "B", "C", "D"], a: 0, why: "…" }] }],                             // a = index of the right option
     results: [{ test: "Test 4 (Mechanics)", date: "2027-01-05", takers: 32, avg: 61, top: 92 }],          // anonymous summary, percent
   }
*/
self.DD_CENTRES_DATA = { updated: "2026-12-13", centres: [] };
