import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "./Login.css";

function ResetPassword() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [canUpdatePassword, setCanUpdatePassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const hasRecoveryToken = window.location.hash.includes("access_token");

    if (hasRecoveryToken) {
      setCanUpdatePassword(true);
      setMessage("Enter a new password for your account.");
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && hasRecoveryToken) {
        setCanUpdatePassword(true);
      }
    });
  }, []);

  async function handleResetRequest(e) {
    e.preventDefault();
    setError(null);
    setMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Check your email for a password reset link.");
    }
  }

  async function handlePasswordUpdate(e) {
    e.preventDefault();
    setError(null);
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Password updated. You can log in with your new password.");
      setTimeout(() => navigate("/login"), 1600);
    }
  }

  return (
    <div className="login-page">
      <div className="login-header">
        <h1>Reset Password</h1>
        <p className="login-subtitle">
          {canUpdatePassword
            ? "Choose a new password to secure your account."
            : "Enter your email and we will send you a reset link."}
        </p>
      </div>

      <div className="login-card">
        <form
          className="login-form"
          onSubmit={canUpdatePassword ? handlePasswordUpdate : handleResetRequest}
        >
          {error && <p className="login-error">{error}</p>}
          {message && <p className="login-success">{message}</p>}

          {canUpdatePassword ? (
            <>
              <div className="login-field">
                <label htmlFor="reset-password">New Password</label>
                <input
                  id="reset-password"
                  type="password"
                  placeholder="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="login-field">
                <label htmlFor="reset-confirm-password">Confirm Password</label>
                <input
                  id="reset-confirm-password"
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </>
          ) : (
            <div className="login-field">
              <label htmlFor="reset-email">Email</label>
              <input
                id="reset-email"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div className="login-actions">
            <button type="submit">
              {canUpdatePassword ? "Update Password" : "Send Reset Link"}
            </button>
          </div>

          <p className="login-footer">
            Remember your password? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
