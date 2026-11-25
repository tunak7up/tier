import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiUrl } from "../api";
import { useAuth } from "../auth-context";

const PENDING_ADD_TEAM_KEY = "tier-pending-add-team";

export default function LoginPage() {
  const { login, loginWithGoogleToken } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const handledGoogleToken = useRef("");
  const googleError = new URLSearchParams(location.search).get("googleError");
  const googleErrorMessage =
    googleError === "google_email_not_verified"
      ? "Google sign-in requires a verified email address."
      : googleError
        ? "Google sign-in failed. Please try again."
        : "";

  useEffect(() => {
    const token = new URLSearchParams(location.hash.slice(1)).get("token");
    if (!token) {
      if (!location.state?.openAddTeam && !googleError) {
        sessionStorage.removeItem(PENDING_ADD_TEAM_KEY);
      }
      return;
    }
    if (handledGoogleToken.current === token) return;

    handledGoogleToken.current = token;
    window.history.replaceState(
      window.history.state,
      "",
      `${location.pathname}${location.search}`,
    );
    try {
      loginWithGoogleToken(token);
      const shouldOpenAddTeam =
        location.state?.openAddTeam === true ||
        sessionStorage.getItem(PENDING_ADD_TEAM_KEY) === "true";
      sessionStorage.removeItem(PENDING_ADD_TEAM_KEY);
      navigate(shouldOpenAddTeam ? "/teams" : "/", {
        replace: true,
        ...(shouldOpenAddTeam ? { state: { openAddTeam: true } } : {}),
      });
    } catch {
      navigate("/login?googleError=google_login_failed", { replace: true });
    }
  }, [
    googleError,
    location.hash,
    location.pathname,
    location.search,
    location.state,
    loginWithGoogleToken,
    navigate,
  ]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(userName.trim(), password);
      const shouldOpenAddTeam =
        location.state?.openAddTeam === true ||
        sessionStorage.getItem(PENDING_ADD_TEAM_KEY) === "true";
      sessionStorage.removeItem(PENDING_ADD_TEAM_KEY);
      navigate(shouldOpenAddTeam ? "/teams" : "/", {
        replace: true,
        ...(shouldOpenAddTeam ? { state: { openAddTeam: true } } : {}),
      });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="login-page">
      <div className="login-backdrop" aria-hidden="true">
        <div className="backdrop-orb orb-one" />
        <div className="backdrop-orb orb-two" />
        <div className="backdrop-grid" />
      </div>
      <div className="login-card">
        <Link to="/" className="back-link">
          <ArrowLeft size={15} /> Back to tier list
        </Link>
        <h1>Login</h1>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Username</span>
            <input
              autoComplete="username"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
              placeholder="Your username"
              required
            />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />
          </label>
          {(error || googleErrorMessage) && (
            <div className="form-error" role="alert">
              {error || googleErrorMessage}
            </div>
          )}
          <button
            className="button button-primary button-full"
            type="submit"
            disabled={submitting}
          >
            {submitting && <span className="spinner spinner-small" />}
            {submitting ? "Signing in…" : "Sign in"}
          </button>
          <div className="login-or" aria-hidden="true">
            <span>Or</span>
          </div>
          <button
            className="gsi-material-button"
            type="button"
            disabled={submitting}
            onClick={() => {
              if (location.state?.openAddTeam) {
                sessionStorage.setItem(PENDING_ADD_TEAM_KEY, "true");
              }
              window.location.assign(apiUrl("/api/account/google-login"));
            }}
          >
            <span className="gsi-material-button-state" />
            <span className="gsi-material-button-content-wrapper">
              <span className="gsi-material-button-icon" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
              </span>
              <span className="gsi-material-button-contents">
                Continue with Google
              </span>
              <span className="gsi-material-button-accessible-label">
                Continue with Google
              </span>
            </span>
          </button>
        </form>
      </div>
    </section>
  );
}
