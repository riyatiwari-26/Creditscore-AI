<p align="center">
  <img src="./docs/assets/creditscore-banner.svg" alt="CreditScore-AI - a clearer view of financial readiness" width="100%" />
</p>

<p align="center">
  Understand your finances, see your strengths, and find your next step.
</p>

<p align="center">
  <a href="https://creditscore-ai-frontend.onrender.com"><strong>Open the live website</strong></a>
  &nbsp; | &nbsp;
  <a href="#how-it-works">See how it works</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Focus-Financial%20readiness-9a82ff?style=flat-square" alt="Financial readiness" />
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20Vite-67b7ff?style=flat-square&logo=react&logoColor=white" alt="React and Vite" />
  <img src="https://img.shields.io/badge/Backend-FastAPI-55d6a5?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Language-Hindi%20%2B%20English-b8a7ff?style=flat-square" alt="Hindi and English" />
</p>

<p align="center">
  <a href="#overview">Overview</a> &bull;
  <a href="#features">Features</a> &bull;
  <a href="#how-it-works">How it works</a> &bull;
  <a href="#architecture">Architecture</a> &bull;
  <a href="#run-locally">Run locally</a> &bull;
  <a href="#deployment">Deployment</a>
</p>

> **Important:** This readiness estimate is for information only. It is not an official credit score, loan offer, or lending decision. Do not use real financial or identity documents with the free demo deployment.

## Overview

CreditScore-AI brings income, savings, spending, employment, and obligations into one clear financial-readiness view. Get a transparent **0-1000 estimate**, understand the factors behind it, and explore practical ways to plan your next steps.

## Features

| Explore | What you can do |
| --- | --- |
| **Personal financial profile** | Record income, employment, expenses, savings, existing EMIs, obligations, and requested-loan details. |
| **Explainable readiness report** | Review your 0-1000 estimate, category, repayment-risk indicator, positive factors, and areas to improve. |
| **Loan planning tools** | Explore indicative loan-readiness information and estimate monthly EMI, interest, and total repayment. |
| **Dashboard and history** | Revisit saved assessments and see your latest profile summary. |
| **Downloadable report** | Save a PDF summary of your assessment. |
| **Hindi and English** | Switch the interface language to follow the experience in either language. |
| **Account-based access** | Sign in to your borrower dashboard; a separate role-protected admin view shows platform summaries. |
| **Optional supporting documents** | Attach PDF, JPG, or PNG files to a profile. On the free demo, use test files only: uploaded files may be lost. |

## How it works

| Step | Your journey |
| --- | --- |
| **01 - Create your account** | Register, sign in, and review the consent requested for a financial assessment. |
| **02 - Build your profile** | Add income, employment, monthly spending, savings, current obligations, and optional loan details. |
| **03 - Understand your estimate** | Generate a readiness estimate with a clear category, repayment-risk indicator, positive factors, and improvement areas. |
| **04 - Plan and revisit** | Try the EMI calculator, review assessment history, and download a PDF summary. |

### Clear about the score

The live assessment uses a documented, rules-based heuristic (`heuristic-v1.0`) so its factors can be explained. Traditional credit-bureau history is not required, and missing history is not treated as negative evidence. Optional Random Forest scripts are a separate experiment using synthetic data; they do not produce the live estimate.

## Architecture

```mermaid
flowchart LR
    U[Browser] --> F[React + Vite]
    F -->|JSON API + JWT| A[FastAPI]
    A --> S[Transparent scoring heuristic]
    A --> D[SQLAlchemy]
    D --> DB[(SQLite / PostgreSQL)]
    F --> PDF[PDF report]
```

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Recharts |
| Backend | FastAPI, SQLAlchemy, Pydantic, JWT |
| Data | SQLite locally; PostgreSQL-compatible via `DATABASE_URL` |
| Reports and scoring | jsPDF, explainable heuristic, optional synthetic-data ML scripts |

## Run locally

### 1. Start the backend

In PowerShell:

```powershell
cd backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:JWT_SECRET = [guid]::NewGuid().ToString()
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "choose-a-strong-local-password"
uvicorn app.main:app --reload
```

The API and interactive docs are available at `http://localhost:8000` and `http://localhost:8000/docs`.

### 2. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`. The backend requires `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`; it will not start if they are missing.

## Deployment

[`render.yaml`](./render.yaml) defines a Render Blueprint for the frontend, API, and PostgreSQL database. Connect this repository in Render and provide a private admin email and a unique password in the Blueprint setup; the JWT secret is generated by Render.

The free Render plan is for previews and testing, not production. Its PostgreSQL database expires after 30 days, and files on the free backend filesystem (including uploaded documents) can be lost when the service restarts, spins down, or redeploys. Use synthetic/test data only. A production deployment needs persistent database and document storage, plus a security and privacy review.

## Tests

```powershell
cd backend
py -m pytest
cd ..\frontend
npm.cmd run build
```

## Helpful to know

- The estimate is not an official credit score, loan offer, or lending decision, and it does not guarantee approval.
- Protected characteristics are not used for scoring; missing credit history does not reduce the estimate.
- Real lending, identity verification, and regulatory compliance require a separately governed implementation.

---

<p align="center">
  Clear financial insights to help you plan your next step.
</p>
