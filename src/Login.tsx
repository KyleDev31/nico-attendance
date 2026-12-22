import './App.css'

function App() {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  return (
    <main className="login-page">
      <section className="login-side" aria-label="Employee log in">
        <form className="login-card" onSubmit={handleSubmit}>
          <h1>Log-in with Employee ID</h1>

          <div className="form-field">
            <label htmlFor="employee-id">Username</label>
            <input
              id="employee-id"
              name="username"
              type="text"
              placeholder="employee@01"
              autoComplete="username"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="employee-password">Password</label>
            <input
              id="employee-password"
              name="password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit">Log-In</button>
        </form>
      </section>

      <section className="welcome-side" aria-label="NICO Attendance System">
        <p className="welcome-message">
          <strong>Welcome to</strong>
          <span>NICO</span>
          <span>Attendance System</span>
        </p>
      </section>
    </main>
  )
}

export default App
