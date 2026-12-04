import os
from fastapi.testclient import TestClient
from uuid import uuid4

TEST_ADMIN_EMAIL = "admin@example.com"
TEST_ADMIN_PASSWORD = "TestOnly-Admin-Password-123!"
os.environ["JWT_SECRET"] = "test-only-jwt-secret"
os.environ["ADMIN_EMAIL"] = TEST_ADMIN_EMAIL
os.environ["ADMIN_PASSWORD"] = TEST_ADMIN_PASSWORD

from app.main import app
from app.database import normalize_database_url

client=TestClient(app)

def test_normalize_database_url():
    assert normalize_database_url("postgres://user:pass@host/db") == "postgresql+psycopg://user:pass@host/db"
    assert normalize_database_url("postgresql://user:pass@host/db") == "postgresql+psycopg://user:pass@host/db"
    assert normalize_database_url("sqlite:///./creditscore.db") == "sqlite:///./creditscore.db"

def test_home_api_docs():
    r=client.get("/openapi.json")
    assert r.status_code==200

def test_registration_validation():
    r=client.post("/auth/register",json={"full_name":"A","email":"bad","mobile":"1","password":"123","confirm_password":"123","consent":True})
    assert r.status_code==422

def test_health_and_root():
    assert client.get("/health").status_code == 200
    assert client.get("/").status_code == 200

def test_borrower_full_flow():
    email = f"user-{uuid4().hex}@example.com"
    registration = client.post("/auth/register", json={
        "full_name": "Test Borrower",
        "email": email,
        "mobile": "9876543210",
        "password": "StrongPass123",
        "confirm_password": "StrongPass123",
        "consent": True,
    })
    assert registration.status_code == 200

    login = client.post("/auth/login", json={"email": email, "password": "StrongPass123"})
    assert login.status_code == 200
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    profile = {
        "monthly_income": 60000,
        "employment_type": "Salaried",
        "employment_duration": 36,
        "income_stability": "Stable",
        "monthly_expenses": 22000,
        "monthly_savings": 12000,
        "existing_loan": 500000,
        "existing_emi": 8000,
        "other_obligations": 2000,
        "emergency_savings": 180000,
        "income_consistency": "Consistent",
        "repayment_history": "Good",
    }

    assert client.post("/consent", headers=headers, json={"purpose": "alternative_credit_assessment", "granted": True}).status_code == 200
    assert client.post("/borrower/profile", headers=headers, json=profile).status_code == 200

    saved_profile = client.get("/borrower/profile", headers=headers)
    assert saved_profile.status_code == 200
    assert saved_profile.json()["monthly_income"] == 60000

    assessment = client.post("/assessment/score", headers=headers, json=profile)
    assert assessment.status_code == 200
    assert 0 <= assessment.json()["score"] <= 1000

    history = client.get("/assessment/history", headers=headers)
    assert history.status_code == 200
    assert history.json()

    detail = client.get(f"/assessment/{assessment.json()['id']}", headers=headers)
    assert detail.status_code == 200
    assert "positive_factors" in detail.json()

    recommendations = client.get("/recommendations", headers=headers)
    assert recommendations.status_code == 200

def test_document_upload_and_loan_readiness():
    email = f"loan-{uuid4().hex}@example.com"
    assert client.post("/auth/register", json={
        "full_name": "Loan Applicant",
        "email": email,
        "mobile": "9876543211",
        "password": "StrongPass123",
        "confirm_password": "StrongPass123",
        "consent": True,
    }).status_code == 200
    login = client.post("/auth/login", json={"email": email, "password": "StrongPass123"})
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

    uploaded = client.post(
        "/borrower/documents",
        headers=headers,
        data={"document_type": "income_proof"},
        files={"file": ("income.pdf", b"%PDF-1.4 test", "application/pdf")},
    )
    assert uploaded.status_code == 200
    assert uploaded.json()["document_type"] == "income_proof"
    assert client.get("/borrower/documents", headers=headers).json()

    profile = {
        "monthly_income": 80000,
        "employment_type": "Salaried",
        "employment_duration": 48,
        "income_stability": "Stable",
        "monthly_expenses": 25000,
        "monthly_savings": 18000,
        "existing_loan": 400000,
        "existing_emi": 10000,
        "other_obligations": 3000,
        "emergency_savings": 240000,
        "income_consistency": "Consistent",
        "repayment_history": "Good",
        "requested_loan_amount": 300000,
        "requested_tenure_years": 5,
        "requested_interest_rate": 10,
    }
    client.post("/consent", headers=headers, json={"purpose": "loan_readiness_assessment", "granted": True})
    assessment = client.post("/assessment/score", headers=headers, json=profile)
    assert assessment.status_code == 200
    assert assessment.json()["loan_decision"] in {"Likely eligible", "Needs review", "Low readiness"}
    assert assessment.json()["estimated_requested_emi"] > 0

def test_admin_dashboard_requires_admin():
    with TestClient(app) as started_client:
        login = started_client.post("/auth/login", json={"email": TEST_ADMIN_EMAIL, "password": TEST_ADMIN_PASSWORD})
        assert login.status_code == 200
        token = login.json()["access_token"]
        dashboard = started_client.get("/admin/dashboard", headers={"Authorization": f"Bearer {token}"})
        assert dashboard.status_code == 200
        assert dashboard.json()["model_version"] == "heuristic-v1.0"
