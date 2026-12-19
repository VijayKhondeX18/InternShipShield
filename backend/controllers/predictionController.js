const Prediction = require('../models/Prediction');
const mlClient = require('../services/mlClientService');

/**
 * Classify numeric risk score into standardized display ranges:
 * 0–29: Low Risk
 * 30–59: Moderate Risk
 * 60–79: High Risk
 * 80–100: Very High Risk
 */
const classifyRiskScore = (score) => {
  if (score <= 29) return 'Low Risk';
  if (score <= 59) return 'Moderate Risk';
  if (score <= 79) return 'High Risk';
  return 'Very High Risk';
};

/**
 * Generate detailed risk analysis for internships
 * Note: 'Company Registration Verified' is completely removed.
 */
const evaluateInternshipFactors = (features, mlOutput) => {
  const riskIndicators = [];
  const positiveIndicators = [];
  const unverifiedItems = [];
  const recommendedSteps = [];
  const assessmentAnswers = [];
  const factorBreakdown = [];

  let factorRiskTotal = 0;

  // 1. Fee Demanded (Weight: Critical, 40 max points)
  if (features.fee_demanded === 'Yes') {
    factorRiskTotal += 40;
    riskIndicators.push('Demanding an upfront registration, document, or "training" fee is the #1 indicator of internship scams.');
    recommendedSteps.push('Never send money, UPI transfers, or processing fees to any employer for an internship.');
    assessmentAnswers.push({
      question: 'Registration or Training Fee Demanded?',
      answer: 'Yes',
      status: 'Warning',
      note: 'Critical warning: Legitimate employers never charge candidates for internships.',
    });
    factorBreakdown.push({
      factor: 'Upfront Fee Demand',
      score: 40,
      maxScore: 40,
      weight: 'Critical',
      status: 'Warning',
      description: 'Upfront training or processing payment demanded.',
    });
  } else {
    positiveIndicators.push('Zero mandatory registration, training, or equipment fees demanded.');
    assessmentAnswers.push({
      question: 'Registration or Training Fee Demanded?',
      answer: 'No',
      status: 'Safe',
      note: 'Positive indicator: Complies with standard non-extortive recruitment policies.',
    });
    factorBreakdown.push({
      factor: 'Upfront Fee Demand',
      score: 0,
      maxScore: 40,
      weight: 'Critical',
      status: 'Safe',
      description: 'Zero financial demands reported.',
    });
  }

  // 2. Official Corporate Email (Weight: High, 20 max points)
  if (features.official_email === 'No') {
    factorRiskTotal += 20;
    riskIndicators.push('Communication originating from personal/free webmail (e.g., Gmail, Yahoo) rather than a verified corporate domain.');
    recommendedSteps.push('Check if the sender email domain exactly matches the company official registered domain.');
    assessmentAnswers.push({
      question: 'Official Corporate Email Used?',
      answer: 'No',
      status: 'Warning',
      note: 'Warning: Recruitment communication originating from free webmail.',
    });
    factorBreakdown.push({
      factor: 'Email Authentication',
      score: 20,
      maxScore: 20,
      weight: 'High',
      status: 'Warning',
      description: 'Free public webmail used instead of corporate email.',
    });
  } else {
    positiveIndicators.push('Recruiter communication confirmed from an authenticated corporate email domain.');
    assessmentAnswers.push({
      question: 'Official Corporate Email Used?',
      answer: 'Yes',
      status: 'Safe',
      note: 'Safe: Recruiter utilized legitimate corporate domain infrastructure.',
    });
    factorBreakdown.push({
      factor: 'Email Authentication',
      score: 0,
      maxScore: 20,
      weight: 'High',
      status: 'Safe',
      description: 'Corporate domain matches employer identity.',
    });
  }

  // 3. Interview Conducted (Weight: High, 18 max points)
  if (features.interview_conducted === 'No') {
    factorRiskTotal += 18;
    riskIndicators.push('Internship extended without any structured technical or HR interview process.');
    recommendedSteps.push('Legitimate organizations conduct at least one interview before making formal offers.');
    assessmentAnswers.push({
      question: 'Formal Interview Conducted?',
      answer: 'No',
      status: 'Warning',
      note: 'Elevated risk: Immediate acceptance without candidate assessment.',
    });
    factorBreakdown.push({
      factor: 'Recruitment Evaluation',
      score: 18,
      maxScore: 18,
      weight: 'High',
      status: 'Warning',
      description: 'No interview conducted prior to offer extension.',
    });
  } else {
    positiveIndicators.push('Formal structured technical / HR interview conducted prior to extending offer.');
    assessmentAnswers.push({
      question: 'Formal Interview Conducted?',
      answer: 'Yes',
      status: 'Safe',
      note: 'Safe: Normal vetting and evaluation process verified.',
    });
    factorBreakdown.push({
      factor: 'Recruitment Evaluation',
      score: 0,
      maxScore: 18,
      weight: 'High',
      status: 'Safe',
      description: 'Candidate screening and interview completed.',
    });
  }

  // 4. Offer Letter Documentation (Weight: Medium, 12 max points)
  if (features.offer_letter_provided === 'No') {
    factorRiskTotal += 12;
    riskIndicators.push('No formal written offer letter detailing terms, scope, and responsibilities.');
    recommendedSteps.push('Always insist on a written appointment letter on official company letterhead.');
    assessmentAnswers.push({
      question: 'Official Offer Letter Provided?',
      answer: 'No',
      status: 'Warning',
      note: 'Warning: Lack of binding written documentation.',
    });
    factorBreakdown.push({
      factor: 'Documentation & Contract',
      score: 12,
      maxScore: 12,
      weight: 'Medium',
      status: 'Warning',
      description: 'No formal written offer letter issued.',
    });
  } else {
    positiveIndicators.push('Official formal written offer letter provided detailing duration, scope, and terms.');
    assessmentAnswers.push({
      question: 'Official Offer Letter Provided?',
      answer: 'Yes',
      status: 'Safe',
      note: 'Safe: Official documentation provided.',
    });
    factorBreakdown.push({
      factor: 'Documentation & Contract',
      score: 0,
      maxScore: 12,
      weight: 'Medium',
      status: 'Safe',
      description: 'Standard written documentation issued.',
    });
  }

  // 5. Company Website (Weight: Medium, 15 max points)
  if (features.company_website === 'No') {
    factorRiskTotal += 15;
    riskIndicators.push('Absence of an official company website suggests an unverified or disposable entity.');
    recommendedSteps.push('Search for company press mentions, LinkedIn profile, or official corporate filings.');
    assessmentAnswers.push({
      question: 'Company Website Available?',
      answer: 'No',
      status: 'Warning',
      note: 'Warning: Missing active web presence.',
    });
    factorBreakdown.push({
      factor: 'Digital Footprint & Domain',
      score: 15,
      maxScore: 15,
      weight: 'Medium',
      status: 'Warning',
      description: 'No active website or corporate presence.',
    });
  } else {
    positiveIndicators.push('Company operates an active, verifiable digital domain.');
    assessmentAnswers.push({
      question: 'Company Website Available?',
      answer: 'Yes',
      status: 'Safe',
      note: 'Safe: Verifiable public web presence.',
    });
    factorBreakdown.push({
      factor: 'Digital Footprint & Domain',
      score: 0,
      maxScore: 15,
      weight: 'Medium',
      status: 'Safe',
      description: 'Active corporate website available.',
    });
  }

  // 6. Contact Details Verified (Weight: Low, 10 max points)
  if (features.contact_details_verified === 'Not Sure' || features.contact_details_verified === 'No') {
    factorRiskTotal += 8;
    unverifiedItems.push('Corporate physical office address and official telephone switchboard have not been independently confirmed.');
    recommendedSteps.push('Look up the corporate headquarters on Google Maps and call the official listed telephone numbers.');
    assessmentAnswers.push({
      question: 'Company Contact Details Verified?',
      answer: features.contact_details_verified,
      status: 'Unverified',
      note: 'Unverified: Physical office address and contact directory unconfirmed.',
    });
    factorBreakdown.push({
      factor: 'Physical Contact Verification',
      score: 8,
      maxScore: 10,
      weight: 'Low',
      status: 'Unverified',
      description: 'Office address or contact lines unconfirmed.',
    });
  } else {
    positiveIndicators.push('Office telephone directory and physical premises independently corroborated.');
    assessmentAnswers.push({
      question: 'Company Contact Details Verified?',
      answer: 'Yes',
      status: 'Safe',
      note: 'Safe: Physical contact details verified.',
    });
    factorBreakdown.push({
      factor: 'Physical Contact Verification',
      score: 0,
      maxScore: 10,
      weight: 'Low',
      status: 'Safe',
      description: 'Physical premises and phone numbers verified.',
    });
  }

  // 7. Compensation & Stipend Plausibility (Weight: Low, 10 max points)
  const stipendAmount = Number(features.monthly_stipend_amount) || 0;
  if (stipendAmount > 70000) {
    factorRiskTotal += 10;
    riskIndicators.push(`Promised monthly stipend ($${stipendAmount.toLocaleString()}) is unusually high for an entry-level internship, frequently used as scam bait.`);
    recommendedSteps.push('Benchmark compensation against industry norms on Glassdoor or Levels.fyi.');
    assessmentAnswers.push({
      question: 'Monthly Stipend Amount',
      answer: `$${stipendAmount.toLocaleString()}`,
      status: 'Warning',
      note: 'Suspiciously high stipend for entry-level trainee role.',
    });
    factorBreakdown.push({
      factor: 'Compensation Realism',
      score: 10,
      maxScore: 10,
      weight: 'Low',
      status: 'Warning',
      description: 'Unrealistically high stipend promises.',
    });
  } else {
    if (features.stipend_offered === 'Yes') {
      positiveIndicators.push(`Standard compensation terms ($${stipendAmount.toLocaleString()}/mo for ${features.duration_months} months).`);
      assessmentAnswers.push({
        question: 'Monthly Stipend Amount',
        answer: `$${stipendAmount.toLocaleString()}`,
        status: 'Safe',
        note: 'Safe: Compensation within standard educational ranges.',
      });
    } else {
      assessmentAnswers.push({
        question: 'Monthly Stipend Amount',
        answer: 'Unpaid (Academic Credit)',
        status: 'Safe',
        note: 'Normal unpaid academic credit arrangement.',
      });
    }
    factorBreakdown.push({
      factor: 'Compensation Realism',
      score: 0,
      maxScore: 10,
      weight: 'Low',
      status: 'Safe',
      description: 'Reasonable compensation or academic credit terms.',
    });
  }

  // 8. Withholding Clause (Kaggle Dataset Feature, if present)
  if (features.contract_withholding_clause === 1) {
    factorRiskTotal += 15;
    riskIndicators.push('Contract includes a withholding penalty or certificate forfeiture clause.');
    recommendedSteps.push('Reject any agreement stipulating financial penalties or withheld academic certificates.');
    assessmentAnswers.push({
      question: 'Contract Withholding Clause?',
      answer: 'Yes',
      status: 'Warning',
      note: 'Warning: Punitive withholding terms detected.',
    });
  }

  // General actionable recommendations
  recommendedSteps.push('Connect with current interns or alumni from this company on LinkedIn to verify work culture.');
  recommendedSteps.push('Confirm that intellectual property and non-disclosure terms are mutual and reasonable.');

  // Overall Risk Score Calculation (0 to 100):
  // Combines ML model inference probability with actual factor scoring logic
  let overallRiskScore = 0;
  if (mlOutput && typeof mlOutput.overall_risk_score === 'number') {
    overallRiskScore = mlOutput.overall_risk_score;
  } else if (mlOutput && typeof mlOutput.risk_score === 'number') {
    overallRiskScore = Math.round(mlOutput.risk_score * 100);
  } else {
    overallRiskScore = Math.min(100, Math.round(factorRiskTotal));
  }

  // Guard: If fee was demanded, ensure score is at least 80 (Very High Risk)
  if (features.fee_demanded === 'Yes' && overallRiskScore < 80) {
    overallRiskScore = 85;
  }

  overallRiskScore = Math.min(100, Math.max(0, overallRiskScore));
  const riskClassification = classifyRiskScore(overallRiskScore);

  return {
    overallRiskScore,
    riskClassification,
    riskIndicators,
    positiveIndicators,
    unverifiedItems,
    assessmentAnswers,
    factorBreakdown,
    recommendedSteps,
  };
};

