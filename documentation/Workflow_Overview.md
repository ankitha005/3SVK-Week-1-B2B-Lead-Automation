# Workflow Overview

## 1. Introduction
A Google Apps Script pipeline that processes synthetic B2B leads in Google Sheets.

## 2. Sheets
| Sheet | Purpose |
|---|---|
| Raw_Sample_Leads | Incoming leads |
| Leads_Master | Existing records |
| Clean_Leads | Accepted leads |
| Review_Needed | Leads needing manual review |
| Run_Logs | Run summaries |
| Verification_Funnel | Verification stages |

## 3. Processing Flow
1. Lock the script and check the daily run limit.
2. Read raw and master records.
3. Clean text, validate emails and extract domains.
4. Route missing or invalid records to `Review_Needed`.
5. Check duplicates against master and earlier incoming records.
6. Score and tier the clean leads.
7. Write results and log the run.
8. Send an optional webhook summary.

## 4. Duplicate Detection
Matches by email, domain + company key, or domain alone. Matches go to manual review, not deletion.

## 5. Lead Scoring and Tiers
Scores (0-100) use organisation type, team size and automation readiness. Tiers: Partner_Referral, Workshop_Sponsor, Workflow_Audit, Needs_Nurture.

## 6. Reliability
- LockService prevents overlapping runs.
- Daily limit of 50 runs.
- Retry with exponential backoff for the optional webhook.
- Failed runs are logged.

## 7. Verification and Privacy
Overall status is calculated from three activities. The public certificate mapping excludes name, email, company and Lead_ID. `certificates.json` holds a sample record only.

## 8. Current Scope
Rule-based, with no external enrichment or live verification service.
