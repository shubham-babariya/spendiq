import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { BANKS, simulateReward, type PreloadedCard } from "../lib/preloaded-data";

interface ChatHistoryItem {
  role: "user" | "assistant" | "model";
  text: string;
}

function sanitizeHistory(raw: unknown): ChatHistoryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === "object")
    .map((item) => {
      const maybe = item as { role?: unknown; text?: unknown };
      const role: ChatHistoryItem["role"] =
        maybe.role === "assistant" ? "assistant" : maybe.role === "model" ? "model" : "user";
      const text = typeof maybe.text === "string" ? maybe.text.trim() : "";
      return { role, text };
    })
    .filter((item) => item.text.length > 0)
    .slice(-8);
}

function extractGeminiText(payload: any): string {
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  const text = parts
    .map((part) => (typeof part?.text === "string" ? part.text : ""))
    .join("")
    .trim();
  return text;
}

type SpendCategory =
  | "Fuel"
  | "Groceries"
  | "Dining"
  | "Travel"
  | "Shopping"
  | "Utilities"
  | "Entertainment";

const CATEGORY_KEYWORDS: Record<SpendCategory, string[]> = {
  Fuel: ["fuel", "petrol", "diesel"],
  Groceries: ["grocery", "groceries", "kirana", "supermarket"],
  Dining: ["dining", "restaurant", "zomato", "swiggy", "food"],
  Travel: ["travel", "flight", "hotel", "train", "trip"],
  Shopping: ["shopping", "amazon", "flipkart", "online shopping"],
  Utilities: ["utility", "utilities", "bill", "electricity", "mobile bill", "recharge"],
  Entertainment: ["entertainment", "movie", "ott", "streaming", "netflix", "prime"],
};

const DEFAULT_CATEGORY_WEIGHTS: Array<{ category: SpendCategory; weight: number }> = [
  { category: "Shopping", weight: 0.3 },
  { category: "Groceries", weight: 0.2 },
  { category: "Dining", weight: 0.15 },
  { category: "Utilities", weight: 0.15 },
  { category: "Fuel", weight: 0.1 },
  { category: "Entertainment", weight: 0.05 },
  { category: "Travel", weight: 0.05 },
];

function isCardRecommendationQuestion(message: string): boolean {
  const text = message.toLowerCase();
  const cardIntent = text.includes("credit card") || text.includes("card");
  const recommendationIntent =
    text.includes("best") ||
    text.includes("top") ||
    text.includes("suggest") ||
    text.includes("recommend") ||
    text.includes("which one");
  return cardIntent && recommendationIntent;
}

function parseMonthlySpendAmount(message: string): number {
  const text = message.toLowerCase();
  const amountRegex = /(\d+(?:\.\d+)?)\s*(k|thousand|l|lac|lakh)?\s*(inr|rs|rupees)?/g;
  const matches = Array.from(text.matchAll(amountRegex));

  for (const match of matches) {
    const raw = Number(match[1]);
    if (!Number.isFinite(raw) || raw <= 0) continue;
    const unit = match[2];
    if (unit === "k" || unit === "thousand") return Math.round(raw * 1000);
    if (unit === "l" || unit === "lac" || unit === "lakh") return Math.round(raw * 100000);
    if (raw >= 1000) return Math.round(raw);
  }

  return 10000;
}

function detectTargetCategories(message: string): SpendCategory[] {
  const text = message.toLowerCase();
  const detected = (Object.entries(CATEGORY_KEYWORDS) as Array<[SpendCategory, string[]]>)
    .filter(([, keywords]) => keywords.some((k) => text.includes(k)))
    .map(([category]) => category);

  if (detected.length > 0) return detected;
  return DEFAULT_CATEGORY_WEIGHTS.map((x) => x.category);
}

function buildCategorySplit(total: number, categories: SpendCategory[]): Array<{ category: SpendCategory; amount: number }> {
  if (categories.length === 0) return [];

  if (categories.length === DEFAULT_CATEGORY_WEIGHTS.length) {
    return DEFAULT_CATEGORY_WEIGHTS.map((x) => ({ category: x.category, amount: Math.round(total * x.weight) }));
  }

  const perCategory = Math.round(total / categories.length);
  return categories.map((category) => ({ category, amount: perCategory }));
}

