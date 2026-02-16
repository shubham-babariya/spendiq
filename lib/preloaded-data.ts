export interface PreloadedSubscription {
  id: string;
  name: string;
  category: string;
  icon: string;
  plans: SubscriptionPlan[];
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  amount: number;
  frequency: "monthly" | "yearly";
  description?: string;
}

export const PRELOADED_SUBSCRIPTIONS: PreloadedSubscription[] = [
  {
    id: "netflix",
    name: "Netflix",
    category: "Streaming",
    icon: "tv-outline",
    plans: [
      { id: "netflix_mobile", name: "Mobile", amount: 149, frequency: "monthly", description: "1 device, 480p" },
      { id: "netflix_basic", name: "Basic", amount: 199, frequency: "monthly", description: "1 device, 720p" },
      { id: "netflix_standard", name: "Standard", amount: 499, frequency: "monthly", description: "2 devices, 1080p" },
      { id: "netflix_premium", name: "Premium", amount: 649, frequency: "monthly", description: "4 devices, 4K" },
    ],
  },
  {
    id: "prime",
    name: "Prime Video",
    category: "Streaming",
    icon: "play-outline",
    plans: [
      { id: "prime_monthly", name: "Monthly", amount: 299, frequency: "monthly" },
      { id: "prime_yearly", name: "Yearly", amount: 1499, frequency: "yearly", description: "Save 58% vs monthly" },
    ],
  },
  {
    id: "hotstar",
    name: "Disney+ Hotstar",
    category: "Streaming",
    icon: "star-outline",
    plans: [
      { id: "hotstar_mobile", name: "Mobile", amount: 149, frequency: "monthly" },
      { id: "hotstar_super", name: "Super", amount: 299, frequency: "monthly" },
      { id: "hotstar_premium", name: "Premium", amount: 499, frequency: "monthly" },
      { id: "hotstar_yearly", name: "Super Yearly", amount: 1499, frequency: "yearly", description: "Save 58%" },
    ],
  },
  {
    id: "sonyliv",
    name: "SonyLIV",
    category: "Streaming",
    icon: "film-outline",
    plans: [
      { id: "sony_mobile", name: "Mobile", amount: 299, frequency: "monthly" },
      { id: "sony_premium", name: "Premium", amount: 699, frequency: "monthly" },
      { id: "sony_yearly", name: "Premium Yearly", amount: 999, frequency: "yearly" },
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    category: "Music",
    icon: "musical-notes-outline",
    plans: [
      { id: "spotify_individual", name: "Individual", amount: 119, frequency: "monthly" },
      { id: "spotify_duo", name: "Duo", amount: 149, frequency: "monthly", description: "2 accounts" },
      { id: "spotify_family", name: "Family", amount: 179, frequency: "monthly", description: "Up to 6 accounts" },
      { id: "spotify_yearly", name: "Individual Yearly", amount: 1189, frequency: "yearly", description: "Save 17%" },
    ],
  },
  {
    id: "applemusic",
    name: "Apple Music",
    category: "Music",
    icon: "headset-outline",
    plans: [
      { id: "apple_individual", name: "Individual", amount: 99, frequency: "monthly" },
      { id: "apple_family", name: "Family", amount: 149, frequency: "monthly", description: "Up to 6 members" },
      { id: "apple_yearly", name: "Individual Yearly", amount: 999, frequency: "yearly" },
    ],
  },
  {
    id: "youtube_premium",
    name: "YouTube Premium",
    category: "Streaming",
    icon: "logo-youtube",
    plans: [
      { id: "yt_individual", name: "Individual", amount: 149, frequency: "monthly" },
      { id: "yt_family", name: "Family", amount: 249, frequency: "monthly", description: "Up to 5 members" },
      { id: "yt_yearly", name: "Individual Yearly", amount: 1290, frequency: "yearly", description: "Save 28%" },
    ],
  },
  {
    id: "icloud",
    name: "iCloud+",
    category: "Cloud",
    icon: "cloud-outline",
    plans: [
      { id: "icloud_50", name: "50 GB", amount: 75, frequency: "monthly" },
      { id: "icloud_200", name: "200 GB", amount: 219, frequency: "monthly" },
      { id: "icloud_2tb", name: "2 TB", amount: 749, frequency: "monthly" },
    ],
  },
  {
    id: "gdrive",
    name: "Google One",
    category: "Cloud",
    icon: "logo-google",
    plans: [
      { id: "g_100", name: "100 GB", amount: 130, frequency: "monthly" },
      { id: "g_200", name: "200 GB", amount: 210, frequency: "monthly" },
      { id: "g_2tb", name: "2 TB", amount: 650, frequency: "monthly" },
      { id: "g_yearly", name: "100 GB Yearly", amount: 1300, frequency: "yearly" },
    ],
  },
  {
    id: "jio",
    name: "Jio Recharge",
    category: "Telecom",
    icon: "phone-portrait-outline",
    plans: [
      { id: "jio_239", name: "1.5GB/day 28d", amount: 239, frequency: "monthly" },
      { id: "jio_299", name: "2GB/day 28d", amount: 299, frequency: "monthly" },
      { id: "jio_533", name: "1.5GB/day 56d", amount: 533, frequency: "monthly" },
      { id: "jio_2999", name: "2.5GB/day 365d", amount: 2999, frequency: "yearly" },
    ],
  },
  {
    id: "airtel",
    name: "Airtel Recharge",
    category: "Telecom",
    icon: "cellular-outline",
    plans: [
      { id: "air_239", name: "1.5GB/day 28d", amount: 239, frequency: "monthly" },
      { id: "air_299", name: "2GB/day 28d", amount: 299, frequency: "monthly" },
      { id: "air_455", name: "1GB/day 56d", amount: 455, frequency: "monthly" },
      { id: "air_2999", name: "2GB/day 365d", amount: 2999, frequency: "yearly" },
    ],
  },
  {
    id: "notion",
    name: "Notion",
    category: "Productivity",
    icon: "documents-outline",
    plans: [
      { id: "notion_plus", name: "Plus", amount: 650, frequency: "monthly" },
      { id: "notion_yearly", name: "Plus Yearly", amount: 6000, frequency: "yearly", description: "Save 23%" },
    ],
  },
  {
    id: "chatgpt",
    name: "ChatGPT Plus",
    category: "Productivity",
    icon: "chatbubble-ellipses-outline",
    plans: [
      { id: "gpt_plus", name: "Plus", amount: 1650, frequency: "monthly" },
    ],
  },
  {
    id: "zerodha",
    name: "Zerodha",
    category: "Finance",
    icon: "bar-chart-outline",
    plans: [
      { id: "zerodha_free", name: "Demat (AMC)", amount: 300, frequency: "yearly", description: "Annual maintenance" },
    ],
  },
  {
    id: "groww",
    name: "Groww",
    category: "Finance",
    icon: "trending-up-outline",
    plans: [
      { id: "groww_free", name: "Demat (AMC)", amount: 0, frequency: "yearly", description: "Free" },
    ],
  },
  {
    id: "gym",
    name: "Gym Membership",
    category: "Fitness",
    icon: "barbell-outline",
    plans: [
      { id: "gym_monthly", name: "Monthly", amount: 1500, frequency: "monthly" },
      { id: "gym_quarterly", name: "Quarterly", amount: 3500, frequency: "monthly", description: "3 month pack" },
      { id: "gym_yearly", name: "Yearly", amount: 10000, frequency: "yearly", description: "Save 44%" },
    ],
  },
  {
    id: "cultfit",
    name: "Cult.fit",
    category: "Fitness",
    icon: "fitness-outline",
    plans: [
      { id: "cult_elite", name: "Elite", amount: 1299, frequency: "monthly" },
      { id: "cult_yearly", name: "Elite Yearly", amount: 9999, frequency: "yearly", description: "Save 36%" },
    ],
  },
];

export interface BankInfo {
  id: string;
  name: string;
  logo: string;
  cards: PreloadedCard[];
}

export interface PreloadedCard {
  id: string;
  name: string;
  type: "credit" | "debit";
  rewardPercent: number;
  annualFee: number;
  categories: CategoryBenefit[];
  maxCashbackPerMonth?: number;
  color: string;
}

export interface CategoryBenefit {
  category: string;
  rewardPercent: number;
  maxCashback?: number;
}

export const BANKS: BankInfo[] = [
  {
    id: "hdfc",
    name: "HDFC Bank",
    logo: "business-outline",
    cards: [
      {
        id: "hdfc_regalia",
        name: "Regalia",
        type: "credit",
        rewardPercent: 4,
        annualFee: 2500,
        color: "#1A1A2E",
        categories: [
          { category: "Dining", rewardPercent: 5 },
          { category: "Travel", rewardPercent: 4 },
          { category: "Shopping", rewardPercent: 2 },
          { category: "Groceries", rewardPercent: 2 },
        ],
      },
      {
        id: "hdfc_millennia",
        name: "Millennia",
        type: "credit",
        rewardPercent: 5,
        annualFee: 1000,
        color: "#16213E",
        maxCashbackPerMonth: 750,
        categories: [
          { category: "Shopping", rewardPercent: 5, maxCashback: 750 },
          { category: "Dining", rewardPercent: 5, maxCashback: 750 },
          { category: "Entertainment", rewardPercent: 5, maxCashback: 750 },
          { category: "Fuel", rewardPercent: 1 },
        ],
      },
      {
        id: "hdfc_infinia",
        name: "Infinia",
        type: "credit",
        rewardPercent: 5,
        annualFee: 12500,
        color: "#0F3460",
        categories: [
          { category: "Travel", rewardPercent: 5 },
          { category: "Dining", rewardPercent: 5 },
          { category: "Shopping", rewardPercent: 3.3 },
          { category: "Groceries", rewardPercent: 3.3 },
        ],
      },
      {
        id: "hdfc_swiggy",
        name: "Swiggy Card",
        type: "credit",
        rewardPercent: 10,
        annualFee: 500,
        color: "#2C2C54",
        maxCashbackPerMonth: 500,
        categories: [
          { category: "Dining", rewardPercent: 10, maxCashback: 500 },
          { category: "Shopping", rewardPercent: 5, maxCashback: 500 },
          { category: "Entertainment", rewardPercent: 5, maxCashback: 500 },
        ],
      },
    ],
  },
  {
    id: "icici",
    name: "ICICI Bank",
    logo: "business-outline",
    cards: [
      {
        id: "icici_amazon",
        name: "Amazon Pay Card",
        type: "credit",
        rewardPercent: 5,
        annualFee: 500,
        color: "#1B1B2F",
        categories: [
          { category: "Shopping", rewardPercent: 5 },
          { category: "Groceries", rewardPercent: 2 },
          { category: "Fuel", rewardPercent: 1 },
          { category: "Utilities", rewardPercent: 1 },
        ],
      },
      {
        id: "icici_sapphiro",
        name: "Sapphiro",
        type: "credit",
        rewardPercent: 4,
        annualFee: 3500,
        color: "#3D3D6B",
        categories: [
          { category: "Travel", rewardPercent: 4 },
          { category: "Dining", rewardPercent: 4 },
          { category: "Entertainment", rewardPercent: 4 },
        ],
      },
      {
        id: "icici_coral",
        name: "Coral",
        type: "credit",
        rewardPercent: 2,
        annualFee: 500,
        color: "#474787",
        categories: [
          { category: "Dining", rewardPercent: 3 },
          { category: "Entertainment", rewardPercent: 3 },
          { category: "Shopping", rewardPercent: 2 },
        ],
      },
    ],
  },
  {
    id: "axis",
    name: "Axis Bank",
    logo: "business-outline",
    cards: [
      {
        id: "axis_flipkart",
        name: "Flipkart Card",
        type: "credit",
        rewardPercent: 5,
        annualFee: 500,
        color: "#2D2D44",
        categories: [
          { category: "Shopping", rewardPercent: 5 },
          { category: "Groceries", rewardPercent: 4 },
          { category: "Travel", rewardPercent: 4 },
          { category: "Dining", rewardPercent: 4 },
        ],
      },
      {
        id: "axis_ace",
        name: "ACE Card",
        type: "credit",
        rewardPercent: 5,
        annualFee: 499,
        color: "#1A1A2E",
        categories: [
          { category: "Utilities", rewardPercent: 5 },
          { category: "Shopping", rewardPercent: 4 },
          { category: "Dining", rewardPercent: 2 },
        ],
      },
      {
        id: "axis_magnus",
        name: "Magnus",
        type: "credit",
        rewardPercent: 5,
        annualFee: 12500,
        color: "#16213E",
        categories: [
          { category: "Travel", rewardPercent: 5 },
          { category: "Dining", rewardPercent: 5 },
          { category: "Shopping", rewardPercent: 5 },
        ],
      },
    ],
  },
  {
    id: "sbi",
    name: "SBI",
    logo: "business-outline",
    cards: [
      {
        id: "sbi_simplyclick",
        name: "SimplyCLICK",
        type: "credit",
        rewardPercent: 5,
        annualFee: 499,
        color: "#0F3460",
        maxCashbackPerMonth: 500,
        categories: [
          { category: "Shopping", rewardPercent: 5, maxCashback: 500 },
          { category: "Entertainment", rewardPercent: 10, maxCashback: 250 },
          { category: "Dining", rewardPercent: 2.5 },
        ],
      },
      {
        id: "sbi_elite",
        name: "Elite",
        type: "credit",
        rewardPercent: 5,
        annualFee: 4999,
        color: "#2C2C54",
        categories: [
          { category: "Dining", rewardPercent: 5 },
          { category: "Groceries", rewardPercent: 5 },
          { category: "Travel", rewardPercent: 5 },
          { category: "Shopping", rewardPercent: 2 },
        ],
      },
    ],
  },
  {
    id: "kotak",
    name: "Kotak Mahindra",
    logo: "business-outline",
    cards: [
      {
        id: "kotak_811",
        name: "811 Card",
        type: "credit",
        rewardPercent: 3,
        annualFee: 0,
        color: "#1B1B2F",
        categories: [
          { category: "Dining", rewardPercent: 3 },
          { category: "Fuel", rewardPercent: 2 },
          { category: "Shopping", rewardPercent: 1.5 },
        ],
      },
      {
        id: "kotak_league",
        name: "League Platinum",
        type: "credit",
        rewardPercent: 4,
        annualFee: 999,
        color: "#3D3D6B",
        categories: [
          { category: "Travel", rewardPercent: 4 },
          { category: "Entertainment", rewardPercent: 4 },
          { category: "Dining", rewardPercent: 4 },
        ],
      },
    ],
  },
  {
    id: "amex",
    name: "American Express",
    logo: "business-outline",
    cards: [
      {
        id: "amex_mrcc",
        name: "MRCC",
        type: "credit",
        rewardPercent: 5,
        annualFee: 3500,
        color: "#474787",
        categories: [
          { category: "Travel", rewardPercent: 5 },
          { category: "Dining", rewardPercent: 5 },
          { category: "Shopping", rewardPercent: 3 },
        ],
      },
      {
        id: "amex_platinum",
        name: "Platinum Travel",
        type: "credit",
        rewardPercent: 5,
        annualFee: 5000,
        color: "#2D2D44",
        categories: [
          { category: "Travel", rewardPercent: 5 },
          { category: "Dining", rewardPercent: 5 },
          { category: "Entertainment", rewardPercent: 4 },
        ],
      },
    ],
  },
];

export const EXPENSE_CATEGORIES = [
  { id: "fuel", label: "Fuel", icon: "car-outline" },
  { id: "groceries", label: "Groceries", icon: "cart-outline" },
  { id: "ott", label: "OTT / Streaming", icon: "tv-outline" },
  { id: "dining", label: "Dining", icon: "restaurant-outline" },
  { id: "travel", label: "Travel", icon: "airplane-outline" },
  { id: "utilities", label: "Utilities", icon: "flash-outline" },
  { id: "shopping", label: "Online Shopping", icon: "bag-outline" },
  { id: "entertainment", label: "Entertainment", icon: "game-controller-outline" },
] as const;

export type ExpenseCategoryId = (typeof EXPENSE_CATEGORIES)[number]["id"];

const CATEGORY_MAP: Record<string, string> = {
  fuel: "Fuel",
  groceries: "Groceries",
  ott: "Entertainment",
  dining: "Dining",
  travel: "Travel",
  utilities: "Utilities",
  shopping: "Shopping",
  entertainment: "Entertainment",
};

export function suggestCardsForExpenses(expenseIds: string[]): PreloadedCard[] {
  const categories = expenseIds.map((id) => CATEGORY_MAP[id] || id);
  const allCards = BANKS.flatMap((b) => b.cards.map((c) => ({ ...c, bankName: b.name })));

  const scored = allCards.map((card) => {
    let score = 0;
    categories.forEach((cat) => {
      const benefit = card.categories.find((cb) => cb.category === cat);
      if (benefit) score += benefit.rewardPercent;
    });
    return { card, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map((s) => s.card);
}

export function simulateReward(card: PreloadedCard, category: string, amount: number): number {
  const benefit = card.categories.find((c) => c.category === category);
  const percent = benefit ? benefit.rewardPercent : card.rewardPercent * 0.5;
  const cashback = (amount * percent) / 100;
  if (benefit?.maxCashback) return Math.min(cashback, benefit.maxCashback);
  if (card.maxCashbackPerMonth) return Math.min(cashback, card.maxCashbackPerMonth);
  return cashback;
}

export interface SmartAlert {
  id: string;
  icon: string;
  message: string;
  type: "tip" | "warning" | "info";
  color: string;
}

export function generateSmartAlerts(
  userCards: { name: string; bank: string; categories: string[] }[],
  subscriptions: { name: string; frequency: string; amount: number; category: string }[],
  totalCashback: number
): SmartAlert[] {
  const alerts: SmartAlert[] = [];

  const streamingSubs = subscriptions.filter((s) => s.category === "Streaming");
  if (streamingSubs.length > 0) {
    const entertainmentCards = userCards.filter((c) => c.categories.includes("Entertainment") || c.categories.includes("Shopping"));
    if (entertainmentCards.length > 0) {
      alerts.push({
        id: "card_for_sub",
        icon: "card-outline",
        message: `Use ${entertainmentCards[0].bank} ${entertainmentCards[0].name} for ${streamingSubs[0].name} to earn max rewards`,
        type: "tip",
        color: "#34C759",
      });
    }
  }

  const monthlySubs = subscriptions.filter((s) => s.frequency === "monthly" && s.amount >= 149);
  if (monthlySubs.length > 0) {
    const monthlyAnnual = monthlySubs[0].amount * 12;
    const saving = Math.round(monthlyAnnual * 0.17);
    if (saving > 0) {
      alerts.push({
        id: "yearly_switch",
        icon: "swap-horizontal-outline",
        message: `Switch ${monthlySubs[0].name} to yearly plan and save up to 17%`,
        type: "tip",
        color: "#D4AF37",
      });
    }
  }

  if (totalCashback > 4000) {
    alerts.push({
      id: "cashback_cap",
      icon: "warning-outline",
      message: "Your monthly cashback cap is almost reached on some cards",
      type: "warning",
      color: "#FF9500",
    });
  }

  if (subscriptions.length === 0 && userCards.length === 0) {
    alerts.push({
      id: "get_started",
      icon: "rocket-outline",
      message: "Add your cards and subscriptions to get personalized savings tips",
      type: "info",
      color: "#007AFF",
    });
  }

  if (subscriptions.filter((s) => s.category === "Streaming").length >= 3) {
    alerts.push({
      id: "too_many_streaming",
      icon: "alert-circle-outline",
      message: "You have 3+ streaming subscriptions. Consider consolidating to save.",
      type: "warning",
      color: "#FF9500",
    });
  }

  return alerts;
}

export function calculateDynamicIQ(params: {
  cardCount: number;
  optimizedSpendPercent: number;
  subscriptionWastePercent: number;
  missedCashback: number;
  diversificationScore: number;
  hasExpenseProfile: boolean;
}): { score: number; breakdown: { label: string; score: number; max: number }[] } {
  const breakdown: { label: string; score: number; max: number }[] = [];

  const cardOpt = Math.min(25, params.optimizedSpendPercent * 0.25);
  breakdown.push({ label: "Card Optimization", score: Math.round(cardOpt), max: 25 });

  const subWaste = Math.max(0, 25 - params.subscriptionWastePercent * 0.5);
  breakdown.push({ label: "Subscription Efficiency", score: Math.round(subWaste), max: 25 });

  const cashbackScore = Math.max(0, 25 - params.missedCashback * 0.1);
  breakdown.push({ label: "Cashback Capture", score: Math.round(cashbackScore), max: 25 });

  const divScore = Math.min(25, params.diversificationScore * 5);
  breakdown.push({ label: "Diversification", score: Math.round(divScore), max: 25 });

  const total = breakdown.reduce((sum, b) => sum + b.score, 0);
  return { score: Math.min(100, Math.max(0, total)), breakdown };
}

export interface UserCardForInsights {
  name: string;
  bank: string;
  categories: string[];
  rewardPercent: number;
}

const SUBSCRIPTION_CATEGORY_CARD_MAP: Record<string, string[]> = {
  Streaming: ["Entertainment", "Shopping"],
  Music: ["Entertainment", "Shopping"],
  Cloud: ["Utilities", "Shopping"],
  Productivity: ["Shopping", "Utilities"],
  Telecom: ["Utilities", "Shopping"],
  Fitness: ["Entertainment", "Shopping"],
  Finance: ["Shopping", "Utilities"],
  Other: ["Shopping"],
};

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function getCardMatchScore(card: UserCardForInsights, category: string): number {
  return card.categories.includes(category) ? card.rewardPercent : card.rewardPercent * 0.4;
}

function findBestCardForCategory(cards: UserCardForInsights[], category: string): UserCardForInsights | null {
  if (cards.length === 0) return null;
  const sorted = [...cards].sort((a, b) => getCardMatchScore(b, category) - getCardMatchScore(a, category));
  return sorted[0] || null;
}

function getSubscriptionCardCategory(subscriptionCategory: string): string {
  const mapped = SUBSCRIPTION_CATEGORY_CARD_MAP[subscriptionCategory];
  if (mapped?.length) return mapped[0];
  return "Shopping";
}

export function estimateYearlySubscriptionSavings(subscriptionName: string): {
  monthlyCost: number;
  yearlyCost: number;
  savings: number;
  savingsPercent: number;
} | null {
  const matched = PRELOADED_SUBSCRIPTIONS.find(
    (s) => s.name.toLowerCase() === subscriptionName.toLowerCase()
  );
  if (!matched) return null;

  const monthlyPlans = matched.plans.filter((p) => p.frequency === "monthly");
  const yearlyPlans = matched.plans.filter((p) => p.frequency === "yearly");
  if (monthlyPlans.length === 0 || yearlyPlans.length === 0) return null;

  const cheapestMonthly = [...monthlyPlans].sort((a, b) => a.amount - b.amount)[0];
  const cheapestYearly = [...yearlyPlans].sort((a, b) => a.amount - b.amount)[0];
  const monthlyCost = cheapestMonthly.amount * 12;
  const yearlyCost = cheapestYearly.amount;
  const savings = monthlyCost - yearlyCost;
  if (savings <= 0) return null;

  const savingsPercent = Math.round((savings / monthlyCost) * 100);
  return {
    monthlyCost,
    yearlyCost,
    savings,
    savingsPercent,
  };
}

export function generateBenefitAlerts(params: {
  userCards: UserCardForInsights[];
  subscriptions: { name: string; frequency: "monthly" | "yearly"; amount: number; category: string }[];
  monthlyCategorySpend?: Record<string, number>;
}): SmartAlert[] {
  const alerts: SmartAlert[] = [];
  const usedIds = new Set<string>();

  const pushAlert = (alert: SmartAlert) => {
    if (usedIds.has(alert.id)) return;
    usedIds.add(alert.id);
    alerts.push(alert);
  };

  for (const sub of params.subscriptions.slice(0, 3)) {
    const cardCategory = getSubscriptionCardCategory(sub.category);
    const bestCard = findBestCardForCategory(params.userCards, cardCategory);
    if (bestCard) {
      const monthlyAmount = sub.frequency === "yearly" ? sub.amount / 12 : sub.amount;
      const estimatedReward = Math.round((monthlyAmount * getCardMatchScore(bestCard, cardCategory)) / 100);
      pushAlert({
        id: `sub_card_${slugify(sub.name)}`,
        icon: "card-outline",
        message: `Pay ${sub.name} via ${bestCard.bank} ${bestCard.name} for ~Rs ${estimatedReward}/mo rewards`,
        type: "tip",
        color: "#34C759",
      });
    }

    if (sub.frequency === "monthly") {
      const savings = estimateYearlySubscriptionSavings(sub.name);
      if (savings) {
        pushAlert({
          id: `sub_save_${slugify(sub.name)}`,
          icon: "swap-horizontal-outline",
          message: `${sub.name}: yearly plan can save ~Rs ${savings.savings}/yr (${savings.savingsPercent}% off)`,
          type: "tip",
          color: "#D4AF37",
        });
      }
    }
  }

  const spendEntries = Object.entries(params.monthlyCategorySpend || {})
    .filter(([, amount]) => amount > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);

  for (const [category, amount] of spendEntries) {
    const bestCard = findBestCardForCategory(params.userCards, category);
    if (!bestCard) continue;
    const estimatedReward = Math.round((amount * getCardMatchScore(bestCard, category)) / 100);
    pushAlert({
      id: `spend_best_${slugify(category)}`,
      icon: "flash-outline",
      message: `For ${category} spends, use ${bestCard.bank} ${bestCard.name} to get ~Rs ${estimatedReward}/mo`,
      type: "info",
      color: "#007AFF",
    });
  }

  return alerts;
}
