import os
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from sqlalchemy import inspect, text
from pydantic import BaseModel
from typing import Optional
from datetime import date

from database import engine, Base, SessionLocal
from dotenv import load_dotenv

load_dotenv()
import models
import auth

app = FastAPI(
    title="Smart Job Application Tracker",
    description="Manage and track your job applications",
    version="1.0.0"
)

app.include_router(auth.router)

frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables
Base.metadata.create_all(bind=engine)
# Add interview_date column to existing database if missing
columns = [column["name"] for column in inspect(engine).get_columns("job_applications")]

if "interview_date" not in columns:
    with engine.begin() as connection:
        connection.execute(
            text("ALTER TABLE job_applications ADD COLUMN interview_date DATE")
        )

# Add user_id column if missing
columns = [
    column["name"]
    for column in inspect(engine).get_columns("job_applications")
]

if "user_id" not in columns:
    with engine.begin() as connection:
        connection.execute(
            text(
                "ALTER TABLE job_applications "
                "ADD COLUMN user_id INTEGER REFERENCES users(id)"
            )
        )
# Add password reset columns to existing users table if missing
user_columns = [
    column["name"]
    for column in inspect(engine).get_columns("users")
]

if "reset_token_hash" not in user_columns:
    with engine.begin() as connection:
        connection.execute(
            text("ALTER TABLE users ADD COLUMN reset_token_hash VARCHAR(64)")
        )

if "reset_token_expires_at" not in user_columns:
    with engine.begin() as connection:
        connection.execute(
            text("ALTER TABLE users ADD COLUMN reset_token_expires_at DATETIME")
        )
        
# Database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Request data validation
class JobCreate(BaseModel):
    company_name: str
    job_role: str
    location: Optional[str] = None
    status: str = "Applied"
    interview_date: Optional[date] = None

class JobUpdate(BaseModel):
    company_name: str
    job_role: str
    location: Optional[str] = None
    status: str
    interview_date: Optional[date] = None
# Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to Smart Job Application Tracker!"
    }


# Health API
@app.get("/health")
def health_check():
    return {"status": "healthy"}


# CREATE API

# CREATE API
@app.post("/applications")
def create_application(
    job: JobCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    new_job = models.JobApplication(
        company_name=job.company_name,
        job_role=job.job_role,
        location=job.location,
        status=job.status,
        interview_date=job.interview_date,
        user_id=current_user.id
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    return {
        "message": "Job application added successfully!",
        "application_id": new_job.id,
        "company_name": new_job.company_name,
        "job_role": new_job.job_role,
        "status": new_job.status
    }

    new_job = models.JobApplication(
        company_name=job.company_name,
        job_role=job.job_role,
        location=job.location,
        status=job.status,
        interview_date=job.interview_date
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    return {
        "message": "Job application added successfully!",
        "application_id": new_job.id,
        "company_name": new_job.company_name,
        "job_role": new_job.job_role,
        "status": new_job.status
    }
# READ API - Get all job applications

# READ API
@app.get("/applications")
def get_applications(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    applications = db.query(models.JobApplication).filter(
        models.JobApplication.user_id == current_user.id
    ).all()

    return applications


# UPDATE API
@app.put("/applications/{application_id}")
def update_application(
    application_id: int,
    job: JobUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    application = db.query(models.JobApplication).filter(
        models.JobApplication.id == application_id,
        models.JobApplication.user_id == current_user.id
    ).first()

    if application is None:
        return {"message": "Application not found"}

    application.company_name = job.company_name
    application.job_role = job.job_role
    application.location = job.location
    application.status = job.status
    application.interview_date = job.interview_date

    db.commit()
    db.refresh(application)

    return {
        "message": "Application updated successfully!",
        "application_id": application.id,
        "company_name": application.company_name,
        "job_role": application.job_role,
        "location": application.location,
        "status": application.status
    }



# DELETE API
@app.delete("/applications/{application_id}")
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    application = db.query(models.JobApplication).filter(
        models.JobApplication.id == application_id,
        models.JobApplication.user_id == current_user.id
    ).first()

    if application is None:
        return {"message": "Application not found"}

    db.delete(application)
    db.commit()

    return {
        "message": "Application deleted successfully!",
        "application_id": application_id
    }
