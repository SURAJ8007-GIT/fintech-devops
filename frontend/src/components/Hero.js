import React from "react";
import { Link } from "react-router-dom";
import "./Hero.css";

function Hero() {
  return (
    <section className="hero">
      <div className="hero-video-wrap">
        <video className="hero-video" autoPlay muted loop playsInline>
          <source src="/hero-fintech.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="hero-overlay"></div>

      <div className="hero-container">
        <div className="hero-text">
          <p className="hero-tag">PH FINTECH presents</p>

          <h1>
            GROWWEALTH
            <br />
            <span className="hero-italic">designed for</span>
            <br />
            <span className="hero-highlight">SMARTER MONEY MOVES.</span>
          </h1>

          <p className="hero-description">
            GROWWEALTH brings together transaction tracking, market awareness,
            and AI-powered financial guidance in one clean wealth platform.
          </p>

          <div className="hero-btns">
            <Link to="/signup" className="primary-btn">
              Get Started
            </Link>
            <Link to="/ai-advisor" className="secondary-btn">
              Explore GROWWEALTH
            </Link>
          </div>

          
            
            
            
          
        </div>
      </div>
    </section>
  );
}

export default Hero;