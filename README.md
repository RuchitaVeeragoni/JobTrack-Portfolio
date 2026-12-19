# JobTrack – Smart Job Application Tracker

A full-stack web application designed to help job seekers manage, organize, and track their job applications in one place.

JobTrack provides a centralized dashboard where users can track application statuses, monitor upcoming interviews, analyze application progress, and manage their job search efficiently.

## 🌐 Live Demo

- **Frontend:** https://job-track-portfolio-6uh6.vercel.app/
- **Backend API:** https://jobtrack-portfolio-ridy.onrender.com/
- **API Documentation:** https://jobtrack-portfolio-ridy.onrender.com/docs

## Features

- **User Authentication:** Secure signup and login functionality.
- **Password Recovery:** Forgot password and email-based password reset.
- **Dashboard Analytics:** View total applications, interviews, selections, and success rate.
- **Application Management:** Add, edit, update, and delete job applications.
- **Status Tracking:** Track applications as Applied, Interview, Selected, or Rejected.
- **Search and Filters:** Search applications and filter them by status.
- **Interview Calendar:** View upcoming interviews with calendar navigation.
- **Company Logos:** Display company logos alongside application details.
- **Dark Mode:** Switch between light and dark themes.
- **Data Privacy:** Keep each user's job applications separate.

## Screenshots

### 1. Dashboard
![Dashboard](screenshots/01-dashboard.png)

### 2. Success Rate
![Success Rate](screenshots/02-successrate.png)

### 3. Total Applications
![Total Applications](screenshots/03-totalapplications.png)

### 4. Analytics
![Analytics](screenshots/04-analytics.png)

### 5. Login and Signup
![Login and Signup](screenshots/05-login.png)

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- Recharts

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic

### Database
- SQLite

### Authentication & Security
- JWT Authentication
- Argon2 Password Hashing
- Password Reset using Email
- Resend Email API

### Tools
- Visual Studio Code
- Git
- GitHub

## Project Structure

```text
job-application-tracker/
│
├── backend/
│   ├── main.py
│   ├── auth.py
│   ├── auth_schemas.py
│   ├── database.py
│   ├── models.py
│   ├── security.py
│   ├── email_service.py
│   ├── assign_existing_jobs.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── .gitignore
└── README.md

## Installation and Setup

Follow these steps to run JobTrack locally.

### 1. Clone the Repository

```bash
git clone https://github.com/RuchitaVeeragoni/JobTrack-Portfolio.git
cd JobTrack-Portfolio
```

### 2. Backend Setup

Open a terminal and run:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Create a .env file inside the backend folder with:

SECRET_KEY=AWaS9t2T3ezhzdp069y3gH6ZPhtSsy37TyKhdzJaHLhbwiDn1ka5ZNO5JWlo08pc
RESEND_API_KEY=your_resend_api_key_here
FROM_EMAIL=onboarding@resend.dev

Never upload your actual .env file to GitHub.

Start the backend server:

```bash
uvicorn main:app --reload
```

Backend API: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a second terminal and run:

```bash
cd frontend
npm install
npm run dev
```

Frontend application: `http://localhost:5173`

### 4. Access the Application

Open `http://localhost:5173` in your browser and create an account or log in to start using JobTrack.

## Future Enhancements

- **Cloud Deployment:** Deploy the application for public access.
- **Database Upgrade:** Integrate PostgreSQL for scalable data management.
- **Resume Management:** Allow users to upload and manage resumes.
- **Job Recommendations:** Suggest relevant job opportunities based on user interests and skills.
- **Notifications:** Send reminders for upcoming interviews and application updates.
- **Advanced Analytics:** Provide deeper insights into job application trends.
- **Automated Testing:** Add comprehensive frontend and backend tests.

## Author

**Ruchita Veeragoni**

B.Tech – Computer Science and Engineering (Data Science)

- GitHub: [RuchitaVeeragoni](https://github.com/RuchitaVeeragoni)
- Project Repository: [JobTrack – Smart Job Application Tracker](https://github.com/RuchitaVeeragoni/JobTrack-Portfolio)

---

⭐ If you find this project interesting, consider giving it a star!
