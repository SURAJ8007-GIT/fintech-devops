import React, { useEffect, useRef, useState } from "react";
import "./Blogs.css";

const API_KEY = "209a3bf27dc184a52cc7df9cf7d70c80";

function Blogs() {
  const [financial, setFinancial] = useState([]);
  const [goldSilver, setGoldSilver] = useState([]);
  const [crude, setCrude] = useState([]);
  const [loading, setLoading] = useState(true);

  const financialRef = useRef(null);
  const goldRef = useRef(null);
  const crudeRef = useRef(null);

  const fetchNews = async (
    query,
    setter,
    filterType = "",
    fallbackQuery = ""
  ) => {
    try {
      let res = await fetch(
        `https://gnews.io/api/v4/search?q=${encodeURIComponent(
          query
        )}&lang=en&country=in&max=10&apikey=${API_KEY}`
      );
      let data = await res.json();

      let articles = data.articles || [];

      if (articles.length === 0 && fallbackQuery) {
        const fallbackRes = await fetch(
          `https://gnews.io/api/v4/search?q=${encodeURIComponent(
            fallbackQuery
          )}&lang=en&country=in&max=10&apikey=${API_KEY}`
        );
        const fallbackData = await fallbackRes.json();
        articles = fallbackData.articles || [];
      }

      if (filterType === "finance") {
        articles = articles.filter((item) => {
          const title = (item.title || "").toLowerCase();
          const desc = (item.description || "").toLowerCase();
          const text = `${title} ${desc}`;

          return (
            text.includes("stock") ||
            text.includes("market") ||
            text.includes("economy") ||
            text.includes("finance") ||
            text.includes("financial") ||
            text.includes("nifty") ||
            text.includes("sensex") ||
            text.includes("bank") ||
            text.includes("rbi") ||
            text.includes("shares")
          );
        });
      }

      if (filterType === "gold") {
        articles = articles.filter((item) => {
          const title = (item.title || "").toLowerCase();
          const desc = (item.description || "").toLowerCase();
          const text = `${title} ${desc}`;

          return (
            text.includes("gold") ||
            text.includes("silver") ||
            text.includes("bullion") ||
            text.includes("commodity")
          );
        });
      }

      if (filterType === "crude") {
        articles = articles.filter((item) => {
          const title = (item.title || "").toLowerCase();
          const desc = (item.description || "").toLowerCase();
          const text = `${title} ${desc}`;

          return (
            text.includes("crude") ||
            text.includes("oil") ||
            text.includes("brent") ||
            text.includes("wti") ||
            text.includes("petroleum") ||
            text.includes("energy")
          );
        });
      }

      setter(articles);
    } catch (err) {
      console.error(err);
      setter([]);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      await fetchNews(
        "indian stock market OR economy OR finance OR sensex OR nifty OR RBI",
        setFinancial,
        "finance",
        "finance india OR stock market india OR economy india"
      );

      await fetchNews(
        "gold silver price india commodity bullion",
        setGoldSilver,
        "gold",
        "gold india OR silver india OR bullion market india"
      );

      await fetchNews(
        "crude oil OR oil prices OR brent oil OR wti oil india",
        setCrude,
        "crude",
        "oil india OR energy market india OR petroleum india"
      );

      setLoading(false);
    };

    loadAll();
  }, []);

  const scrollSlider = (ref, direction) => {
    if (!ref.current) return;

    ref.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  const renderSlider = (data, sliderRef) => {
    if (!data || data.length === 0) {
      return <p className="no-data">No data available</p>;
    }

    return (
      <div className="slider-wrapper">
        <button
          className="slider-btn left-btn"
          onClick={() => scrollSlider(sliderRef, "left")}
        >
          &#10094;
        </button>

        <div className="slider-container" ref={sliderRef}>
          {data.map((item, index) => (
            <div key={index} className="card">
              <img
                src={item.image || "https://via.placeholder.com/300"}
                alt="news"
              />
              <div className="card-content">
                <h3>{item.title}</h3>
                <p>{item.description || "No description available."}</p>
                <a href={item.url} target="_blank" rel="noreferrer">
                  Read More →
                </a>
              </div>
            </div>
          ))}
        </div>

        <button
          className="slider-btn right-btn"
          onClick={() => scrollSlider(sliderRef, "right")}
        >
          &#10095;
        </button>
      </div>
    );
  };

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <div className="blogs-container">
      {/* HERO SECTION */}
      <section className="market-ticker-strip">
  <div className="ticker-track">
    <span>NIFTY 50 <strong>+0.82%</strong></span>
    <span>SENSEX <strong>+0.67%</strong></span>
    <span>GOLD <strong>₹6,220</strong></span>
    <span>SILVER <strong>₹73.20</strong></span>
    <span>CRUDE OIL <strong>$81.04</strong></span>

    <span>NIFTY 50 <strong>+0.82%</strong></span>
    <span>SENSEX <strong>+0.67%</strong></span>
    <span>GOLD <strong>₹6,220</strong></span>
    <span>SILVER <strong>₹73.20</strong></span>
    <span>CRUDE OIL <strong>$81.04</strong></span>
  </div>
</section>
<section className="blogs-top-hero">
  <div className="blogs-hero-content">
    <p className="blogs-tag">MARKET INSIGHTS</p>

    <h1>
      Stay ahead with
      <span> real-time financial news</span>
    </h1>

    <p className="blogs-subtext">
      Track market trends, gold & silver updates, and crude oil movements — all in one place designed for smarter decisions.
    </p>

    <div className="blogs-quick-stats">
      <div className="stat-box">
        <span>Market</span>
        <strong>Live Updates</strong>
      </div>

      <div className="stat-box">
        <span>Coverage</span>
        <strong>India Focused</strong>
      </div>

      <div className="stat-box">
        <span>Categories</span>
        <strong>Finance • Gold • Oil</strong>
      </div>
    </div>
  </div>
</section>
      <h1>Financial News</h1>
      {renderSlider(financial, financialRef)}

      <h1>Gold & Silver</h1>
      {renderSlider(goldSilver, goldRef)}

      <h1>Crude Oil</h1>
      {renderSlider(crude, crudeRef)}
    </div>
    
  );
}


export default Blogs;