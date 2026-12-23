# Week 1 Summary Notes

## Project
B2B Lead Enrichment & Automated Verification Funnel

## 1. Objective
To automate the cleaning, validation, duplicate detection, scoring and routing of synthetic B2B leads using Google Sheets and Google Apps Script.

## 2. Edge Cases Handled
- Missing company names.
- Missing email addresses.
- Invalid email formats.
- Duplicate email addresses.
- Possible company duplicates with matching organisation domains.
- Matching domain and company key with a different email.
- Missing or non-numeric team size.
- Inconsistent capitalisation and extra whitespace.
- Free email providers such as Gmail and Yahoo.

Records needing attention go to `Review_Needed` instead of `Clean_Leads`.

## 3. Lead Processing and Routing
The pipeline reads `Raw_Sample_Leads`, normalises fields, validates emails, checks duplicates and scores valid leads.

## 4. Quota Protection
- Limit of 50 pipeline runs per day, stored using PropertiesService.
- Runs beyond the limit are blocked and logged as failed.
- This is an application-level guard, separate from Google's service quotas.

## 5. Retry Strategy
- `withRetry()` makes up to 3 attempts with exponential backoff (1s, then 2s).
- Failed attempts are logged.
- It wraps an optional webhook call, with the URL read from PropertiesService.
- Tested with simulated failures. No live webhook was connected.

## 6. Execution Logging
`Run_Logs` records the timestamp, run ID, records processed, clean count, review count, error count and run status.

## 7. Verification Funnel
`Verification_Funnel` tracks partner referral, workflow audit and workshop sponsor statuses. The public certificate mapping excludes name, email, company and Lead_ID. Certificate references are samples only.

## 8. Test Results

| Test | Result |
|---|---|
| Raw records detected | 20 |
| Existing master records detected | 2 |
| Clean leads | 11 |
| Review-needed leads | 9 |
| Processing errors | 0 |
| Domain + company key rule | Passed |
| Retry handling | Passed |
| Daily quota guard and failure logging | Passed |
| Certificate mapping | Passed |
| Verification status update | Passed |
| Execution logging | Passed |

## 9. Privacy and Data Handling
Only synthetic records are used. No real personal or sensitive information is included.

## 10. Current Limitations
- Scoring and classification use fixed rules.
- No external enrichment API is integrated.
- Matching domains are flagged for manual review, not rejected.
- Certificate references are demonstration records, not issued certificates.

## 11. Conclusion
The Week 1 project delivers a rule-based B2B lead workflow with validation, deduplication, routing, logging, quota protection, retries and verification tracking.

**Developed as part of the 3SVK AI Automation & Workflow Engineering Internship.**
