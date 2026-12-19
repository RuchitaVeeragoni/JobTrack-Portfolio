import os
from datetime import datetime, timedelta
from fastapi import Request
import email_service
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from sqlalchemy.orm import Session

import models
import security
from database import SessionLocal
from auth_schemas import (
    UserCreate,
    UserLogin,
    TokenResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest
)

router = APIRouter(prefix="/auth", tags=["Authentication"])
security_scheme = HTTPBearer()

# Database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()



# Signup API
@router.post("/signup")
def signup(user: UserCreate, db: Session = Depends(get_db)):

    normalized_email = user.email.strip().lower()

    existing_user = db.query(models.User).filter(
        models.User.email == normalized_email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = models.User(
        email=normalized_email,
        hashed_password=security.hash_password(user.password)
    )

    db.add(new_user)
    db.commit()

    return {"message": "Account created successfully!"}



# Login API
@router.post("/login", response_model=TokenResponse)
def login(user: UserLogin, db: Session = Depends(get_db)):
    normalized_email = user.email.strip().lower()

    existing_user = db.query(models.User).filter(
        models.User.email == normalized_email
    ).first()

    if not existing_user or not security.verify_password(
        user.password,
        existing_user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    access_token = security.create_access_token(
        {"sub": str(existing_user.id)}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
    
# Get currently logged-in user
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security_scheme),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    payload = security.decode_access_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )

    user_id = payload.get("sub")

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token"
        )

    try:
        user_id = int(user_id)
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token"
        )

    current_user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    return current_user

# Forgot Password API
@router.post("/forgot-password")
def forgot_password(
    request_data: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    normalized_email = request_data.email.strip().lower()

    user = db.query(models.User).filter(
        models.User.email == normalized_email
    ).first()

    # Always return the same response to avoid revealing registered emails
    response = {
        "message": "If that email is registered, a reset link will be sent."
    }

    if not user:
        return response

    # Generate secure reset token
    reset_token = security.generate_reset_token()

    user.reset_token_hash = security.hash_reset_token(reset_token)
    user.reset_token_expires_at = (
        datetime.utcnow() + timedelta(minutes=15)
    )

    db.commit()

    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")

    reset_link = f"{frontend_url}/reset-password?token={reset_token}"

    try:
        email_service.send_reset_email(user.email, reset_link)
    except Exception:
        user.reset_token_hash = None
        user.reset_token_expires_at = None
        db.commit()
        raise HTTPException(
            status_code=503,
            detail="Unable to send reset email. Please try again later."
        )

    return response

# Reset Password API
@router.post("/reset-password")
def reset_password(
    request_data: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    # Hash the received token
    token_hash = security.hash_reset_token(request_data.token)

    # Find the user with this reset token
    user = db.query(models.User).filter(
        models.User.reset_token_hash == token_hash
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link."
        )

    # Check token expiry
    if (
        user.reset_token_expires_at is None
        or user.reset_token_expires_at < datetime.utcnow()
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link."
        )

    # Update password
    user.hashed_password = security.hash_password(
        request_data.new_password
    )

    # Invalidate the reset token after successful use
    user.reset_token_hash = None
    user.reset_token_expires_at = None

    db.commit()

    return {
        "message": "Password reset successfully. Please log in."
    }
