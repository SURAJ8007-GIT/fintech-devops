const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const twilio = require("twilio");
const axios = require("axios");
const { admin, adminDb } = require("./firebaseAdmin.js");

const YahooFinance = require("yahoo-finance2").default;
const yahooFinance = new YahooFinance();

const WEBSITE_KNOWLEDGE = `
You are the official WhatsApp assistant for GROWWEALTH.

ABOUT GROWWEALTH:
GROWWEALTH is a fintech platform that helps users make smarter financial decisions.

It provides:
- Spending behavior insights
- Budgeting clarity
- AI-driven financial guidance
- Investment awareness (not trading platform)
- Consultation and support via WhatsApp

IMPORTANT RULES:
- Do NOT say "here is a response" or anything similar
- Do NOT act like an AI
- Do NOT repeat responses
- Do NOT invent features like trading, stocks, ETFs, tax strategies
- Keep answers short (3–5 lines max)
- Sound like a real human support assistant
- Be clear and professional
`;

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const PORT = process.env.PORT || 5000;
const OLLAMA_BASE_URL =
  process.env.OLLAMA_BASE_URL || "http://host.docker.internal:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3:latest";

const {
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_WHATSAPP_FROM,
  TWILIO_WHATSAPP_TO,
} = process.env;

const twilioClient =
  TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN
    ? twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
    : null;

// ----------------------
// Chat history
// ----------------------
const chatHistory = new Map();

function getUserHistory(userId) {
  if (!chatHistory.has(userId)) {
    chatHistory.set(userId, []);
  }
  return chatHistory.get(userId);
}

function pushUserHistory(userId, role, content) {
  const history = getUserHistory(userId);
  history.push({ role, content });

  if (history.length > 10) {
    history.splice(0, history.length - 10);
  }
}

