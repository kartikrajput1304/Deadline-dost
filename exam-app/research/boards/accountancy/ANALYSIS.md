# CBSE Class 12 Accountancy (055): board papers 2022–2026, analysis

Prepared 8 Dec 2026. Every paper and marking scheme in this folder comes from **cbse.gov.in** ([Question Papers](https://www.cbse.gov.in/cbsenew/question-paper.html), [Marking Schemes](https://www.cbse.gov.in/cbsenew/marking-scheme.html)). Unit names and official marks come from the 2025-26 syllabus on cbseacademic.nic.in.

## How this was done

- **Downloaded:** 99 question papers and 91 marking-scheme PDFs. They cover every series, set, medium and visually impaired paper CBSE published for 2022–2026, main and compartment. The list with source URLs is at the end.
- **Tabulated question by question (31 papers):** set 1 of every main-exam series, and set 1 of each compartment exam. Sets 2 and 3 and the other papers are downloaded but **not** tabulated. Sets within a series overlap only partly (for Physics, about 61–75% of lines), so this is a sample of one set per series.
- **Method:** 39 question papers are scanned images with no text layer. Scanned set-1 papers were rendered to page images and read visually; the rest were read from extracted text. Sonnet subagents tabulated each question: section, marks, type, chapter (syllabus numbering), concept, gist, nature, internal choice.
- **Self-check:** 31 papers passed; for those, the tabulated marks add up to the paper's maximum marks and the row count equals its number of questions. For some papers the agents did not view the cover page and took the maximum and question count from the printed instructions, the section structure or the marking-scheme header; each check line says so. 0 were flagged as mismatches; details in `data/checks-agent-*.txt`.
- **How OR is counted:** an internal-choice (OR) question's marks are counted once, under the first alternative's chapter. The alternative is counted as an appearance in the repeat tables.
- **Difficulty is a judgement, not a measurement.** Its proxy is the share of marks the tabulators classed by nature. Different agents read different years, so some rater difference is mixed into year-to-year trends.
- **Approximations:** the question types and the app's six-type scheme (MCQ, AR, VSA, SA, LA, CASE) are approximations of each paper's own section names. Topic counts group similar concept labels and are approximate lower bounds.
- **Part B has two options, and only Option I counts towards marks.** Part A (60 marks) is compulsory. In Part B (20 marks) a candidate answers one of two options:
  - **Option I, Analysis of Financial Statements:** section `B1` in `data/questions.tsv`.
  - **Option II, Computerised Accounting:** section `B2`.

  Both options were tabulated. Option II rows keep their printed marks in `data/questions.tsv`. In this report they count as appearances only, the same way an OR alternative does, so every paper's marks add up to 80, not 100. The Computerised Accounting unit (chapters 13–15) therefore shows 0 marks in the weightage tables. Its topics still appear in the repeat tables. Students taking Computerised Accounting should read Part B as 20 marks spread over chapters 13–15 instead of chapters 9–12.
- **Chapter numbers 1–15 are labels, not official numbers.** The 2025-26 syllabus does not number chapters, so they were numbered in the order listed: Part A, then Option I, then Option II.
- **2022 papers are a different format.** The 2022 main and compartment papers are 40-mark Term II papers, with 12 questions plus Option II alternatives. They are tabulated, but they are not used for the 2027 ranking, which uses only 2023–2026 papers with an 80-mark maximum. A chapter with zero marks in 2022 was simply not in that year's written paper.
- **Not-for-profit organisations is not in the 2025-26 syllabus.** Questions on Receipts and Payments, Income and Expenditure, and subscriptions appear in the 2022 papers only. They are recorded under chapter 0.
- **Question types use the brief's rule.** 4-mark questions are typed short answer (SA) and 6–8-mark questions long answer (LA). Some agents had first typed 4-mark questions as LA; those were changed to SA when the files were merged.
- **Damaged text-source papers.** In several papers, figures, amounts or stems were lost in text extraction, mainly in 2024 67/1/1, 67/2/1 and 67/3/1, and 2026 67/4/1 and 67/5/1. Where possible the missing text was filled from the official marking scheme, and every affected row is flagged.
- **Image-source papers** were read from their English pages.

## 1. Paper format by year

| Year | Max marks (tabulated main papers) | Questions per paper | Papers tabulated |
|---|---|---|---|
| 2022 | 40 | 12 | 5 |
| 2023 | 80 | 34 | 5 |
| 2024 | 80 | 34 | 5 |
| 2025 | 80 | 34 | 6 |
| 2026 | 80 | 34 | 5 |

**Average marks per main paper by question type:**

| Type | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| MCQ / objective | 0 | 19 | 18 | 18.7 | 19 |
| Assertion–reason | 0 | 1 | 2 | 1.3 | 1 |
| Very short answer | 8 | 0 | 0 | 0 | 0 |
| Short answer | 12 | 30 | 30 | 30 | 30 |
| Long answer | 20 | 27.6 | 30 | 24 | 24 |
| Case / source / passage based | 0 | 2.4 | 0 | 6 | 6 |

## 2. Unit-wise weightage per year

Average marks per tabulated main-exam paper (n = number of papers). Years with a different maximum are marked in section 1.

| Unit | Official marks (2025-26) | 2022 (n=5) | 2023 (n=5) | 2024 (n=5) | 2025 (n=6) | 2026 (n=5) |
|---|---|---|---|---|---|---|
| 1. Accounting for Partnership Firms (Part A) | 36 | 12 | 35.8 | 35.6 | 36 | 36 |
| 2. Accounting for Companies (Part A) | 24 | 8 | 24.2 | 24.4 | 24 | 24 |
| 3. Analysis of Financial Statements (Part B, default option: Financial Statement Analysis) | 12 | 3.4 | 12 | 12 | 12 | 12 |
| 4. Cash Flow Statement (Part B, default option: Financial Statement Analysis) | 8 | 6.6 | 8 | 8 | 8 | 8 |
| 4-CAS. Computerised Accounting (Part B, alternative option; replaces Units 3 and 4) | 20 | 0 | 0 | 0 | 0 | 0 |
| Unassigned (chapter 0 or outside the list) | | 10 | 0 | 0 | 0 | 0 |
| **Total** | 80 | 40 | 80 | 80 | 80 | 80 |

**Chapter-wise average marks per main paper:**

| Ch | Chapter | 2022 | 2023 | 2024 | 2025 | 2026 | Avg 2023–26 |
|---|---|---|---|---|---|---|---|
| 1 | Partnership: features, Partnership Deed, provisions of the Indian Partnership Act 1932 in absence of deed, fixed vs fluctuating capital, Profit and Loss Appropriation Account, guarantee of profits, past adjustments | 0 | 7.6 | 7.4 | 6.7 | 8.2 | 7.5 |
| 2 | Goodwill: meaning, nature, factors, methods of valuation (average profit, super profit, capitalisation) | 0 | 1.4 | 3 | 1.8 | 2.8 | 2.3 |
| 3 | Reconstitution: change in profit sharing ratio among existing partners (sacrificing ratio, gaining ratio, revaluation, reserves) | 0 | 2.4 | 3.4 | 2.5 | 3.4 | 2.9 |
| 4 | Admission of a partner | 1 | 7.8 | 7.2 | 9.3 | 8.2 | 8.1 |
| 5 | Retirement and death of a partner | 5.8 | 9.6 | 7.8 | 7.7 | 8 | 8.3 |
| 6 | Dissolution of a partnership firm | 5.2 | 7 | 6.8 | 8 | 5.4 | 6.8 |
| 7 | Accounting for Share Capital | 0 | 14 | 14.4 | 15.5 | 15.4 | 14.8 |
| 8 | Accounting for Debentures | 8 | 10.2 | 10 | 8.5 | 8.6 | 9.3 |
| 9 | Financial statements of a company (Statement of Profit and Loss and Balance Sheet in Schedule III form) | 0 | 3 | 3 | 3 | 3.2 | 3.0 |
| 10 | Financial Statement Analysis: meaning, significance, tools (comparative statements, common size statements, ratio analysis, cash flow analysis) | 3.4 | 1.6 | 5 | 3.7 | 3.4 | 3.4 |
| 11 | Accounting Ratios: liquidity, solvency, activity and profitability ratios | 0 | 7.4 | 4 | 5.3 | 5.4 | 5.5 |
| 12 | Cash Flow Statement (AS 3 Revised, indirect method only) | 6.6 | 8 | 8 | 8 | 8 | 8.0 |
| 13 | Computerised Accounting: overview of computerised accounting system | 0 | 0 | 0 | 0 | 0 | 0.0 |
| 14 | Computerised Accounting: accounting application of electronic spreadsheet | 0 | 0 | 0 | 0 | 0 | 0.0 |
| 15 | Computerised Accounting: using computerised accounting system | 0 | 0 | 0 | 0 | 0 | 0.0 |

**Compartment papers** (one set each, chapter-wise marks):

| Ch | 2022 67/6/1 | 2023 67/C/1 | 2024 67/S/1 | 2025 67/S/1 | 2026 67/7/1 |
|---|---|---|---|---|---|
| 1. Partnership: features, Partnership Deed, provisions of the Indian Partnership Act 1932 in absence of deed, fixed vs fluctuating capital, Profit and Loss Appropriation Account, guarantee of profits, past adjustments | 0 | 10 | 7 | 5 | 6 |
| 2. Goodwill: meaning, nature, factors, methods of valuation (average profit, super profit, capitalisation) | 0 | 0 | 3 | 4 | 3 |
| 3. Reconstitution: change in profit sharing ratio among existing partners (sacrificing ratio, gaining ratio, revaluation, reserves) | 0 | 1 | 1 | 1 | 7 |
| 4. Admission of a partner | 0 | 10 | 9 | 3 | 8 |
| 5. Retirement and death of a partner | 12 | 7 | 10 | 13 | 6 |
| 6. Dissolution of a partnership firm | 0 | 8 | 6 | 10 | 6 |
| 7. Accounting for Share Capital | 0 | 11 | 14 | 19 | 15 |
| 8. Accounting for Debentures | 8 | 13 | 10 | 5 | 9 |
| 9. Financial statements of a company (Statement of Profit and Loss and Balance Sheet in Schedule III form) | 0 | 3 | 3 | 3 | 3 |
| 10. Financial Statement Analysis: meaning, significance, tools (comparative statements, common size statements, ratio analysis, cash flow analysis) | 5 | 1 | 5 | 4 | 4 |
| 11. Accounting Ratios: liquidity, solvency, activity and profitability ratios | 0 | 8 | 4 | 5 | 5 |
| 12. Cash Flow Statement (AS 3 Revised, indirect method only) | 5 | 8 | 8 | 8 | 8 |
| 13. Computerised Accounting: overview of computerised accounting system | 0 | 0 | 0 | 0 | 0 |
| 14. Computerised Accounting: accounting application of electronic spreadsheet | 0 | 0 | 0 | 0 | 0 |
| 15. Computerised Accounting: using computerised accounting system | 0 | 0 | 0 | 0 | 0 |

## 3. Nature of questions (difficulty proxy, qualitative)

| Nature | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|
| numerical | 17 | 25.2 | 27.8 | 34 | 33.8 |
| derivation | 19 | 41 | 41 | 35.3 | 35.4 |
| conceptual | 0.8 | 7.4 | 7 | 3.5 | 4.8 |
| diagram/graph | 0 | 0 | 0 | 0 | 0 |
| recall | 3.2 | 6.4 | 4.2 | 7.2 | 6 |

Each agent's per-paper difficulty notes are in `data/notes-agent-*.md`, clearly labelled as judgement.

## 4. Most-repeated topics

"Papers" counts tabulated papers (of 31) in which the topic appears, as a main question or an OR alternative. "Avg marks" is the marks per main paper, 2023–2026, from main questions only.

| # | Topic | Ch | Years (of 5) | Papers | Avg marks / paper |
|---|---|---|---|---|---|
| 1 | Dissolution: realisation account and journal entries | 6 | 5 | 31 | 6.7 |
| 2 | Death of a partner: profit share and executor's account | 5 | 5 | 30 | 4.8 |
| 3 | Debentures issued for consideration other than cash | 8 | 5 | 30 | 2.5 |
| 4 | Forfeiture and reissue of shares | 7 | 4 | 25 | 8.0 |
| 5 | Schedule III: classification of items | 9 | 4 | 25 | 3.0 |
| 6 | Issue of debentures: journal entries | 8 | 5 | 24 | 3.3 |
| 7 | Interest on drawings | 1 | 4 | 24 | 1.6 |
| 8 | Admission: revaluation and reserves | 4 | 5 | 23 | 3.8 |
| 9 | Cash flow from investing and financing activities | 12 | 5 | 23 | 3.2 |
| 10 | Share capital in the balance sheet; types of capital | 7 | 4 | 23 | 4.6 |
| 11 | Comparative statements | 10 | 4 | 22 | 1.8 |
| 12 | Guarantee of profit to a partner | 1 | 4 | 22 | 1.7 |
| 13 | Loss on issue of debentures and its write-off | 8 | 5 | 21 | 1.6 |
| 14 | Admission: new and sacrificing ratio | 4 | 4 | 21 | 0.9 |
| 15 | Interest on capital | 1 | 4 | 21 | 1.1 |
| 16 | Retirement: gaining and new ratio | 5 | 5 | 20 | 0.7 |
| 17 | Financial analysis: tools, objectives and limitations | 10 | 5 | 20 | 0.8 |
| 18 | Classifying activities and cash flows | 12 | 5 | 19 | 0.7 |
| 19 | Cash flow from operating activities | 12 | 5 | 19 | 2.8 |
| 20 | Retirement: goodwill | 5 | 5 | 19 | 0.5 |
| 21 | Issue of shares: other items | 7 | 4 | 19 | 1.4 |
| 22 | Common size statements | 10 | 4 | 18 | 0.9 |
| 23 | Solvency ratios | 11 | 4 | 17 | 0.9 |
| 24 | Partnership basics: deed, features, Act provisions | 1 | 4 | 17 | 0.7 |
| 25 | Types and features of debentures | 8 | 5 | 16 | 1.3 |
| 26 | Retirement: capital accounts, settlement and entries | 5 | 4 | 16 | 1.3 |
| 27 | Goodwill: super profit method | 2 | 4 | 16 | 1.2 |
| 28 | Retirement: revaluation and reserves | 5 | 5 | 15 | 1.0 |
| 29 | Activity (turnover) ratios | 11 | 4 | 15 | 1.4 |
| 30 | Liquidity ratios: quick ratio | 11 | 4 | 15 | 1.1 |
| 31 | Admission: goodwill and premium | 4 | 4 | 15 | 1.1 |
| 32 | Cash flow statement: meaning, objective, preparation | 12 | 5 | 14 | 0.9 |
| 33 | Change in ratio: goodwill adjustment | 3 | 4 | 14 | 1.0 |
| 34 | Interest on debentures | 8 | 4 | 14 | 0.6 |
| 35 | Profitability ratios | 11 | 4 | 12 | 1.0 |
| 36 | Cash equivalents and non-cash transactions | 12 | 4 | 12 | 0.4 |
| 37 | Change in ratio: reserves and accumulated profits or losses | 3 | 4 | 12 | 0.7 |
| 38 | Sacrificing and gaining ratio | 3 | 4 | 12 | 0.6 |
| 39 | Past adjustments and rectification of omitted items | 1 | 4 | 12 | 0.7 |
| 40 | Interest on partner's loan | 1 | 4 | 11 | 0.5 |
| 41 | Liquidity ratios: current ratio | 11 | 4 | 11 | 0.4 |
| 42 | Admission: capital of new partner and capital adjustment | 4 | 4 | 11 | 0.5 |
| 43 | Profit and Loss Appropriation Account | 1 | 4 | 10 | 0.8 |
| 44 | Fixed vs fluctuating capital | 1 | 4 | 10 | 0.3 |
| 45 | Admission: journal entries and other items | 4 | 4 | 10 | 2.0 |

## 5. High-priority topics for 2027 (from this data only)

This ranking uses only the 21 main papers from 2023, 2024, 2025, 2026 (years whose paper had the current maximum of 80 marks). Topics are ranked by how many of those papers they appear in, then by average marks. It describes past papers; it is not a prediction or official guidance. Check it against the 2026-27 syllabus and sample paper.

| Rank | Topic | Ch | Appeared in (of 21) | Avg marks / paper |
|---|---|---|---|---|
| 1 | Forfeiture and reissue of shares | 7 | 21 | 8.0 |
| 2 | Dissolution: realisation account and journal entries | 6 | 21 | 6.7 |
| 3 | Schedule III: classification of items | 9 | 21 | 3.0 |
| 4 | Death of a partner: profit share and executor's account | 5 | 20 | 4.8 |
| 5 | Debentures issued for consideration other than cash | 8 | 20 | 2.5 |
| 6 | Interest on drawings | 1 | 20 | 1.6 |
| 7 | Share capital in the balance sheet; types of capital | 7 | 19 | 4.6 |
| 8 | Guarantee of profit to a partner | 1 | 19 | 1.7 |
| 9 | Interest on capital | 1 | 18 | 1.1 |
| 10 | Admission: revaluation and reserves | 4 | 17 | 3.8 |
| 11 | Cash flow from investing and financing activities | 12 | 17 | 3.2 |
| 12 | Issue of shares: other items | 7 | 17 | 1.4 |
| 13 | Admission: new and sacrificing ratio | 4 | 17 | 0.9 |
| 14 | Issue of debentures: journal entries | 8 | 15 | 3.3 |
| 15 | Loss on issue of debentures and its write-off | 8 | 15 | 1.6 |
| 16 | Classifying activities and cash flows | 12 | 15 | 0.7 |
| 17 | Comparative statements | 10 | 14 | 1.8 |
| 18 | Retirement: capital accounts, settlement and entries | 5 | 14 | 1.3 |
| 19 | Solvency ratios | 11 | 14 | 0.9 |
| 20 | Financial analysis: tools, objectives and limitations | 10 | 14 | 0.8 |
| 21 | Partnership basics: deed, features, Act provisions | 1 | 14 | 0.7 |
| 22 | Cash flow from operating activities | 12 | 13 | 2.8 |
| 23 | Activity (turnover) ratios | 11 | 13 | 1.4 |
| 24 | Goodwill: super profit method | 2 | 13 | 1.2 |
| 25 | Change in ratio: goodwill adjustment | 3 | 13 | 1.0 |

**Alternative Part B option (Computerised Accounting), shown separately.** These topics come from the alternative option, so they are not ranked with the topics above. Marks are the printed marks per main paper for students who take this option.

| Rank | Topic | Ch | Appeared in (of 21) | Avg marks / paper (this option) |
|---|---|---|---|---|
| 1 | Spreadsheet: charts | 14 | 19 | 3.2 |
| 2 | Spreadsheet: functions (PMT, PV, LOOKUP, IF) | 14 | 18 | 4.3 |
| 3 | Spreadsheet: other items (references, formatting, databases) | 14 | 18 | 3.4 |
| 4 | CAS: other overview items | 13 | 17 | 1.6 |
| 5 | Spreadsheet: error values | 14 | 15 | 1.6 |
| 6 | CAS: features, components, advantages and limitations | 13 | 15 | 1.5 |
| 7 | CAS: types of accounting software | 13 | 14 | 1.0 |
| 8 | CAS: codification of accounts | 13 | 13 | 1.2 |
| 9 | CAS: security features and internal control | 13 | 12 | 0.7 |
| 10 | Using CAS: vouchers | 15 | 5 | 0.7 |
| 11 | Using CAS: account groups and ledgers | 15 | 3 | 0.3 |
| 12 | Using CAS: other items | 15 | 2 | 0.3 |

**Chapters by average marks, 2023–2026:** Accounting for Share Capital 14.8, Accounting for Debentures 9.3, Retirement and death of a partner 8.3, Admission of a partner 8.1, Cash Flow Statement (AS 3 Revised, indirect method only) 8.0, Partnership: features, Partnership Deed, provisions of the Indian Partnership Act 1932 in absence of deed, fixed vs fluctuating capital, Profit and Loss Appropriation Account, guarantee of profits, past adjustments 7.5, Dissolution of a partnership firm 6.8, Accounting Ratios: liquidity, solvency, activity and profitability ratios 5.5, Financial Statement Analysis: meaning, significance, tools (comparative statements, common size statements, ratio analysis, cash flow analysis) 3.4, Financial statements of a company (Statement of Profit and Loss and Balance Sheet in Schedule III form) 3.0, Reconstitution: change in profit sharing ratio among existing partners (sacrificing ratio, gaining ratio, revaluation, reserves) 2.9, Goodwill: meaning, nature, factors, methods of valuation (average profit, super profit, capitalisation) 2.3, Computerised Accounting: overview of computerised accounting system 0.0, Computerised Accounting: accounting application of electronic spreadsheet 0.0, Computerised Accounting: using computerised accounting system 0.0.

## Appendix A. Unit-wise marks for every tabulated paper

| Paper | Src | 1 | 2 | 3 | 4 | 4-CAS | Unassigned | Total |
|---|---|---|---|---|---|---|---|---|
| 2022 67/1/1 | image | 12 | 8 | 3 | 7 | 0 | 10 | 40 |
| 2022 67/2/1 | text | 12 | 8 | 3 | 7 | 0 | 10 | 40 |
| 2022 67/3/1 | image | 12 | 8 | 3 | 7 | 0 | 10 | 40 |
| 2022 67/4/1 | text | 12 | 8 | 5 | 5 | 0 | 10 | 40 |
| 2022 67/5/1 | image | 12 | 8 | 3 | 7 | 0 | 10 | 40 |
| 2022 Comp 67/6/1 | text | 12 | 8 | 5 | 5 | 0 | 10 | 40 |
| 2023 67/1/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2023 67/2/1 | image | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2023 67/3/1 | text | 35 | 25 | 12 | 8 | 0 | 0 | 80 |
| 2023 67/4/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2023 67/5/1 | image | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2023 Comp 67/C/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2024 67/1/1 | text | 35 | 25 | 12 | 8 | 0 | 0 | 80 |
| 2024 67/2/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2024 67/3/1 | text | 35 | 25 | 12 | 8 | 0 | 0 | 80 |
| 2024 67/4/1 | image | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2024 67/5/1 | image | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2024 Comp 67/S/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2025 67/1/1 | image | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2025 67/2/1 | image | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2025 67/4/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2025 67/5/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2025 67/6/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2025 67/7/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2025 Comp 67/S/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2026 67/1/1 | image | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2026 67/2/1 | image | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2026 67/3/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2026 67/4/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2026 67/5/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |
| 2026 Comp 67/7/1 | text | 36 | 24 | 12 | 8 | 0 | 0 | 80 |

Question-level data: `data/questions.tsv`. Agents' notes: `data/notes-agent-*.md`; marks checks: `data/checks-agent-*.txt`.

## Appendix B. Every downloaded file and its source

All files came from archives on cbse.gov.in. Each was extracted and renamed `<year> [Compartment] <Subject> - <original name>`; the original name inside the archive is shown.

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2022/XII/Accountancy.zip

- `2022/Marking schemes/2022 Accountancy Marking Scheme - 67-4-1 MS.pdf` ← `Accountancy/67-4-1 MS.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - 67-4-2 MS.pdf` ← `Accountancy/67-4-2 MS.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - 67-4-3 MS.pdf` ← `Accountancy/67-4-3 MS.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - PDF ms set 67-2-1.pdf` ← `Accountancy/PDF ms set 67-2-1.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - accountancy ms zone 1 set 1.pdf` ← `Accountancy/accountancy ms zone 1 set 1.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - accountancy ms zone 1 set 2.pdf` ← `Accountancy/accountancy ms zone 1 set 2.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - accountancy ms zone 1 set 3.pdf` ← `Accountancy/accountancy ms zone 1 set 3.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - ms set 67-3-1-CORRECTED PDF.pdf` ← `Accountancy/ms set 67-3-1-CORRECTED PDF.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - ms set 67-3-2-CORRECTED PDF.pdf` ← `Accountancy/ms set 67-3-2-CORRECTED PDF.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - ms set 67-3-3-CORRECTED PDF.pdf` ← `Accountancy/ms set 67-3-3-CORRECTED PDF.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - ms set 67-5-1.pdf` ← `Accountancy/ms set 67-5-1.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - ms set 67-5-2.pdf` ← `Accountancy/ms set 67-5-2.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - ms set 67-5-3.pdf` ← `Accountancy/ms set 67-5-3.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - pdf ms set 67-2-2.pdf` ← `Accountancy/pdf ms set 67-2-2.pdf`
- `2022/Marking schemes/2022 Accountancy Marking Scheme - pdf ms set 67-2-3.pdf` ← `Accountancy/pdf ms set 67-2-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2022-COMPTT/XII/Accountancy.zip

- `2022/Marking schemes/2022 Compartment Accountancy Marking Scheme - 67-6-1.pdf` ← `Accountancy/67-6-1.pdf`
- `2022/Marking schemes/2022 Compartment Accountancy Marking Scheme - 67-6-2.pdf` ← `Accountancy/67-6-2.pdf`
- `2022/Marking schemes/2022 Compartment Accountancy Marking Scheme - 67-6-3.pdf` ← `Accountancy/67-6-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022/XII/Accountancy.zip

- `2022/Question papers/2022 Accountancy - 67-1-1 Accountancy.pdf` ← `Accountancy/67-1-1 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-1-2 Accountancy.pdf` ← `Accountancy/67-1-2 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-1-3 Accountancy.pdf` ← `Accountancy/67-1-3 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-2-1 Accountancy.pdf` ← `Accountancy/67-2-1 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-2-2 Accountancy.pdf` ← `Accountancy/67-2-2 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-2-3 Accountancy.pdf` ← `Accountancy/67-2-3 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-3-1 Accountancy.pdf` ← `Accountancy/67-3-1 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-3-2 Accountancy.pdf` ← `Accountancy/67-3-2 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-3-3 Accountancy.pdf` ← `Accountancy/67-3-3 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-4-1 Accountancy.pdf` ← `Accountancy/67-4-1 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-4-2 Accountancy.pdf` ← `Accountancy/67-4-2 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-4-3 Accountancy.pdf` ← `Accountancy/67-4-3 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-5-1 Accountancy.pdf` ← `Accountancy/67-5-1 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-5-2 Accountancy.pdf` ← `Accountancy/67-5-2 Accountancy.pdf`
- `2022/Question papers/2022 Accountancy - 67-5-3 Accountancy.pdf` ← `Accountancy/67-5-3 Accountancy.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2022-COMPTT/XII/ACCOUNTANCY.zip

- `2022/Question papers/2022 Compartment Accountancy - 264-6-1 Accountancy Urdu.pdf` ← `ACCOUNTANCY/264-6-1 Accountancy Urdu.pdf`
- `2022/Question papers/2022 Compartment Accountancy - 264-6-2 Accountancy Urdu.pdf` ← `ACCOUNTANCY/264-6-2 Accountancy Urdu.pdf`
- `2022/Question papers/2022 Compartment Accountancy - 264-6-3 Accountancy Urdu.pdf` ← `ACCOUNTANCY/264-6-3 Accountancy Urdu.pdf`
- `2022/Question papers/2022 Compartment Accountancy - 67-6-1 accountancy.pdf` ← `ACCOUNTANCY/67-6-1 accountancy.pdf`
- `2022/Question papers/2022 Compartment Accountancy - 67-6-2 accountancy.pdf` ← `ACCOUNTANCY/67-6-2 accountancy.pdf`
- `2022/Question papers/2022 Compartment Accountancy - 67-6-3 ACCOUNTANCY.pdf` ← `ACCOUNTANCY/67-6-3 ACCOUNTANCY.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2023/XII/Accountancy.zip

- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67-1-1.pdf` ← `Accountancy/. 67-1-1.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67-1-2.pdf` ← `Accountancy/67-1-2.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67-1-3.pdf` ← `Accountancy/67-1-3.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67-2-1.pdf` ← `Accountancy/67-2-1.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67-2-2.pdf` ← `Accountancy/67-2-2.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67-2-3.pdf` ← `Accountancy/67-2-3.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67.3.1.pdf` ← `Accountancy/67.3.1.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67.3.2.pdf` ← `Accountancy/67.3.2.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67.3.3.pdf` ← `Accountancy/67.3.3.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67.4.1.pdf` ← `Accountancy/67.4.1.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67.4.2.pdf` ← `Accountancy/.67.4.2.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67.4.3.pdf` ← `Accountancy/67.4.3.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67.5.1.pdf` ← `Accountancy/67.5.1.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67.5.2.pdf` ← `Accountancy/67.5.2.pdf`
- `2023/Marking schemes/2023 Accountancy Marking Scheme - 67.5.3.pdf` ← `Accountancy/67.5.3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2023-COMPTT/XII/Accountancy.zip

- `2023/Marking schemes/2023 Compartment Accountancy Marking Scheme - Accountancy.pdf` ← `Accountancy.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023/XII/ACCOUNTANCY.zip

- `2023/Question papers/2023 Accountancy - 264_5_1_Accountancy Urdu version.pdf` ← `ACCOUNTANCY/264_5_1_Accountancy Urdu version.pdf`
- `2023/Question papers/2023 Accountancy - 264_5_2_Accountancy Urdu version.pdf` ← `ACCOUNTANCY/264_5_2_Accountancy Urdu version.pdf`
- `2023/Question papers/2023 Accountancy - 264_5_3_Accountancy Urdu version.pdf` ← `ACCOUNTANCY/264_5_3_Accountancy Urdu version.pdf`
- `2023/Question papers/2023 Accountancy - 67_1_1_Accountancy.pdf` ← `ACCOUNTANCY/67_1_1_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_1_2_Accountancy.pdf` ← `ACCOUNTANCY/67_1_2_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_1_3_Accountancy.pdf` ← `ACCOUNTANCY/67_1_3_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_2_1_Accountancy.pdf` ← `ACCOUNTANCY/67_2_1_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_2_2_Accountancy.pdf` ← `ACCOUNTANCY/67_2_2_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_2_3_Accountancy.pdf` ← `ACCOUNTANCY/67_2_3_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_3_1_Accountancy.pdf` ← `ACCOUNTANCY/67_3_1_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_3_2_Accountancy.pdf` ← `ACCOUNTANCY/67_3_2_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_3_3_Accountancy.pdf` ← `ACCOUNTANCY/67_3_3_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_4_1_Accountancy.pdf` ← `ACCOUNTANCY/67_4_1_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_4_2_Accountancy.pdf` ← `ACCOUNTANCY/67_4_2_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_4_3_Accountancy.pdf` ← `ACCOUNTANCY/67_4_3_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_5_1_Accountancy.pdf` ← `ACCOUNTANCY/67_5_1_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_5_2_Accountancy.pdf` ← `ACCOUNTANCY/67_5_2_Accountancy.pdf`
- `2023/Question papers/2023 Accountancy - 67_5_3_Accountancy.pdf` ← `ACCOUNTANCY/67_5_3_Accountancy.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2023-COMPTT/XII/Accountancy.zip

- `2023/Question papers/2023 Compartment Accountancy - 67_C_1 Accountancy.pdf` ← `Accountancy/67_C_1 Accountancy.pdf`
- `2023/Question papers/2023 Compartment Accountancy - 67_C_2 Accountancy.pdf` ← `Accountancy/67_C_2 Accountancy.pdf`
- `2023/Question papers/2023 Compartment Accountancy - 67_C_3 Accountancy.pdf` ← `Accountancy/67_C_3 Accountancy.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2024/XII/Accountancy.zip

- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_1_1.pdf` ← `Accountancy/Accountancy/67_1_1.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_1_2.pdf` ← `Accountancy/Accountancy/67_1_2.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_1_3.pdf` ← `Accountancy/Accountancy/67_1_3.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_2_1.pdf` ← `Accountancy/Accountancy/67_2_1.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_2_2.pdf` ← `Accountancy/Accountancy/67_2_2.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_2_3.pdf` ← `Accountancy/Accountancy/67_2_3.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_3_1.pdf` ← `Accountancy/Accountancy/67_3_1.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_3_2.pdf` ← `Accountancy/Accountancy/67_3_2.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_3_3.pdf` ← `Accountancy/Accountancy/67_3_3.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_4_1.pdf` ← `Accountancy/Accountancy/67_4_1.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_4_2.pdf` ← `Accountancy/Accountancy/67_4_2.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - 67_4_3.pdf` ← `Accountancy/Accountancy/67_4_3.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - MS_67_5_1.pdf` ← `Accountancy/Accountancy/MS_67_5_1.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - MS_67_5_2.pdf` ← `Accountancy/Accountancy/MS_67_5_2.pdf`
- `2024/Marking schemes/2024 Accountancy Marking Scheme - MS_67_5_3.pdf` ← `Accountancy/Accountancy/MS_67_5_3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2024-COMPTT/XII/Accountancy.zip

- `2024/Marking schemes/2024 Compartment Accountancy Marking Scheme - 67-S-1.pdf` ← `Accountancy/67-S-1.pdf`
- `2024/Marking schemes/2024 Compartment Accountancy Marking Scheme - 67-S-2.pdf` ← `Accountancy/67-S-2.pdf`
- `2024/Marking schemes/2024 Compartment Accountancy Marking Scheme - 67-S-3.pdf` ← `Accountancy/67-S-3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024/XII/ACCOUNTANCY.zip

- `2024/Question papers/2024 Accountancy - 67_1_1_Accountancy.pdf` ← `ACCOUNTANCY/67_1_1_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_1_2_Accountancy.pdf` ← `ACCOUNTANCY/67_1_2_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_1_3_Accountancy.pdf` ← `ACCOUNTANCY/67_1_3_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_2_1_Accountancy.pdf` ← `ACCOUNTANCY/67_2_1_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_2_2_Accountancy.pdf` ← `ACCOUNTANCY/67_2_2_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_2_3_Accountancy.pdf` ← `ACCOUNTANCY/67_2_3_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_3_1_Accountancy.pdf` ← `ACCOUNTANCY/67_3_1_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_3_2_Accountancy.pdf` ← `ACCOUNTANCY/67_3_2_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_3_3_Accountancy.pdf` ← `ACCOUNTANCY/67_3_3_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_4_1_Accountancy.pdf` ← `ACCOUNTANCY/67_4_1_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_4_2_Accountancy.pdf` ← `ACCOUNTANCY/67_4_2_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_4_3_Accountancy.pdf` ← `ACCOUNTANCY/67_4_3_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_5_1_Accountancy.pdf` ← `ACCOUNTANCY/67_5_1_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_5_2_Accountancy.pdf` ← `ACCOUNTANCY/67_5_2_Accountancy.pdf`
- `2024/Question papers/2024 Accountancy - 67_5_3_Accountancy.pdf` ← `ACCOUNTANCY/67_5_3_Accountancy.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2024-COMPTT/XII/Accountancy.zip

- `2024/Question papers/2024 Compartment Accountancy - 67-S-1 ACCOUNTANCY.pdf` ← `67-S-1 ACCOUNTANCY.pdf`
- `2024/Question papers/2024 Compartment Accountancy - 67-S-2 ACCOUNTANCY.pdf` ← `67-S-2 ACCOUNTANCY.pdf`
- `2024/Question papers/2024 Compartment Accountancy - 67-S-3 ACCOUNTANCY.pdf` ← `67-S-3 ACCOUNTANCY.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/XII/Accountancy_055.zip

- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_1_1_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_1_1_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_1_2_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_1_2_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_1_3_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_1_3_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_2_1_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_2_1_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_2_2_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_2_2_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_2_3_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_2_3_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_4_1_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_4_1_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_4_2_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_4_2_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_4_3_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_4_3_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_5_1_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_5_1_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_5_2_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_5_2_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_5_3_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_5_3_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_6_1_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_6_1_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_6_2_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_6_2_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_6_3_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_6_3_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_7_1_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_7_1_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_7_2_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_7_2_Accountancy.pdf`
- `2025/Marking schemes/2025 Accountancy Marking Scheme - XII_055_MS_67_7_3_Accountancy.pdf` ← `Accountancy_055/XII_055_MS_67_7_3_Accountancy.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2025-COMPTT/XII/ACCOUNTANCY.zip

- `2025/Marking schemes/2025 Compartment Accountancy Marking Scheme - XII_055_MS_67_Set1.pdf` ← `ACCOUNTANCY/XII_055_MS_67_Set1.pdf`
- `2025/Marking schemes/2025 Compartment Accountancy Marking Scheme - XII_055_MS_67_Set2.pdf` ← `ACCOUNTANCY/XII_055_MS_67_Set2.pdf`
- `2025/Marking schemes/2025 Compartment Accountancy Marking Scheme - XII_055_MS_67_Set3.pdf` ← `ACCOUNTANCY/XII_055_MS_67_Set3.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025/XII/ACCOUNTANCY.zip

- `2025/Question papers/2025 Accountancy - 67-1-1_Accountancy.pdf` ← `ACCOUNTANCY/67-1-1_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-1-2_Accountancy.pdf` ← `ACCOUNTANCY/67-1-2_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-1-3_Accountancy.pdf` ← `ACCOUNTANCY/67-1-3_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-2-1_Accountancy.pdf` ← `ACCOUNTANCY/67-2-1_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-2-2_Accountancy.pdf` ← `ACCOUNTANCY/67-2-2_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-2-3_Accountancy.pdf` ← `ACCOUNTANCY/67-2-3_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-4-1_Accountancy.pdf` ← `ACCOUNTANCY/67-4-1_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-4-2_Accountancy.pdf` ← `ACCOUNTANCY/67-4-2_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-4-3_Accountancy.pdf` ← `ACCOUNTANCY/67-4-3_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-5-1_Accountancy.pdf` ← `ACCOUNTANCY/67-5-1_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-5-2_Accountancy.pdf` ← `ACCOUNTANCY/67-5-2_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-5-3_Accountancy.pdf` ← `ACCOUNTANCY/67-5-3_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-6-1_Accountancy.pdf` ← `ACCOUNTANCY/67-6-1_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-6-2_Accountancy.pdf` ← `ACCOUNTANCY/67-6-2_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-6-3_Accountancy.pdf` ← `ACCOUNTANCY/67-6-3_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-7-1_Accountancy.pdf` ← `ACCOUNTANCY/67-7-1_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-7-2_Accountancy.pdf` ← `ACCOUNTANCY/67-7-2_Accountancy.pdf`
- `2025/Question papers/2025 Accountancy - 67-7-3_Accountancy.pdf` ← `ACCOUNTANCY/67-7-3_Accountancy.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2025-COMPTT/XII/Accountancy.zip

- `2025/Question papers/2025 Compartment Accountancy - 67-S-1-Accountancy.pdf` ← `Accountancy/67-S-1-Accountancy.pdf`
- `2025/Question papers/2025 Compartment Accountancy - 67-S-2-Accountancy.pdf` ← `Accountancy/67-S-2-Accountancy.pdf`
- `2025/Question papers/2025 Compartment Accountancy - 67-S-3_Accountancy.pdf` ← `Accountancy/67-S-3_Accountancy.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026/XII/Accountancy.zip

- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_1_1_unsigned.pdf` ← `Accountancy/XII_055_MS_67_1_1_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_1_2_unsigned.pdf` ← `Accountancy/XII_055_MS_67_1_2_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_1_3_unsigned.pdf` ← `Accountancy/XII_055_MS_67_1_3_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_2_1_unsigned.pdf` ← `Accountancy/XII_055_MS_67_2_1_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_2_2_unsigned.pdf` ← `Accountancy/XII_055_MS_67_2_2_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_2_3_unsigned.pdf` ← `Accountancy/XII_055_MS_67_2_3_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_3_1_unsigned.pdf` ← `Accountancy/XII_055_MS_67_3_1_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_3_2_unsigned.pdf` ← `Accountancy/XII_055_MS_67_3_2_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_3_3_unsigned.pdf` ← `Accountancy/XII_055_MS_67_3_3_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_4_1_unsigned.pdf` ← `Accountancy/XII_055_MS_67_4_1_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_4_2_unsigned.pdf` ← `Accountancy/XII_055_MS_67_4_2_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_4_3_unsigned.pdf` ← `Accountancy/XII_055_MS_67_4_3_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_5_1_unsigned.pdf` ← `Accountancy/XII_055_MS_67_5_1_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_5_2_unsigned.pdf` ← `Accountancy/XII_055_MS_67_5_2_unsigned.pdf`
- `2026/Marking schemes/2026 Accountancy Marking Scheme - XII_055_MS_67_5_3_unsigned.pdf` ← `Accountancy/XII_055_MS_67_5_3_unsigned.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/marking-scheme/2026-COMPTT/XII/ACCOUNTNACY.zip

- `2026/Marking schemes/2026 Compartment Accountancy Marking Scheme - XII_055_MS_67_7_1_unsigned.pdf` ← `ACCOUNTNACY/XII_055_MS_67_7_1_unsigned.pdf`
- `2026/Marking schemes/2026 Compartment Accountancy Marking Scheme - XII_055_MS_67_7_2_unsigned.pdf` ← `ACCOUNTNACY/XII_055_MS_67_7_2_unsigned.pdf`
- `2026/Marking schemes/2026 Compartment Accountancy Marking Scheme - XII_055_MS_67_7_3_unsigned.pdf` ← `ACCOUNTNACY/XII_055_MS_67_7_3_unsigned.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026/XII/Accountancy.zip

- `2026/Question papers/2026 Accountancy - 67_1_1_Accountancy_cl12.pdf` ← `Accountancy/67_1_1_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_1_2_Accountancy_cl12.pdf` ← `Accountancy/67_1_2_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_1_3_Accountancy_cl12.pdf` ← `Accountancy/67_1_3_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_2_1_Accountancy_cl12.pdf` ← `Accountancy/67_2_1_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_2_2_Accountancy_cl12.pdf` ← `Accountancy/67_2_2_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_2_3_Accountancy_cl12.pdf` ← `Accountancy/67_2_3_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_3_1_Accountancy_cl12.pdf` ← `Accountancy/67_3_1_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_3_2_Accountancy_cl12.pdf` ← `Accountancy/67_3_2_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_3_3_Accountancy_cl12.pdf` ← `Accountancy/67_3_3_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_4_1_Accountancy_cl12.pdf` ← `Accountancy/67_4_1_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_4_2_Accountancy_cl12.pdf` ← `Accountancy/67_4_2_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_4_3_Accountancy_cl12.pdf` ← `Accountancy/67_4_3_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_5_1_Accountancy_cl12.pdf` ← `Accountancy/67_5_1_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_5_2_Accountancy_cl12.pdf` ← `Accountancy/67_5_2_Accountancy_cl12.pdf`
- `2026/Question papers/2026 Accountancy - 67_5_3_Accountancy_cl12.pdf` ← `Accountancy/67_5_3_Accountancy_cl12.pdf`

**Source:** https://www.cbse.gov.in/cbsenew/question-paper/2026-COMPTT/XII/ACCOUNTANCY.zip

- `2026/Question papers/2026 Compartment Accountancy - 67-7-1.pdf` ← `ACCOUNTANCY/67-7-1.pdf`
- `2026/Question papers/2026 Compartment Accountancy - 67-7-2.pdf` ← `ACCOUNTANCY/67-7-2.pdf`
- `2026/Question papers/2026 Compartment Accountancy - 67-7-3.pdf` ← `ACCOUNTANCY/67-7-3.pdf`

Total: 190 PDF files (99 question papers, 91 marking schemes).