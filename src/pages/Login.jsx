import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setError(error.message);
    } else {
      navigate("/");
    }
  }

  async function handleGoogleLogin() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
    });
    if (error) console.error(error);
  }

  return (
    <div className="login-page">
      <div className="login-header">
        <h1>Login</h1>
        <p className="login-subtitle">
          Jump back in and keep up with the conversation.
        </p>
      </div>

      <div className="login-card">
        <form className="login-form" onSubmit={handleLogin}>
          {error && <p className="login-error">{error}</p>}

          <div className="login-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="login-actions">
            <button type="submit">Login</button>
            <button type="button" onClick={handleGoogleLogin}>
              Login with Google
            </button>
          </div>

          <p className="login-footer">
            Don&apos;t have an account? <Link to="/signup">Sign up</Link>
          </p>
          <p className="login-footer">
            Forgot your password? <Link to="/reset-password">Reset it</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;
