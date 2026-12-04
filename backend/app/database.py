import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy import text

def normalize_database_url(url):
    for scheme in ("postgres://", "postgresql://"):
        if url.startswith(scheme):
            return "postgresql+psycopg://" + url[len(scheme):]
    return url

DATABASE_URL = normalize_database_url(os.getenv("DATABASE_URL", "sqlite:///./creditscore.db"))
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def ensure_schema_migrations():
    if not DATABASE_URL.startswith("sqlite"):
        return
    with engine.begin() as connection:
        profile_columns = {row[1] for row in connection.execute(text("PRAGMA table_info(borrower_profiles)"))}
        migrations = {
            "requested_loan_amount": "ALTER TABLE borrower_profiles ADD COLUMN requested_loan_amount FLOAT DEFAULT 0",
            "requested_tenure_years": "ALTER TABLE borrower_profiles ADD COLUMN requested_tenure_years FLOAT DEFAULT 0",
            "requested_interest_rate": "ALTER TABLE borrower_profiles ADD COLUMN requested_interest_rate FLOAT DEFAULT 0",
        }
        for column, sql in migrations.items():
            if column not in profile_columns:
                connection.execute(text(sql))

        assessment_columns = {row[1] for row in connection.execute(text("PRAGMA table_info(credit_assessments)"))}
        assessment_migrations = {
            "loan_decision": "ALTER TABLE credit_assessments ADD COLUMN loan_decision VARCHAR",
            "loan_decision_reason": "ALTER TABLE credit_assessments ADD COLUMN loan_decision_reason VARCHAR",
            "estimated_requested_emi": "ALTER TABLE credit_assessments ADD COLUMN estimated_requested_emi FLOAT DEFAULT 0",
        }
        for column, sql in assessment_migrations.items():
            if column not in assessment_columns:
                connection.execute(text(sql))

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
