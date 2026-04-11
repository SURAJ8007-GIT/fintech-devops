import React from "react";
import "./MarketTicker.css";

function MarketTicker() {
  const items = [
    "AI-Powered Insights",
    "Real-Time Market Signals",
    "Smart Budget Tracking",
    "Gold & Equity Trends",
    "Portfolio Health Monitoring",
    "Secure Financial Analytics",
    "Goal-Based Planning",
    "Expense Intelligence",
  ];

  const repeated = [...items, ...items];

  return (
    <section className="market-ticker-section">
      <div className="market-ticker-track">
        {repeated.map((item, index) => (
          <div className="market-ticker-item" key={index}>
            <span className="ticker-dot"></span>
            <span>{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default MarketTicker;