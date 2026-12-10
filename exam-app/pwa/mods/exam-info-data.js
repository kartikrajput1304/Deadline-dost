// Deadline Dost: exam-day and after-exam facts per exam (FEATURE-PLAN-2, block F3). Sets self.DD_EXAMINFO[examId].
// Loaded on first use by mods/kit.js (DD_KIT.infoLoad()); read with DD_KIT.info(id) / DD_KIT.infoShow(id, field).
// Fields (all optional; a field is LEFT OUT until someone reads it on the official page):
//   helpdesk    text    phone numbers and email of the exam body's helpdesk
//   dress       text    what to wear, and the rule for items of faith
//   banned      text    items not allowed into the centre
//   report      text    reporting time and gate closing / last entry time
//   langs       text    languages the question paper is available in
//   hindi       boolean question paper available in Hindi
//   result      https   page where the result / score card is published
//   akeyFee     number  answer-key challenge fee, rupees per question
//   akeyRefund  text    what the notice says about refunding that fee
//   domains     array   official host names given in the notice (for the link checker)
// Every value is a fact { v, st, src, ck } (design/MODULE-CONTRACT.md):
//   st "o" = read by us in the CURRENT cycle's official bulletin (src).
//   st "r" = read in LAST cycle's official bulletin (this cycle's is not out yet); the text says which year.
// Checked by tools/check_facts.mjs (shape, field names, exam ids, sources). Read on 2026-12-11 with section numbers below.
(function () {
  var CK = "2026-12-11";
  function o(v, src) { return { v: v, st: "o", src: src, ck: CK }; }
  function r(v, src) { return { v: v, st: "r", src: src, ck: CK }; }

  // ---------- JEE Main 2027: Information Bulletin (NTA, 24 Oct 2026) ----------
  var JM = "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf";
  var jeemain = {
    helpdesk: o("NTA Helpdesk: 011-40759000 / 011-69227700, email jeemain@nta.ac.in (10 am to 5 pm).", JM), // page 12; 6.5; 13
    dress: o("Candidates wearing objects of faith, customary or cultural dress must report at least 2 hours before the exam for checking. Sikh candidates may wear kara and kirpan.", JM), // 10.3; note under 8.17
    banned: o("Not allowed: geometry or pencil box, handbag, purse, any paper or printed material, food (except sugar tablets or fruit for diabetic candidates), mobile phone, earphones, calculator, log tables, camera, ordinary or smart watches, goggles, smart glasses, any metal item or electronic device. A transparent water bottle is allowed. Rough sheets and a pen are given at the centre.", JM), // 8.8, 8.13, 8.16, 8.17
    report: o("Reach the centre 2 hours before the exam starts. Gates close 30 minutes before the start; late candidates are not let in.", JM), // 8.1, 8.3, 6.6 note
    langs: o("13 languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu and Urdu. Each comes with English. English only: every centre, in India and abroad. English and Hindi, or English and Urdu: every centre in India. Other languages: only at centres in certain states (table 2.2 in the bulletin).", JM), // 2.2 table
    hindi: o(true, JM), // 2.2 table row 2: "English and Hindi: All Examination Centres in India"
    result: o("https://jeemain.nta.nic.in/", JM), // 11.3.2 note 2
    akeyFee: o(200, JM), // 11.1 a
    akeyRefund: o("Not refunded. The bulletin calls it a non-refundable processing charge of ₹200 per question challenged.", JM), // 11.1 a
    domains: o(["jeemain.nta.nic.in", "nta.ac.in"], JM), // 11.3.2 note 2; page 12 (email domain)
  };

  // ---------- NEET (UG): only the 2026 bulletin is out ----------
  var NE = "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf";
  var neet = {
    helpdesk: r("2026 notice: NTA Helpdesk 011-40759000 / 011-69227700, email neetug2026@nta.ac.in (10 am to 5 pm). The 2027 email may differ.", NE), // Ch 10 (4); Ch 13
    dress: r("2026 notice: heavy clothes and long sleeves are not preferred. Slippers or low-heeled sandals are preferred. Cultural or customary dress: report early for checking. Any medical exception needs NTA's approval before admit cards come out.", NE), // Ch 11, 2
    banned: r("2026 notice: no paper or printed material, pen, pencil box, scale, eraser, calculator, mobile phone, earphones, health band, wallet, goggles, handbag, belt, cap, any watch, bracelet, camera, ornaments or metal items, food or water bottle.", NE), // Ch 11, 1
    report: r("2026 notice: entry from 11:00 am; last entry 1:30 pm, for a 2:00 to 5:00 pm exam. Nobody is let in after 1:30 pm.", NE), // exam-day schedule table
    langs: r("2026 notice: 13 languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu and Urdu. Hindi or a regional language comes as a two-language booklet with English.", NE), // Ch 6
    hindi: r(true, NE), // Ch 6 iv
    result: r("https://neet.nta.nic.in/", NE), // declaration of result, 3 i
    akeyFee: r(200, NE), // display of answer key, 2 ii
    akeyRefund: r("2026 notice: not refunded. The bulletin calls it a non-refundable processing fee of ₹200 per answer challenged.", NE),
    domains: r(["neet.nta.nic.in", "nta.ac.in"], NE),
  };

  // ---------- CUET (UG): only the 2026 bulletin is out ----------
  var CU = "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf";
  var cuet = {
    helpdesk: r("2026 notice: NTA Helpdesk 011-40759000 / 011-69227700, email cuet-ug@nta.ac.in (10 am to 5 pm).", CU),
    dress: r("2026 notice: heavy clothes with long sleeves are not permitted. Slippers and low-heeled sandals are permitted; shoes are not. Cultural or customary dress or items of faith: report at least 2 hours before the last reporting time for checking.", CU), // 10.1.3, 10.2.1
    banned: r("2026 notice: no paper or printed material, pen, pencil box, scale, eraser, calculator, mobile phone, earphones, health band, wallet, goggles, handbag, belt, cap, any watch, bracelet, camera, ornaments or metal items, food or water.", CU), // 10.1.1, 8.11
    report: r("2026 notice: reach the centre 2 hours before the exam starts. Anyone after the gate closing time on the admit card is not let in.", CU), // 8.1; admit card note i
    langs: r("2026 notice: 13 languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu and Urdu.", CU), // 2.2
    hindi: r(true, CU), // 2.2
    result: r("https://cuet.nta.nic.in", CU), // 11 iv
    akeyFee: r(200, CU), // 11.1
    akeyRefund: r("2026 notice: not refunded. The bulletin calls it a non-refundable processing charge of ₹200 per question challenged.", CU),
    domains: r(["cuet.nta.nic.in", "nta.ac.in"], CU),
  };

  self.DD_EXAMINFO = { jeemain: jeemain, neet: neet, cuet: cuet };
})();
