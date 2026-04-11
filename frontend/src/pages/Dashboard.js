import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./Dashboard.css";
import { auth, db } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

const defaultSettings = {
  fullName: "",
  email: "",
  currency: "INR",
  theme: "dark",
  notifications: true,
  autoRefresh: false,
  refreshInterval: 60,
};

function Dashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [selectedTrendKey, setSelectedTrendKey] = useState("crudeOil");

  const [marketData, setMarketData] = useState({
    gold: {
      symbol: "GC=F",
      label: "Gold",
      price: null,
      percentChange: null,
      ok: false,
      source: "",
      reason: "",
    },
    silver: {
      symbol: "SI=F",
      label: "Silver",
      price: null,
      percentChange: null,
      ok: false,
      source: "",
      reason: "",
    },
    crudeOil: {
      symbol: "CL=F",
      label: "Crude Oil",
      price: null,
      percentChange: null,
      ok: false,
      source: "",
      reason: "",
    },
    nifty: {
      symbol: "^NSEI",
      label: "Nifty 50",
      price: null,
      percentChange: null,
      ok: false,
      source: "",
      reason: "",
    },
    sensex: {
      symbol: "^BSESN",
      label: "Sensex",
      price: null,
      percentChange: null,
      ok: false,
      source: "",
      reason: "",
    },
    trend: [],
    diagnostics: [],
  });

  const [marketLoading, setMarketLoading] = useState(true);
  const [marketError, setMarketError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const [settings, setSettings] = useState(defaultSettings);
  const [settingsMessage, setSettingsMessage] = useState("");

  const chartContainerRef = useRef(null);

  const loadUserTransactions = useCallback(async (uid) => {
    if (!uid) return;

    setTransactionsLoading(true);

    try {
      const transactionsRef = collection(db, "users", uid, "transactions");
      const transactionsQuery = query(
        transactionsRef,
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(transactionsQuery);

      const transactionList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setTransactions(transactionList);
    } catch (error) {
      console.error("Error loading transactions:", error);
      setTransactions([]);
    } finally {
      setTransactionsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);

        const savedSettings =
          JSON.parse(localStorage.getItem(`dashboardSettings_${user.uid}`)) ||
          defaultSettings;

        const savedTheme = savedSettings?.theme || "dark";

        setSettings({
          ...defaultSettings,
          ...savedSettings,
          fullName: savedSettings?.fullName || user.displayName || "",
          email: savedSettings?.email || user.email || "",
          theme: savedTheme,
        });

        document.body.classList.remove("light-theme", "dark-theme");
        document.body.classList.add(
          savedTheme === "light" ? "light-theme" : "dark-theme"
        );

        await loadUserTransactions(user.uid);
      } else {
        setCurrentUser(null);
        setTransactions([]);
        setSettings({
          ...defaultSettings,
          fullName: "",
          email: "",
        });

        document.body.classList.remove("light-theme", "dark-theme");
        document.body.classList.add("dark-theme");
      }
    });

    return () => unsubscribe();
  }, [loadUserTransactions]);

  useEffect(() => {
    if (!settings?.theme) return;

    document.body.classList.remove("light-theme", "dark-theme");
    document.body.classList.add(
      settings.theme === "light" ? "light-theme" : "dark-theme"
    );
  }, [settings.theme]);

  const fetchMarketData = useCallback(async () => {
    setMarketLoading(true);
    setMarketError("");
    setHoveredPoint(null);

    try {
      const response = await fetch(
        `http://localhost:5000/api/market-data?trendKey=${selectedTrendKey}`
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch market data");
      }

      if (result?.data) {
        setMarketData({
          gold: {
            symbol: result.data.gold?.symbol || "GC=F",
            label: result.data.gold?.label || "Gold",
            price: result.data.gold?.price ?? null,
            percentChange: result.data.gold?.percentChange ?? null,
            ok: result.data.gold?.ok || false,
            source: result.data.gold?.source || "",
            reason: result.data.gold?.reason || "",
          },
          silver: {
            symbol: result.data.silver?.symbol || "SI=F",
            label: result.data.silver?.label || "Silver",
            price: result.data.silver?.price ?? null,
            percentChange: result.data.silver?.percentChange ?? null,
            ok: result.data.silver?.ok || false,
            source: result.data.silver?.source || "",
            reason: result.data.silver?.reason || "",
          },
          crudeOil: {
            symbol: result.data.crudeOil?.symbol || "CL=F",
            label: result.data.crudeOil?.label || "Crude Oil",
            price: result.data.crudeOil?.price ?? null,
            percentChange: result.data.crudeOil?.percentChange ?? null,
            ok: result.data.crudeOil?.ok || false,
            source: result.data.crudeOil?.source || "",
            reason: result.data.crudeOil?.reason || "",
          },
          nifty: {
            symbol: result.data.nifty?.symbol || "^NSEI",
            label: result.data.nifty?.label || "Nifty 50",
            price: result.data.nifty?.price ?? null,
            percentChange: result.data.nifty?.percentChange ?? null,
            ok: result.data.nifty?.ok || false,
            source: result.data.nifty?.source || "",
            reason: result.data.nifty?.reason || "",
          },
          sensex: {
            symbol: result.data.sensex?.symbol || "^BSESN",
            label: result.data.sensex?.label || "Sensex",
            price: result.data.sensex?.price ?? null,
            percentChange: result.data.sensex?.percentChange ?? null,
            ok: result.data.sensex?.ok || false,
            source: result.data.sensex?.source || "",
            reason: result.data.sensex?.reason || "",
          },
          trend: Array.isArray(result.data.trend) ? result.data.trend : [],
          diagnostics: Array.isArray(result.diagnostics)
            ? result.diagnostics
            : [],
        });
      }

      if (result.message) {
        setMarketError(result.message);
      }

      setLastUpdated(new Date().toLocaleString());
    } catch (error) {
      console.error("Dashboard fetch error:", error);
      setMarketError("Unable to load market data from backend.");
    } finally {
      setMarketLoading(false);
    }
  }, [selectedTrendKey]);

  useEffect(() => {
    fetchMarketData();
  }, [fetchMarketData]);

  useEffect(() => {
    if (!settings.autoRefresh) return;

    const seconds = Number(settings.refreshInterval) || 60;
    const intervalId = setInterval(() => {
      fetchMarketData();
    }, seconds * 1000);

    return () => clearInterval(intervalId);
  }, [settings.autoRefresh, settings.refreshInterval, fetchMarketData]);

  const activeTransactions = transactions;

  const summary = useMemo(() => {
    let totalInvested = 0;
    let totalSavings = 0;
    let goldInvested = 0;
    let stockInvested = 0;
    let crudeInvested = 0;

    activeTransactions.forEach((item) => {
      const amount = Number(item.amount) || 0;
      const category = (item.category || "").toLowerCase();
      const type = (item.type || "").toLowerCase();

      if (type === "saving") {
        totalSavings += amount;
      } else {
        totalInvested += amount;
      }

      if (category.includes("gold") || category.includes("silver")) {
        goldInvested += amount;
      } else if (
        category.includes("stock") ||
        category.includes("share") ||
        category.includes("nifty")
      ) {
        stockInvested += amount;
      } else if (
        category.includes("crude") ||
        category.includes("oil") ||
        category.includes("petroleum")
      ) {
        crudeInvested += amount;
      }
    });

    return {
      totalInvested,
      totalSavings,
      totalBalance: totalInvested + totalSavings,
      goldInvested,
      stockInvested,
      crudeInvested,
    };
  }, [activeTransactions]);

  const getRiskLevel = () => {
    const total = summary.totalInvested || 1;
    const stockRatio = summary.stockInvested / total;
    const crudeRatio = summary.crudeInvested / total;

    if (stockRatio > 0.5 || crudeRatio > 0.35) return "High Risk";
    if (stockRatio > 0.3 || crudeRatio > 0.2) return "Moderate Risk";
    return "Low Risk";
  };

  const investmentScore = useMemo(() => {
    const totalInvested = summary.totalInvested || 0;
    const totalSavings = summary.totalSavings || 0;
    const totalBalance = summary.totalBalance || 0;

    if (totalBalance === 0) {
      return {
        score: 0,
        diversification: "No Data",
        savingsHealth: "No Data",
        growthPotential: "No Data",
        scoreLabel: "Start Building",
      };
    }

    let score = 50;

    const goldRatio =
      totalInvested > 0 ? summary.goldInvested / totalInvested : 0;
    const stockRatio =
      totalInvested > 0 ? summary.stockInvested / totalInvested : 0;
    const crudeRatio =
      totalInvested > 0 ? summary.crudeInvested / totalInvested : 0;
    const savingsRatio = totalBalance > 0 ? totalSavings / totalBalance : 0;

    if (goldRatio >= 0.1 && goldRatio <= 0.4) score += 10;
    else score -= 5;

    if (stockRatio >= 0.2 && stockRatio <= 0.5) score += 15;
    else if (stockRatio > 0.5) score -= 10;
    else score -= 3;

    if (crudeRatio > 0 && crudeRatio <= 0.15) score += 8;
    else if (crudeRatio > 0.25) score -= 12;

    if (savingsRatio >= 0.2 && savingsRatio <= 0.5) score += 12;
    else if (savingsRatio < 0.1) score -= 10;

    if (transactions.length >= 5) score += 5;
    if (transactions.length >= 10) score += 5;

    if (summary.totalInvested >= 10000) score += 5;
    if (summary.totalInvested >= 25000) score += 5;

    score = Math.max(0, Math.min(100, Math.round(score)));

    let diversification = "Moderate";
    if (goldRatio > 0 && stockRatio > 0 && crudeRatio > 0) {
      diversification = "Good";
    }
    if (
      (goldRatio > 0.6 && stockRatio === 0) ||
      (stockRatio > 0.7 && goldRatio === 0) ||
      crudeRatio > 0.4
    ) {
      diversification = "Weak";
    }

    let savingsHealth = "Average";
    if (savingsRatio >= 0.25) savingsHealth = "Strong";
    if (savingsRatio < 0.1) savingsHealth = "Weak";

    let growthPotential = "Moderate";
    if (stockRatio >= 0.2 && stockRatio <= 0.5) growthPotential = "Good";
    if (stockRatio < 0.1) growthPotential = "Low";

    let scoreLabel = "Balanced";
    if (score >= 80) scoreLabel = "Excellent";
    else if (score >= 65) scoreLabel = "Strong";
    else if (score >= 45) scoreLabel = "Balanced";
    else scoreLabel = "Needs Improvement";

    return {
      score,
      diversification,
      savingsHealth,
      growthPotential,
      scoreLabel,
    };
  }, [summary, transactions.length]);

  const aiSuggestions = useCallback(() => {
    const tips = [];

    if (summary.goldInvested < summary.totalInvested * 0.1) {
      tips.push(
        "Consider increasing gold exposure slightly to improve portfolio stability."
      );
    }

    if (summary.goldInvested > summary.totalInvested * 0.4) {
      tips.push(
        "Your portfolio is heavily tilted toward gold. Consider balancing with stocks or savings."
      );
    }

    if (summary.stockInvested > summary.totalInvested * 0.5) {
      tips.push(
        "Your stock allocation is high. You may want to diversify into safer assets."
      );
    }

    if (summary.stockInvested < summary.totalInvested * 0.15) {
      tips.push(
        "Your stock exposure is low. Adding quality equities could improve long-term growth potential."
      );
    }

    if (summary.crudeInvested > summary.totalInvested * 0.25) {
      tips.push(
        "Crude oil exposure is high. Commodity volatility may increase portfolio risk."
      );
    }

    if (
      summary.crudeInvested > 0 &&
      summary.crudeInvested < summary.totalInvested * 0.1
    ) {
      tips.push(
        "Your crude allocation is moderate. Keep monitoring energy market volatility before increasing exposure."
      );
    }

    if (summary.totalSavings < 5000) {
      tips.push(
        "Build a stronger savings reserve for emergencies and short-term needs."
      );
    }

    if (summary.totalSavings > summary.totalInvested) {
      tips.push(
        "Your savings are strong. You could move a small portion into investments for better long-term returns."
      );
    }

    if (summary.totalInvested > 0 && summary.totalSavings > 0) {
      tips.push(
        "Your mix of investments and savings looks healthy. Continue reviewing allocation regularly."
      );
    }

    if (transactions.length >= 5) {
      tips.push(
        "You have a growing transaction history. Review past entries regularly to identify investment patterns."
      );
    }

    if (transactions.length >= 8) {
      tips.push(
        "Your activity level is strong. Consider tracking category-wise returns for better decision making."
      );
    }

    if (summary.totalInvested >= 15000) {
      tips.push(
        "Your invested amount is building up well. A diversified strategy can help reduce concentration risk."
      );
    }

    if (summary.totalInvested >= 25000) {
      tips.push(
        "Your portfolio size is increasing. This is a good stage to define clear short-term and long-term goals."
      );
    }

    if (tips.length === 0) {
      tips.push("Your portfolio looks balanced based on current transactions.");
      tips.push(
        "Keep reviewing your allocation monthly to maintain risk control."
      );
      tips.push(
        "A mix of savings, gold, and growth assets can support more stable financial planning."
      );
    }

    return tips.slice(0, 6);
  }, [transactions.length, summary]);

  const getCurrencySymbol = useCallback(() => {
    switch (settings.currency) {
      case "USD":
        return "$";
      case "EUR":
        return "€";
      case "INR":
      default:
        return "₹";
    }
  }, [settings.currency]);

  const portfolioCurrencySymbol = getCurrencySymbol();

  const formatCurrency = (value, prefix = "₹") => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
      return "N/A";
    }
    return `${prefix}${Number(value).toLocaleString()}`;
  };

  const formatChange = (value) => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
      return "No change data";
    }
    const num = Number(value);
    return `${num > 0 ? "+" : ""}${num.toFixed(2)}%`;
  };

  const formatChartNumber = (value) => {
    const num = Number(value);
    return Number.isFinite(num) ? num.toFixed(2) : "N/A";
  };

  const getChangeClass = (value) => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
      return "";
    }
    const num = Number(value);
    if (num > 0) return "positive";
    if (num < 0) return "negative";
    return "neutral";
  };

  const renderSource = (source, ok) => {
    if (!ok) return "Unavailable";
    if (!source) return "Unknown Source";
    if (source === "Fallback") return "Reference (Not Live)";
    return `Live • ${source}`;
  };

  const getTrendChartData = (points = []) => {
    if (!Array.isArray(points) || points.length === 0) return null;

    const validPoints = points.filter((point) => {
      const close = Number(point?.close);
      return Number.isFinite(close);
    });

    if (!validPoints.length) return null;

    const width = 1000;
    const height = 320;
    const paddingTop = 24;
    const paddingRight = 70;
    const paddingBottom = 32;
    const paddingLeft = 18;

    const closes = validPoints.map((point) => Number(point.close));
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    const range = max - min || 1;

    const coords = validPoints.map((point, index) => {
      const x =
        paddingLeft +
        (index * (width - paddingLeft - paddingRight)) /
          Math.max(validPoints.length - 1, 1);

      const y =
        paddingTop +
        ((max - Number(point.close)) *
          (height - paddingTop - paddingBottom)) /
          range;

      return {
        ...point,
        open: Number.isFinite(Number(point.open)) ? Number(point.open) : null,
        high: Number.isFinite(Number(point.high)) ? Number(point.high) : null,
        low: Number.isFinite(Number(point.low)) ? Number(point.low) : null,
        close: Number.isFinite(Number(point.close)) ? Number(point.close) : null,
        volume: Number.isFinite(Number(point.volume))
          ? Number(point.volume)
          : null,
        x,
        y,
      };
    });

    if (!coords.length) return null;

    const linePath = coords
      .map(
        (coord, index) =>
          `${index === 0 ? "M" : "L"} ${coord.x.toFixed(2)} ${coord.y.toFixed(
            2
          )}`
      )
      .join(" ");

    const areaPath = `
      ${linePath}
      L ${coords[coords.length - 1].x.toFixed(2)} ${(
      height - paddingBottom
    ).toFixed(2)}
      L ${coords[0].x.toFixed(2)} ${(height - paddingBottom).toFixed(2)}
      Z
    `;

    const lastPoint = coords[coords.length - 1];

    const gridLines = Array.from({ length: 4 }, (_, index) => {
      const y =
        paddingTop + (index * (height - paddingTop - paddingBottom)) / 3;

      const value = max - (index * range) / 3;

      return { y, value };
    });

    return {
      width,
      height,
      linePath,
      areaPath,
      coords,
      lastPoint,
      gridLines,
      min,
      max,
      paddingLeft,
      paddingRight,
      paddingTop,
      paddingBottom,
    };
  };

  const suggestionList = useMemo(() => aiSuggestions(), [aiSuggestions]);
  const chartData = getTrendChartData(marketData.trend);

  const failedDiagnostics = Array.isArray(marketData.diagnostics)
    ? marketData.diagnostics.filter((item) => !item.ok)
    : [];

  const trendAssetMap = {
    gold: marketData.gold,
    silver: marketData.silver,
    crudeOil: marketData.crudeOil,
    nifty: marketData.nifty,
    sensex: marketData.sensex,
  };

  const currentTrendAsset =
    trendAssetMap[selectedTrendKey] || marketData.crudeOil;

  const getTrendTitle = () => {
    switch (selectedTrendKey) {
      case "gold":
        return "Gold Trend Analysis";
      case "silver":
        return "Silver Trend Analysis";
      case "nifty":
        return "Nifty 50 Trend Analysis";
      case "sensex":
        return "Sensex Trend Analysis";
      case "crudeOil":
      default:
        return "Crude Oil Trend Analysis";
    }
  };

  const handleChartMove = (e) => {
    if (!chartContainerRef.current || !chartData) return;

    const rect = chartContainerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const relativeX = (mouseX / rect.width) * chartData.width;

    let nearestPoint = chartData.coords[0];
    let minDistance = Math.abs(relativeX - nearestPoint.x);

    for (let i = 1; i < chartData.coords.length; i++) {
      const distance = Math.abs(relativeX - chartData.coords[i].x);
      if (distance < minDistance) {
        minDistance = distance;
        nearestPoint = chartData.coords[i];
      }
    }

    setHoveredPoint(nearestPoint);
  };

  const handleChartLeave = () => {
    setHoveredPoint(null);
  };

  const handleSettingChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveSettings = () => {
    if (!currentUser) return;

    localStorage.setItem(
      `dashboardSettings_${currentUser.uid}`,
      JSON.stringify(settings)
    );

    document.body.classList.remove("light-theme", "dark-theme");
    document.body.classList.add(
      settings.theme === "light" ? "light-theme" : "dark-theme"
    );

    setSettingsMessage("Settings saved successfully.");
    setTimeout(() => setSettingsMessage(""), 2500);
  };

  const resetSettings = () => {
    setSettings({
      ...defaultSettings,
      fullName: currentUser?.displayName || "",
      email: currentUser?.email || "",
    });

    if (currentUser) {
      localStorage.setItem(
        `dashboardSettings_${currentUser.uid}`,
        JSON.stringify({
          ...defaultSettings,
          fullName: currentUser.displayName || "",
          email: currentUser.email || "",
        })
      );
    }

    document.body.classList.remove("light-theme", "dark-theme");
    document.body.classList.add(
      defaultSettings.theme === "light" ? "light-theme" : "dark-theme"
    );

    setSettingsMessage("Settings reset to default.");
    setTimeout(() => setSettingsMessage(""), 2500);
  };

  const addSampleTransaction = async () => {
    if (!currentUser) return;

    const categories = ["gold", "stock", "crude", "saving"];
    const titles = {
      gold: "Gold Investment",
      stock: "Stock Purchase",
      crude: "Crude Oil Trade",
      saving: "Savings Deposit",
    };

    const types = {
      gold: "investment",
      stock: "investment",
      crude: "investment",
      saving: "saving",
    };

    const randomCategory =
      categories[Math.floor(Math.random() * categories.length)];

    const newTransaction = {
      title: titles[randomCategory],
      amount: Math.floor(Math.random() * 5000) + 1000,
      category: randomCategory,
      type: types[randomCategory],
      date: new Date().toISOString().split("T")[0],
      createdAt: serverTimestamp(),
    };

    try {
      const transactionsRef = collection(
        db,
        "users",
        currentUser.uid,
        "transactions"
      );

      const docRef = await addDoc(transactionsRef, newTransaction);

      setTransactions((prev) => [
        {
          id: docRef.id,
          ...newTransaction,
          createdAt: {
            seconds: Math.floor(Date.now() / 1000),
          },
        },
        ...prev,
      ]);
    } catch (error) {
      console.error("Error adding sample transaction:", error);
    }
  };

  return (
    <div
      className={`dashboard-page ${
        settings.theme === "light" ? "light-mode" : ""
      }`}
    >
      <main className="dashboard-main">
        <section>
          <div className="dashboard-topbar premium-topbar">
            <div>
              <h1>Market Intelligence Dashboard</h1>
              <p>
                Track your portfolio, assets, and market signals in one place.
              </p>
            </div>

            <div className="topbar-actions">
              <span className="last-updated">
                {lastUpdated
                  ? `Updated: ${lastUpdated}`
                  : "Waiting for market data"}
              </span>
              <button className="refresh-btn" onClick={fetchMarketData}>
                Refresh Data
              </button>
            </div>
          </div>

          <div className="summary-cards">
            <div className="summary-card">
              <p>Total Balance</p>
              <h2>
                {formatCurrency(
                  summary.totalBalance,
                  portfolioCurrencySymbol
                )}
              </h2>
            </div>

            <div className="summary-card">
              <p>Total Invested</p>
              <h2>
                {formatCurrency(
                  summary.totalInvested,
                  portfolioCurrencySymbol
                )}
              </h2>
            </div>

            <div className="summary-card">
              <p>Total Savings</p>
              <h2>
                {formatCurrency(summary.totalSavings, portfolioCurrencySymbol)}
              </h2>
            </div>

            <div className="summary-card highlight-card">
              <p>Risk Level</p>
              <h2>{getRiskLevel()}</h2>
            </div>
          </div>
        </section>

        <section>
          <div className="score-card">
            <div className="score-card-top">
              <div>
                <h3>AI Portfolio Score</h3>
                <p className="score-subtext">
                  AI-based portfolio health score from your transaction behavior
                </p>
              </div>
              <div className="score-badge">{investmentScore.score}/100</div>
            </div>

            <div className="score-grid">
              <div className="score-metric">
                <span>Overall Rating</span>
                <strong>{investmentScore.scoreLabel}</strong>
              </div>
              <div className="score-metric">
                <span>Diversification</span>
                <strong>{investmentScore.diversification}</strong>
              </div>
              <div className="score-metric">
                <span>Savings Health</span>
                <strong>{investmentScore.savingsHealth}</strong>
              </div>
              <div className="score-metric">
                <span>Growth Potential</span>
                <strong>{investmentScore.growthPotential}</strong>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="dashboard-grid">
            <section className="portfolio-card">
              <div className="card-header">
                <h3>Portfolio Allocation</h3>
              </div>

              <div className="allocation-list">
                <div className="allocation-item">
                  <span>Stocks</span>
                  <strong>
                    {formatCurrency(
                      summary.stockInvested,
                      portfolioCurrencySymbol
                    )}
                  </strong>
                </div>
                <div className="allocation-item">
                  <span>Gold & Silver</span>
                  <strong>
                    {formatCurrency(
                      summary.goldInvested,
                      portfolioCurrencySymbol
                    )}
                  </strong>
                </div>
                <div className="allocation-item">
                  <span>Crude Oil</span>
                  <strong>
                    {formatCurrency(
                      summary.crudeInvested,
                      portfolioCurrencySymbol
                    )}
                  </strong>
                </div>
                <div className="allocation-item">
                  <span>Savings</span>
                  <strong>
                    {formatCurrency(
                      summary.totalSavings,
                      portfolioCurrencySymbol
                    )}
                  </strong>
                </div>
              </div>
            </section>

            <section className="ai-card">
              <div className="card-header">
                <h3>AI Suggestions</h3>
              </div>

              <ul className="ai-list">
                {suggestionList.length > 0 ? (
                  suggestionList.map((tip, index) => <li key={index}>{tip}</li>)
                ) : (
                  <li>Add transactions to get AI suggestions.</li>
                )}
              </ul>
            </section>

            <section className="transactions-card full-width">
              <div className="card-header">
                <h3>Recent Transactions</h3>
                <button className="refresh-btn" onClick={addSampleTransaction}>
                  Add Sample Transaction
                </button>
              </div>

              <div className="transaction-list">
                {transactionsLoading ? (
                  <p className="no-data-text">Loading transactions...</p>
                ) : activeTransactions.length > 0 ? (
                  activeTransactions.slice(0, 5).map((item) => (
                    <div className="transaction-item" key={item.id}>
                      <div>
                        <h4>{item.title || item.category || "Transaction"}</h4>
                        <p>{item.date || "No date"}</p>
                      </div>
                      <strong>
                        {formatCurrency(item.amount, portfolioCurrencySymbol)}
                      </strong>
                    </div>
                  ))
                ) : (
                  <p className="no-data-text">No transactions available</p>
                )}
              </div>
            </section>
          </div>
        </section>

        <section className="market-section">
          <div className="card-header">
            <div>
              <h3>Live Market Overview</h3>
              <p className="market-subtext">
                {marketData.gold?.ok && marketData.silver?.ok
                  ? "Live commodity data available."
                  : "Partial market data available."}
              </p>
            </div>
          </div>

          {marketLoading ? (
            <p className="loading-text">Loading market data...</p>
          ) : (
            <>
              {marketError ? (
                <div className="market-error-box">{marketError}</div>
              ) : null}

              {failedDiagnostics.length > 0 ? (
                <div className="market-diagnostics-box">
                  <h4>Live Data Diagnostics</h4>
                  {failedDiagnostics.map((item, index) => (
                    <div
                      key={`${item.asset}-${item.symbol}-${index}`}
                      className="diagnostic-item"
                    >
                      <strong>{item.asset}</strong> — {item.provider} (
                      {item.symbol}): {item.reason}
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="market-cards">
                <div
                  className={`market-card ${
                    selectedTrendKey === "gold" ? "active-market-card" : ""
                  }`}
                  onClick={() => setSelectedTrendKey("gold")}
                >
                  <p>{marketData.gold?.label || "Gold"}</p>
                  <h2>
                    {marketData.gold?.ok
                      ? formatCurrency(marketData.gold?.price, "$")
                      : "Unavailable"}
                  </h2>
                  <span
                    className={`market-status ${
                      marketData.gold?.ok ? "live" : "error"
                    }`}
                  >
                    {marketData.gold?.ok ? "● Live" : "⚠ Not Available"}
                  </span>
                  <div
                    className={
                      marketData.gold?.ok
                        ? getChangeClass(marketData.gold?.percentChange)
                        : ""
                    }
                  >
                    {marketData.gold?.ok
                      ? formatChange(marketData.gold?.percentChange)
                      : "No live change data"}
                  </div>
                  <div className="market-source">
                    {renderSource(marketData.gold?.source, marketData.gold?.ok)}
                  </div>
                  {!marketData.gold?.ok && marketData.gold?.reason ? (
                    <div className="market-item-error">
                      {marketData.gold.reason}
                    </div>
                  ) : null}
                </div>

                <div
                  className={`market-card ${
                    selectedTrendKey === "silver" ? "active-market-card" : ""
                  }`}
                  onClick={() => setSelectedTrendKey("silver")}
                >
                  <p>{marketData.silver?.label || "Silver"}</p>
                  <h2>
                    {marketData.silver?.ok
                      ? formatCurrency(marketData.silver?.price, "$")
                      : "Unavailable"}
                  </h2>
                  <span
                    className={`market-status ${
                      marketData.silver?.ok ? "live" : "error"
                    }`}
                  >
                    {marketData.silver?.ok ? "● Live" : "⚠ Not Available"}
                  </span>
                  <div
                    className={
                      marketData.silver?.ok
                        ? getChangeClass(marketData.silver?.percentChange)
                        : ""
                    }
                  >
                    {marketData.silver?.ok
                      ? formatChange(marketData.silver?.percentChange)
                      : "No live change data"}
                  </div>
                  <div className="market-source">
                    {renderSource(
                      marketData.silver?.source,
                      marketData.silver?.ok
                    )}
                  </div>
                  {!marketData.silver?.ok && marketData.silver?.reason ? (
                    <div className="market-item-error">
                      {marketData.silver.reason}
                    </div>
                  ) : null}
                </div>

                <div
                  className={`market-card ${
                    selectedTrendKey === "crudeOil" ? "active-market-card" : ""
                  }`}
                  onClick={() => setSelectedTrendKey("crudeOil")}
                >
                  <p>{marketData.crudeOil?.label || "Crude Oil"}</p>
                  <h2>
                    {marketData.crudeOil?.ok
                      ? formatCurrency(marketData.crudeOil?.price, "$")
                      : "Unavailable"}
                  </h2>
                  <span
                    className={`market-status ${
                      marketData.crudeOil?.ok ? "live" : "error"
                    }`}
                  >
                    {marketData.crudeOil?.ok ? "● Live" : "⚠ Not Available"}
                  </span>
                  <div
                    className={
                      marketData.crudeOil?.ok
                        ? getChangeClass(marketData.crudeOil?.percentChange)
                        : ""
                    }
                  >
                    {marketData.crudeOil?.ok
                      ? formatChange(marketData.crudeOil?.percentChange)
                      : marketData.crudeOil?.symbol || "CL=F"}
                  </div>
                  <div className="market-source">
                    {renderSource(
                      marketData.crudeOil?.source,
                      marketData.crudeOil?.ok
                    )}
                  </div>
                  {!marketData.crudeOil?.ok && marketData.crudeOil?.reason ? (
                    <div className="market-item-error">
                      {marketData.crudeOil.reason}
                    </div>
                  ) : null}
                </div>

                <div
                  className={`market-card ${
                    selectedTrendKey === "nifty" ? "active-market-card" : ""
                  }`}
                  onClick={() => setSelectedTrendKey("nifty")}
                >
                  <p>{marketData.nifty?.label || "Nifty 50"}</p>
                  <h2>
                    {marketData.nifty?.ok
                      ? formatCurrency(marketData.nifty?.price)
                      : "Unavailable"}
                  </h2>
                  <span
                    className={`market-status ${
                      marketData.nifty?.ok ? "live" : "error"
                    }`}
                  >
                    {marketData.nifty?.ok ? "● Live" : "⚠ Not Available"}
                  </span>
                  <div
                    className={
                      marketData.nifty?.ok
                        ? getChangeClass(marketData.nifty?.percentChange)
                        : ""
                    }
                  >
                    {marketData.nifty?.ok
                      ? formatChange(marketData.nifty?.percentChange)
                      : "No live change data"}
                  </div>
                  <div className="market-source">
                    {renderSource(
                      marketData.nifty?.source,
                      marketData.nifty?.ok
                    )}
                  </div>
                  {!marketData.nifty?.ok && marketData.nifty?.reason ? (
                    <div className="market-item-error">
                      {marketData.nifty.reason}
                    </div>
                  ) : null}
                </div>

                <div
                  className={`market-card ${
                    selectedTrendKey === "sensex" ? "active-market-card" : ""
                  }`}
                  onClick={() => setSelectedTrendKey("sensex")}
                >
                  <p>{marketData.sensex?.label || "Sensex"}</p>
                  <h2>
                    {marketData.sensex?.ok
                      ? formatCurrency(marketData.sensex?.price)
                      : "Unavailable"}
                  </h2>
                  <span
                    className={`market-status ${
                      marketData.sensex?.ok ? "live" : "error"
                    }`}
                  >
                    {marketData.sensex?.ok ? "● Live" : "⚠ Not Available"}
                  </span>
                  <div
                    className={
                      marketData.sensex?.ok
                        ? getChangeClass(marketData.sensex?.percentChange)
                        : ""
                    }
                  >
                    {marketData.sensex?.ok
                      ? formatChange(marketData.sensex?.percentChange)
                      : "No live change data"}
                  </div>
                  <div className="market-source">
                    {renderSource(
                      marketData.sensex?.source,
                      marketData.sensex?.ok
                    )}
                  </div>
                  {!marketData.sensex?.ok && marketData.sensex?.reason ? (
                    <div className="market-item-error">
                      {marketData.sensex.reason}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="trend-card">
                <div className="card-header trend-header">
                  <div>
                    <h3>{getTrendTitle()}</h3>
                    <p className="trend-subtext">
                      Hover on the chart to inspect OHLC and volume
                    </p>
                  </div>
                  <div className="trend-price-box">
                    <span className="trend-price-label">Current</span>
                    <strong>
                      {currentTrendAsset?.ok
                        ? formatCurrency(
                            currentTrendAsset?.price,
                            selectedTrendKey === "nifty" ||
                              selectedTrendKey === "sensex"
                              ? "₹"
                              : "$"
                          )
                        : "Unavailable"}
                    </strong>
                  </div>
                </div>

                <div
                  className="trend-line-chart"
                  ref={chartContainerRef}
                  onMouseMove={handleChartMove}
                  onMouseLeave={handleChartLeave}
                >
                  {currentTrendAsset?.ok && chartData ? (
                    <>
                      <svg
                        viewBox={`0 0 ${chartData.width} ${chartData.height}`}
                        className="trend-svg"
                        preserveAspectRatio="none"
                      >
                        <defs>
                          <linearGradient
                            id="crudeAreaFill"
                            x1="0"
                            x2="0"
                            y1="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="rgba(34, 197, 94, 0.40)"
                            />
                            <stop
                              offset="100%"
                              stopColor="rgba(34, 197, 94, 0.03)"
                            />
                          </linearGradient>

                          <filter id="chartGlow">
                            <feGaussianBlur
                              stdDeviation="4"
                              result="coloredBlur"
                            />
                            <feMerge>
                              <feMergeNode in="coloredBlur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>

                        {chartData.gridLines.map((line, index) => (
                          <g key={index}>
                            <line
                              x1="10"
                              y1={line.y}
                              x2={chartData.width - 65}
                              y2={line.y}
                              className="trend-grid-line"
                            />
                            <text
                              x={chartData.width - 55}
                              y={line.y + 4}
                              className="trend-axis-label"
                            >
                              {line.value.toFixed(2)}
                            </text>
                          </g>
                        ))}

                        <path
                          d={chartData.areaPath}
                          className="trend-area-path"
                        />
                        <path
                          d={chartData.linePath}
                          className="trend-main-line"
                        />

                        {hoveredPoint && (
                          <>
                            <line
                              x1={hoveredPoint.x}
                              y1={chartData.paddingTop}
                              x2={hoveredPoint.x}
                              y2={chartData.height - chartData.paddingBottom}
                              className="trend-hover-line"
                            />
                            <circle
                              cx={hoveredPoint.x}
                              cy={hoveredPoint.y}
                              r="5"
                              className="trend-active-dot"
                            />
                            <circle
                              cx={hoveredPoint.x}
                              cy={hoveredPoint.y}
                              r="11"
                              className="trend-active-dot-glow"
                            />
                          </>
                        )}

                        <circle
                          cx={chartData.lastPoint.x}
                          cy={chartData.lastPoint.y}
                          r="4"
                          className="trend-last-dot"
                        />
                      </svg>

                      {hoveredPoint && (
                        <div
                          className="trend-tooltip"
                          style={{
                            left:
                              hoveredPoint.x > chartData.width - 180
                                ? "auto"
                                : `${(hoveredPoint.x / chartData.width) * 100}%`,
                            right:
                              hoveredPoint.x > chartData.width - 180
                                ? "16px"
                                : "auto",
                            top: "16px",
                          }}
                        >
                          <div className="tooltip-time">
                            {hoveredPoint.time}
                          </div>

                          <div className="tooltip-row">
                            <span>Open</span>
                            <strong>
                              {formatChartNumber(hoveredPoint.open)}
                            </strong>
                          </div>

                          <div className="tooltip-row">
                            <span>High</span>
                            <strong>
                              {formatChartNumber(hoveredPoint.high)}
                            </strong>
                          </div>

                          <div className="tooltip-row">
                            <span>Low</span>
                            <strong>
                              {formatChartNumber(hoveredPoint.low)}
                            </strong>
                          </div>

                          <div className="tooltip-row">
                            <span>Close</span>
                            <strong>
                              {formatChartNumber(hoveredPoint.close)}
                            </strong>
                          </div>

                          <div className="tooltip-row">
                            <span>Volume</span>
                            <strong>
                              {Number.isFinite(Number(hoveredPoint.volume))
                                ? Number(hoveredPoint.volume).toLocaleString()
                                : "N/A"}
                            </strong>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="no-data-text">
                      {currentTrendAsset?.reason
                        ? `Trend unavailable: ${currentTrendAsset.reason}`
                        : "Real trend data unavailable (live feed required)"}
                    </p>
                  )}
                </div>

                {currentTrendAsset?.ok && chartData ? (
                  <div className="trend-footer-labels">
                    <span>{chartData.coords[0]?.time}</span>
                    <span>
                      {
                        chartData.coords[
                          Math.floor(chartData.coords.length * 0.33)
                        ]?.time
                      }
                    </span>
                    <span>
                      {
                        chartData.coords[
                          Math.floor(chartData.coords.length * 0.66)
                        ]?.time
                      }
                    </span>
                    <span>
                      {chartData.coords[chartData.coords.length - 1]?.time}
                    </span>
                  </div>
                ) : null}
              </div>
            </>
          )}
        </section>

        <section className="settings-card">
          <div className="card-header">
            <h3>Settings</h3>
          </div>

          {settingsMessage ? (
            <div className="settings-message">{settingsMessage}</div>
          ) : null}

          <div className="settings-grid">
            <div className="settings-panel">
              <h4>Profile</h4>

              <label className="settings-label">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={settings.fullName}
                onChange={handleSettingChange}
                className="settings-input"
                placeholder="Enter your full name"
              />

              <label className="settings-label">Email</label>
              <input
                type="email"
                name="email"
                value={settings.email}
                onChange={handleSettingChange}
                className="settings-input"
                placeholder="Enter your email"
              />
            </div>

            <div className="settings-panel">
              <h4>Preferences</h4>

              <label className="settings-label">Preferred Currency</label>
              <select
                name="currency"
                value={settings.currency}
                onChange={handleSettingChange}
                className="settings-input"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>

              <label className="settings-label">Theme Mode</label>
              <select
                name="theme"
                value={settings.theme}
                onChange={handleSettingChange}
                className="settings-input"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>

            <div className="settings-panel">
              <h4>Notifications</h4>

              <div className="settings-toggle-row">
                <span>Enable Notifications</span>
                <label className="switch">
                  <input
                    type="checkbox"
                    name="notifications"
                    checked={settings.notifications}
                    onChange={handleSettingChange}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="settings-toggle-row">
                <span>Auto Refresh Market Data</span>
                <label className="switch">
                  <input
                    type="checkbox"
                    name="autoRefresh"
                    checked={settings.autoRefresh}
                    onChange={handleSettingChange}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <label className="settings-label">
                Refresh Interval (seconds)
              </label>
              <select
                name="refreshInterval"
                value={settings.refreshInterval}
                onChange={handleSettingChange}
                className="settings-input"
              >
                <option value={30}>30 seconds</option>
                <option value={60}>60 seconds</option>
                <option value={120}>120 seconds</option>
                <option value={300}>300 seconds</option>
              </select>
            </div>
          </div>

          <div className="settings-actions">
            <button className="settings-save-btn" onClick={saveSettings}>
              Save Settings
            </button>
            <button className="settings-reset-btn" onClick={resetSettings}>
              Reset Settings
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;