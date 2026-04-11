import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import "../navbar.css";

function Navbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const adminEmails = ["surajkarthik@karunya.edu.in"];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  const isAdmin = user && adminEmails.includes(user.email);

  return (
    <div className="navbar-wrapper">
      <div className="navbar">
        <Link to="/" className="logo-container">
          <img src="/Logo.png" alt="PH FINTECH" className="logo-img" />
          <div className="brand-lockup">
  <span className="company-name">PH FINTECH</span>
  <span className="product-name">GROWWEALTH</span>
</div>
        </Link>

        <div className="menu">
          <Link to="/">Home</Link>
          {user && !isAdmin && <Link to="/dashboard">Dashboard</Link>}
          {isAdmin && <Link to="/admin">Admin</Link>}
          <Link to="/ai-advisor">AI Advisor</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        {user ? (
          <div className="profile-box">
            <img
              src={user.photoURL || "https://via.placeholder.com/35"}
              alt="profile"
              className="profile-pic"
            />
            <span className="profile-name">{user.displayName || "User"}</span>
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </div>
        ) : (
          <div className="auth-buttons">
            <Link to="/login" className="login-btn">
              Login
            </Link>
            <Link to="/signup" className="signup-btn">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Navbar;