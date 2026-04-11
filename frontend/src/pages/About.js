import React from "react";
import "./About.css";

function About() {
  return (
    <section className="about-page">
      <div className="about-bg-glow"></div>

      <div className="about-container">

        {/* HERO */}
        <div className="about-hero">
          <p className="about-tag">ABOUT GROWWEALTH</p>
          <h1>
            Designed for
            <span> smarter wealth decisions</span>
          </h1>
          <p className="about-hero-text">
            GROWWEALTH by PH FINTECH is built to make financial clarity more
            accessible and modern for everyday decision-making.
          </p>
        </div>

        {/* STORY */}
        <div className="about-story-card">
          <div className="about-story-left">
            <p className="section-mini-label">OUR STORY</p>
            <h2>Why GROWWEALTH exists</h2>
          </div>

          <div className="about-story-right">
            <p>
              Fintech Advisor was created to simplify financial decisions.
              Many people struggle with investments and financial clarity.
            </p>
            <p>
              GROWWEALTH transforms financial data into meaningful insights
              so users can make smarter decisions with confidence.
            </p>
          </div>
        </div>

        {/* MISSION + VISION */}
        <div className="about-dual-grid">

          <div className="about-info-card">
            <p className="section-mini-label">OUR MISSION</p>
            <h3>Empower financial confidence</h3>
            <p>
              Provide intelligent tools for smarter financial decisions.
            </p>
          </div>

          <div className="about-info-card">
            <p className="section-mini-label">OUR VISION</p>
            <h3>Accessible financial intelligence</h3>
            <p>
              Make AI-powered financial clarity available for everyone.
            </p>
          </div>

        </div>

        {/* VALUES */}
        <div className="about-values-section">

          <div className="about-values-header">
            <p className="section-mini-label">OUR CORE VALUES</p>
            <h2>Built on principles that matter</h2>
          </div>

          <div className="about-values-grid">

            <div className="value-card">
              <div className="value-icon">01</div>
              <h4>Innovation</h4>
              <p>We improve using modern financial technology.</p>
            </div>

            <div className="value-card">
              <div className="value-icon">02</div>
              <h4>Security</h4>
              <p>Safe and trusted financial experience.</p>
            </div>

            <div className="value-card">
              <div className="value-icon">03</div>
              <h4>Transparency</h4>
              <p>Clear and understandable insights.</p>
            </div>

          </div>
        </div>

        {/* TEAM */}
        <div className="about-team-section">

          <div className="about-team-header">
            <p className="section-mini-label">LEADERSHIP</p>
            <h2>Meet Our Team</h2>
          </div>

          <div className="team-spotlight-card">

            <div className="team-spotlight-image-side">
              <div className="team-image-frame">
                <img src="/Mr.Sunny.jpeg" alt="Mr. Sunny" className="team-image" />
              </div>
            </div>

            <div className="team-spotlight-content">
              <p className="team-role-label">CEO & FOUNDER</p>
              <h3>Mr. Sunny</h3>
              <p className="team-spotlight-text">
                Leading PH FINTECH with a focus on innovation and financial clarity.
              </p>

              <div className="team-highlights">
                <div className="team-highlight-pill">Leadership</div>
                <div className="team-highlight-pill">Innovation</div>
                <div className="team-highlight-pill">FinTech Vision</div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

export default About;