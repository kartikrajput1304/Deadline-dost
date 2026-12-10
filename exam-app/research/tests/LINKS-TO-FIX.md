# External links that need a look

From `node exam-app/tools/check_links.mjs` on 11 Dec 2026.

The run found 1,940 links in 157 files: 1,903 answered and 37 did not. The checker made at most 2 requests at a time to any one site.

**Update, 11 Dec 2026:** the 13 dead links below were removed from the site, and the facts they backed are still shown. Where a figure now has no source link, add the current official page when one is found.

## Removed (404 Not Found, 410 Gone): 13 links; find official replacements

| Link | Used in | What it backs up |
|---|---|---|
| https://www.upsc.gov.in/sites/default/files/CutOffMarks-NDA-NA-II-2025-Engl-100426.pdf | careers.js | NDA cut-off |
| https://www.cmi.ac.in//NIRF/NIRF-2023-College-Report.pdf | careers.js | CMI placement figures |
| https://admissions.nid.edu/NIDA2026/download/BDes_AdmissionsHandbook2026-27.pdf | careers.js | NID fees/seats |
| https://finance.careers360.com/articles/ca-pass-percentage-sep-2025-for-foundation-inter-and-final-exam | careers.js | CA pass rate |
| https://finance.careers360.com/articles/icai-60th-campus-placement-2024-4782-cas-placed-highest-salary-2670-lpa | careers.js | CA placement pay |
| https://www.icmai.in/upload/placement/Oct_Nov_22/Flyer_Campus_Placement_Record_Mumbai.pdf | careers.js | CMA placement pay |
| https://icmai.in/upload/Institute/Updates/TOI_2804_2025.pdf | careers.js | CMA news item |
| https://nift.ac.in/sites/default/files/inline-files/Seat matrix-2025.pdf | careers.js | NIFT seats |
| https://cetonline.karnataka.gov.in/keawebentry456/ugcet2026/PROF_CODE_E_R_04092026kannada.pdf | cutoffs.js, exam/kcet page | KCET cut-offs (shown on the public exam page) |
| https://education.gov.in/sites/upload_files/mhrd/files/document-reports/PM_Vidyalaxmi_Scheme_Guidelines.pdf | mods/money-data.js | PM-Vidyalaxmi loan rules (money finder; review-gated) |
| https://www.iiseradmission.in/assets/pdfs/IISER_Aptitude_Test_Syllabus_2026.pdf | syllabus.js | IISER IAT syllabus |
| https://www.icsi.edu/media/webmodules/Restructured_Syllabus_CSEET_with_Cover.pdf | syllabus.js | CSEET syllabus |
| https://engineering.careers360.com/articles/nata-counselling/amp | careers.js | NATA counselling (410 Gone) |

**Fix first:** the KCET link, because it is on a public exam page, and the two syllabus links, because students download those.

## Site refused or failed, probably still there: open by hand (24)

These often answer a browser but block automated checks, or were down at the time.

- **401 or 403, blocks bots:**
  - pib.gov.in press release
  - 3 collegedunia pages
  - AP EAPCET instruction booklet (also on the eapcet exam page)
  - kiit.ac.in
  - ISI placement brochure
  - 4 cisce.org pages (Boards guide)
- **500 or 522, server error at the time:**
  - testbook army-clerk page
  - 2 uidai.gov.in pages
  - 3 ashoka.edu.in pages (also on the ashoka exam page)
- **Name lookup failed:** 2 rrbbhopal.gov.in PDFs.
- **Certificate problems on the site's side:**
  - rrbcdg.gov.in (3 links, including the NTPC and RRB ALP exam pages)
  - madad.gov.in
  - These open in a browser, but some phones may show a warning.
- **Timed out:** indiapostgdsonline model notification PDF.

Re-run this list with:

`node exam-app/tools/check_links.mjs --only <site>`
