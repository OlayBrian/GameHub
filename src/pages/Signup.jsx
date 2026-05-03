import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate, Link } from "react-router-dom";
import "./Signup.css";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function handleSignup(e) {
    e.preventDefault();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
        username,
        profile_name: username,
        full_name: username,
      },
    },
    });

    if (error) {
      setError(error.message);
    } else if (
      data.user &&
      data.user.identities &&
      data.user.identities.length === 0
    ) {
      setError("Email already registered!");
    } else if (data.session === null) {
      setError("Please check your email to confirm your account!");
    } else {
      navigate("/");
    }
  }

  async function handleGoogleSignup() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
    });

    if (error) console.error(error);
  }

  return (
    <div className="signup-page">
      <div className="signup-header">
        <h1>Sign Up</h1>
        <p className="signup-subtitle">
          Create an account so you can post, comment, and join in.
        </p>
      </div>

      <div className="signup-card">
        <form className="signup-form" onSubmit={handleSignup}>
          {error && <p className="signup-error">{error}</p>}

          <div className="signup-field">
            <label htmlFor="signup-username">Username</label>
            <input
              id="signup-username"
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="signup-field">
            <label htmlFor="signup-email">Email</label>
            <input
              id="signup-email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="signup-field">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="signup-actions">
            <button type="submit">Sign Up</button>
            <button type="button" onClick={handleGoogleSignup}>
              Sign Up with Google
            </button>
          </div>

          <p className="signup-footer">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Signup;
