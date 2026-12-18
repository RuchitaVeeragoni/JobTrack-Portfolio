
from sqlalchemy import Column, Integer, String, Date, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from database import Base
from datetime import date

# Job Application Table
class JobApplication(Base):

    __tablename__ = "job_applications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    user = relationship("User", back_populates="applications")

    company_name = Column(String(100), nullable=False)

    job_role = Column(String(100), nullable=False)

    location = Column(String(100))

    status = Column(String(50), default="Applied")

    applied_date = Column(Date, default=date.today)

    interview_date = Column(Date, nullable=True)

# User Table
class User(Base):

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    email = Column(String(255), unique=True, index=True, nullable=False)

    hashed_password = Column(String(255), nullable=False)

    reset_token_hash = Column(String(64), nullable=True)
    reset_token_expires_at = Column(DateTime, nullable=True)
    
    applications = relationship("JobApplication", back_populates="user")
