import React from "react";
import "./HowItWorks.css";

const steps = [
  {
    number: "01",
    title: "CONNECT",
    text: "Securely set up your financial profile and access your money ecosystem in one place.",
  },
  {
    number: "02",
    title: "ANALYZE",
    text: "Track spending, monitor transaction flow, and understand your financial patterns clearly.",
  },
  {
    number: "03",
    title: "GROW",
    text: "Use GROWWEALTH insights and smarter recommendations to improve your financial decisions.",
  },
];

function HowItWorks() {
  return (
    <section className="how-works-section">
      <div className="how-works-container">
        <div className="how-works-header">
          <p className="how-works-tag">HOW GROWWEALTH WORKS</p>
          <h2>
            Simple steps.
            <span> Smarter outcomes.</span>
          </h2>
          <p className="how-works-subtext">
            GROWWEALTH is designed to make financial clarity feel effortless —
            from tracking activity to guiding better decisions.
          </p>
        </div>

        <div className="how-works-timeline-wrap">
          <div className="timeline-line"></div>

          <div className="how-works-grid">
            {steps.map((step, index) => (
              <div className="how-step-card" key={index}>
                <div className="step-marker-wrap">
                  <div className="step-marker">{step.number}</div>
                </div>

                <div className="step-card-content">
                  <p className="step-mini-label">STEP {step.number}</p>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;