import React from "react";
import { Link } from "react-router-dom";
import "./FinalCTA.css";

function FinalCTA() {
  return (
    <section className="final-cta-section">
      <div className="final-cta-container">
        <p className="final-cta-tag">START SMARTER</p>

        <h2>
          READY TO
          <span> GROW YOUR WEALTH</span>
          <br />
          SMARTER?
        </h2>

        <p className="final-cta-text">
          GROWWEALTH brings together tracking, insight, and AI-powered clarity
          to help you make better financial decisions with more confidence.
        </p>

        <Link to="/signup" className="final-cta-button">
          Launch GROWWEALTH
        </Link>
      </div>
    </section>
  );
}

export default FinalCTA;