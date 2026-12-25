# 3SVK Week 1: B2B Lead Enrichment & Automated Verification Funnel

A Google Apps Script pipeline that cleans, deduplicates, scores and routes synthetic B2B leads.

## How to Run
1. Create the six sheets listed below, with their header rows.
2. Paste `workflow.gs` into Extensions > Apps Script.
3. Run `runTestPipeline()`.
4. Optional: set a `WEBHOOK_URL` Script Property to send run summaries.

## Sheets
| Sheet | Purpose |
|---|---|
| Raw_Sample_Leads | Input leads |
| Leads_Master | Existing records |
| Clean_Leads | Accepted leads |
| Review_Needed | Leads needing manual review |
| Run_Logs | Run history |
| Verification_Funnel | Verification stages |

## Features
- Cleans text, validates emails and extracts organisation domains.
- Ignores Gmail, Yahoo, Outlook and Hotmail for domain matching.
- Flags duplicates by email, domain + company key, or domain alone.
- Uses LockService to block overlapping runs.
- Limits the pipeline to 50 runs a day and logs failed runs.
- Retries the optional webhook up to 3 times with exponential backoff.
- Maps completed records to a public format without name, email, company or Lead_ID.

## Scoring (0-100)
| Factor | Points |
|---|---|
| Organisation | EdTech/College 40, MSME/SaaS 35, Training 30 |
| Team size | 50+: 30, 20-49: 20, 5-19: 10 |
| Automation readiness | High 30, Medium 20, Low 10 |

## Tiers
- EdTech/College: Partner_Referral
- Training/Workshop: Workshop_Sponsor
- Others scoring 70+: Workflow_Audit
- Others below 70: Needs_Nurture

## Test Results
| Metric | Result |
|---|---:|
| Records processed | 20 |
| Clean leads | 11 |
| Review needed | 9 |
| Processing errors | 0 |

Also tested: certificate mapping, the domain + company key rule, and failure logging (by setting the daily limit to 0).

## Limitations
- Scoring is rule-based, with no external enrichment API.
- No live webhook was connected. Retry logic was tested with a simulated failure.
- All data is synthetic. `certificates.json` holds a sample record only, not an issued certificate.


## Privacy
- Uses only synthetic data, with no scraping.
- Public certificate records are kept separate from lead details.

## Repository Structure
```text
├── workflow.gs
├── README.md
├── certificates.json
├── Summary_Notes.md
├── documentation/
│   ├── Workflow_Overview.md
│   └── Test_Results.md
└── templates/
    └── Outreach_Pitch_Brief.md
```

## Test Sheet
https://docs.google.com/spreadsheets/d/1VQttYz3_bmat4a_yYGfsN3xHpHlcF86G6lfqLmgtwcI/edit?usp=sharing

## Internship
3SVK, AI Automation & Workflow Engineering, Week 1