// ----------------------
// Firestore helpers
// ----------------------
async function saveWhatsappMessage(fromNumber, body, direction) {
  try {
    const conversationRef = adminDb
      .collection("whatsappConversations")
      .doc(fromNumber);

    const snapshot = await conversationRef.get();

    if (!snapshot.exists) {
      await conversationRef.set({
        from: fromNumber,
        lastMessage: body,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } else {
      await conversationRef.update({
        lastMessage: body,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    await conversationRef.collection("messages").add({
      body,
      direction,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`✅ Saved ${direction} WhatsApp message for ${fromNumber}`);
  } catch (error) {
    console.error("FIRESTORE WHATSAPP SAVE ERROR:", error);
  }
}

async function saveContactRequest({ name, email, subject, message }) {
  try {
    await adminDb.collection("contactRequests").add({
      name,
      email,
      subject,
      message,
      status: "new",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log("✅ Contact request saved to Firestore");
  } catch (error) {
    console.error("FIRESTORE CONTACT SAVE ERROR:", error);
  }
}

// ----------------------
// AI reply function
// ----------------------
async function getAIReply(userMessage, fromNumber) {
  const history = getUserHistory(fromNumber);

  const conversationText = history
    .map(
      (msg) => `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`
    )
    .join("\n");

  const prompt = `
${WEBSITE_KNOWLEDGE}

Conversation:
${conversationText || "None"}

User: ${userMessage}

Reply naturally like a human support assistant:
`;

  try {
    console.log("🤖 Calling Ollama:", `${OLLAMA_BASE_URL}/api/generate`);

    const response = await axios.post(
      `${OLLAMA_BASE_URL}/api/generate`,
      {
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        options: {
          temperature: 0.1,
        },
      },
      {
        timeout: 60000,
      }
    );

    let reply = response?.data?.response?.trim();

    if (reply) {
      reply = reply
        .replace(/here.?s.*response:?/gi, "")
        .replace(/possible response:?/gi, "")
        .replace(/as an ai.*$/gi, "")
        .trim();
    }

    return reply || "I can help with product info, support, or consultation.";
  } catch (error) {
    console.error("OLLAMA ERROR:", error.response?.data || error.message);
    return "Sorry, something went wrong. Please try again.";
  }
}

// ----------------------
// Market data helpers
// ----------------------
const safeNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const buildUnavailableAsset = ({ symbol, label, source, reason }) => ({
  symbol,
  label,
  price: null,
  percentChange: null,
  ok: false,
  source,
  reason,
});

const buildDiagnostic = ({
  asset,
  provider,
  symbol,
  ok,
  startedAt,
  reason,
  httpStatus = 200,
}) => ({
  asset,
  provider,
  symbol,
  ok,
  httpStatus,
  durationMs: Date.now() - startedAt,
  reason,
});

const fetchYahooQuote = async (symbol, label, diagnostics = []) => {
  const startedAt = Date.now();

  try {
    const data = await yahooFinance.quote(symbol);

    const price =
      safeNumber(data?.regularMarketPrice) ??
      safeNumber(data?.postMarketPrice) ??
      safeNumber(data?.preMarketPrice);

    let percentChange = safeNumber(data?.regularMarketChangePercent);

    if (
      percentChange == null &&
      safeNumber(data?.regularMarketChange) != null &&
      safeNumber(data?.regularMarketPreviousClose) != null
    ) {
      const prev = safeNumber(data.regularMarketPreviousClose);
      if (prev) {
        percentChange = (safeNumber(data.regularMarketChange) / prev) * 100;
      }
    }

    if (price == null) {
      const reason = "No market price returned from Yahoo Finance";

      diagnostics.push(
        buildDiagnostic({
          asset: label,
          provider: "Yahoo Finance",
          symbol,
          ok: false,
          startedAt,
          reason,
        })
      );

      return buildUnavailableAsset({
        symbol,
        label,
        source: "Yahoo Finance",
        reason,
      });
    }

    diagnostics.push(
      buildDiagnostic({
        asset: label,
        provider: "Yahoo Finance",
        symbol,
        ok: true,
        startedAt,
        reason: "Live quote fetched successfully",
      })
    );

    return {
      symbol,
      label,
      price,
      percentChange,
      ok: true,
      source: "Yahoo Finance",
      reason: "",
      raw: data,
    };
  } catch (error) {
    const reason = error.message || "Unknown Yahoo Finance error";

    diagnostics.push(
      buildDiagnostic({
        asset: label,
        provider: "Yahoo Finance",
        symbol,
        ok: false,
        startedAt,
        reason,
        httpStatus: 0,
      })
    );

    return buildUnavailableAsset({
      symbol,
      label,
      source: "Yahoo Finance",
      reason,
    });
  }
};

const normalizeYahooChart = (chart) => {
  const result = Array.isArray(chart?.quotes) ? chart.quotes : [];

  const numericPoints = result
    .map((item) => ({
      time: item?.date
        ? new Date(item.date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "N/A",
      open: safeNumber(item?.open),
      high: safeNumber(item?.high),
      low: safeNumber(item?.low),
      close: safeNumber(item?.close),
      volume: safeNumber(item?.volume) || 0,
    }))
    .filter(
      (point) =>
        point.open != null &&
        point.high != null &&
        point.low != null &&
        point.close != null &&
        point.close > 0
    );

  if (!numericPoints.length) return [];

  const closes = numericPoints.map((p) => p.close).sort((a, b) => a - b);
  const median = closes[Math.floor(closes.length / 2)];

  return numericPoints.filter(
    (p) => p.close >= median * 0.7 && p.close <= median * 1.3
  );
};

const fetchYahooTrend = async (symbol, label, diagnostics = []) => {
  const startedAt = Date.now();

  try {
    const chart = await yahooFinance.chart(symbol, {
      period1: new Date(Date.now() - 24 * 60 * 60 * 1000),
      period2: new Date(),
      interval: "5m",
    });

    const points = normalizeYahooChart(chart);

    if (!points.length) {
      const reason = "No valid trend points returned from Yahoo Finance";

      diagnostics.push(
        buildDiagnostic({
          asset: label,
          provider: "Yahoo Finance",
          symbol,
          ok: false,
          startedAt,
          reason,
        })
      );

      return [];
    }

    diagnostics.push(
      buildDiagnostic({
        asset: label,
        provider: "Yahoo Finance",
        symbol,
        ok: true,
        startedAt,
        reason: "Trend fetched successfully",
      })
    );

    return points;
  } catch (error) {
    const reason = error.message || "Unknown Yahoo Finance chart error";

    diagnostics.push(
      buildDiagnostic({
        asset: label,
        provider: "Yahoo Finance",
        symbol,
        ok: false,
        startedAt,
        reason,
        httpStatus: 0,
      })
    );

    return [];
  }
};

const buildMessage = (assets) => {
  const liveAssets = assets.filter((a) => a.ok).map((a) => a.label);
  const unavailableAssets = assets.filter((a) => !a.ok).map((a) => a.label);

  const parts = [];

  if (liveAssets.length) parts.push(`${liveAssets.join(", ")} live`);
  if (unavailableAssets.length) {
    parts.push(`${unavailableAssets.join(", ")} unavailable`);
  }

  return parts.length ? `${parts.join(". ")}.` : "No market data available.";
};

const trendSymbolMap = {
  gold: { symbol: "GC=F", label: "Gold Trend" },
  silver: { symbol: "SI=F", label: "Silver Trend" },
  crudeOil: { symbol: "CL=F", label: "Crude Oil Trend" },
  nifty: { symbol: "^NSEI", label: "Nifty 50 Trend" },
  sensex: { symbol: "^BSESN", label: "Sensex Trend" },
};

// ----------------------
// Market data route
// ----------------------
app.get("/api/market-data", async (req, res) => {
  const diagnostics = [];
  const selectedTrendKey = req.query.trendKey || "crudeOil";
  const trendConfig =
    trendSymbolMap[selectedTrendKey] || trendSymbolMap.crudeOil;

  try {
    const [gold, silver, crudeOil, nifty, sensex, trend] = await Promise.all([
      fetchYahooQuote("GC=F", "Gold", diagnostics),
      fetchYahooQuote("SI=F", "Silver", diagnostics),
      fetchYahooQuote("CL=F", "Crude Oil", diagnostics),
      fetchYahooQuote("^NSEI", "Nifty 50", diagnostics),
      fetchYahooQuote("^BSESN", "Sensex", diagnostics),
      fetchYahooTrend(trendConfig.symbol, trendConfig.label, diagnostics),
    ]);

    const assets = [gold, silver, crudeOil, nifty, sensex];
    const partial = assets.some((a) => !a.ok);

    res.json({
      success: assets.some((a) => a.ok),
      partial,
      message: buildMessage(assets),
      selectedTrendKey,
      data: {
        gold,
        silver,
        crudeOil,
        nifty,
        sensex,
        trend,
      },
      diagnostics,
    });
  } catch (error) {
    console.error("MARKET API ERROR:", error);

    res.status(500).json({
      success: false,
      partial: false,
      message: "Market data service failed unexpectedly.",
      selectedTrendKey,
      data: {
        gold: buildUnavailableAsset({
          symbol: "GC=F",
          label: "Gold",
          source: "Yahoo Finance",
          reason: "Unexpected backend error",
        }),
        silver: buildUnavailableAsset({
          symbol: "SI=F",
          label: "Silver",
          source: "Yahoo Finance",
          reason: "Unexpected backend error",
        }),
        crudeOil: buildUnavailableAsset({
          symbol: "CL=F",
          label: "Crude Oil",
          source: "Yahoo Finance",
          reason: "Unexpected backend error",
        }),
        nifty: buildUnavailableAsset({
          symbol: "^NSEI",
          label: "Nifty 50",
          source: "Yahoo Finance",
          reason: "Unexpected backend error",
        }),
        sensex: buildUnavailableAsset({
          symbol: "^BSESN",
          label: "Sensex",
          source: "Yahoo Finance",
          reason: "Unexpected backend error",
        }),
        trend: [],
      },
      diagnostics: [
        {
          asset: "backend",
          provider: "server",
          symbol: "N/A",
          ok: false,
          httpStatus: 500,
          durationMs: 0,
          reason: error.message || "Unknown backend error",
        },
      ],
    });
  }
});

// ----------------------
// Contact route
// ----------------------
app.post("/api/contact", async (req, res) => {
  try {
    if (!twilioClient) {
      return res.status(500).json({
        success: false,
        message: "Twilio is not configured in .env",
      });
    }

    if (!process.env.CONTACT_WHATSAPP_TO) {
      return res.status(500).json({
        success: false,
        message: "CONTACT_WHATSAPP_TO is missing in .env",
      });
    }

    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const body =
      `📩 New Consultation Request\n\n` +
      `👤 Name: ${name}\n` +
      `📧 Email: ${email}\n` +
      `📝 Subject: ${subject}\n` +
      `💬 Message: ${message}`;

    const twilioResponse = await twilioClient.messages.create({
      from: TWILIO_WHATSAPP_FROM,
      to: process.env.CONTACT_WHATSAPP_TO,
      body,
    });

    await saveContactRequest({ name, email, subject, message });

    await adminDb.collection("contactRequests").add({
      name,
      email,
      subject,
      message,
      status: "new",
      sentTo: process.env.CONTACT_WHATSAPP_TO,
      twilioSid: twilioResponse.sid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log("✅ Contact form WhatsApp sent:", twilioResponse.sid);

    return res.status(200).json({
      success: true,
      message: "Message sent successfully.",
    });
  } catch (error) {
    console.error(
      "CONTACT API ERROR:",
      error.response?.data || error.message || error
    );

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to send message.",
    });
  }
});

// ----------------------
// WhatsApp webhook
// ----------------------
app.post("/api/whatsapp/incoming", async (req, res) => {
  try {
    console.log("📩 Incoming:", req.body);

    const incomingMsg = String(req.body.Body || "").trim();
    const fromNumber = String(req.body.From || "unknown");

    // Reply to Twilio immediately so webhook does not time out
    res.status(200).send("OK");

    if (!incomingMsg) {
      console.log("⚠️ Empty incoming WhatsApp message");
      return;
    }

    if (!twilioClient) {
      console.log("⚠️ Twilio client not configured");
      return;
    }

    pushUserHistory(fromNumber, "user", incomingMsg);
    await saveWhatsappMessage(fromNumber, incomingMsg, "inbound");

    const aiReply = await getAIReply(incomingMsg, fromNumber);

    pushUserHistory(fromNumber, "assistant", aiReply);
    await saveWhatsappMessage(fromNumber, aiReply, "outbound");

    await twilioClient.messages.create({
      from: TWILIO_WHATSAPP_FROM,
      to: fromNumber,
      body: aiReply,
    });

    console.log("✅ WhatsApp AI reply sent to:", fromNumber);
  } catch (error) {
    console.error("WEBHOOK ERROR:", error);

    try {
      const fromNumber = String(req.body?.From || "unknown");
      if (twilioClient && fromNumber !== "unknown") {
        await twilioClient.messages.create({
          from: TWILIO_WHATSAPP_FROM,
          to: fromNumber,
          body: "Sorry, something went wrong. Please try again.",
        });
        console.log("✅ Fallback WhatsApp reply sent to:", fromNumber);
      }
    } catch (sendError) {
      console.error("FALLBACK SEND ERROR:", sendError.message || sendError);
    }
  }
});

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`🤖 Ollama Base URL: ${OLLAMA_BASE_URL}`);
  console.log(`🤖 Ollama Model: ${OLLAMA_MODEL}`);
});