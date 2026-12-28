import { useId, useRef, useState } from "react";
import { accounts, loginServices, university } from "../data.js";
import { Icon } from "./Icon.jsx";
import { Modal } from "./Modal.jsx";
import { SandipCrest } from "./SharedUI.jsx";

const LOCKED_ROLE = import.meta.env.VITE_PORTAL_ROLE || null;

export function Login({ onSignIn, resolvedTheme = "dark", onToggleTheme }) {
  const [campus, setCampus] = useState("nashik");
  const [role, setRole] = useState(LOCKED_ROLE === "faculty" ? "faculty" : "student");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ username: false, password: false });
  const [error, setError] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [resetId, setResetId] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const usernameRef = useRef(null);
  const passwordRef = useRef(null);
  const userFieldId = useId();
  const passFieldId = useId();
  const toggleWarnId = useId();
  const errorId = useId();
  const resetInputId = useId();

  const usernameInvalid = touched.username && !username.trim();
  const passwordInvalid = touched.password && !password;

  function submit(event) {
    event.preventDefault();
    setTouched({ username: true, password: true });

    const trimmed = username.trim().toLowerCase();
    if (!trimmed) {
      setError("Enter your PRN, Employee ID, or ERP username.");
      usernameRef.current?.focus();
      return;
    }
    if (!password) {
      setError("Enter your ERP password.");
      passwordRef.current?.focus();
      return;
    }

    const account = accounts.find(
      (item) =>
        item.username.toLowerCase() === trimmed ||
        (item.prn && item.prn.toLowerCase() === trimmed) ||
        (item.email && item.email.toLowerCase() === trimmed)
    );

    if (!account || account.password !== password) {
      setError("Invalid credentials. Check your PRN / ID and password or use a demo login below.");
      usernameRef.current?.focus();
      return;
    }

    if (account.role !== role) {
      setError(
        account.role === "faculty"
          ? "This ID belongs to a Faculty account. Switch 'Sign in as' to Faculty."
          : "This ID belongs to a Student account. Switch 'Sign in as' to Student."
      );
      return;
    }

    setError("");
    onSignIn({ ...account, campus });
  }

  function fillDemo(targetRole) {
    const demo = accounts.find((a) => a.role === targetRole);
    if (!demo) return;
    setRole(targetRole);
    setUsername(demo.username);
    setPassword(demo.password);
    setTouched({ username: false, password: false });
    setError("");
  }

  function submitReset(event) {
    event.preventDefault();
    if (!resetId.trim()) return;
    setResetSent(true);
  }

  const activeCampus = university.campuses.find((c) => c.id === campus);

  return (
    <main className="login-page">
      <section className="login-card" aria-label="Sandip University ERP Sign In">
        <div className="login-brand">
          <div className="brand-top">
            <span className="brand-pill">
              <span className="dot" />
              {university.tagline}
            </span>
          </div>

          <h1>
            {university.name}
            <em>
              {LOCKED_ROLE === "student"
                ? " Student App"
                : LOCKED_ROLE === "faculty"
                  ? " Faculty App"
                  : " ERP Portal"}
            </em>
          </h1>
          <p className="brand-sub">
            Centralized academic, examination, fee ledger, and campus operations for{" "}
            <strong>Nashik</strong> and <strong>Sijoul</strong> campuses.
          </p>

          <ul className="service-grid" role="list">
            {loginServices.map((service) => (
              <li key={service.id}>
                <Icon name={service.icon} />
                <span>{service.label}</span>
              </li>
            ))}
          </ul>

          <div className="campus-summary">
            <Icon name="mapPin" />
            <div>
              <strong>{activeCampus?.label}</strong>
              <small>{activeCampus?.city}</small>
            </div>
          </div>

          <footer>
            <span>© {new Date().getFullYear()} {university.name}</span>
            <span>Helpline · {university.helpline}</span>
            <a href="./downloads/sandip-erp.apk" download="sandip-erp.apk" className="apk-pill">
              <Icon name="fileText" />
              <span>Android APK</span>
            </a>
          </footer>
        </div>

        <form className="login-form" onSubmit={submit} noValidate>
          <div className="login-form-top">
            <SandipCrest />
            {onToggleTheme ? (
              <button
                type="button"
                className="theme-btn"
                aria-label={resolvedTheme === "dark" ? "Switch to warm paper theme" : "Switch to dark theme"}
                onClick={onToggleTheme}
              >
                {resolvedTheme === "dark" ? "Paper" : "Dark"}
              </button>
            ) : null}
          </div>

          <p className="secure">
            <Icon name="shield" /> Single Sign-On · {university.session}
          </p>
          <h2>Welcome Back</h2>
          <p className="lede">Sign in with your University PRN, Employee ID, or demo account.</p>

          <fieldset className="switch-group">
            <legend className="field-label">Campus</legend>
            <div className="role-switch">
              {university.campuses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={campus === c.id ? "role active" : "role"}
                  aria-pressed={campus === c.id}
                  onClick={() => setCampus(c.id)}
                >
                  <Icon name="mapPin" />
                  {c.id === "nashik" ? "Nashik" : "Sijoul"}
                </button>
              ))}
            </div>
          </fieldset>

          {!LOCKED_ROLE ? (
            <fieldset className="switch-group">
              <legend className="field-label">Sign in as</legend>
              <div className="role-switch">
                {[
                  ["student", "Student", "users"],
                  ["faculty", "Faculty / Staff", "id"],
                ].map(([value, label, icon]) => (
                  <button
                    key={value}
                    type="button"
                    className={role === value ? "role active" : "role"}
                    aria-pressed={role === value}
                    onClick={() => {
                      setRole(value);
                      setError("");
                    }}
                  >
                    <Icon name={icon} />
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          <div className="form-stack">
            <div className="input-group">
              <label htmlFor={userFieldId} className="input-label">
                PRN / Employee ID / Username <span aria-hidden="true">*</span>
              </label>
              <div className={usernameInvalid ? "field invalid" : "field"}>
                <Icon name="user" />
                <input
                  ref={usernameRef}
                  id={userFieldId}
                  name="username"
                  type="text"
                  autoComplete="username"
                  spellCheck={false}
                  autoCorrect="off"
                  autoCapitalize="none"
                  enterKeyHint="next"
                  required
                  aria-invalid={usernameInvalid ? "true" : undefined}
                  aria-describedby={error ? errorId : undefined}
                  placeholder={role === "student" ? "e.g. 230105130048 or student" : "e.g. SU-FAC-1042 or faculty"}
                  value={username}
                  onBlur={() => setTouched((prev) => ({ ...prev, username: true }))}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    if (error) setError("");
                  }}
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor={passFieldId} className="input-label">
                Password <span aria-hidden="true">*</span>
              </label>
              <div className={passwordInvalid ? "field invalid" : "field"}>
                <Icon name="lock" />
                <input
                  ref={passwordRef}
                  id={passFieldId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  aria-invalid={passwordInvalid ? "true" : undefined}
                  aria-describedby={error ? errorId : undefined}
                  placeholder="Enter your password"
                  value={password}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError("");
                  }}
                />
                <button
                  type="button"
                  className="ghost-icon"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-describedby={toggleWarnId}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  <Icon name={showPassword ? "eye-off" : "eye"} />
                </button>
                <span id={toggleWarnId} className="visually-hidden">
                  Warning: toggling this displays your password on screen.
                </span>
              </div>
            </div>
          </div>

          {error ? (
            <p id={errorId} className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="login-actions">
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setResetId(username);
                setResetSent(false);
                setResetOpen(true);
              }}
            >
              Forgot password / OTP reset?
            </button>
          </div>

          <button className="primary" type="submit">
            Sign In to {university.name} ERP
          </button>

          <div className="demos">
            <p className="demo-heading">Quick Demo Access (local simulation)</p>
            <div className="demo-row">
              {LOCKED_ROLE !== "faculty" ? (
                <button type="button" onClick={() => fillDemo("student")}>
                  <strong>Student</strong>
                  <span>student / student123</span>
                </button>
              ) : null}
              {LOCKED_ROLE !== "student" ? (
                <button type="button" onClick={() => fillDemo("faculty")}>
                  <strong>Faculty</strong>
                  <span>faculty / faculty123</span>
                </button>
              ) : null}
            </div>
          </div>
        </form>
      </section>

      <footer className="erp-footer login-footer">
        <span className="mono">{university.name} ERP / Portfolio Edition</span>
        <nav aria-label="Site links">
          <a href="https://satyamkumar.me/" rel="noopener noreferrer">satyamkumar.me</a>
          <a href="https://satyamkumar.me/privacy.html" rel="noopener noreferrer">Privacy</a>
          <a href="https://satyamkumar.me/terms.html" rel="noopener noreferrer">Terms</a>
        </nav>
      </footer>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Password Recovery"
        subtitle="Sandip University SSO"
      >
        {resetSent ? (
          <div className="modal-stack">
            <div className="hint-banner good">
              An OTP and password reset link has been dispatched to the registered mobile and{" "}
              <code>@sandipuniversity.edu.in</code> email for <strong>{resetId}</strong>.
            </div>
            <p className="muted-copy">
              Demo tip: Student credentials are <code>student</code> / <code>student123</code> and
              Faculty credentials are <code>faculty</code> / <code>faculty123</code>.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="primary slim"
                onClick={() => setResetOpen(false)}
              >
                Back to Sign In
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submitReset} className="modal-stack">
            <p className="muted-copy">
              Enter your University PRN, Employee ID, or official email address to receive a
              one-time password reset link.
            </p>
            <div className="input-group">
              <label htmlFor={resetInputId} className="input-label">
                PRN / Employee ID / Official Email
              </label>
              <div className="field">
                <Icon name="user" />
                <input
                  id={resetInputId}
                  type="text"
                  autoFocus
                  required
                  placeholder="e.g. 230105130048 or name@sandipuniversity.edu.in"
                  value={resetId}
                  onChange={(e) => setResetId(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="quiet"
                onClick={() => setResetOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary slim">
                Send Reset OTP
              </button>
            </div>
          </form>
        )}
      </Modal>
    </main>
  );
}
