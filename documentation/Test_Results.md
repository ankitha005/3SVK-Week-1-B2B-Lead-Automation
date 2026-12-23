# Test Results

## 1. Testing Overview
The pipeline was tested in Google Sheets using synthetic records.

## 2. Test Dataset
| Dataset | Records |
|---|---:|
| Raw_Sample_Leads | 20 |
| Leads_Master | 2 |

## 3. Pipeline Execution Results
| Metric | Result |
|---|---:|
| Total records processed | 20 |
| Clean leads | 11 |
| Review needed | 9 |
| Processing errors | 0 |

## 4. Edge Cases in the Dataset
| Test Case | Handling |
|---|---|
| Duplicate email | Review_Needed |
| Missing email | Review_Needed |
| Missing company name | Review_Needed |
| Invalid email format | Review_Needed |
| Matching organisation domain | Review_Needed |
| Matching domain and company key | Review_Needed |
| Inconsistent capitalisation and extra spaces | Normalised |
| Free email provider | Ignored for domain matching |

## 5. Reliability Testing

### Daily Quota Guard
- Daily limit: 50 runs.
- Temporarily set to 0 to test blocking. The failure was caught and logged, then the limit was restored.

### Retry Handling
- Two simulated failures, then success on the third attempt.
- No live webhook or external API was connected.

## 6. Execution Logging
`Run_Logs` records the timestamp, run ID, processed, clean, review and error counts, and run status.

## 7. Verification Funnel
- `updateVerificationStatuses()` updated 5 records.
- `testCertificateMapping()` returned one completed sample record (CERT-004), with no name, email, company or Lead_ID.

## 8. Summary
| Component | Result |
|---|---|
| Data cleaning and email validation | Passed |
| Duplicate detection | Passed |
| Lead scoring and routing | Passed |
| Execution and failure logging | Passed |
| Daily quota guard | Passed |
| Retry handling | Passed (simulated) |
| Verification status and certificate mapping | Passed |