/**
 * Generate detailed risk analysis for job offers
 */
const evaluateJobOfferFactors = (features, mlOutput) => {
  const riskIndicators = [];
  const positiveIndicators = [];
  const unverifiedItems = [];
  const recommendedSteps = [];
  const assessmentAnswers = [];
  const factorBreakdown = [];

  let factorRiskTotal = 0;

  // 1. Payment Demanded (Weight: Critical, 40 max points)
  if (features.payment_demanded === 'Yes') {
    factorRiskTotal += 40;
    riskIndicators.push('Upfront security deposit, laptop fee, or training charge demanded prior to joining.');
    recommendedSteps.push('Legitimate corporate employers NEVER demand money, deposits, or gift cards from prospective candidates.');
    assessmentAnswers.push({
      question: 'Payment Demanded Before Joining?',
      answer: 'Yes',
      status: 'Warning',
      note: 'Critical warning: Upfront payment requested.',
    });
    factorBreakdown.push({
      factor: 'Upfront Payment Demanded',
      score: 40,
      maxScore: 40,
      weight: 'Critical',
      status: 'Warning',
      description: 'Mandatory fees or equipment deposits demanded.',
    });
  } else {
    positiveIndicators.push('Zero pre-joining financial charges or equipment deposits demanded.');
    assessmentAnswers.push({
      question: 'Payment Demanded Before Joining?',
      answer: 'No',
      status: 'Safe',
      note: 'Safe: Complies with standard corporate hiring practices.',
    });
    factorBreakdown.push({
      factor: 'Upfront Payment Demanded',
      score: 0,
      maxScore: 40,
      weight: 'Critical',
      status: 'Safe',
      description: 'Zero financial demands reported.',
    });
  }

  // 2. Official Corporate Email (Weight: High, 20 max points)
  if (features.official_email === 'No') {
    factorRiskTotal += 20;
    riskIndicators.push('Recruitment communication performed via personal/free email accounts (e.g. Gmail/Yahoo).');
    recommendedSteps.push('Inspect the complete email headers to verify SPF and DKIM authenticity.');
    assessmentAnswers.push({
      question: 'Official Corporate Email Used?',
      answer: 'No',
      status: 'Warning',
      note: 'Warning: Communication conducted through unauthenticated email.',
    });
    factorBreakdown.push({
      factor: 'Email Domain Authentication',
      score: 20,
      maxScore: 20,
      weight: 'High',
      status: 'Warning',
      description: 'Recruiter used free webmail service.',
    });
  } else {
    positiveIndicators.push('Recruitment conducted through authentic corporate domain email.');
    assessmentAnswers.push({
      question: 'Official Corporate Email Used?',
      answer: 'Yes',
      status: 'Safe',
      note: 'Safe: Recruiter used authenticated company domain.',
    });
    factorBreakdown.push({
      factor: 'Email Domain Authentication',
      score: 0,
      maxScore: 20,
      weight: 'High',
      status: 'Safe',
      description: 'Official corporate domain verified.',
    });
  }

  // 3. Interview Conducted (Weight: High, 18 max points)
  if (features.interview_conducted === 'No') {
    factorRiskTotal += 18;
    riskIndicators.push('Job offer issued without formal video/in-person interviews or technical evaluation.');
    recommendedSteps.push('Be cautious of immediate hiring decisions made via text message, Telegram, or WhatsApp.');
    assessmentAnswers.push({
      question: 'Formal Interview Conducted?',
      answer: 'No',
      status: 'Warning',
      note: 'Elevated risk: Immediate job offer extended without interview.',
    });
    factorBreakdown.push({
      factor: 'Candidate Screening Rigor',
      score: 18,
      maxScore: 18,
      weight: 'High',
      status: 'Warning',
      description: 'No technical or HR interview conducted.',
    });
  } else {
    positiveIndicators.push('Rigorous evaluation and formal interview completed prior to extending offer.');
    assessmentAnswers.push({
      question: 'Formal Interview Conducted?',
      answer: 'Yes',
      status: 'Safe',
      note: 'Safe: Thorough candidate assessment process.',
    });
    factorBreakdown.push({
      factor: 'Candidate Screening Rigor',
      score: 0,
      maxScore: 18,
      weight: 'High',
      status: 'Safe',
      description: 'Formal candidate assessment verified.',
    });
  }

  // 4. Employment Contract (Weight: Medium, 12 max points)
  if (features.employment_contract === 'No') {
    factorRiskTotal += 12;
    riskIndicators.push('No legal employment agreement or binding appointment terms provided.');
    recommendedSteps.push('Request a comprehensive appointment letter with clear salary structure and job title.');
    assessmentAnswers.push({
      question: 'Employment Contract Provided?',
      answer: 'No',
      status: 'Warning',
      note: 'Warning: Missing binding employment contract.',
    });
    factorBreakdown.push({
      factor: 'Contractual Transparency',
      score: 12,
      maxScore: 12,
      weight: 'Medium',
      status: 'Warning',
      description: 'No formal employment contract provided.',
    });
  } else {
    positiveIndicators.push('Formal bilateral employment agreement and appointment terms issued.');
    assessmentAnswers.push({
      question: 'Employment Contract Provided?',
      answer: 'Yes',
      status: 'Safe',
      note: 'Safe: Binding employment contract provided.',
    });
    factorBreakdown.push({
      factor: 'Contractual Transparency',
      score: 0,
      maxScore: 12,
      weight: 'Medium',
      status: 'Safe',
      description: 'Bilateral contract provided.',
    });
  }

  // 5. Salary Anomaly (Weight: Medium, 12 max points)
  if (features.typical_annual_salary > 0 && features.offered_annual_salary > features.typical_annual_salary * 2) {
    factorRiskTotal += 12;
    riskIndicators.push(`Offered salary ($${features.offered_annual_salary.toLocaleString()}) is more than double the typical benchmark ($${features.typical_annual_salary.toLocaleString()}), a frequent tactic to lure candidates.`);
    recommendedSteps.push('Benchmark compensation on Glassdoor, Levels.fyi, or AmbitionBox for typical market ranges.');
    assessmentAnswers.push({
      question: 'Salary Discrepancy',
      answer: `$${features.offered_annual_salary.toLocaleString()} vs $${features.typical_annual_salary.toLocaleString()} typical`,
      status: 'Warning',
      note: 'Unrealistically high compensation offered.',
    });
    factorBreakdown.push({
      factor: 'Compensation Discrepancy',
      score: 12,
      maxScore: 12,
      weight: 'Medium',
      status: 'Warning',
      description: 'Salary more than double market benchmark.',
    });
  } else {
    positiveIndicators.push(`Offered compensation ($${features.offered_annual_salary.toLocaleString()}) aligns reasonably with typical benchmark ($${features.typical_annual_salary.toLocaleString()}).`);
    assessmentAnswers.push({
      question: 'Salary Benchmark Alignment',
      answer: `$${features.offered_annual_salary.toLocaleString()}`,
      status: 'Safe',
      note: 'Safe: Salary aligned with standard industry ranges.',
    });
    factorBreakdown.push({
      factor: 'Compensation Discrepancy',
      score: 0,
      maxScore: 12,
      weight: 'Medium',
      status: 'Safe',
      description: 'Compensation aligns with market norms.',
    });
  }

  // 6. Company Website (Weight: Medium, 10 max points)
  if (features.company_website === 'No') {
    factorRiskTotal += 10;
    riskIndicators.push('Company lacks an active, professional domain website.');
    recommendedSteps.push('Check registrar creation date via WHOIS tools to inspect domain age.');
    assessmentAnswers.push({
      question: 'Company Website Available?',
      answer: 'No',
      status: 'Warning',
      note: 'Warning: Missing corporate website.',
    });
    factorBreakdown.push({
      factor: 'Corporate Domain Presence',
      score: 10,
      maxScore: 10,
      weight: 'Medium',
      status: 'Warning',
      description: 'No active corporate website.',
    });
  } else {
    positiveIndicators.push('Active corporate web domain established.');
    assessmentAnswers.push({
      question: 'Company Website Available?',
      answer: 'Yes',
      status: 'Safe',
      note: 'Safe: Active corporate web domain verified.',
    });
    factorBreakdown.push({
      factor: 'Corporate Domain Presence',
      score: 0,
      maxScore: 10,
      weight: 'Medium',
      status: 'Safe',
      description: 'Active corporate website verified.',
    });
  }

  // 7. Unverified items: Contact details & Registration
  if (features.contact_details_verified === 'Not Sure' || features.contact_details_verified === 'No') {
    unverifiedItems.push('Physical office location and switchboard numbers remain unverified.');
    recommendedSteps.push('Confirm corporate address via Google Maps and call official directory telephone numbers.');
    assessmentAnswers.push({
      question: 'Company Contact Details Verified?',
      answer: features.contact_details_verified,
      status: 'Unverified',
      note: 'Unverified: Physical contact credentials unconfirmed.',
    });
  } else {
    positiveIndicators.push('Physical office address and telephone details authenticated.');
  }

  if (features.company_registration_verified === 'Not Sure' || features.company_registration_verified === 'No') {
    unverifiedItems.push('Company corporate incorporation registry status has not been confirmed.');
    recommendedSteps.push('Check government registries (MCA / SEC / Companies House) to confirm legal incorporation.');
    assessmentAnswers.push({
      question: 'Company Registration Verified?',
      answer: features.company_registration_verified,
      status: 'Unverified',
      note: 'Unverified: Incorporation registry unconfirmed.',
    });
  } else {
    positiveIndicators.push('Company legal registration confirmed on public business registries.');
  }

  recommendedSteps.push('Search LinkedIn to verify recruiter identity and check mutual professional connections.');

  // Calculate Overall Risk Score (0 to 100)
  let overallRiskScore = 0;
  if (mlOutput && typeof mlOutput.overall_risk_score === 'number') {
    overallRiskScore = mlOutput.overall_risk_score;
  } else if (mlOutput && typeof mlOutput.risk_score === 'number') {
    overallRiskScore = Math.round(mlOutput.risk_score * 100);
  } else {
    overallRiskScore = Math.min(100, Math.round(factorRiskTotal));
  }

  if (features.payment_demanded === 'Yes' && overallRiskScore < 80) {
    overallRiskScore = 85;
  }

  overallRiskScore = Math.min(100, Math.max(0, overallRiskScore));
  const riskClassification = classifyRiskScore(overallRiskScore);

  return {
    overallRiskScore,
    riskClassification,
    riskIndicators,
    positiveIndicators,
    unverifiedItems,
    assessmentAnswers,
    factorBreakdown,
    recommendedSteps,
  };
};

