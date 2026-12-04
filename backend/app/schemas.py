from pydantic import BaseModel, EmailStr, Field
from typing import Optional

class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    mobile: str = Field(min_length=8, max_length=15)
    password: str = Field(min_length=8, max_length=128)
    confirm_password: str
    consent: bool

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class ProfileRequest(BaseModel):
    monthly_income: float = Field(ge=0)
    employment_type: str
    employment_duration: float = Field(ge=0)
    income_stability: str
    monthly_expenses: float = Field(ge=0)
    monthly_savings: float = Field(ge=0)
    existing_loan: float = Field(ge=0)
    existing_emi: float = Field(ge=0)
    other_obligations: float = Field(ge=0)
    emergency_savings: float = Field(ge=0)
    income_consistency: str
    repayment_history: str
    requested_loan_amount: float = Field(default=0, ge=0)
    requested_tenure_years: float = Field(default=0, ge=0)
    requested_interest_rate: float = Field(default=0, ge=0)

class ConsentRequest(BaseModel):
    purpose: str = Field(min_length=2, max_length=200)
    granted: bool

class EmiRequest(BaseModel):
    loan_amount: float = Field(gt=0)
    annual_rate: float = Field(ge=0)
    tenure_years: float = Field(gt=0)
