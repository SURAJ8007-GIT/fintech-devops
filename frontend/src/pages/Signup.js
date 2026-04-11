import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
} from "firebase/auth";
import { auth, provider } from "../firebase";
import "./Signup.css";

function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      if (fullName.trim()) {
        await updateProfile(userCredential.user, {
          displayName: fullName,
        });
      }

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      await signInWithPopup(auth, provider);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Google signup failed.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <section className="signup-page">
      <div className="signup-video-wrap">
        <video className="signup-video" autoPlay muted loop playsInline>
          <source src="/signup-fintech.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="signup-overlay"></div>

      <div className="signup-layout">
        <div className="signup-left">
          <div className="signup-left-content">
            <p className="signup-tag">PH FINTECH introduces</p>

            <h1>
              JOIN
              <br />
              <span className="signup-italic">the future of</span>
              <br />
              <span className="signup-highlight">GROWWEALTH.</span>
            </h1>

            <p className="signup-subtext">
              Create your GROWWEALTH account to unlock smarter tracking,
              AI-guided decisions, and a more premium financial experience.
            </p>

            <div className="signup-benefits">
              <div className="benefit-card">
                <span className="benefit-dot"></span>
                <div>
                  <h4>Wealth Insights</h4>
                  <p>Monitor money movement and financial behavior clearly.</p>
                </div>
              </div>

              <div className="benefit-card">
                <span className="benefit-dot"></span>
                <div>
                  <h4>AI Recommendations</h4>
                  <p>Receive smarter guidance built around your usage pattern.</p>
                </div>
              </div>

              <div className="benefit-card">
                <span className="benefit-dot"></span>
                <div>
                  <h4>Secure Access</h4>
                  <p>Your GROWWEALTH experience stays protected and private.</p>
                </div>
              </div>

              <div className="benefit-card">
                <span className="benefit-dot"></span>
                <div>
                  <h4>Premium Dashboard</h4>
                  <p>Access a clean, modern workspace for smarter money moves.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="signup-right">
          <div className="signup-card">
            <div className="signup-card-header">
              <h2>Create GROWWEALTH Account</h2>
              <p>Start your smarter wealth journey with PH FINTECH.</p>
            </div>

            {error && <div className="signup-error">{error}</div>}

            <form onSubmit={handleSignup} className="signup-form">
              <div className="input-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="signup-submit-btn" disabled={loading}>
                {loading ? "Creating Account..." : "Create GROWWEALTH Account"}
              </button>
            </form>

            <div className="signup-divider">
              <span>OR</span>
            </div>

            <button
              type="button"
              className="google-signup-btn"
              onClick={handleGoogleSignup}
              disabled={googleLoading}
            >
              {googleLoading ? "Connecting..." : "Continue with Google"}
            </button>

            <p className="signup-login-text">
              Already have an account? <Link to="/login">Login</Link>
            </p>

            <p className="signup-trust-text">
              GROWWEALTH by PH FINTECH — secure onboarding and smarter financial clarity.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Signup;