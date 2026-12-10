// Deadline Dost: shared exam facts (fees, photo specs, marking, eligibility, mock link).
// Read by sheet sections in other modules as self.DD_FACTS[examId].
// Every leaf is a fact { v, st, src, ck } (see design/MODULE-CONTRACT.md, "Facts").
//   st "o" = read by us on the official page in src for the current cycle (2026-27).
//   st "r" = read on the official page, but from LAST cycle's notice (the note fact says "2026 notice").
//   st "e" with v null = not on file: not stated, not out yet, or the official site could not be opened.
// A null numeric leaf does NOT mean "no limit": read the text/note fact next to it.
// Money: rupees, for one paper / one session as the notice says. Negative marks are negative numbers.
// Sources and reasons for every null: exam-app/research/facts/README.md
(function () {
  var CK = "2026-12-09";
  function o(v, src) { return { v: v, st: "o", src: src, ck: CK }; }
  function r(v, src) { return { v: v, st: "r", src: src, ck: CK }; }
  function n(src) { return { v: null, st: "e", src: src || null, ck: CK }; }
  function blank(keys, src) { var b = {}; keys.forEach(function (k) { b[k] = n(src); }); return b; }
  var FEE = ["gen", "obc", "ews", "sc", "st", "pwd", "female", "note"];
  var PHOTO = ["kbMin", "kbMax", "w", "h", "fmt", "bg", "sigKbMin", "sigKbMax", "sigW", "sigH", "note"];
  var MARK = ["correct", "wrong", "unanswered", "text"];
  var ELIG = ["stream", "minPct", "ageMin", "ageMax", "attempts", "text"];

  // ---------- JEE Main 2027 (NTA) ----------
  var JM = "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf"; // Information Bulletin JEE (Main) 2027
  var JMN = "https://nta.ac.in/Download/Notice/Notice_20261024220013.pdf"; // Public notice 24.10.2026
  var jeemain = {
    fee: {
      gen: o(1000, JM), obc: o(900, JM), ews: o(900, JM),
      sc: o(500, JM), st: o(500, JM), pwd: o(500, JM),
      female: o(800, JM),
      note: o("Paper 1 (B.E./B.Tech) only, one session, centres in India. Female: ₹800 for General, Gen-EWS and OBC-NCL; ₹500 for SC/ST/PwD. Third gender ₹500. Paper 1 + Paper 2A/2B together: ₹2,000 (General/EWS/OBC male), ₹1,600 (female), ₹1,000 (SC/ST/PwD/third gender). Bank charges extra.", JM)
    },
    photo: {
      kbMin: o(10, JM), kbMax: o(200, JM), w: n(JM), h: n(JM),
      fmt: o("JPG/JPEG", JM), bg: o("white", JM),
      sigKbMin: o(10, JM), sigKbMax: o(100, JM), sigW: n(JM), sigH: n(JM),
      note: o("Recent passport-size colour photo, 80% face showing, ears visible, no mask, white background. A live photo is also taken by webcam/phone during the form. No pixel size is given. Class 10 marksheet: PDF 50–300 kB.", JM)
    },
    marking: {
      correct: o(4, JM), wrong: o(-1, JM), unanswered: o(0, JM),
      text: o("+4 for a correct answer, −1 for a wrong one, 0 if left blank. The same applies to MCQs and numerical-value questions (negative marking in both Section A and B).", JM)
    },
    elig: {
      stream: n(JM), minPct: n(JM), ageMin: n(JM), ageMax: n(JM), attempts: n(JM),
      text: o("No age limit to sit JEE Main 2027. You can appear if you passed Class 12 in 2025 or 2026, or are appearing in 2027. Colleges (NITs, IIITs etc.) have their own admission rules; check JoSAA.", JM)
    },
    mock: { url: o("https://nta.ac.in/Quiz", "https://nta.ac.in/Quiz") }
  };

  // ---------- NEET (UG): only the 2026 bulletin was found ----------
  var NE = "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf"; // Information Bulletin NEET (UG) 2026
  var neet = {
    fee: {
      gen: r(1700, NE), obc: r(1600, NE), ews: r(1600, NE),
      sc: r(1000, NE), st: r(1000, NE), pwd: r(1000, NE),
      female: n(NE),
      note: r("2026 notice (NEET UG 2027 bulletin not found yet). Centres in India. No separate fee for girls. Third gender ₹1,000. Bank charges and GST extra.", NE)
    },
    photo: {
      kbMin: r(10, NE), kbMax: r(200, NE), w: n(NE), h: n(NE),
      fmt: r("JPG/JPEG", NE), bg: r("white", NE),
      sigKbMin: r(10, NE), sigKbMax: r(100, NE), sigW: n(NE), sigH: n(NE),
      note: r("2026 notice. Colour or black & white passport photo, 80% of the image is the face, ears visible, no mask, white background. Also needed: left and right hand finger and thumb impressions (JPG, 10–200 kB) and a postcard-size (4\"x6\") photo. No pixel size given.", NE)
    },
    marking: {
      correct: r(4, NE), wrong: r(-1, NE), unanswered: r(0, NE),
      text: r("2026 notice: +4 correct, −1 wrong, 0 unanswered.", NE)
    },
    elig: {
      stream: r("PCB with English", NE), minPct: n(NE),
      ageMin: r(17, NE), ageMax: n(NE), attempts: n(NE),
      text: r("2026 notice: must be 17 by 31 December of the exam year. No upper age limit. Class 12 with Physics, Chemistry, Biology/Biotechnology and English. Qualifying score is the 50th percentile (40th for SC/ST/OBC, 45th for General PwBD).", NE)
    },
    mock: { url: o("https://nta.ac.in/Quiz", "https://nta.ac.in/Quiz") }
  };

  // ---------- CUET (UG): only the 2026 bulletin was found ----------
  var CU = "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf"; // CUET(UG) 2026 Information Bulletin
  var cuet = {
    fee: {
      gen: r(1000, CU), obc: r(900, CU), ews: r(900, CU),
      sc: r(800, CU), st: r(800, CU), pwd: r(800, CU),
      female: n(CU),
      note: r("2026 notice (CUET UG 2027 bulletin not found yet). Covers up to 3 subjects, centres in India. Each extra subject (max 5): ₹400 General, ₹375 OBC-NCL/EWS, ₹350 SC/ST/PwD/third gender. No separate fee for girls.", CU)
    },
    photo: {
      kbMin: r(10, CU), kbMax: r(200, CU), w: n(CU), h: n(CU),
      fmt: r("JPG/JPEG", CU), bg: r("white", CU),
      sigKbMin: r(10, CU), sigKbMax: r(50, CU), sigW: n(CU), sigH: n(CU),
      note: r("2026 notice. Recent colour passport photo, 80% face, ears visible, no mask, white background; live photo also taken. Signature max 50 kB (smaller than JEE/NEET). No pixel size given.", CU)
    },
    marking: {
      correct: r(5, CU), wrong: r(-1, CU), unanswered: r(0, CU),
      text: r("2026 notice: +5 correct, −1 wrong, 0 unanswered.", CU)
    },
    elig: {
      stream: r("Any", CU), minPct: n(CU), ageMin: n(CU), ageMax: n(CU), attempts: n(CU),
      text: r("2026 notice: no age limit. Class 12 passed or appearing. Pick up to 5 subjects whatever you studied in Class 12, but each university sets its own course rules.", CU)
    },
    mock: { url: o("https://nta.ac.in/Quiz", "https://nta.ac.in/Quiz") }
  };

  // ---------- NDA & NA (I) 2027 (UPSC): official site refused automated reading ----------
  var ND = "https://www.upsc.gov.in/uploads/2026/09/Notif-NDANA-I-27-Engl-02122027.pdf";
  var nda = { fee: blank(FEE, ND), photo: blank(PHOTO, ND), marking: blank(MARK, ND), elig: blank(ELIG, ND), mock: { url: n(null) } };

  // ---------- CLAT 2027 (Consortium of NLUs) ----------
  var CL = "https://consortiumofnlus.ac.in/clat-2027/ug-instructions.html";
  var CLB = "https://consortiumofnlus.ac.in/clat-2027/nlus/brochure/NLSIU.pdf"; // CLAT Information Brochure AY 2027-28 (NLSIU)
  var clat = {
    fee: {
      gen: o(4000, CL), obc: o(4000, CL), ews: n(CL),
      sc: o(3500, CL), st: o(3500, CL), pwd: o(3500, CL),
      female: n(CL),
      note: o("CLAT 2027 UG application fee: ₹4,000 General/OBC, ₹3,500 SC/ST/BPL/PwD. Bank charges extra; not refundable. EWS is not named on the page.", CL)
    },
    photo: {
      kbMin: n(CL), kbMax: n(CL), w: n(CL), h: n(CL), fmt: n(CL), bg: o("plain", CL),
      sigKbMin: n(CL), sigKbMax: n(CL), sigW: n(CL), sigH: n(CL),
      note: o("Front-facing, recent passport-size photo with a plain background. The page gives no file size or pixel size. Certificates are uploaded as PDF.", CL)
    },
    marking: blank(MARK, CL),
    elig: {
      stream: o("Any", CLB), minPct: o(45, CLB), ageMin: n(CLB), ageMax: n(CLB), attempts: n(CLB),
      text: o("10+2 pass with at least 45% (General/OBC/PwD/EWS) or 40% (SC/ST). Students taking Class 12 in March/April 2027 can apply. No upper age limit. Figures from the NLSIU CLAT 2027 brochure; some NLUs word the PwD rule differently.", CLB)
    },
    mock: { url: n(CL) }
  };

  // ---------- JEE Advanced 2027 (IIT Delhi) ----------
  var JA = "https://jeeadv.ac.in/eligibility.html";
  var jeeadv = {
    fee: blank(FEE, "https://jeeadv.ac.in/"),
    photo: blank(PHOTO, "https://jeeadv.ac.in/"),
    marking: blank(MARK, "https://jeeadv.ac.in/"),
    elig: {
      stream: o("PCM", JA), minPct: n(JA), ageMin: n(JA), ageMax: n(JA), attempts: o(2, JA),
      text: o("Be in the top 2,50,000 of JEE Main 2027 Paper 1 (all categories). Born on or after 1 Oct 2002 (1 Oct 1997 for SC/ST/PwD). Class 12 with Physics, Chemistry and Maths, first taken in 2026 or 2027 (a narrow exception exists for some 2025 boards). At most 2 attempts in 2 consecutive years.", JA)
    },
    mock: { url: n("https://jeeadv.ac.in/") }
  };

  // ---------- BITSAT: only the 2026 brochure was found ----------
  var BI = "https://www.bitsadmission.com/FD/downloads/BITSAT-2026_brochure.pdf";
  var bitsat = {
    fee: {
      gen: r(3600, BI), obc: r(3600, BI), ews: r(3600, BI),
      sc: r(3600, BI), st: r(3600, BI), pwd: r(3600, BI),
      female: r(3100, BI),
      note: r("2026 notice (BITSAT 2027 brochure not found yet). One session, centres in India/Nepal. Fees depend on gender only, not category: ₹3,600 male, ₹3,100 female or transgender. Both sessions: ₹5,600 male, ₹4,600 female/transgender. Not refundable.", BI)
    },
    photo: blank(PHOTO, BI),
    marking: {
      correct: r(3, BI), wrong: r(-1, BI), unanswered: r(0, BI),
      text: r("2026 notice: +3 correct, −1 wrong, 0 for questions not attempted.", BI)
    },
    elig: {
      stream: r("PCM (PCB for B.Pharm)", BI), minPct: r(75, BI), ageMin: n(BI), ageMax: n(BI), attempts: n(BI),
      text: r("2026 notice: Class 12 with Physics, Chemistry, Maths (or Biology for B.Pharm and a few programmes), at least 75% aggregate in these three and at least 60% in each. Class 12 passed in 2025 or taken in 2026; 2024 or earlier not eligible. You may sit both sessions; the higher score counts.", BI)
    },
    mock: { url: n(BI) }
  };

  // ---------- CA Foundation (ICAI) ----------
  var CA = "https://icai-call-sahayata.icai.org/assets/pdf/About-CA-Course-Oro-FAQ.pdf"; // ICAI FAQ, last updated 27 Sep 2024
  var CAP = "https://www.icai.org/post/faqs-provisional-admission-to-foundation-course";
  var cafnd = {
    fee: {
      gen: r(9000, CA), obc: n(CA), ews: n(CA), sc: n(CA), st: n(CA), pwd: n(CA), female: n(CA),
      note: r("ICAI FAQ (last updated Sep 2024): ₹9,000 Foundation registration fee, paid once when you register; includes the CA prospectus and Foundation study material. This is not the per-attempt exam fee. Category concessions were not checked.", CA)
    },
    photo: blank(PHOTO, CA),
    marking: {
      correct: n(CA), wrong: r(-0.25, CA), unanswered: n(CA),
      text: r("ICAI FAQ: Papers 1 and 2 are written (subjective); Papers 3 and 4 are objective with 0.25 mark cut for every wrong answer.", CA)
    },
    elig: {
      stream: o("Any", CAP), minPct: n(CAP), ageMin: n(CAP), ageMax: n(CAP), attempts: n(CAP),
      text: o("You can register provisionally after Class 10, but must pass Class 12 to sit the Foundation exam. Register with the Board of Studies by 1 January or 1 July before the exam you want.", CAP)
    },
    mock: { url: n(CAP) }
  };

  // ---------- NIFTEE 2027 (NTA for NIFT) ----------
  var NF = "https://www.nift.ac.in/sites/default/files/2026-10/Information%20Bulletin%20-NIFTEE%202027%20-16.10.2026.pdf";
  var nift = {
    fee: {
      gen: o(2000, NF), obc: o(2000, NF), ews: o(2000, NF),
      sc: o(500, NF), st: o(500, NF), pwd: o(500, NF),
      female: n(NF),
      note: o("For one programme (B.Des or B.F.Tech). Both B.Des and B.F.Tech: ₹3,000 (Open/EWS/OBC), ₹750 (SC/ST/PwD). NRI/foreign: ₹11,100. No separate fee for girls. Late fee ₹5,000 extra. Bank charges extra.", NF)
    },
    photo: {
      kbMin: o(10, NF), kbMax: o(200, NF), w: n(NF), h: n(NF),
      fmt: o("JPG/JPEG", NF), bg: o("white", NF),
      sigKbMin: o(10, NF), sigKbMax: o(50, NF), sigW: n(NF), sigH: n(NF),
      note: o("Recent colour passport photo, 80% face, ears visible, no mask, white background; a live photo is also taken. Signature max 50 kB. No pixel size given.", NF)
    },
    marking: blank(MARK, NF),
    elig: {
      stream: o("Any (B.F.Tech needs Maths)", NF), minPct: n(NF), ageMin: n(NF), ageMax: n(NF), attempts: n(NF),
      text: o("B.Des and B.F.Tech: under 24 years on 1 August of the admission year (5 years more for SC/ST/PwD). Class 12 pass from a recognised board; B.F.Tech needs Maths in Class 12. See the NIFT Admission Guidelines 2027.", NF)
    },
    mock: { url: o("https://nta.ac.in/Quiz", "https://nta.ac.in/Quiz") }
  };

  // ---------- NID DAT 2027 (B.Des / 5.5-year pathway handbook) ----------
  var NI = "https://admissions.nid.edu/NIDA2027/download/BDES_IntegratedPathway_AdmissionsHandbook2027_28.pdf";
  var nid = {
    fee: {
      gen: o(3000, NI), obc: o(3000, NI), ews: o(3000, NI),
      sc: o(1500, NI), st: o(1500, NI), pwd: o(500, NI),
      female: o(2000, NI),
      note: o("NID Admissions 2027-28 handbook (5.5-year integrated M.Des / 4-year B.Des at NID AP, MP, Haryana, Assam). Female ₹2,000 except SC/ST/PwD; third gender ₹500. Not refundable. Bank charges extra.", NI)
    },
    photo: {
      kbMin: o(50, NI), kbMax: o(200, NI), w: n(NI), h: n(NI),
      fmt: o("JPG/JPEG", NI), bg: n(NI),
      sigKbMin: o(50, NI), sigKbMax: o(200, NI), sigW: n(NI), sigH: n(NI),
      note: o("Colour passport-size photo taken at a professional studio (no selfies). Photo and signature each 50–200 kB, JPG/JPEG. No pixel size or background colour given.", NI)
    },
    marking: blank(MARK, NI),
    elig: {
      stream: o("Any", NI), minPct: n(NI), ageMin: n(NI), ageMax: n(NI), attempts: n(NI),
      text: o("Born on or after 1 July 2006 (General/EWS); 1 July 2003 (OBC-NCL/SC/ST); 1 July 2001 (PwD). Class 12 in any stream, passed or appearing in 2026-27.", NI)
    },
    mock: { url: n(NI) }
  };

  // ---------- VITEEE 2027 ----------
  var VI = "https://viteee.vit.ac.in/";
  var VIE = "https://vit.ac.in/files/prospectus/VITEEE-2027-Admission-Eligibility.pdf";
  var viteee = {
    fee: {
      gen: o(1450, VI), obc: o(1450, VI), ews: o(1450, VI), sc: o(1450, VI), st: o(1450, VI), pwd: o(1450, VI), female: o(1450, VI),
      note: o("One fee for everyone: ₹1,450 (centres abroad: USD 90 in rupees). Not refundable.", VI)
    },
    photo: {
      kbMin: n(VI), kbMax: n(VI), w: n(VI), h: n(VI), fmt: n(VI), bg: o("plain white or off-white", VI),
      sigKbMin: o(20, VI), sigKbMax: o(300, VI), sigW: o("3.5 cm", VI), sigH: o("1.5 cm", VI),
      note: o("Photo is taken live with your device camera (face and shoulders, plain white/off-white background), not uploaded. Signature: JPG/JPEG, 20–300 kB, cropped to 3.5 x 1.5 cm.", VI)
    },
    marking: {
      correct: o(4, VI), wrong: o(-1, VI), unanswered: o(0, VI),
      text: o("+4 correct, −1 wrong, 0 unanswered or marked for review. 100 questions in 2 hours.", VI)
    },
    elig: {
      stream: o("PCM (PCB for some programmes)", VIE), minPct: o(60, VIE), ageMin: n(VI), ageMax: n(VI), attempts: n(VI),
      text: o("60% aggregate in Physics, Chemistry and Maths with at least 50% in Maths (PCB route: same with Biology, for a few programmes). 50% aggregate for SC/ST and for applicants from J&K, Ladakh and the North-East. No age limit. Class 12 passed in 2025 or 2026, or appearing in 2027.", VI)
    },
    mock: { url: n(VI) }
  };

  // ---------- IPMAT Indore: only the 2026-31 batch procedure was found ----------
  var IP = "https://iimidr.ac.in/wp-content/uploads/2026/01/AdmissionProcedure_IPM-2026-31_-Domestic-Applicants.pdf";
  var ipmat = {
    fee: {
      gen: r(4130, IP), obc: r(4130, IP), ews: r(4130, IP),
      sc: r(2065, IP), st: r(2065, IP), pwd: r(2065, IP),
      female: n(IP),
      note: r("2026 notice (IPM 2027-32 procedure not found yet). Includes 18% GST. Not refundable. No separate fee for girls.", IP)
    },
    photo: blank(PHOTO, IP),
    marking: {
      correct: r(4, IP), wrong: r(-1, IP), unanswered: n(IP),
      text: r("2026 notice: each question 4 marks; −1 for a wrong answer, except Quant short-answer questions, which have no negative marking.", IP)
    },
    elig: {
      stream: r("Any", IP), minPct: n(IP), ageMin: n(IP), ageMax: n(IP), attempts: n(IP),
      text: r("2026 notice: born on or after 1 Aug 2006 (1 Aug 2001 for SC/ST/PwD). Class 12 passed in 2024 or 2025 or appearing in 2026; Class 10 passed.", IP)
    },
    mock: { url: n(IP) }
  };

  self.DD_FACTS = {
    jeemain: jeemain, neet: neet, cuet: cuet, nda: nda, clat: clat, jeeadv: jeeadv,
    bitsat: bitsat, cafnd: cafnd, nift: nift, nid: nid, viteee: viteee, ipmat: ipmat
  };
})();
