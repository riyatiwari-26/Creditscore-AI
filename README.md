# CreditScore-AI

CreditScore-AI is an advanced academic fintech prototype for estimating alternative financial readiness without relying on traditional CIBIL/credit-bureau history.

> This is an educational estimate, not an official credit score or loan approval.

## Features

- React/Vite responsive frontend
- Hindi and English interface with persistent language selection
- Registration, login, JWT authentication and role-based admin access
- Financial profile, consent, assessment history and PDF report
- FastAPI REST backend with SQLAlchemy
- SQLite default database (PostgreSQL-compatible via `DATABASE_URL`)
- 0–1000 explainable prototype assessment
- EMI calculator
- Browser speech recognition and speech synthesis assistant
- Synthetic dataset and optional Random Forest training script

## Run locally

### Frontend

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`.

### Backend

```powershell
cd backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open API docs at `http://localhost:8000/docs`.

The default demo admin is:

- Email: `amitkumar@gmail.com`
- Password: `Admin@123`

These credentials are for local demos only. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before startup to change them. Set `JWT_SECRET` and `DATABASE_URL` in the environment for non-demo use. Never use the demo password on an internet-accessible deployment.

## Deploy a demo on Render

The root `render.yaml` configures the frontend, FastAPI backend, and PostgreSQL database for a free Render demo. Push the file to GitHub, then create a Blueprint in the Render Dashboard from this repository. During setup, enter a private admin email and a strong, unique admin password; Render generates the JWT secret.

Free Render resources are for testing, not production: the free PostgreSQL database expires after 30 days, and files stored on the backend's local filesystem (including uploaded documents) can be lost when the service restarts, spins down, or redeploys. Use synthetic/test data only; do not upload real financial or identity documents. A production deployment needs persistent database and document storage, plus a security and privacy review.

## ML prototype

```powershell
cd backend\ml
py generate_synthetic_data.py
py train_model.py
```

The current runtime assessment is a transparent documented heuristic (`heuristic-v1.0`) for dependable prototype behavior. The optional script demonstrates a Random Forest on synthetic data. Accuracy metrics are reported only after actual evaluation and must not be presented as real-world credit-bureau performance.

## Tests

```powershell
cd backend
pytest
cd ..\frontend
npm.cmd run build
```

## Prototype boundaries

- The score is not a CIBIL score and does not guarantee lending approval.
- No protected characteristics are used for scoring.
- Missing credit history does not reduce the score.
- Voice features use browser APIs; no external AI key or service is required.
- Real lending, identity verification and regulatory compliance require a separately governed implementation.
