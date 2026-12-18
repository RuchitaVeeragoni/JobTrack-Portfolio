
import os
import resend

resend.api_key = os.getenv("RESEND_API_KEY")


def send_reset_email(to_email: str, reset_link: str):
    params = {
        "from": os.getenv("FROM_EMAIL"),
        "to": [to_email],
        "subject": "Reset Your JobTrack Password",
        "html": f"""
            <div style="font-family: Arial; padding: 20px;">
                <h2>JobTrack Password Reset</h2>
                <p>We received a request to reset your password.</p>
                <p>Click the button below to create a new password:</p>
                <a href="{reset_link}"
                   style="background: #2563eb; color: white;
                   padding: 12px 20px; text-decoration: none;
                   border-radius: 6px;">
                   Reset Password
                </a>
                <p>This link will expire shortly.</p>
                <p>If you didn't request this, ignore this email.</p>
            </div>
        """
    }

    return resend.Emails.send(params)
