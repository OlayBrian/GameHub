import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "./NavBar.css";
import { useState, useEffect } from "react";

function Navbar({ user }) {
  const [dark, setDark] = useState(true);
  const profileName =
    user?.user_metadata?.username ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0];

  useEffect(() => {
    document.body.classList.add("dark");
  }, []);

  function toggleTheme() {
    setDark(!dark);
    document.body.classList.toggle("dark");
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }
  return (
    <nav className="navbar">
      <div className="navbar-identity">
        <Link className="navbar-brand" to="/">
          Game Hub
        </Link>
        {user && <span className="navbar-user">Hi, {profileName}</span>}
      </div>

      <div className="navbar-links navbar-links-center">
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link className="navbar-accent-link" to="/create">
              Create Post
            </Link>
            <button className="navbar-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link className="navbar-accent-link" to="/signup">
              Signup
            </Link>
          </>
        )}
      </div>

      <div className="navbar-actions">
        <button className="navbar-button" onClick={toggleTheme}>
          {dark ? "Light Mode" : "Dark Mode"}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
