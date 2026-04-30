import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "./NavBar.css";

function Navbar({ user }) {
  async function handleLogout() {
    await supabase.auth.signOut();
  }
  return (
    <nav className="navbar">
      <div className="navbar-links">
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link to="/create">Create Post</Link>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Signup</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