/**
 * Analyze an internship opportunity
 */
const predictInternship = async (req, res, next) => {
  try {
    const features = req.body;

    // Call Python FastAPI ML Service
    const mlResponse = await mlClient.predictInternship(features);

    // Evaluate detailed risk analysis & risk factor breakdown
    const analysis = evaluateInternshipFactors(features, mlResponse);

    const prediction = await Prediction.create({
      userId: req.user._id,
      opportunityType: 'internship',
      submittedFeatures: features,
      predictedClass: mlResponse.predicted_class,
      riskCategory: analysis.riskClassification,
      riskScore: analysis.overallRiskScore,
      supportedModelOutput: {
        riskScore: analysis.overallRiskScore,
        confidenceScore: mlResponse.risk_score || null,
        riskIndicators: analysis.riskIndicators,
        positiveIndicators: analysis.positiveIndicators,
        unverifiedItems: analysis.unverifiedItems,
        assessmentAnswers: analysis.assessmentAnswers,
        factorBreakdown: analysis.factorBreakdown,
        recommendedSteps: analysis.recommendedSteps,
        explanation: mlResponse.explanation || 'Prediction evaluated using Kaggle dataset ensemble & risk indicators.',
        isDemonstrationMode: true,
      },
      modelVersion: mlResponse.model_version || 'v2.0-kaggle-integrated',
    });

    res.status(201).json({
      success: true,
      data: prediction,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Analyze a job offer
 */
const predictJobOffer = async (req, res, next) => {
  try {
    const features = req.body;

    // Call Python FastAPI ML Service
    const mlResponse = await mlClient.predictJobOffer(features);

    // Evaluate risk factors
    const analysis = evaluateJobOfferFactors(features, mlResponse);

    const prediction = await Prediction.create({
      userId: req.user._id,
      opportunityType: 'job_offer',
      submittedFeatures: features,
      predictedClass: mlResponse.predicted_class,
      riskCategory: analysis.riskClassification,
      riskScore: analysis.overallRiskScore,
      supportedModelOutput: {
        riskScore: analysis.overallRiskScore,
        confidenceScore: mlResponse.risk_score || null,
        riskIndicators: analysis.riskIndicators,
        positiveIndicators: analysis.positiveIndicators,
        unverifiedItems: analysis.unverifiedItems,
        assessmentAnswers: analysis.assessmentAnswers,
        factorBreakdown: analysis.factorBreakdown,
        recommendedSteps: analysis.recommendedSteps,
        explanation: mlResponse.explanation || 'Prediction evaluated using structured categorical & numeric indicators.',
        isDemonstrationMode: true,
      },
      modelVersion: mlResponse.model_version || 'v1.0-joboffer-scikit',
    });

    res.status(201).json({
      success: true,
      data: prediction,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get prediction history with filtering, searching, strictly bound to req.user._id
 */
const getHistory = async (req, res, next) => {
  try {
    const { opportunityType, riskCategory, search } = req.query;

    const query = { userId: req.user._id };

    if (opportunityType && ['internship', 'job_offer'].includes(opportunityType)) {
      query.opportunityType = opportunityType;
    }

    if (riskCategory) {
      if (riskCategory === 'Low Risk') {
        query.$or = [{ riskCategory: 'Low Risk' }, { riskCategory: 'Lower Indicated Risk' }, { riskScore: { $gte: 0, $lte: 29 } }];
      } else if (riskCategory === 'Moderate Risk') {
        query.$or = [{ riskCategory: 'Moderate Risk' }, { riskCategory: 'Needs Further Verification' }, { riskScore: { $gte: 30, $lte: 59 } }];
      } else if (riskCategory === 'High Risk') {
        query.$or = [{ riskCategory: 'High Risk' }, { riskScore: { $gte: 60, $lte: 79 } }];
      } else if (riskCategory === 'Very High Risk') {
        query.$or = [{ riskCategory: 'Very High Risk' }, { riskCategory: 'Potentially Suspicious' }, { riskScore: { $gte: 80, $lte: 100 } }];
      } else {
        query.riskCategory = riskCategory;
      }
    }

    let predictions = await Prediction.find(query).sort({ createdAt: -1 }).limit(100);

    // Search filter in memory or query if specified
    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      predictions = predictions.filter((p) => {
        const typeMatch = p.opportunityType.toLowerCase().includes(s);
        const riskMatch = p.riskCategory.toLowerCase().includes(s);
        const reasonMatch = p.supportedModelOutput?.riskIndicators?.some((r) => r.toLowerCase().includes(s));
        return typeMatch || riskMatch || reasonMatch;
      });
    }

    res.status(200).json({
      success: true,
      count: predictions.length,
      data: predictions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single prediction by ID ensuring ownership
 */
const getPredictionById = async (req, res, next) => {
  try {
    const prediction = await Prediction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        message: 'Prediction record not found or access unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      data: prediction,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a prediction record ensuring ownership
 */
const deletePrediction = async (req, res, next) => {
  try {
    const deleted = await Prediction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Prediction record not found or access unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Prediction record deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get personalized dashboard statistics for the authenticated user
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const totalCount = await Prediction.countDocuments({ userId });
    const internshipCount = await Prediction.countDocuments({ userId, opportunityType: 'internship' });
    const jobOfferCount = await Prediction.countDocuments({ userId, opportunityType: 'job_offer' });

    // Aggregate counts for the 4 standardized risk ranges:
    // Low Risk: 0-29
    // Moderate Risk: 30-59
    // High Risk: 60-79
    // Very High Risk: 80-100
    const lowRiskCount = await Prediction.countDocuments({
      userId,
      $or: [
        { riskCategory: 'Low Risk' },
        { riskCategory: 'Lower Indicated Risk' },
        { riskScore: { $gte: 0, $lte: 29 } },
      ],
    });

    const moderateRiskCount = await Prediction.countDocuments({
      userId,
      $or: [
        { riskCategory: 'Moderate Risk' },
        { riskCategory: 'Needs Further Verification' },
        { riskScore: { $gte: 30, $lte: 59 } },
      ],
    });

    const highRiskCount = await Prediction.countDocuments({
      userId,
      $or: [
        { riskCategory: 'High Risk' },
        { riskScore: { $gte: 60, $lte: 79 } },
      ],
    });

    const veryHighRiskCount = await Prediction.countDocuments({
      userId,
      $or: [
        { riskCategory: 'Very High Risk' },
        { riskCategory: 'Potentially Suspicious' },
        { riskScore: { $gte: 80, $lte: 100 } },
      ],
    });

    const recentPredictions = await Prediction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(6);

    const chartData = [
      { name: 'Low Risk (0–29)', count: lowRiskCount, fill: '#239B65' },
      { name: 'Moderate Risk (30–59)', count: moderateRiskCount, fill: '#E5A12A' },
      { name: 'High Risk (60–79)', count: highRiskCount, fill: '#E05A47' },
      { name: 'Very High Risk (80–100)', count: veryHighRiskCount, fill: '#D94B4B' },
    ];

    const typeBreakdown = [
      { name: 'Internships', count: internshipCount },
      { name: 'Job Offers', count: jobOfferCount },
    ];

    res.status(200).json({
      success: true,
      data: {
        totalCount,
        internshipCount,
        jobOfferCount,
        lowRiskCount,
        moderateRiskCount,
        highRiskCount,
        veryHighRiskCount,
        recentPredictions,
        chartData,
        typeBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  predictInternship,
  predictJobOffer,
  getHistory,
  getPredictionById,
  deletePrediction,
  getDashboardStats,
};
