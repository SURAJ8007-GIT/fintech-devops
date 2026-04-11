import React from "react";
import "./Features.css";

const featureCards = [
  {
    label: "INSIGHT 01",
    title: "Smart Spending Visibility",
    text: "Understand where your money goes with clearer patterns, cleaner summaries, and better financial awareness.",
  },
  {
    label: "INSIGHT 02",
    title: "Market Trend Awareness",
    text: "Stay connected to meaningful market signals across gold, equities, and financial movement in one place.",
  },
  {
    label: "INSIGHT 03",
    title: "AI-Guided Clarity",
    text: "Receive suggestions built around your activity so decisions feel informed, practical, and less overwhelming.",
  },
  {
    label: "INSIGHT 04",
    title: "Wealth Growth Direction",
    text: "Move beyond tracking and start building healthier financial habits with smarter long-term decision support.",
  },
];

function Features() {
  return (
    <section className="features-section">
      <div className="features-container">
        <div className="features-left">
          <p className="features-tag">POWERFUL INSIGHTS</p>

          <h2>
            Built for
            <span> clarity, control,</span>
            <br />
            and smarter wealth decisions.
          </h2>

          <p className="features-description">
            GROWWEALTH is designed to turn scattered financial activity into a
            more readable, useful, and intelligent experience. Instead of just
            showing numbers, it helps users understand what those numbers mean.
          </p>

          <div className="features-highlight-box">
            <div className="highlight-line"></div>
            <div>
              <h4>Why this section works</h4>
              <p>
                It gives users immediate confidence that GROWWEALTH is not just
                a dashboard — it is a smarter financial product experience.
              </p>
            </div>
          </div>
        </div>

        <div className="features-right">
          {featureCards.map((feature, index) => (
            <div
              className={`feature-card feature-card-${index + 1}`}
              key={index}
            >
              <p className="feature-label">{feature.label}</p>
              <h3>{feature.title}</h3>
              <p className="feature-text">{feature.text}</p>
              <div className="feature-accent"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;