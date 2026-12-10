/* Deadline Dost: UGC list of fake universities, for the offline search (idea 149, Guide, gate f149).
   MODS group: "guide" (lazy). Sets self.DD_FAKEUNI. Read by mods/safety.js.
   Copied word for word from UGC's page on 2026-12-11 (parsed from the page's own table, not retyped). The page heads the
   list "List of Fake Universities" with "(As of February 2026)" and numbers 32 rows.
   Each row is [state, entry] exactly as UGC prints it: its spellings, addresses and typos are kept on purpose.
   Do not add, remove or edit an entry by hand. When UGC changes its list, copy the whole list again and update asOf, count and ck.
   Checked by tools/check_facts.mjs (fact shape) and tools/test_safety.mjs (count, date, search). */
(() => {
  const SRC = "https://www.ugc.gov.in/universitydetails/HEIs_Violating_Regulations?tab=fakeuni";
  const CK = "2026-12-11";
  self.DD_FAKEUNI = {
    asOf: { v: "February 2026", st: "o", src: SRC, ck: CK }, // "(As of February 2026)" under the heading
    count: { v: 32, st: "o", src: SRC, ck: CK }, // rows numbered 1 to 32 on the page
    list: { v: [
      ["Andhra Pradesh", "Christ New Testament Deemed University, #32-32-2003, 7th Lane, Kakumanuvarithoto, Guntur, Andhra Pradesh-522002 and another address of Christ New Testament Deemed University, Fit No. 301, Grace Villa Apts., 7/5, Srinagar, Guntur, Andhra Pradesh-522002"],
      ["Andhra Pradesh", "Bible Open University of India, H.No. 49-35-26, N.G.O’s Colony, Visakhapatnam, Andhra Pradesh-530016"],
      ["Arunachal Pradesh", "Indian Institute of Alternative Medicine, 130/A, Secretariat S.O., Arunachal Pradesh – 791111"],
      ["Delhi", "Mountain Institute of Management & Technology, 109, Madhuban Building, Krati Communications, 55, Nehru Place, New Delhi – 110019"],
      ["Delhi", "World Peace of United Nations University (WPUNU), No.-201, 2st Floor, Best Business Park, Netaji Subhash Place, Pitampura, New Delhi-110034"],
      ["Delhi", "Institute of Management and Engineering, 1810/4, Ist Floor, Kotla Mubarakpur"],
      ["Delhi", "National Institute of Management Solution, B-1/1, Janakpuri"],
      ["Delhi", "All India Institute of Public & Physical Health Sciences (AIIPHS) State Government University, Office Kh. No. 608-609, 1st Floor, Sant Kripal Singh Public Trust Building, Near BDO Office, Alipur, Delhi-110036"],
      ["Delhi", "Commercial University Ltd., Daryaganj, Delhi."],
      ["Delhi", "United Nations University, Delhi"],
      ["Delhi", "Vocational University, Delhi"],
      ["Delhi", "ADR-Centric Juridical University, ADR House, 8J, Gopala Tower, 25 Rajendra Place, New Delhi - 110 008"],
      ["Delhi", "Indian Institute of Science and Engineering, New Delhi"],
      ["Delhi", "Viswakarma Open University for Self-Employment, Rozgar Sewasadan, 672, Sanjay Enclave, Opp. GTK Depot, Delhi-110033"],
      ["Delhi", "Adhyatmik Vishwavidyalaya (Spiritual University), 351-352, Phase-I, Block-A, Vijay Vihar, Rithala, Rohini, Delhi-110085"],
      ["Haryana", "Magic & Art University, 308A, Dashmesh Plaza, Mathura Road, Faridabad"],
      ["Jharkhand", "Daksha University (Vocational and Life Skill Education), Bhaskar Path, New Pundag, Masibari, Ranchi, Jharkhand 834007"],
      ["Karnataka", "Global Human Peace University, # 1035, 4th Block, Near Golden Heights Dr. Rajkumar Road, Rajaji Nagar, Bangaluru- 560010"],
      ["Karnataka", "Sarva Bharatiya Shiksha Peeth, Near S. K. Choultary, Devanur Main Road, Vijaya Nagara, Tumkur-572102"],
      ["Kerala", "International Islamic University of Prophetic Medicine (IIUPM), Kunnamangalam Kozhikode, Kerala-673571"],
      ["Kerala", "St. John’s University, Kishanattam, Kerala"],
      ["Maharashtra", "Raja Arabic University, Nagpur, Maharashtra"],
      ["Maharashtra", "National Backward Krushi Vidyapeeth, Tadwal, Tal. Akkalkot, District -Solapur"],
      ["Puducherry", "Usha Latchumanan College of Education, T.V. Malai Road, Vazhapadiyar Nagar Thirukkanur"],
      ["Puducherry", "Sree Bodhi Academy of Higher Education, No. 186, Thilaspet, Vazhuthavoor Road, Puducherry-605009"],
      ["Rajasthan", "Rajeev Gandhi Institute of Technology & Management, Mansa Chowk, Bhiwadi, District Alwar"],
      ["Uttar Pradesh", "Gandhi Hindi Vidyapith, Prayag, Allahabad, Uttar Pradesh"],
      ["Uttar Pradesh", "Netaji Subhash Chandra Bose University (Open University), Achaltal, Aligarh, Uttar Pradesh"],
      ["Uttar Pradesh", "Bhartiya Shiksha Parishad, Bharat Bhawan, Matiyari Chinhat, Faizabad Road, Lucknow, Uttar Pradesh – 227 105"],
      ["Uttar Pradesh", "Mahamaya Technical University, PO - Maharishi Nagar , Distt. Gb Nagar , Opp. Sec 110 , Sector 110 , Noida - 201304"],
      ["West Bengal", "Indian Institute of Alternative Medicine, Kolkatta."],
      ["West Bengal", "Institute of Alternative Medicine and Research,8-A, Diamond Harbour Road, Builtech inn, 2nd Floor, Thakurpurkur, Kolkatta - 700063"],
    ], st: "o", src: SRC, ck: CK },
  };
})();
