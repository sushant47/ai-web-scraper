import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import * as cheerio from "cheerio";
import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const AI_PROVIDER = (process.env.AI_PROVIDER || "gemini").toLowerCase();

app.use(cors());
app.use(express.json());

const GEMINI_MODELS = [
  process.env.GEMINI_MODEL || "gemini-helium",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
];

const SYSTEM_PROMPT =
  "You are a concise, accurate research assistant. Summarize the provided webpage text clearly using a brief 2-3 sentence overview followed by 3-5 key bullet points.";

function isRetryable503(err) {
  const msg = String(err?.message || err || "");
  return (
    err?.status === 503 ||
    err?.code === 503 ||
    msg.includes("503") ||
    msg.toLowerCase().includes("high demand")
  );
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function summarizeWithGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing in backend/.env");

  const ai = new GoogleGenAI({ apiKey });
  let lastError;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const interaction = await ai.interactions.create({
          model,
          system_instruction: SYSTEM_PROMPT,
          input: prompt,
          generation_config: {
            temperature: 0.4,
            thinking_level: "low",
          },
        });
        return interaction.output_text;
      } catch (err) {
        lastError = err;
        if (!isRetryable503(err)) throw err;
        if (attempt === 0) await sleep(1500 * (attempt + 1));
      }
    }
  }

  throw lastError;
}

async function summarizeWithGroq(prompt) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing in backend/.env");
  }
  const groq = new Groq({ apiKey });
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.4,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
  });
  return completion.choices[0]?.message?.content || "";
}

app.get("/", (req, res) => {
  res.json({
    status: "OK",
    provider: AI_PROVIDER,
    message: "AI Web Scraper API is running.",
  });
});

app.post("/api/summarize", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "Please provide a valid URL." });
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Invalid protocol");
    }
  } catch {
    return res.status(400).json({
      error: "Invalid URL format. Please include http:// or https://",
    });
  }

  try {
    const response = await fetch(parsedUrl.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; AIWebScraperBot/1.0)",
      },
    });

    if (!response.ok) {
      return res.status(400).json({
        error: `Failed to fetch webpage (HTTP ${response.status}).`,
      });
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    $("script, style, nav, footer, header, noscript, iframe, svg").remove();

    const pageTitle = $("title").text().trim() || parsedUrl.hostname;
    const rawText = $("body").text().replace(/\s+/g, " ").trim();

    if (!rawText || rawText.length < 50) {
      return res.status(422).json({
        error:
          "Could not extract enough readable text from this page (it may require JavaScript rendering).",
      });
    }

    const truncatedText = rawText.slice(0, 25000);
    const prompt = `Page Title: ${pageTitle}\nURL: ${parsedUrl.toString()}\n\nContent:\n${truncatedText}`;

    let summary;
    if (AI_PROVIDER === "groq") {
      summary = await summarizeWithGroq(prompt);
    } else if (process.env.GEMINI_API_KEY) {
      summary = await summarizeWithGemini(prompt);
    } else if (process.env.GROQ_API_KEY) {
      summary = await summarizeWithGroq(prompt);
    } else {
      throw new Error(
        "No AI API key configured. Add GEMINI_API_KEY or GROQ_API_KEY to backend/.env",
      );
    }

    res.json({
      title: pageTitle,
      url: parsedUrl.toString(),
      summary,
    });
  } catch (error) {
    console.error("Scraping/AI error:", error);
    res.status(500).json({
      error:
        error.message ||
        "An error occurred while scraping or summarizing the webpage.",
    });
  }
});

app.listen(PORT, () => {
  console.log(
    `Backend server running on http://localhost:${PORT} (provider: ${AI_PROVIDER})`,
  );
});
