// Deadline Dost: exam support for candidates with disabilities (FEATURE-PLAN-2 idea 141). Sets self.DD_ACCESS.
// Loaded on first use by mods/access-support.js. Gate f141: a lawyer and a disability-rules reviewer must check it.
// Every value is a fact { v, st, src, ck } (design/MODULE-CONTRACT.md), read on 2026-12-11 on the page in src:
//   st "o" = read in the CURRENT cycle's official bulletin or the current DEPwD order.
//   st "r" = read in LAST cycle's official bulletin (this cycle's is not out yet); DD.fact hides the text and says
//            "Not confirmed yet", with the source link. The year is in "cycle".
// Per-exam fields (each left out until read in that exam's own bulletin):
//   form    what the bulletin says to do in the application form
//   cert    which disability certificate to upload
//   time    compensatory (extra) time
//   scribe  who provides the scribe, and what a scribe may do
// Exams filled: JEE Main (2027 bulletin), NEET (UG) and CUET (UG) (2026 bulletins). Every other exam: not yet read.
(function () {
  var CK = "2026-12-11";
  function o(v, src) { return { v: v, st: "o", src: src, ck: CK }; }
  function r(v, src) { return { v: v, st: "r", src: src, ck: CK }; }

  // DEPwD (Ministry of Social Justice and Empowerment) guidelines page; it lists every order used below.
  var LIST = "https://depwd.gov.in/?p=11119";
  // DEPwD OM F. No. 29-6/2019-DD-III, 10 Aug 2022: persons with specified disabilities below 40% who have difficulty
  // in writing. Paras 3(b), 3(d), 3(e), 3(h), 3(i), 3(k) and Appendix-I para 3 (certificate valid up to six months).
  var OM2022 = "https://cdnbbsr.s3waas.gov.in/s3e58aea67b01fa747687f038dfde066f6/uploads/2023/11/202311171714558279.pdf";
  // DEPwD OM No. P-13013/75/2023-Policy, 25 Jun 2026, para 3: exams notified up to and including 31.12.2026 follow the
  // 29.08.2018 guidelines (and corrigendum) and the 10.08.2022 guidelines; the revised 01.08.2025 guidelines are in
  // abeyance. Modified by the OM of 1 Jul 2026: abeyance "up to 31.12.2026, or until further orders, whichever is earlier".
  var OM2026a = "https://cdnbbsr.s3waas.gov.in/s3e58aea67b01fa747687f038dfde066f6/uploads/2026/06/202606251617519634.pdf";
  var OM2026b = "https://cdnbbsr.s3waas.gov.in/s3e58aea67b01fa747687f038dfde066f6/uploads/2026/07/20260702791986926.pdf";
  // NTA bulletins (same files as mods/exam-info-data.js).
  var JM = "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf";
  var NE = "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf";
  var CU = "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf";

  self.DD_ACCESS = {
    src: { list: LIST, om2022: OM2022, om2026a: OM2026a, om2026b: OM2026b },
    general: {
      // OM 1 Jul 2026 (modifying OM 25 Jun 2026, para 2 and 3).
      rulesUntil: o("2026-12-31", OM2026b),
      rulesNow: o("Exams notified up to and including 31 December 2026 follow DEPwD's guidelines of 29 August 2018 (with its corrigendum) and of 10 August 2022. Newer guidelines dated 1 August 2025 are on hold until 31 December 2026, or until further orders, whichever is earlier.", OM2026a),
      // The 2018 OM itself is a scanned image on depwd.gov.in; its words below are as quoted in the JEE Main 2027 bulletin,
      // section 4.2.2 (para IV of the OM) and 4.2.3 (corrigendum of 8 Feb 2019).
      benchmark: o("For persons with benchmark disabilities (40% or more): a scribe, reader or lab assistant if they have a limitation in writing, including speed. For blindness, locomotor disability (both arms affected) and cerebral palsy, a scribe is given if the person wants one; for other benchmark disabilities, with a certificate from a government health care institution that the person has a physical limitation to write and needs a scribe.", JM),
      benchmarkTime: o("Compensatory time of not less than 20 minutes per hour for those allowed a scribe, reader or lab assistant. Candidates with benchmark disabilities who are eligible for a scribe may get at least one hour extra for a 3-hour exam, whether or not they use the scribe.", JM),
      // OM 10 Aug 2022.
      below40: o("For persons with a specified disability below 40% who have difficulty in writing: a scribe and/or compensatory time, with a certificate from a multi-member medical authority of a government health care institution (in the format of Appendix-I of the 2022 guidelines) that the person has a limitation to write and that a scribe is essential.", OM2022),
      below40Time: o("Not less than 20 minutes per hour of the exam for those eligible for a scribe. For exams shorter than an hour, pro rata: at least 5 minutes, in multiples of 5.", OM2022),
      ownScribe: o("You may bring your own scribe or ask the exam body for one. If the exam body provides the scribe, you should be allowed to meet the scribe two days before the exam. An own scribe's qualification should be one step below yours.", OM2022),
      formStep: o("Exam bodies are to add these needs to their application forms.", OM2022),
      certValid: o("The 2022 certificate is valid for at most six months, or less if the medical authority says so.", OM2022),
    },
    exams: {
      jeemain: {
        cycle: "2027",
        form: o("Fill your PwD/PwBD status correctly in the application form. It is used for JEE (Advanced) too. After the correction window closes, no PwD/PwBD claims are accepted.", JM), // section 1 (UDID note), General Instructions ii, 4.3 note iv
        cert: o("Upload your UDID card (checked on DEPwD's UDID portal). Without a UDID card, upload a disability certificate in the proper format.", JM), // UDID note under the application steps; 4.3 note iii
        time: o("Paper 1: 4 hours instead of 3 for PwD/PwBD candidates eligible for a scribe. Paper 2A or 2B: 4 hours instead of 3. Papers 2A and 2B together: 4 hours 40 minutes instead of 3 hours 30 minutes.", JM), // 2.5 table and note 2.5
        scribe: o("NTA provides a scribe if you opt for one. The scribe reads the questions and/or keys in answers as you direct, and will not explain questions or suggest answers. If a candidate uses a scribe or extra time without the disability that allows it, they are excluded and an admission may be cancelled.", JM), // 4.3 notes i and ii
      },
      neet: {
        cycle: "2026",
        form: r("Only candidates with benchmark disabilities fill the PwBD column; others leave it blank. If you use a scribe, the scribe's Aadhaar details may be given in the form.", NE), // checks before submitting; NOTE b
        cert: r("Upload your UDID card (checked on DEPwD's UDID portal), or a disability certificate in the proper format if you don't have one. A permanent UDID is needed at counselling for the medical assessment.", NE), // NOTE a; documents ii and iii
        time: r("3 hours, plus one hour of compensatory time for PwD/PwBD candidates with a physical limitation to write, whether or not they use a scribe.", NE), // 5. Duration of test
        scribe: r("NTA provides a scribe if you ask. The scribe will not explain questions or suggest answers.", NE), // notes a and b under scribe and compensatory time
      },
      cuet: {
        cycle: "2026",
        cert: r("Upload your UDID card (checked on DEPwD's UDID portal), or a disability certificate in the proper format if you don't have one.", CU), // UDID note under the application steps
        time: r("Compensatory time for PwBD candidates: 20 minutes for each hour.", CU), // note ** under 2.3
        scribe: r("NTA provides a scribe if you ask. The scribe will not explain questions or suggest answers. Your PwD/PwBD status in the form is treated as final.", CU), // Chapter 5 notes
      },
    },
  };
})();
