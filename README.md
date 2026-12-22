# 3SVK Week 1: B2B Lead Enrichment & Automated Verification Funnel

## Project Overview

This project was developed as part of the 3SVK AI Automation & Workflow Engineering Internship, Week 1.

The B2B Lead Enrichment & Automated Verification Funnel is a Google Apps Script-based automation solution designed to clean, validate, classify, and route synthetic B2B lead records. It also tracks verification progress and maintains execution logs.

The objective is to reduce manual data handling, identify potential duplicate records, and organise leads for further review.

## Technologies Used

- Google Sheets
- Google Apps Script
- JavaScript
- JSON
- GitHub

## Project Features

### 1. Data Cleaning and Normalisation
- Removes unnecessary whitespace.
- Normalises company names and email addresses.
- Extracts organisation domains.
- Creates standardised company keys.

### 2. Email Validation
- Checks email format.
- Identifies missing and invalid email addresses.
- Flags records requiring manual review.

### 3. Duplicate Detection
- Detects exact email duplicates.
- Identifies possible organisation duplicates using matching domains.
- Checks incoming records against existing master records and previously processed leads.

### 4. Lead Scoring and Classification
- Calculates lead scores using predefined rules.
- Assigns lead categories based on scoring criteria.

### 5. Automated Lead Routing
- Routes valid records to `Clean_Leads`.
- Routes incomplete, invalid, or potentially duplicate records to `Review_Needed`.

### 6. Execution Logging
- Generates unique run IDs.
- Records timestamps and processing counts.
- Tracks clean records, review records, errors, and execution status.

### 7. Quota Protection
- Implements a daily execution guard.
- Uses Google Apps Script Properties to track execution counts.
- Applies a configurable daily limit.

### 8. Retry Handling
- Implements a reusable retry function.
- Uses increasing delays between attempts.
- Includes a simulated test for temporary failures.

### 9. Verification Funnel
- Tracks partner referral, workflow audit, and workshop sponsorship statuses.
- Automatically calculates overall verification progress.
- Keeps verification tracking separate from public certificate reference records.

## Google Sheets Structure

| Sheet | Purpose |
|---|---|
| Raw_Sample_Leads | Input lead records |
| Leads_Master | Existing records for duplicate checking |
| Clean_Leads | Validated and accepted records |
| Review_Needed | Records requiring manual review |
| Run_Logs | Pipeline execution history |
| Verification_Funnel | Verification stage tracking |

## Repository Structure

```text
3SVK-Week-1-B2B-Lead-Automation/
│
├── workflow.gs
├── README.md
├── certificates.json
├── Summary_Notes.md
│
├── documentation/
│   ├── Workflow_Overview.md
│   └── Test_Results.md
│
└── templates/
    └── Outreach_Pitch_Brief.md
```

## Test Results

The sample pipeline was tested using 19 synthetic lead records.

| Metric | Result |
|---|---:|
| Total records processed | 19 |
| Clean leads | 11 |
| Records requiring review | 8 |
| Processing errors | 0 |

Additional tests covered:

- Email validation.
- Duplicate detection.
- Company key generation.
- Lead scoring and classification.
- Verification status updates.
- Execution logging.
- Daily quota protection.
- Retry handling using simulated failures.

## Privacy and Data Handling

- Uses synthetic demonstration data.
- Avoids including personal contact information in public certificate records.
- Keeps verification tracking separate from certificate reference data.
- Does not rely on gated scraping or unauthorised data collection.

## Limitations

- Lead enrichment currently uses predefined rules rather than external enrichment APIs.
- Retry handling has been tested using simulated failures and is not yet connected to an external service.
- Certificate references in the demonstration dataset do not represent genuinely issued certificates.
- Matching organisation domains are flagged for manual review rather than automatically rejected.

## Project Status

Week 1 implementation and initial testing completed.

## Internship

**Organisation:** 3SVK  
**Internship Domain:** AI Automation & Workflow Engineering  
**Project:** B2B Lead Enrichment & Automated Verification Funnel  
**Week:** 1
