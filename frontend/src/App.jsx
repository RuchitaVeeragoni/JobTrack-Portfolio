
import { useEffect, useState } from 'react'
import './App.css'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const companyDomains = {
  microsoft: 'microsoft.com',
  tcs: 'tcs.com',
  cognizant: 'cognizant.com',
  google: 'google.com',
  amazon: 'amazon.com',
  infosys: 'infosys.com',
  wipro: 'wipro.com',
  accenture: 'accenture.com',
  ibm: 'ibm.com',
  oracle: 'oracle.com'
}

function App() {
    const [token, setToken] = useState(
    localStorage.getItem('access_token')
  )
  
  const [authMessage, setAuthMessage] = useState('')
  const [authMode, setAuthMode] = useState(
  new URLSearchParams(window.location.search).has('token')
    ? 'reset'
    : 'login'
  )
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')
  const [editingId, setEditingId] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem('darkMode') === 'true'
  })

  
async function handleAuth(e) {
  e.preventDefault()

  if (authMode === 'signup' && password !== confirmPassword) {
    setAuthError('Passwords do not match!')
    return
  }

  setAuthError('')
  setAuthMessage('')

  const endpoint =
    authMode === 'signup'
      ? 'signup'
      : authMode === 'forgot'
      ? 'forgot-password'
      : 'login'

  const requestBody =
    authMode === 'forgot'
      ? { email }
      : { email, password }

  try {
    const response = await fetch(
      `${API_BASE_URL}/auth/${endpoint}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Request failed')
    }

    if (authMode === 'signup') {
      setAuthMode('login')
      setAuthMessage('Account created! Please log in.')
      setPassword('')
      setConfirmPassword('')
    } else if (authMode === 'forgot') {
      setAuthMessage(data.message)
    } else {
      localStorage.setItem('access_token', data.access_token)
      setToken(data.access_token)
    }

  } catch (error) {
    setAuthError(error.message)
  }
}

async function handleResetPassword(e) {
  e.preventDefault()

  if (newPassword !== confirmNewPassword) {
    setAuthError('Passwords do not match!')
    return
  }

  if (newPassword.length < 8) {
    setAuthError('Password must contain at least 8 characters.')
    return
  }

  setAuthError('')
  setAuthMessage('')

  const token = new URLSearchParams(window.location.search).get('token')

  try {
    const response = await fetch(
      `${API_BASE_URL}/auth/reset-password`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token,
          new_password: newPassword
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Password reset failed')
    }

    setAuthMessage('Password reset successfully! Please log in.')
    setNewPassword('')
    setConfirmNewPassword('')
    setAuthMode('login')
    window.history.replaceState({}, '', '/')
  } catch (error) {
    setAuthError(error.message)
  }
}



  useEffect(() => {
  localStorage.setItem('darkMode', darkMode)
  }, [darkMode])
  const [toast, setToast] = useState({
  message: '',
  type: 'success'
  })
  const [selectedDate, setSelectedDate] = useState(() => {
    const date = new Date()
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  })

  const [form, setForm] = useState({
    company_name: '',
    job_role: '',
    location: '',
    status: 'Applied',
    interview_date: ''
  })

  async function fetchApplications() {
    try {
      
const response = await fetch(
  `${API_BASE_URL}/applications`,
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
)


      if (!response.ok) {
        throw new Error('Could not load applications')
      }

      const data = await response.json()
      setApplications(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  
useEffect(() => {
  if (token) {
    setLoading(true)
    fetchApplications()
  } else {
    setApplications([])
    setLoading(false)
  }
}, [token])

  const showToast = (message, type = 'success') => {
  setToast({ message, type })

  setTimeout(() => {
    setToast({ message: '', type: 'success' })
  }, 3000)
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  function handleEdit(job) {
    setEditingId(job.id)

    setForm({
      company_name: job.company_name,
      job_role: job.job_role,
      location: job.location || '',
      status: job.status,
      interview_date: job.interview_date || ''
    })

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    try {
      const url = editingId
        ? `${API_BASE_URL}/applications/${editingId}`
        : `${API_BASE_URL}/applications`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      })

      if (!response.ok) {
        throw new Error('Failed to save application')
      }

      await response.json()

      showToast(
      editingId
      ? 'Application updated successfully!'
      : 'Application added successfully!',
      'success'
      )

      setForm({
        company_name: '',
        job_role: '',
        location: '',
        status: 'Applied',
        interview_date: ''
      })

      setEditingId(null)
      await fetchApplications()

    } catch (err) {
    showToast(err.message, 'error')
    }
  }

  async function updateStatus(job, newStatus) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/applications/${job.id}`,
        {
          method: 'PUT',
          headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
         },
          body: JSON.stringify({
            company_name: job.company_name,
            job_role: job.job_role,
            location: job.location,
            status: newStatus,
            interview_date: job.interview_date || null
          })
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update status')
      }

      await response.json()

      showToast('Application status updated!', 'success')
      await fetchApplications()

    } catch (err) {
    showToast(err.message, 'error')
    }
  }

  async function deleteApplication(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this application?'
    )

    if (!confirmDelete) return

    try {
      
    const response = await fetch(
   `${API_BASE_URL}/applications/${id}`,
   {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
   }
  )


      if (!response.ok) {
        throw new Error('Failed to delete application')
      }

      await response.json()

      showToast('Application deleted successfully!', 'success')
      await fetchApplications()

     } catch (err) {
      showToast(err.message, 'error')
     }
  }
 
  const filteredApplications = applications
    .filter(job => {
      const matchesSearch = job.company_name
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || job.status === statusFilter

      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') {
        return new Date(b.applied_date) - new Date(a.applied_date)
      }

      return new Date(a.applied_date) - new Date(b.applied_date)
    })

  const total = applications.length

  const interviews = applications.filter(
    job => job.status.toLowerCase() === 'interview'
  ).length

  const selected = applications.filter(
    job => job.status.toLowerCase() === 'selected'
  ).length

  const successRate = total > 0
    ? ((selected / total) * 100).toFixed(1)
    : 0

  const monthlyData = applications.reduce((acc, job) => {
    const date = new Date(job.applied_date)

    const month = date.toLocaleString('en-US', {
      month: 'short',
      year: 'numeric'
    })

    const existingMonth = acc.find(item => item.month === month)

    if (existingMonth) {
      existingMonth.applications += 1
    } else {
      acc.push({
        month,
        applications: 1,
        date: new Date(date.getFullYear(), date.getMonth(), 1)
      })
    }

    return acc
  }, []).sort((a, b) => a.date - b.date)

  const statusData = [
    {
      name: 'Applied',
      value: applications.filter(job => job.status === 'Applied').length
    },
    {
      name: 'Interview',
      value: applications.filter(job => job.status === 'Interview').length
    },
    {
      name: 'Selected',
      value: applications.filter(job => job.status === 'Selected').length
    },
    {
      name: 'Rejected',
      value: applications.filter(job => job.status === 'Rejected').length
    }
  ]

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const upcomingInterviews = applications
    .filter(job =>
      job.interview_date &&
      new Date(job.interview_date + 'T00:00:00') >= today
    )
    .sort((a, b) =>
      new Date(a.interview_date) - new Date(b.interview_date)
    )

  const COLORS = ['#3b82f6', '#f59e0b', '#22c55e', '#ef4444']

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Convert Sunday-first to Monday-first
  const startingDay = (firstDay + 6) % 7

  const calendarDays = [
    ...Array(startingDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ]

  const monthName = currentMonth.toLocaleString('en-US', {
    month: 'long',
    year: 'numeric'
  })

  const selectedInterviews = applications.filter(job =>
    job.interview_date === selectedDate
  )





if (!token) {
  return (
    <div className={`app ${darkMode ? 'dark-mode' : ''}`}>
      <div className="auth-container">

        <button
          type="button"
          className="auth-theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>

        <h1>JobTrack</h1>

        <h2>
          {authMode === 'login'
            ? 'Welcome Back!'
            : authMode === 'signup'
            ? 'Create Account'
            : authMode === 'forgot'
            ? 'Forgot Password?'
            : 'Reset Password'}
        </h2>

        <p>
          {authMode === 'login'
            ? 'Login to manage your job applications.'
            : authMode === 'signup'
            ? 'Sign up to get started with JobTrack.'
            : authMode === 'forgot'
            ? 'Enter your registered email to receive a password reset link.'
            : 'Enter your new password below.'}
        </p>

        <form onSubmit={authMode === 'reset' ? handleResetPassword : handleAuth}>

          {authMode !== 'reset' && (
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          )}

          {authMode !== 'forgot' && authMode !== 'reset' && (
            <div className="auth-password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-eye"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
          )}

          {authMode === 'signup' && (
            <div className="auth-password-field">
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          {authMode === 'reset' && (
            <>
              <div className="auth-password-field">
                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="auth-password-field">
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {authMode === 'login' && (
            <button
              type="button"
              className="forgot-password-link"
              onClick={() => {
                setAuthMode('forgot')
                setAuthError('')
                setAuthMessage('')
              }}
            >
              Forgot Password?
            </button>
          )}

          {authError && <p>{authError}</p>}
          {authMessage && <p>{authMessage}</p>}

          <button type="submit">
            {authMode === 'login'
              ? 'Login'
              : authMode === 'signup'
              ? 'Sign Up'
              : authMode === 'forgot'
              ? 'Send Reset Link'
              : 'Reset Password'}
          </button>

        </form>

        {authMode !== 'reset' && (
          <p>
            {authMode === 'forgot'
              ? 'Remember your password?'
              : authMode === 'login'
              ? "Don't have an account?"
              : 'Already have an account?'}

            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'forgot' ? 'login' : authMode === 'login' ? 'signup' : 'login')
                setAuthError('')
                setAuthMessage('')
                setShowPassword(false)
                setPassword('')
                setConfirmPassword('')
              }}
            >
              {authMode === 'signup' || authMode === 'forgot'
                ? 'Login'
                : 'Sign Up'}
            </button>
          </p>
        )}

      </div>
    </div>
  )
}



  return (
  <div className={`app ${darkMode ? 'dark-mode' : ''}`}>
    {toast.message && (
    <div className={`toast-notification ${toast.type}`}>
    <span>
     {toast.type === 'success' ? '✓' : '✕'}
    </span>
     {toast.message}
    </div>
    )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <h2 className="sidebar-logo">JobTrack.</h2>

        <p className="sidebar-label">MENU</p>

        <nav>
          <a href="#dashboard" className="nav-link active">
            <span>▦</span> Dashboard
          </a>

          <a href="#applications" className="nav-link">
            <span>▤</span> My Applications
          </a>

          <a href="#add-application" className="nav-link">
            <span>＋</span> Add Application
          </a>

          <a href="#settings" className="nav-link">
            <span>⚙</span> Settings
          </a>
       
        </nav>

        <button
          className="nav-link logout-button"
          onClick={() => {
            localStorage.removeItem('access_token')
            setToken(null)
            setApplications([])
            setSidebarOpen(false)
          }}
        >
          <span>↪</span> Logout
        </button>
      </aside>


      {/* HEADER */}
      <header className="header">
        <button
          className="menu-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          ☰
        </button>
        <button
          className="theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        <h1>JobTrack</h1>
        <p>Smart Job Application Tracker</p>
      </header>

      <main className="dashboard" id="dashboard">

        <h2>My Dashboard</h2>
        <p>Track your job applications in one place.</p>

        {/* UPCOMING INTERVIEWS */}
        <div className="upcoming-interviews">
          <h2>Upcoming Interviews 📅</h2>

          {upcomingInterviews.length === 0 ? (
            <p>No upcoming interviews. Add an interview date to get started!</p>
          ) : (
            <div className="interview-list">

              {upcomingInterviews.map(job => {
                const interviewDay = new Date(
                  job.interview_date + 'T00:00:00'
                )

                const daysLeft = Math.ceil(
                  (interviewDay - today) / (1000 * 60 * 60 * 24)
                )

                return (
                  <div className="interview-card" key={job.id}>

                    <div className="company-info">
                      <img
                        src={`https://www.google.com/s2/favicons?domain=${companyDomains[job.company_name.toLowerCase()] || job.company_name.toLowerCase() + '.com'}&sz=128`}
                        alt={`${job.company_name} logo`}
                        className="company-logo"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />

                      <h3>{job.company_name}</h3>
                    </div>

                    <p>{job.job_role}</p>
                    <p>📅 {interviewDay.toLocaleDateString()}</p>

                    <strong>
                      {daysLeft === 0
                        ? 'Today!'
                        : `${daysLeft} days remaining`}
                    </strong>

                  </div>
                )
              })}

            </div>
          )}
        </div>

        {/* INTERVIEW CALENDAR */}
        <div className="calendar-section">

          <div className="calendar-header">

            <div className="calendar-title-row">
              <div>
                <h2>Interview Calendar 📅</h2>
                <p>Keep track of your interview schedule.</p>
              </div>

              <button
                type="button"
                className="calendar-toggle"
                onClick={() => setCalendarOpen(!calendarOpen)}
                aria-expanded={calendarOpen}
              >
                {calendarOpen ? '▲' : '▼'}
              </button>
            </div>

            <div className="calendar-navigation">
              <button
                onClick={() =>
                  setCurrentMonth(new Date(year, month - 1, 1))
                }
              >
                ‹
              </button>

              <h3>{monthName}</h3>

              <button
                onClick={() =>
                  setCurrentMonth(new Date(year, month + 1, 1))
                }
              >
                ›
              </button>
            </div>

          </div>

          {calendarOpen && (
            <>
              <div className="calendar-grid">

                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                  <div className="calendar-weekday" key={day}>
                    {day}
                  </div>
                ))}

                {calendarDays.map((day, index) => {
                  const dateKey = day
                    ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                    : null

                  const hasInterview = applications.some(
                    job => job.interview_date === dateKey
                  )

                  return (
                    <button
                      key={index}
                      className={`calendar-day ${
                        !day ? 'empty-day' : ''
                      } ${
                        dateKey === selectedDate ? 'selected-day' : ''
                      } ${
                        hasInterview ? 'has-interview' : ''
                      }`}
                      disabled={!day}
                      onClick={() => setSelectedDate(dateKey)}
                    >
                      {day && (
                        <>
                          <span>{day}</span>
                          {hasInterview && (
                            <span className="calendar-dot"></span>
                          )}
                        </>
                      )}
                    </button>
                  )
                })}

              </div>

              <div className="selected-date-interviews">
                <h3>Interviews on {selectedDate}</h3>

                {selectedInterviews.length === 0 ? (
                  <p>No interviews scheduled for this date.</p>
                ) : (
                  selectedInterviews.map(job => (
                    <div className="calendar-interview" key={job.id}>
                      <strong>{job.company_name}</strong>
                      <p>{job.job_role}</p>
                    </div>
                  ))
                )}

              </div>
            </>
          )}

        </div>

        {/* STATISTICS */}
        <div className="stats">

          <div className="card">
            <h3>Total Applications</h3>
            <h2>{total}</h2>
          </div>

          <div className="card">
            <h3>Interviews</h3>
            <h2>{interviews}</h2>
          </div>

          <div className="card">
            <h3>Selected</h3>
            <h2>{selected}</h2>
          </div>

        </div>

        <div className="card">
          <h3>Success Rate</h3>
          <h2>{successRate}%</h2>
        </div>

        {/* ADD / EDIT APPLICATION */}
        <div className="form-section" id="add-application">

          <h2>
            {editingId ? 'Edit Application' : 'Add New Application'}
          </h2>

          <form onSubmit={handleSubmit}>

            <input
              name="company_name"
              placeholder="Company Name"
              value={form.company_name}
              onChange={handleChange}
              required
            />

            <input
              name="job_role"
              placeholder="Job Role"
              value={form.job_role}
              onChange={handleChange}
              required
            />

            <input
              name="location"
              placeholder="Location"
              value={form.location}
              onChange={handleChange}
            />

            <input
              type="date"
              name="interview_date"
              value={form.interview_date}
              onChange={handleChange}
              placeholder="Select interview date"
            />

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>

            <button type="submit">
              {editingId ? 'Save Changes' : '+ Add Application'}
            </button>

          </form>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null)
                setForm({
                  company_name: '',
                  job_role: '',
                  location: '',
                  status: 'Applied',
                  interview_date: ''
                })
              }}
            >
              Cancel
            </button>
          )}

          {message && <p>{message}</p>}

        </div>

        {/* MY APPLICATIONS */}
        <h2 className="section-title">My Applications</h2>

        <div className="search-section">

          <input
            type="text"
            placeholder="Search by company name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <button
            className="clear-search"
            onClick={() => setSearchTerm('')}
          >
            Clear
          </button>

        </div>

        <select
          className="status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Applied">Applied</option>
          <option value="Interview">Interview</option>
          <option value="Selected">Selected</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          className="sort-filter"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        {loading && <p>Loading applications...</p>}

        {error && <p>Error: {error}</p>}

        <div className="applications" id="applications">

          {filteredApplications.map(job => (
            <div className="job-card" key={job.id}>

              <div className="card-actions">

                <button
                  onClick={() => handleEdit(job)}
                  className="edit-btn"
                  title="Edit Application"
                >
                  ✏
                </button>

                <button
                  onClick={() => deleteApplication(job.id)}
                  className="delete-btn"
                  title="Delete Application"
                >
                  ✕
                </button>

              </div>

              {/* COMPANY LOGO */}
              <div className="company-info">

                <img
                  src={`https://www.google.com/s2/favicons?domain=${companyDomains[job.company_name.toLowerCase()] || job.company_name.toLowerCase() + '.com'}&sz=128`}
                  alt={`${job.company_name} logo`}
                  className="company-logo"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />

                <h3>{job.company_name}</h3>

              </div>

              <p>{job.job_role}</p>
              <p>{job.location || 'Location not specified'}</p>
              <p>Applied Date: {job.applied_date}</p>

              <span className={`status ${job.status.toLowerCase()}`}>
                {job.status}
              </span>

              <select
                value={job.status}
                onChange={(e) => updateStatus(job, e.target.value)}
              >
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>

            </div>
          ))}

        </div>

        {/* APPLICATION ANALYTICS */}
        <div className="analytics-section">

          <h2>Application Analytics</h2>

          <div className="chart-card">

            <h3>Applications by Status</h3>

            <ResponsiveContainer width="100%" height={300}>
              <PieChart>

                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />

              </PieChart>
            </ResponsiveContainer>

          </div>

          <div className="chart-card">

            <h3>Monthly Application Trend</h3>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>

                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />

                <Line
                  type="monotone"
                  dataKey="applications"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  activeDot={{ r: 7 }}
                />

              </LineChart>
            </ResponsiveContainer>

          </div>

        </div>

      </main>
    </div>
  )
}

export default App
