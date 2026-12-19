from pydantic import BaseModel, Field
from typing import Literal, Optional, List

YesNo = Literal['Yes', 'No']
YesNoNotSure = Literal['Yes', 'No', 'Not Sure']

class InternshipFeatures(BaseModel):
    company_website: YesNo = Field(..., description="Is official company website available?")
    official_email: YesNo = Field(..., description="Was communication from official corporate email domain?")
    interview_conducted: YesNo = Field(..., description="Was an interview conducted before the offer?")
    offer_letter_provided: YesNo = Field(..., description="Was an official offer letter issued?")
    fee_demanded: YesNo = Field(..., description="Was any training or registration fee demanded?")
    stipend_offered: YesNo = Field(..., description="Is stipend offered?")
    monthly_stipend_amount: float = Field(..., ge=0, le=500000, description="Monthly stipend amount in currency")
    duration_months: int = Field(..., ge=1, le=36, description="Internship duration in months")
    contact_details_verified: YesNoNotSure = Field(..., description="Were office contact details verified?")
    
    # Extended Kaggle-compatible optional attributes
    title: Optional[str] = Field(None, description="Internship / role title")
    company_name: Optional[str] = Field(None, description="Company / organization name")
    contract_type: Optional[str] = Field(None, description="Contract or agreement type")
    experience_letter_terms: Optional[str] = Field(None, description="Experience letter terms")
    package_benefits_detail: Optional[str] = Field(None, description="Benefits / compensation detail")
    contract_withholding_clause: Optional[int] = Field(None, ge=0, le=1, description="Withholding clause flag (1 or 0)")

class KaggleFeatures(BaseModel):
    title: str = Field(..., description="Job or internship position title")
    company_name: str = Field(..., description="Organization or employer name")
    contract_type: str = Field(..., description="Contract or agreement type")
    experience_letter_terms: str = Field(..., description="Terms regarding the experience or completion certificate")
    package_benefits_detail: str = Field(..., description="Package, stipend, salary, or benefits description")
    contract_withholding_clause: int = Field(..., ge=0, le=1, description="Withholding or penalty clause (1 or 0)")
    has_official_email: int = Field(..., ge=0, le=1, description="Official company domain email used (1 or 0)")

class JobOfferFeatures(BaseModel):
    company_website: YesNo = Field(..., description="Is company website available?")
    official_email: YesNo = Field(..., description="Was an official company email used?")
    company_registration_verified: YesNoNotSure = Field(..., description="Was company registration verified?")
    interview_conducted: YesNo = Field(..., description="Was an interview conducted?")
    official_offer_letter: YesNo = Field(..., description="Was official offer letter provided?")
    payment_demanded: YesNo = Field(..., description="Was payment demanded before joining?")
    background_verification: YesNoNotSure = Field(..., description="Was background verification conducted?")
    experience_required: YesNo = Field(..., description="Was relevant work experience required?")
    offered_annual_salary: float = Field(..., ge=0, description="Offered annual salary")
    typical_annual_salary: float = Field(..., ge=0, description="Typical benchmark salary for this role")
    contact_details_verified: YesNoNotSure = Field(..., description="Were company contact details verified?")
    employment_contract: YesNo = Field(..., description="Was an employment contract provided?")

class FactorContribution(BaseModel):
    factor: str
    risk_points: float
    weight: str
    status: str
    description: str

class PredictionResponse(BaseModel):
    opportunity_type: str
    predicted_class: int  # 0: Lower Risk, 1: Suspicious / Needs Verification
    risk_score: Optional[float] = None
    overall_risk_score: Optional[int] = None
    risk_level: str
    model_version: str
    is_demonstration_mode: bool
    explanation: str
    factor_contributions: Optional[List[FactorContribution]] = None

