# Workflow Overview

## 1. Introduction

The B2B Lead Enrichment & Automated Verification Funnel is a Google Apps Script automation project developed for the 3SVK Week 1 internship.

It processes synthetic B2B lead records stored in Google Sheets and organises them based on data quality and validation results.

## 2. System Architecture

The workflow uses the following Google Sheets:

| Sheet | Purpose |
|---|---|
| Raw_Sample_Leads | Stores incoming synthetic lead records |
| Leads_Master | Stores existing lead records for duplicate checking |
| Clean_Leads | Stores records that pass the configured checks |
| Review_Needed | Stores records requiring manual attention |
| Run_Logs | Stores pipeline execution summaries |
| Verification_Funnel | Tracks separate verification activities |

## 3. Processing Flow

1. Read incoming records from `Raw_Sample_Leads`.
2. Normalise company names, contact names and email addresses.
3. Validate email formats.
4. Extract organisation domains.
5. Check for duplicate email addresses and possible matching organisation domains.
6. Calculate lead scores and assign lead categories.
7. Route records to `Clean_Leads` or `Review_Needed`.
8. Record execution details in `Run_Logs`.

## 4. Duplicate Detection

The workflow checks for exact email matches and matching organisation domains against existing records.

Potential company duplicates are routed for manual review rather than automatically discarded.

## 5. Lead Scoring and Classification

Lead records are evaluated using predefined rules and available organisation-level fields.

The resulting score and category are stored in the processing output for further evaluation.

## 6. Reliability and Execution Protection

The project includes:

- A daily application-level execution limit.
- A reusable retry function with exponential backoff.
- Execution logging with unique run IDs.
- Error handling within the pipeline.

The retry function has been tested using simulated temporary failures.

## 7. Verification Tracking

The `Verification_Funnel` sheet separately tracks partner referral, workflow audit and workshop sponsor statuses.

An Apps Script function updates the overall verification status based on these three activities.

Certificate references are maintained separately in `certificates.json` as synthetic demonstration data.

## 8. Data Privacy

The project uses synthetic demonstration records. It does not require gated data scraping or real personal information.

## 9. Current Scope

This is a rule-based automation workflow built using Google Apps Script and Google Sheets. External enrichment APIs and live third-party verification services are not currently integrated.

## 10. Conclusion

The workflow demonstrates how spreadsheet-based business records can be cleaned, validated, classified and routed through an automated process while maintaining execution logs and separate verification tracking.
