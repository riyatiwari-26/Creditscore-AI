import os, json, hashlib, uuid
from datetime import datetime, timedelta
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from jose import jwt, JWTError
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from .database import Base, engine, get_db, SessionLocal, ensure_schema_migrations
from .models import User, BorrowerProfile, ConsentRecord, CreditAssessment, AuditLog, DocumentRecord
from .schemas import RegisterRequest, LoginRequest, ProfileRequest, ConsentRequest, EmiRequest
from .scoring import assess

SECRET = os.getenv("JWT_SECRET", "").strip()
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "").strip().lower()
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")
if not SECRET or not ADMIN_EMAIL or not ADMIN_PASSWORD.strip():
    raise RuntimeError("JWT_SECRET, ADMIN_EMAIL, and ADMIN_PASSWORD environment variables are required")
LEGACY_ADMIN_EMAIL = "admin@creditscore.ai"
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

Base.metadata.create_all(bind=engine)
ensure_schema_migrations()

@asynccontextmanager
async def lifespan(app: FastAPI):
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == ADMIN_EMAIL).first()
        if admin and admin.role != "admin":
            raise RuntimeError(f"ADMIN_EMAIL {ADMIN_EMAIL} is already assigned to a non-admin account")
        if not admin:
            legacy_admin = db.query(User).filter(
                User.email == LEGACY_ADMIN_EMAIL,
                User.role == "admin",
            ).first()
            if legacy_admin:
                legacy_admin.email = ADMIN_EMAIL
            else:
                db.add(User(full_name="Platform Admin", email=ADMIN_EMAIL, mobile="0000000000",
                            password_hash=pwd_context.hash(ADMIN_PASSWORD), role="admin"))
            db.commit()
    finally:
        db.close()
    yield

app = FastAPI(
    title="CreditScore-AI API",
    description="Alternative financial readiness educational prototype",
    lifespan=lifespan,
)
cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(CORSMiddleware, allow_origins=cors_origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
def health():
    return {"status": "ok", "service": "creditscore-ai-backend", "model_version": "heuristic-v1.0"}

@app.get("/")
def root():
    return {"name": "CreditScore-AI API", "health": "/health", "docs": "/docs"}

def current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET, algorithms=[ALGORITHM])
        user = db.query(User).filter(User.id == int(payload["sub"])).first()
        if not user: raise HTTPException(401, "User not found")
        return user
    except (JWTError, KeyError, ValueError):
        raise HTTPException(401, "Invalid or expired authentication")

def log(db, user_id, action, detail=""):
    db.add(AuditLog(user_id=user_id, action=action, detail=detail[:500]))

