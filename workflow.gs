function getSheetData(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error("Sheet not found: " + sheetName);
  }

  const data = sheet.getDataRange().getValues();

  return data;
}

function testReadSheets() {
  const rawData = getSheetData("Raw_Sample_Leads");
  const masterData = getSheetData("Leads_Master");

  Logger.log("Raw leads found: " + (rawData.length - 1));
  Logger.log("Master leads found: " + (masterData.length - 1));
}

function cleanText(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

function normalizeName(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(/\b\w/g, letter => letter.toUpperCase());
}

function normalizeEmail(value) {
  return cleanText(value).toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getRootDomain(email) {
  if (!isValidEmail(email)) return "";

  const domain = email.split("@")[1];

  const freeEmailDomains = [
    "gmail.com",
    "yahoo.com",
    "outlook.com",
    "hotmail.com"
  ];

  if (freeEmailDomains.includes(domain)) return "";

  return domain;
}

function testCleaning() {
  const email = normalizeEmail("  TEST@EXAMPLE.COM ");
  const name = normalizeName("  zENTRIX   finops solutions ");

  Logger.log("Clean name: " + name);
  Logger.log("Clean email: " + email);
  Logger.log("Valid email: " + isValidEmail(email));
  Logger.log("Root domain: " + getRootDomain(email));
}

function processRawLeads() {

  // Read all raw lead records
  const rawData = getSheetData("Raw_Sample_Leads");

  // Store cleaned records
  const cleanedLeads = [];

  // Start from row 2 because row 1 contains headers
  for (let i = 1; i < rawData.length; i++) {

    const row = rawData[i];

    const lead = {
      leadId: cleanText(row[0]),
      companyName: normalizeName(row[1]),
      contactName: normalizeName(row[2]),
      email: normalizeEmail(row[3]),
      orgType: cleanText(row[4]),
      teamSize: row[5],
      automationReadiness: cleanText(row[6]),
      source: cleanText(row[7]),
      notes: cleanText(row[8])
    };

    // Check email validity
    lead.emailValid = isValidEmail(lead.email);

    // Extract company domain
    lead.rootDomain = getRootDomain(lead.email);

    // Add the cleaned record to our collection
    cleanedLeads.push(lead);
  }

  Logger.log("Total records processed: " + cleanedLeads.length);

  Logger.log("First cleaned record:");
  Logger.log(JSON.stringify(cleanedLeads[0], null, 2));

}

function checkDuplicate(lead, existingLeads) {

  for (let i = 1; i < existingLeads.length; i++) {

    const row = existingLeads[i];

    const existingEmail = normalizeEmail(row[3]);
    const existingCompany = normalizeName(row[1]);
    const existingDomain = getRootDomain(existingEmail);

    // Check for matching email
    if (lead.email && existingEmail && existingEmail === lead.email) {
      return "Duplicate email found";
    }

    // Check for matching company and domain
    if (
      lead.rootDomain &&
      existingDomain &&
      lead.rootDomain === existingDomain &&
      lead.companyName === existingCompany
    ) {
      return "Possible company duplicate";
    }
  }

  return "";
}

function testDuplicateCheck() {

  const rawData = getSheetData("Raw_Sample_Leads");
  const masterData = getSheetData("Leads_Master");

  // Find the Zentrix record in raw data
  const row = rawData.find((r, index) =>
    index > 0 && normalizeEmail(r[3]) === "deepak.nair@zentrixfinops.com"
  );

  if (!row) {
    Logger.log("Test record not found");
    return;
  }

  const lead = {
    leadId: cleanText(row[0]),
    companyName: normalizeName(row[1]),
    email: normalizeEmail(row[3]),
    rootDomain: getRootDomain(normalizeEmail(row[3]))
  };

  const result = checkDuplicate(lead, masterData);

  Logger.log("Company: " + lead.companyName);
  Logger.log("Duplicate status: " + (result || "No duplicate found"));
}

function createCompanyKey(companyName) {

  return cleanText(companyName)
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

}

function testCompanyKey() {

  const company1 = createCompanyKey("NexaCloud Systems");
  const company2 = createCompanyKey("  NEXACLOUD   SYSTEMS  ");

  Logger.log("Company 1 key: " + company1);
  Logger.log("Company 2 key: " + company2);

  Logger.log("Do they match? " + (company1 === company2));

}

function checkDuplicateAdvanced(lead, existingLeads) {
  let domainOnly = "";

  for (let i = 1; i < existingLeads.length; i++) {
    const email = normalizeEmail(existingLeads[i][3]);

    if (lead.email && email === lead.email) {
      return "Duplicate email found";
    }

    if (lead.rootDomain && getRootDomain(email) === lead.rootDomain) {
      if (createCompanyKey(existingLeads[i][1]) === lead.companyKey) {
        return "Duplicate domain + company key";
      }
      domainOnly = "Possible company duplicate: matching organisation domain";
    }
  }

  return domainOnly;
}

function testAdvancedDuplicateCheck() {

  const rawData = getSheetData("Raw_Sample_Leads");
  const masterData = getSheetData("Leads_Master");

  // Find the Zentrix record
  const row = rawData.find((r, index) =>
    index > 0 &&
    normalizeEmail(r[3]) === "deepak.nair@zentrixfinops.com"
  );

  if (!row) {
    Logger.log("Test record not found");
    return;
  }

  const lead = {
    companyName: normalizeName(row[1]),
    companyKey: createCompanyKey(row[1]),
    email: normalizeEmail(row[3]),
    rootDomain: getRootDomain(normalizeEmail(row[3]))
  };

  const result = checkDuplicateAdvanced(lead, masterData);

  Logger.log("Company: " + lead.companyName);
  Logger.log("Company key: " + lead.companyKey);
  Logger.log("Duplicate status: " + (result || "No duplicate found"));

}

function prepareLead(row) {

  const email = normalizeEmail(row[3]);

  const lead = {
    leadId: cleanText(row[0]),
    companyName: normalizeName(row[1]),
    contactName: normalizeName(row[2]),
    email: email,
    orgType: cleanText(row[4]),
    teamSize: row[5],
    automationReadiness: cleanText(row[6]),
    source: cleanText(row[7]),
    notes: cleanText(row[8])
  };

  lead.emailValid = isValidEmail(email);
  lead.rootDomain = getRootDomain(email);
  lead.companyKey = createCompanyKey(lead.companyName);

  return lead;
}

function testPrepareLead() {

  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName("Raw_Sample_Leads");

  const row = sheet.getRange(2, 1, 1, 9).getValues()[0];

  const lead = prepareLead(row);

  Logger.log(JSON.stringify(lead, null, 2));

}

function calculateLeadScore(lead) {

  let score = 0;

  // 1. Organisation type (maximum 40 points)
  const orgType = lead.orgType.toLowerCase();

  if (orgType.includes("edtech") || orgType.includes("college")) {
    score += 40;
  } 
  else if (orgType.includes("msme") || orgType.includes("saas")) {
    score += 35;
  } 
  else if (orgType.includes("training") || orgType.includes("workshop")) {
    score += 30;
  }

  // 2. Team size (maximum 30 points)
  const teamSize = Number(lead.teamSize);

  if (teamSize >= 50) {
    score += 30;
  } 
  else if (teamSize >= 20) {
    score += 20;
  } 
  else if (teamSize >= 5) {
    score += 10;
  }

  // 3. Automation readiness (maximum 30 points)
  const readiness = lead.automationReadiness.toLowerCase();

  if (readiness === "high") {
    score += 30;
  } 
  else if (readiness === "medium") {
    score += 20;
  } 
  else if (readiness === "low") {
    score += 10;
  }

  return Math.min(score, 100);
}

function assignLeadTier(score, lead) {

  const orgType = lead.orgType.toLowerCase();

  // Colleges and EdTech organisations
  if (orgType.includes("college") || orgType.includes("edtech")) {
    return "Partner_Referral";
  }

  // Training and workshop organisations
  if (orgType.includes("training") || orgType.includes("workshop")) {
    return "Workshop_Sponsor";
  }

  // High-scoring organisations
  if (score >= 70) {
    return "Workflow_Audit";
  }

  // Remaining organisations
  return "Needs_Nurture";
}

function testLeadScoring() {

  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName("Raw_Sample_Leads");

  const row = sheet.getRange(2, 1, 1, 9).getValues()[0];

  const lead = prepareLead(row);

  lead.leadScore = calculateLeadScore(lead);
  lead.leadTier = assignLeadTier(lead.leadScore, lead);

  Logger.log("Company: " + lead.companyName);
  Logger.log("Score: " + lead.leadScore);
  Logger.log("Tier: " + lead.leadTier);

}

function getReviewReason(lead) {

  const reasons = [];

  if (!lead.companyName) {
    reasons.push("Missing company name");
  }

  if (!lead.email) {
    reasons.push("Missing email");
  }
  else if (!lead.emailValid) {
    reasons.push("Invalid email format");
  }

  if (!lead.orgType) {
    reasons.push("Missing organisation type");
  }

    if (!(Number(lead.teamSize) > 0))  {
    reasons.push("Missing or invalid team size");
  }

  return reasons.join("; ");
}

function testReviewReason() {

  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName("Raw_Sample_Leads");

  // Test the first record (L-101)
  const validRow = sheet.getRange(2, 1, 1, 9).getValues()[0];
  const validLead = prepareLead(validRow);

  Logger.log("L-101 review reason: " + getReviewReason(validLead));

  // Test the last record (L-119)
  const lastRow = sheet.getLastRow();
  const incompleteRow = sheet.getRange(lastRow, 1, 1, 9).getValues()[0];
  const incompleteLead = prepareLead(incompleteRow);

  Logger.log("L-119 review reason: " + getReviewReason(incompleteLead));

}

function processLead(lead, existingLeads) {

  const reviewReason = getReviewReason(lead);

  if (reviewReason) {
    return {
      status: "Review_Needed",
      lead: lead,
      reason: reviewReason
    };
  }

  const duplicateReason = checkDuplicateAdvanced(
    lead,
    existingLeads
  );

  if (duplicateReason) {
    return {
      status: "Review_Needed",
      lead: lead,
      reason: duplicateReason
    };
  }

  lead.leadScore = calculateLeadScore(lead);
  lead.leadTier = assignLeadTier(lead.leadScore, lead);

  return {
    status: "Clean_Lead",
    lead: lead
  };

}

function testProcessLead() {

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const rawSheet = ss.getSheetByName("Raw_Sample_Leads");
  const masterSheet = ss.getSheetByName("Leads_Master");

  const existingLeads = masterSheet.getDataRange().getValues();

  // Test a valid lead (L-101)
  const validRow = rawSheet.getRange(2, 1, 1, 9).getValues()[0];
  const validLead = prepareLead(validRow);

  const validResult = processLead(validLead, existingLeads);

  Logger.log("L-101 result:");
  Logger.log(JSON.stringify(validResult, null, 2));

  // Test an incomplete lead (L-119)
  const lastRow = rawSheet.getLastRow();
  const incompleteRow = rawSheet.getRange(lastRow, 1, 1, 9).getValues()[0];
  const incompleteLead = prepareLead(incompleteRow);

  const incompleteResult = processLead(incompleteLead, existingLeads);

  Logger.log("L-119 result:");
  Logger.log(JSON.stringify(incompleteResult, null, 2));

}

function leadToSheetRow(lead) {

  return [
    lead.leadId,
    lead.companyName,
    lead.contactName,
    lead.email,
    lead.orgType,
    lead.teamSize,
    lead.automationReadiness,
    lead.source,
    lead.notes,
    lead.rootDomain,
    lead.companyKey,
    lead.leadScore || "",
    lead.leadTier || "",
    lead.status || "Processed"
  ];

}

function leadToReviewRow(lead, reason) {

  return [
    lead.leadId,
    lead.companyName,
    lead.contactName,
    lead.email,
    lead.orgType,
    lead.teamSize,
    lead.automationReadiness,
    lead.source,
    lead.notes,
    lead.rootDomain,
    lead.companyKey,
    lead.leadScore || "",
    lead.leadTier || "",
    "Review_Needed",
    reason
  ];

}

function testSheetRows() {

  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName("Raw_Sample_Leads");

  const row = sheet.getRange(2, 1, 1, 9).getValues()[0];
  const lead = prepareLead(row);

  lead.leadScore = calculateLeadScore(lead);
  lead.leadTier = assignLeadTier(lead.leadScore, lead);

  const cleanRow = leadToSheetRow(lead);

  Logger.log("Clean row columns: " + cleanRow.length);
  Logger.log(JSON.stringify(cleanRow));

  const reviewRow = leadToReviewRow(
    lead,
    "Test review reason"
  );

  Logger.log("Review row columns: " + reviewRow.length);
  Logger.log(JSON.stringify(reviewRow));

}

function clearOutputSheets() {

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const cleanSheet = ss.getSheetByName("Clean_Leads");
  const reviewSheet = ss.getSheetByName("Review_Needed");

  if (cleanSheet.getLastRow() > 1) {
    cleanSheet
      .getRange(2, 1, cleanSheet.getLastRow() - 1, 14)
      .clearContent();
  }

  if (reviewSheet.getLastRow() > 1) {
    reviewSheet
      .getRange(2, 1, reviewSheet.getLastRow() - 1, 15)
      .clearContent();
  }

  Logger.log("Previous output records cleared. Headers preserved.");

}

function writeProcessedLead(result) {

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (result.status === "Clean_Lead") {

    const sheet = ss.getSheetByName("Clean_Leads");
    const row = leadToSheetRow(result.lead);

    sheet.appendRow(row);

  } 
  else if (result.status === "Review_Needed") {

    const sheet = ss.getSheetByName("Review_Needed");
    const row = leadToReviewRow(
      result.lead,
      result.reason
    );

    sheet.appendRow(row);

  }

}


function runTestPipeline() {

  const lock = LockService.getScriptLock();

  if (!lock.tryLock(10000)) {
    Logger.log("Another pipeline run is already in progress.");
    return;
  }

  try {

    // Check daily execution quota
    checkDailyQuota();

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // Generate a unique ID for this execution
    const runId = Utilities.getUuid();

    const rawData = getSheetData("Raw_Sample_Leads");
    const masterData = getSheetData("Leads_Master");

    const cleanResults = [];
    const reviewResults = [];
    const seenLeads = [];

    let errorCount = 0;

    clearOutputSheets();

    // Process each incoming record
    for (let i = 1; i < rawData.length; i++) {

      try {

        const lead = prepareLead(rawData[i]);

        // Check against master records and earlier incoming records
        const existingRecords = masterData.concat(seenLeads);

        const result = processLead(lead, existingRecords);

        if (result.status === "Clean_Lead") {
          cleanResults.push(leadToSheetRow(result.lead));
        } else {
          reviewResults.push(
            leadToReviewRow(result.lead, result.reason)
          );
        }

        // Add this record to the comparison list
        seenLeads.push([
          lead.leadId,
          lead.companyName,
          lead.contactName,
          lead.email,
          lead.orgType,
          lead.teamSize,
          lead.automationReadiness,
          lead.source,
          lead.notes
        ]);

      } catch (error) {

        errorCount++;

        Logger.log(
          "Error processing row " + (i + 1) + ": " + error.message
        );

      }

    }

    // Write results in batches
    const cleanSheet = ss.getSheetByName("Clean_Leads");
    const reviewSheet = ss.getSheetByName("Review_Needed");

    if (cleanResults.length > 0) {
      cleanSheet
        .getRange(2, 1, cleanResults.length, 14)
        .setValues(cleanResults);
    }

    if (reviewResults.length > 0) {
      reviewSheet
        .getRange(2, 1, reviewResults.length, 15)
        .setValues(reviewResults);
    }

    // Determine pipeline status
    const runStatus = errorCount === 0
      ? "Success"
      : "Completed with Errors";

    // Save execution details in Run_Logs
    logPipelineRun(
      runId,
      rawData.length - 1,
      cleanResults.length,
      reviewResults.length,
      errorCount,
      runStatus
    );

        notifyWebhook({
      runId: runId,
      clean: cleanResults.length,
      review: reviewResults.length
    });

    Logger.log("Pipeline completed.");
    Logger.log("Run ID: " + runId);
    Logger.log("Total processed: " + (rawData.length - 1));
    Logger.log("Clean leads: " + cleanResults.length);
    Logger.log("Review needed: " + reviewResults.length);
    Logger.log("Errors: " + errorCount);

    } catch (error) {

    Logger.log("Pipeline failed: " + error.message);
    logPipelineRun(
      Utilities.getUuid(), 0, 0, 0, 1,
      "Failed: " + error.message
    );

  } finally {

    lock.releaseLock();

  }

}


function logPipelineRun(runId, processed, clean, review, errors, status) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName("Run_Logs");

  if (!sheet) {
    throw new Error("Run_Logs sheet not found.");
  }

  sheet.appendRow([
    new Date(),
    runId,
    processed,
    clean,
    review,
    errors,
    status
  ]);
}


function checkDailyQuota() {

  const properties = PropertiesService.getScriptProperties();

  const today = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    "yyyy-MM-dd"
  );

  const quotaKey = "PIPELINE_RUNS_" + today;

  const currentRuns = Number(
    properties.getProperty(quotaKey) || 0
  );

  const dailyLimit = 50;

  if (currentRuns >= dailyLimit) {
    throw new Error(
      "Daily pipeline execution limit reached. Try again tomorrow."
    );
  }

  properties.setProperty(
    quotaKey,
    String(currentRuns + 1)
  );

  Logger.log(
    "Daily quota usage: " + (currentRuns + 1) + "/" + dailyLimit
  );

}