function estimateCardMonthlyRewards(card: PreloadedCard, spendSplit: Array<{ category: SpendCategory; amount: number }>): number {
  const totalReward = spendSplit.reduce((sum, item) => {
    const reward = simulateReward(card, item.category, item.amount);
    return sum + reward;
  }, 0);
  return Math.round(totalReward);
}

function buildCardRecommendationReply(message: string): string | null {
  if (!isCardRecommendationQuestion(message)) return null;

  const monthlySpend = parseMonthlySpendAmount(message);
  const categories = detectTargetCategories(message);
  const spendSplit = buildCategorySplit(monthlySpend, categories);

  const allCards = BANKS.flatMap((bank) =>
    bank.cards
      .filter((card) => card.type === "credit")
      .map((card) => ({ bankName: bank.name, card }))
  );

  const ranked = allCards
    .map((item) => {
      const reward = estimateCardMonthlyRewards(item.card, spendSplit);
      const feeMonthly = Math.round(item.card.annualFee / 12);
      const net = reward - feeMonthly;
      return { ...item, reward, feeMonthly, net };
    })
    .sort((a, b) => b.net - a.net)
    .slice(0, 5);

  if (ranked.length === 0) return null;

  const categoryLine = categories.join(", ");
  const lines = [
    `Top credit cards for approx Rs ${monthlySpend.toLocaleString("en-IN")}/month spend:`,
    `Spend focus considered: ${categoryLine}.`,
    "",
  ];

  ranked.forEach((entry, index) => {
    lines.push(
      `${index + 1}. ${entry.bankName} ${entry.card.name} | Est. rewards: Rs ${entry.reward}/mo | Annual fee: Rs ${entry.card.annualFee} (~Rs ${entry.feeMonthly}/mo) | Net: Rs ${entry.net}/mo`
    );
  });

  lines.push("");
  lines.push("Note: card photos are not available in AI chat yet, but I can add card images in the next update.");
  lines.push("If you share your top 2 categories, I can narrow this to the single best card.");

  return lines.join("\n");
}

function toSafeErrorDetails(errorBody: string): string {
  return errorBody.replace(/\s+/g, " ").trim().slice(0, 500);
}

function classifyGeminiError(errorBody: string): string {
  const normalized = errorBody.toLowerCase();
  if (normalized.includes("reported as leaked")) {
    return "Gemini API key is blocked (reported as leaked). Generate a new key in AI Studio.";
  }
  if (normalized.includes("api key not valid") || normalized.includes("permission_denied")) {
    return "Gemini API key is invalid or lacks permission.";
  }
  if (normalized.includes("not found") || normalized.includes("model")) {
    return "Gemini model is unavailable for this key/project. Try another model.";
  }
  return "Gemini request failed";
}

async function handleChat(req: Request, res: Response) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      message: "Server is missing GEMINI_API_KEY. Add it to your environment and restart the server.",
    });
  }

  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) {
    return res.status(400).json({ message: "message is required" });
  }

  const deterministicReply = buildCardRecommendationReply(message);
  if (deterministicReply) {
    return res.json({
      reply: deterministicReply,
      source: "local-card-engine",
    });
  }

  const history = sanitizeHistory(req.body?.history);
  const modelCandidates = (process.env.GEMINI_MODEL
    ? [process.env.GEMINI_MODEL]
    : ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest"]
  ).filter(Boolean);

  const contents = [
    ...history.map((item) => ({
      role: item.role === "assistant" ? "model" : item.role,
      parts: [{ text: item.text }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const systemInstruction = [
    "You are SPENDIQ AI, a practical Indian personal-finance assistant.",
    "Give concise, actionable answers about spending, credit cards, subscriptions, savings, SIP, EMI, and budgeting.",
    "Prefer INR examples and realistic numbers.",
    "Avoid legal, tax, or investment guarantees.",
  ].join(" ");

  try {
    let lastError = "";

    for (const model of modelCandidates) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const geminiRes = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 700,
          },
        }),
      });

      if (!geminiRes.ok) {
        const errorBody = await geminiRes.text();
        lastError = errorBody;
        continue;
      }

      const payload = await geminiRes.json();
      const reply = extractGeminiText(payload);
      if (!reply) {
        return res.status(502).json({ message: "Gemini returned an empty response" });
      }

      return res.json({ reply, model });
    }

    return res.status(502).json({
      message: classifyGeminiError(lastError),
      details: toSafeErrorDetails(lastError),
      triedModels: modelCandidates,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to process AI chat request",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/ai/chat", handleChat);

  const httpServer = createServer(app);

  return httpServer;
}