@app.post("/auth/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    if req.password != req.confirm_password: raise HTTPException(400, "Passwords do not match")
    if not req.consent: raise HTTPException(400, "Consent is required")
    email = str(req.email).strip().lower()
    if db.query(User).filter(User.email == email).first(): raise HTTPException(409, "Email already registered")
    user = User(full_name=req.full_name.strip(), email=email, mobile=req.mobile.strip(), password_hash=pwd_context.hash(req.password), role="borrower")
    db.add(user); db.commit(); db.refresh(user)
    log(db, user.id, "register", "Account created")
    db.commit()
    return {"message": "Registration successful", "id": user.id}

@app.post("/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == str(req.email).strip().lower()).first()
    if not user or not pwd_context.verify(req.password, user.password_hash): raise HTTPException(401, "Invalid email or password")
    token = jwt.encode({"sub": str(user.id), "role": user.role, "exp": datetime.utcnow()+timedelta(days=7)}, SECRET, algorithm=ALGORITHM)
    log(db, user.id, "login", "Successful login")
    db.commit()
    return {"access_token": token, "token_type": "bearer", "role": user.role}

@app.get("/users/me")
def me(user: User = Depends(current_user)):
    return {"id": user.id, "full_name": user.full_name, "email": user.email, "mobile": user.mobile, "role": user.role}

@app.post("/consent")
def consent(req: ConsentRequest, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not req.granted: raise HTTPException(400, "Consent must be granted")
    db.add(ConsentRecord(user_id=user.id, purpose=req.purpose, granted=True)); log(db, user.id, "consent", req.purpose); db.commit()
    return {"message": "Consent recorded"}

@app.post("/borrower/profile")
def save_profile(req: ProfileRequest, user: User = Depends(current_user), db: Session = Depends(get_db)):
    profile = user.profile or BorrowerProfile(user_id=user.id)
    for key, value in req.model_dump().items(): setattr(profile, key, value)
    db.add(profile); log(db, user.id, "profile_update", "Financial profile updated"); db.commit()
    return {"message": "Profile saved"}

@app.get("/borrower/profile")
def get_profile(user: User = Depends(current_user), db: Session = Depends(get_db)):
    p = user.profile
    if not p: return {}
    return {k:getattr(p,k) for k in ["monthly_income","employment_type","employment_duration","income_stability","monthly_expenses","monthly_savings","existing_loan","existing_emi","other_obligations","emergency_savings","income_consistency","repayment_history","requested_loan_amount","requested_tenure_years","requested_interest_rate"]}

@app.post("/borrower/documents")
async def upload_document(
    document_type: str = Form(...),
    file: UploadFile = File(...),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    allowed_types = {"income_proof", "expense_statement", "obligation_statement", "identity_document", "bank_statement", "savings_proof"}
    if document_type not in allowed_types:
        raise HTTPException(400, "Invalid document type")
    content_type = file.content_type or ""
    if content_type not in {"application/pdf", "image/jpeg", "image/png"}:
        raise HTTPException(400, "Only PDF, JPG, and PNG documents are accepted")
    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(400, "Document size must be 10 MB or less")

    uploads_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
    os.makedirs(uploads_dir, exist_ok=True)
    extension = os.path.splitext(file.filename or "")[1].lower() or ".bin"
    stored_name = f"{user.id}_{uuid.uuid4().hex}{extension}"
    with open(os.path.join(uploads_dir, stored_name), "wb") as stored_file:
        stored_file.write(content)

    record = DocumentRecord(
        user_id=user.id,
        document_type=document_type,
        original_name=(file.filename or "document")[:255],
        stored_name=stored_name,
        content_type=content_type,
        file_size=len(content),
        file_hash=hashlib.sha256(content).hexdigest(),
    )
    db.add(record)
    log(db, user.id, "document_upload", f"{document_type}: {record.original_name}")
    db.commit()
    db.refresh(record)
    return {"id": record.id, "document_type": record.document_type, "file_name": record.original_name, "uploaded_at": record.uploaded_at.isoformat()}

@app.get("/borrower/documents")
def list_documents(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(DocumentRecord).filter(DocumentRecord.user_id == user.id).order_by(DocumentRecord.uploaded_at.desc()).all()
    return [{"id": r.id, "document_type": r.document_type, "file_name": r.original_name, "uploaded_at": r.uploaded_at.isoformat()} for r in rows]

@app.post("/assessment/score")
def score(req: ProfileRequest, user: User = Depends(current_user), db: Session = Depends(get_db)):
    consent = db.query(ConsentRecord).filter(ConsentRecord.user_id == user.id, ConsentRecord.granted == True).order_by(ConsentRecord.timestamp.desc()).first()
    if not consent: raise HTTPException(400, "Informed consent is required")
    result = assess(req.model_dump())
    row = CreditAssessment(user_id=user.id, score=result["score"], category=result["category"], risk=result["risk"], monthly_income=req.monthly_income, monthly_expenses=req.monthly_expenses, monthly_savings=req.monthly_savings, existing_emi=req.existing_emi, positive_factors=json.dumps(result["positive_factors"]), improvement_factors=json.dumps(result["improvement_factors"]), loan_decision=result["loan_decision"], loan_decision_reason=result["loan_decision_reason"], estimated_requested_emi=result["estimated_requested_emi"])
    db.add(row); log(db, user.id, "assessment", f"Score {result['score']}"); db.commit(); db.refresh(row)
    return {**result, "id": row.id, "monthly_income": req.monthly_income,
            "monthly_expenses": req.monthly_expenses, "monthly_savings": req.monthly_savings,
            "existing_emi": req.existing_emi, "created_at": row.created_at.isoformat()}

@app.get("/assessment/history")
def history(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(CreditAssessment).filter(CreditAssessment.user_id == user.id).order_by(CreditAssessment.created_at.desc()).all()
    return [{"id":r.id,"score":r.score,"category":r.category,"risk":r.risk,"monthly_income":r.monthly_income,"monthly_expenses":r.monthly_expenses,"monthly_savings":r.monthly_savings,"existing_emi":r.existing_emi,"positive_factors":json.loads(r.positive_factors or "[]"),"improvement_factors":json.loads(r.improvement_factors or "[]"),"loan_decision":r.loan_decision,"loan_decision_reason":r.loan_decision_reason,"estimated_requested_emi":r.estimated_requested_emi,"created_at":r.created_at.isoformat()} for r in rows]

@app.get("/assessment/{assessment_id}")
def assessment_detail(assessment_id:int, user:User=Depends(current_user), db:Session=Depends(get_db)):
    r=db.query(CreditAssessment).filter(CreditAssessment.id==assessment_id, CreditAssessment.user_id==user.id).first()
    if not r: raise HTTPException(404,"Assessment not found")
    return {"id":r.id,"score":r.score,"category":r.category,"risk":r.risk,"monthly_income":r.monthly_income,"monthly_expenses":r.monthly_expenses,"monthly_savings":r.monthly_savings,"existing_emi":r.existing_emi,"positive_factors":json.loads(r.positive_factors or "[]"),"improvement_factors":json.loads(r.improvement_factors or "[]"),"loan_decision":r.loan_decision,"loan_decision_reason":r.loan_decision_reason,"estimated_requested_emi":r.estimated_requested_emi,"created_at":r.created_at.isoformat()}

@app.post("/calculator/emi")
def emi(req: EmiRequest):
    r=req.annual_rate/1200;n=int(req.tenure_years*12)
    monthly=req.loan_amount*r*((1+r)**n)/(((1+r)**n)-1) if r else req.loan_amount/n
    total=monthly*n
    return {"monthly_emi":round(monthly,2),"total_interest":round(total-req.loan_amount,2),"total_repayment":round(total,2)}

@app.get("/recommendations")
def recommendations(user: User=Depends(current_user), db:Session=Depends(get_db)):
    p=user.profile
    if not p: return ["Complete your financial profile","Provide informed consent","Review your profile details"]
    items=[]
    if p.monthly_savings/p.monthly_income < .1 if p.monthly_income else True: items.append("Maintain regular savings of at least 10% of income")
    if p.existing_emi/p.monthly_income > .3 if p.monthly_income else True: items.append("Keep EMI obligations manageable")
    if p.emergency_savings<p.monthly_income*3: items.append("Build an emergency fund covering 3–6 months")
    items += ["Pay existing obligations on time","Maintain consistent income records","Avoid unnecessary debt"]
    return items

@app.get("/admin/dashboard")
def admin_dashboard(user: User=Depends(current_user), db:Session=Depends(get_db)):
    if user.role!="admin": raise HTTPException(403,"Administrator access required")
    users=db.query(User).count(); assessments=db.query(CreditAssessment).all()
    avg=round(sum(r.score for r in assessments)/len(assessments),1) if assessments else 0
    return {"registered_users":users,"total_assessments":len(assessments),"average_score":avg,"model_version":"heuristic-v1.0","environment":"local prototype"}
