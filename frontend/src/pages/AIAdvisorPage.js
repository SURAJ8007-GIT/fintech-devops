import React, { useState } from "react";
import "./AIAdvisorPage.css";

function AIAdvisorPage() {
  const [query, setQuery] = useState("");

  const promptSuggestions = [
    "How can I reduce my monthly spending?",
    "What does my portfolio trend look like?",
    "Should I save more or invest more this month?",
    "Summarize my financial health in simple terms",
  ];

  return (
    <section className="ai-page">
      <div className="ai-page-bg"></div>

      <div className="ai-page-container">
        <div className="ai-page-header">
          <p className="ai-page-tag">GROWWEALTH AI</p>

          <h1>
            Your intelligent
            <span> financial advisor</span>
          </h1>

          <p className="ai-page-subtext">
            Ask smarter questions about spending, saving, and investing.
            GROWWEALTH AI is designed to turn financial data into clearer,
            more useful decisions.
          </p>
        </div>

        <div className="ai-workspace">
          <div className="ai-main-card">
            <div className="ai-main-top">
              <div>
                <p className="ai-mini-label">AI ADVISOR CONSOLE</p>
                <h2>Ask GROWWEALTH AI anything</h2>
              </div>

              <span className="ai-status-badge">Preview Mode</span>
            </div>

            <div className="ai-input-wrap">
              <input
                type="text"
                placeholder="Ask about spending, savings, investments, or financial trends..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="button">Analyze</button>
            </div>

            <div className="ai-suggestion-row">
              {promptSuggestions.map((item, index) => (
                <button
                  key={index}
                  type="button"
                  className="ai-suggestion-chip"
                  onClick={() => setQuery(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="ai-preview-panel">
              <div className="ai-preview-icon">✦</div>
              <h3>Agent integration coming here</h3>
              <p>
                This workspace is prepared for your future AI agent integration.
                Once connected, users will be able to ask financial questions,
                receive smart summaries, and get guided recommendations here.
              </p>
            </div>
          </div>

          <div className="ai-side-panel">
            <div className="ai-side-card">
              <p className="side-card-label">WHAT IT WILL HELP WITH</p>
              <h3>Financial guidance that feels practical</h3>

              <div className="side-feature-list">
                <div className="side-feature-item">
                  <span></span>
                  <p>Spending pattern summaries</p>
                </div>
                <div className="side-feature-item">
                  <span></span>
                  <p>Investment and savings suggestions</p>
                </div>
                <div className="side-feature-item">
                  <span></span>
                  <p>Portfolio and trend explanations</p>
                </div>
                <div className="side-feature-item">
                  <span></span>
                  <p>Plain-language financial clarity</p>
                </div>
              </div>
            </div>

            <div className="ai-side-card ai-side-card-dark">
              <p className="side-card-label">WHY IT MATTERS</p>
              <h3>Designed to reduce confusion</h3>
              <p className="side-dark-text">
                Instead of leaving users with raw numbers, GROWWEALTH AI is
                built to translate financial activity into meaningful insight
                and better next steps.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AIAdvisorPage;