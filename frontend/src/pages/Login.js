import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, provider, db } from "../firebase";
import { signInWithPopup } from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const adminEmails = ["surajkarthik@karunya.edu.in"];

  const signInWithGoogle = async () => {
    try {
      provider.setCustomParameters({
        prompt: "select_account",
      });

      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const isAdmin = adminEmails.includes(user.email);
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        await setDoc(
          userRef,
          {
            uid: user.uid,
            name: user.displayName || "",
            email: user.email || "",
            photoURL: user.photoURL || "",
            role: isAdmin ? "admin" : "user",
            lastLogin: serverTimestamp(),
          },
          { merge: true }
        );
      } else {
        await setDoc(userRef, {
          uid: user.uid,
          name: user.displayName || "",
          email: user.email || "",
          photoURL: user.photoURL || "",
          role: isAdmin ? "admin" : "user",
          createdAt: serverTimestamp(),
          lastLogin: serverTimestamp(),
        });
      }

      if (isAdmin) {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.log("Login error:", error);
      alert("Login failed. Please try again.");
    }
  };

  return (
    <section className="login-page">
      <div className="login-grid-bg"></div>

      <div className="login-topbar">
        <Link to="/" className="login-back-link">
          ← Go Back
        </Link>

        <div className="login-brand-mini">
          <img src="/Logo.png" alt="PH FINTECH" />
          <div>
            <strong>PH FINTECH</strong>
            <span>Powered by GROWWEALTH</span>
          </div>
        </div>
      </div>

      <div className="login-shell">
        <div className="login-left">
          <div className="login-left-brand">
            <img src="/Logo.png" alt="GROWWEALTH" className="login-left-logo" />
            <div>
              <h4>GROWWEALTH</h4>
              <p>BY PH FINTECH</p>
            </div>
          </div>

          <h1>
            SMART WEALTH
            <br />
            <span>STARTS HERE.</span>
          </h1>

          <p className="login-left-text">
            Access GROWWEALTH to track transactions, view market movement,
            monitor portfolio health, and receive AI-powered financial guidance.
          </p>

          <div className="login-feature-list">
            <div className="login-feature-item">AI wealth insights</div>
            <div className="login-feature-item">Real-time market tracking</div>
            <div className="login-feature-item">Spending & portfolio overview</div>
            <div className="login-feature-item">Secure Google access</div>
            <div className="login-feature-item">Premium dashboard experience</div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-switch">
            <button className="login-switch-btn active" type="button">
              Sign In
            </button>
            <Link to="/signup" className="login-switch-btn">
              Register
            </Link>
          </div>

          <div className="login-form-wrap">
            <h2>WELCOME BACK</h2>
            <p>Sign in securely to continue to GROWWEALTH.</p>

            <div className="login-input-preview">
              <label>Product Access</label>
              <div className="preview-box">GROWWEALTH Secure Sign-In Enabled</div>
            </div>

            <div className="login-input-preview">
              <label>Authentication</label>
              <div className="preview-box">Protected Google Account Access</div>
            </div>

            <button className="login-submit-btn" onClick={signInWithGoogle}>
              SIGN IN TO GROWWEALTH
            </button>

            <p className="login-register-text">
              No account? <Link to="/signup">Register here</Link>
            </p>
          </div>
        </div>
      </div>

      <div className="login-footer-strip">
        <span>© 2026 GROWWEALTH</span>
        <Link to="/admin">Admin Portal →</Link>
      </div>
    </section>
  );
}

export default Login;