import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { authService } from "../auth/AuthService";
import type { LoginRequest } from "./user.types";
import "./LoginPage.css";

function getSafeReturnUrl(value: string | null): string {
  // N'autorise que les chemins internes pour éviter une redirection externe.
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const returnUrl = getSafeReturnUrl(searchParams.get("returnUrl"));

  useEffect(() => {
    if (authService.isAuthenticated()) {
      navigate(returnUrl, { replace: true });
    }
  }, [navigate, returnUrl]);

  const emailRequiredError = submitted && !email.trim();
  const emailFormatError =
    submitted &&
    !!email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordRequiredError = submitted && !password;
  const passwordLengthError =
    submitted && !!password && password.length < 6;

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setError("");

    const emailInvalid =
      !email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const passwordInvalid = !password || password.length < 6;

    if (emailInvalid || passwordInvalid) {
      return;
    }

    setLoading(true);

    const credentials: LoginRequest = { email, password };

    try {
      await authService.login(credentials);
      navigate(returnUrl, { replace: true });
    } catch (err) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "error" in err &&
        typeof err.error === "object" &&
        err.error !== null &&
        "message" in err.error &&
        typeof err.error.message === "string"
          ? err.error.message
          : "Login failed. Please check your credentials.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>StockFlow</h1>
          <p>Inventory Management System</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              className={`form-control${
                emailRequiredError || emailFormatError ? " is-invalid" : ""
              }`}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              aria-invalid={emailRequiredError || emailFormatError}
            />
            {(emailRequiredError || emailFormatError) && (
              <div className="error-text">
                {emailRequiredError && <span>Email is required</span>}
                {emailFormatError && <span>Please enter a valid email</span>}
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              className={`form-control${
                passwordRequiredError || passwordLengthError
                  ? " is-invalid"
                  : ""
              }`}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              aria-invalid={passwordRequiredError || passwordLengthError}
            />
            {(passwordRequiredError || passwordLengthError) && (
              <div className="error-text">
                {passwordRequiredError && <span>Password is required</span>}
                {passwordLengthError && (
                  <span>Password must be at least 6 characters</span>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="login-footer">
          <p>Demo credentials:</p>
          <p className="demo-text">Email: demo@example.com</p>
          <p className="demo-text">Password: password123</p>
        </div>
      </div>
    </div>
  );
}
