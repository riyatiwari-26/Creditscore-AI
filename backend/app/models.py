from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    mobile = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="borrower")
    created_at = Column(DateTime, default=datetime.utcnow)
    profile = relationship("BorrowerProfile", back_populates="user", uselist=False)
    assessments = relationship("CreditAssessment", back_populates="user")

class BorrowerProfile(Base):
    __tablename__ = "borrower_profiles"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    monthly_income = Column(Float, default=0)
    employment_type = Column(String)
    employment_duration = Column(Float, default=0)
    income_stability = Column(String)
    monthly_expenses = Column(Float, default=0)
    monthly_savings = Column(Float, default=0)
    existing_loan = Column(Float, default=0)
    existing_emi = Column(Float, default=0)
    other_obligations = Column(Float, default=0)
    emergency_savings = Column(Float, default=0)
    income_consistency = Column(String)
    repayment_history = Column(String)
    requested_loan_amount = Column(Float, default=0)
    requested_tenure_years = Column(Float, default=0)
    requested_interest_rate = Column(Float, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    user = relationship("User", back_populates="profile")

class ConsentRecord(Base):
    __tablename__ = "consent_records"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    purpose = Column(String)
    granted = Column(Boolean)
    timestamp = Column(DateTime, default=datetime.utcnow)

class CreditAssessment(Base):
    __tablename__ = "credit_assessments"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    score = Column(Integer)
    category = Column(String)
    risk = Column(String)
    monthly_income = Column(Float)
    monthly_expenses = Column(Float)
    monthly_savings = Column(Float)
    existing_emi = Column(Float)
    positive_factors = Column(Text)
    improvement_factors = Column(Text)
    loan_decision = Column(String)
    loan_decision_reason = Column(String)
    estimated_requested_emi = Column(Float, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    user = relationship("User", back_populates="assessments")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String)
    detail = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)

class DocumentRecord(Base):
    __tablename__ = "document_records"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    document_type = Column(String, nullable=False)
    original_name = Column(String, nullable=False)
    stored_name = Column(String, nullable=False)
    content_type = Column(String)
    file_size = Column(Integer)
    file_hash = Column(String)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