function withRetry(operation, maxAttempts = 3) {

  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {

    try {

      return operation();

    } catch (error) {

      lastError = error;

      Logger.log(
        "Attempt " + attempt + " failed: " + error.message
      );

      if (attempt < maxAttempts) {

        const delay = 1000 * Math.pow(2, attempt - 1);

        Utilities.sleep(delay);

      }

    }

  }

  throw new Error(
    "Operation failed after " + maxAttempts +
    " attempts. Last error: " + lastError.message
  );

}


function testRetryHandling() {

  let attempts = 0;

  const result = withRetry(function() {

    attempts++;

    Logger.log("Attempt number: " + attempts);

    if (attempts < 3) {
      throw new Error("Temporary test failure");
    }

    return "Success on third attempt";

  });

  Logger.log("Final result: " + result);
  Logger.log("Total attempts: " + attempts);

}

function updateVerificationStatuses() {

  const sheet = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName("Verification_Funnel");

  if (!sheet) {
    throw new Error("Verification_Funnel sheet not found.");
  }

  const lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    Logger.log("No verification records found.");
    return;
  }

  const data = sheet.getRange(2, 2, lastRow - 1, 3)
    .getValues();

  const statuses = data.map(row => {

    const completed = row.filter(
      value => value === "Completed"
    ).length;

    const notStarted = row.filter(
      value => value === "Not Started"
    ).length;

    if (completed === 3) return ["Completed"];

    if (notStarted === 3) return ["Not Started"];

    return ["In Progress"];

  });

  sheet.getRange(2, 6, statuses.length, 1)
    .setValues(statuses);

  Logger.log("Verification statuses updated: " + statuses.length);

}

// Public record: no name, email, company or Lead_ID
function toPublicCertificateRecord(row) {
  const ref = cleanText(row[4]);
  if (!ref || cleanText(row[5]) !== "Completed") return null;
  return { certificate_reference: ref, status: "Completed" };
}

function testCertificateMapping() {
  const records = getSheetData("Verification_Funnel").slice(1)
    .map(toPublicCertificateRecord)
    .filter(Boolean);
  Logger.log(JSON.stringify(records, null, 2));
}

function notifyWebhook(summary) {
  const url = PropertiesService.getScriptProperties()
    .getProperty("WEBHOOK_URL");

  if (!url) {
    Logger.log("WEBHOOK_URL not set, skipping.");
    return;
  }

  try {
    withRetry(() => UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(summary)
    }));
  } catch (error) {
    Logger.log("Webhook failed: " + error.message);
  }
}
