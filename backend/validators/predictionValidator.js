/**
 * Server-side validation for Internship and Job Offer feature fields.
 * Validates only structured categorical and numeric data (Strictly no NLP / freeform descriptions).
 */

const YES_NO = ['Yes', 'No'];
const YES_NO_NOT_SURE = ['Yes', 'No', 'Not Sure'];

const validateInternshipInput = (req, res, next) => {
  const data = req.body;
  const errors = [];

  if (!YES_NO.includes(data.company_website)) {
    errors.push('Company website must be "Yes" or "No".');
  }
  if (!YES_NO.includes(data.official_email)) {
    errors.push('Official company email must be "Yes" or "No".');
  }
  if (!YES_NO.includes(data.interview_conducted)) {
    errors.push('Interview conducted must be "Yes" or "No".');
  }
  if (!YES_NO.includes(data.offer_letter_provided)) {
    errors.push('Offer letter provided must be "Yes" or "No".');
  }
  if (!YES_NO.includes(data.fee_demanded)) {
    errors.push('Registration or training fee demanded must be "Yes" or "No".');
  }
  if (!YES_NO.includes(data.stipend_offered)) {
    errors.push('Stipend offered must be "Yes" or "No".');
  }

  const stipend = Number(data.monthly_stipend_amount);
  if (isNaN(stipend) || stipend < 0 || stipend > 500000) {
    errors.push('Monthly stipend amount must be a number between 0 and 500,000.');
  }

  const duration = Number(data.duration_months);
  if (isNaN(duration) || duration < 1 || duration > 36) {
    errors.push('Internship duration must be between 1 and 36 months.');
  }

  if (!YES_NO_NOT_SURE.includes(data.contact_details_verified)) {
    errors.push('Contact details verified must be "Yes", "No", or "Not Sure".');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  // Format cleaned numeric fields
  req.body.monthly_stipend_amount = stipend;
  req.body.duration_months = duration;
  if (data.contract_withholding_clause !== undefined && data.contract_withholding_clause !== null) {
    req.body.contract_withholding_clause = Number(data.contract_withholding_clause) ? 1 : 0;
  }

  next();
};

const validateJobOfferInput = (req, res, next) => {
  const data = req.body;
  const errors = [];

  if (!YES_NO.includes(data.company_website)) {
    errors.push('Company website must be "Yes" or "No".');
  }
  if (!YES_NO.includes(data.official_email)) {
    errors.push('Official company email must be "Yes" or "No".');
  }
  if (!YES_NO_NOT_SURE.includes(data.company_registration_verified)) {
    errors.push('Company registration verified must be "Yes", "No", or "Not Sure".');
  }
  if (!YES_NO.includes(data.interview_conducted)) {
    errors.push('Interview conducted must be "Yes" or "No".');
  }
  if (!YES_NO.includes(data.official_offer_letter)) {
    errors.push('Official offer letter provided must be "Yes" or "No".');
  }
  if (!YES_NO.includes(data.payment_demanded)) {
    errors.push('Payment demanded before joining must be "Yes" or "No".');
  }
  if (!YES_NO_NOT_SURE.includes(data.background_verification)) {
    errors.push('Background verification must be "Yes", "No", or "Not Sure".');
  }
  if (!YES_NO.includes(data.experience_required)) {
    errors.push('Work experience required must be "Yes" or "No".');
  }

  const offeredSalary = Number(data.offered_annual_salary);
  if (isNaN(offeredSalary) || offeredSalary < 0 || offeredSalary > 100000000) {
    errors.push('Offered annual salary must be a valid non-negative number.');
  }

  const typicalSalary = Number(data.typical_annual_salary);
  if (isNaN(typicalSalary) || typicalSalary < 0 || typicalSalary > 100000000) {
    errors.push('Estimated typical salary must be a valid non-negative number.');
  }

  if (!YES_NO_NOT_SURE.includes(data.contact_details_verified)) {
    errors.push('Contact details verified must be "Yes", "No", or "Not Sure".');
  }
  if (!YES_NO.includes(data.employment_contract)) {
    errors.push('Employment contract provided must be "Yes" or "No".');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  req.body.offered_annual_salary = offeredSalary;
  req.body.typical_annual_salary = typicalSalary;

  next();
};

module.exports = {
  validateInternshipInput,
  validateJobOfferInput,
};
