
from database import SessionLocal
import models

db = SessionLocal()

try:
    user = db.query(models.User).filter(
        models.User.email == "buddytest@example.com"
    ).first()

    if user is None:
        print("User account not found!")
    else:
        applications = db.query(models.JobApplication).filter(
            models.JobApplication.user_id == None
        ).all()

        for application in applications:
            application.user_id = user.id

        db.commit()

        print(f"Successfully assigned {len(applications)} applications!")
        print(f"Account: {user.email}")

except Exception as error:
    db.rollback()
    print("Migration failed:", error)

finally:
    db.close()
