# Week 1 Summary Notes

## Project
B2B Lead Enrichment & Automated Verification Funnel

## 1. Objective
The objective of this project is to automate the cleaning, validation, duplicate detection, scoring, and routing of synthetic B2B lead records using Google Sheets and Google Apps Script.

## 2. Edge Cases Handled

The workflow checks for:

- Missing company names.
- Missing email addresses.
- Invalid email formats.
- Duplicate email addresses.
- Possible company duplicates based on matching organisation domains.
- Inconsistent capitalisation and unnecessary whitespace.
- Free email providers such as Gmail and Yahoo.

Records requiring attention are routed to the `Review_Needed` sheet instead of being treated as clean leads.

## 3. Lead Processing and Routing

The pipeline reads records from `Raw_Sample_Leads`, normalises the available fields, validates email addresses, checks for duplicates, and calculates lead scores.

Valid records are routed to `Clean_Leads`, while records with missing or questionable information are routed to `Review_Needed`.

## 4. Quota Protection

A daily execution guard was implemented using Google Apps Script PropertiesService.

- Daily application-level limit: 50 pipeline runs.
- The run counter is stored using the current date.
- Further executions are blocked after the configured limit is reached.

This is an application-level protection mechanism and is separate from Google's actual Apps Script service quotas.

## 5. Retry Strategy

A reusable `withRetry()` function was implemented.

- Maximum attempts: 3.
- Uses exponential backoff.
- Waits 1 second before the second attempt and 2 seconds before the third attempt.
- Logs failed attempts.
- Reports an error if all attempts fail.

Retry behaviour was tested using simulated temporary failures. It has not yet been connected to an external API.

## 6. Execution Logging

The `Run_Logs` sheet records:

- Timestamp
- Run ID
- Records processed
- Clean lead count
- Review count
- Error count
- Run status

## 7. Verification Funnel

The `Verification_Funnel` sheet separately tracks:

- Partner referral status
- Workflow audit status
- Workshop sponsor status
- Certificate reference
- Overall verification status

The demonstration uses synthetic records and sample certificate references.

## 8. Test Results

| Test | Result |
|---|---|
| Raw records detected | 19 |
| Existing master records detected | 2 |
| Clean leads | 11 |
| Review-needed leads | 8 |
| Processing errors | 0 |
| Retry handling test | Passed |
| Daily quota guard | Passed |
| Verification status update | Passed |
| Execution logging | Passed |

## 9. Privacy and Data Handling

Only synthetic demonstration B2B records are used. No real personal or sensitive information is included. Certificate references are maintained separately from lead-processing records.

## 10. Current Limitations

- Lead scoring and classification use predefined rules.
- No external enrichment API is currently integrated.
- Retry handling has been tested through simulated failures.
- Matching organisation domains are flagged for manual review rather than automatically rejected.
- Certificate references are demonstration records, not issued certificates.

## 11. Conclusion

The Week 1 project demonstrates a rule-based B2B lead processing workflow with validation, duplicate detection, automated routing, execution logging, quota protection, retry handling, and verification tracking.

**Developed as part of the 3SVK AI Automation & Workflow Engineering Internship.**
