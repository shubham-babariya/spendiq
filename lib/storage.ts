import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  CARDS: "spendiq_cards",
  SUBSCRIPTIONS: "spendiq_subscriptions",
  CASHBACK: "spendiq_cashback",
  SPENDING: "spendiq_spending",
  EXPENSE_PROFILE: "spendiq_expense_profile",
  SETUP_DONE: "spendiq_setup_done",
};

export interface Card {
  id: string;
  name: string;
  bank: string;
  type: "credit" | "debit" | "wallet";
  lastFour: string;
  rewardPercent: number;
  categories: string[];
  color: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  frequency: "monthly" | "yearly";
  category: string;
  nextBilling: string;
  active: boolean;
}

export interface CashbackEntry {
  id: string;
  amount: number;
  source: string;
  cardId: string;
  date: string;
  category: string;
}

export interface SpendingLog {
  id: string;
  amount: number;
  category: string;
  merchant: string;
  cardId: string;
  date: string;
}

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

async function getItems<T>(key: string): Promise<T[]> {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

async function setItems<T>(key: string, items: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(items));
}

export const cardStorage = {
  getAll: () => getItems<Card>(KEYS.CARDS),
  add: async (card: Omit<Card, "id">) => {
    const cards = await getItems<Card>(KEYS.CARDS);
    const newCard = { ...card, id: generateId() };
    cards.push(newCard);
    await setItems(KEYS.CARDS, cards);
    return newCard;
  },
  remove: async (id: string) => {
    const cards = await getItems<Card>(KEYS.CARDS);
    await setItems(KEYS.CARDS, cards.filter((c) => c.id !== id));
  },
  update: async (id: string, updates: Partial<Card>) => {
    const cards = await getItems<Card>(KEYS.CARDS);
    const idx = cards.findIndex((c) => c.id === id);
    if (idx >= 0) {
      cards[idx] = { ...cards[idx], ...updates };
      await setItems(KEYS.CARDS, cards);
    }
  },
};

export const subscriptionStorage = {
  getAll: () => getItems<Subscription>(KEYS.SUBSCRIPTIONS),
  add: async (sub: Omit<Subscription, "id">) => {
    const subs = await getItems<Subscription>(KEYS.SUBSCRIPTIONS);
    const newSub = { ...sub, id: generateId() };
    subs.push(newSub);
    await setItems(KEYS.SUBSCRIPTIONS, subs);
    return newSub;
  },
  remove: async (id: string) => {
    const subs = await getItems<Subscription>(KEYS.SUBSCRIPTIONS);
    await setItems(KEYS.SUBSCRIPTIONS, subs.filter((s) => s.id !== id));
  },
  update: async (id: string, updates: Partial<Subscription>) => {
    const subs = await getItems<Subscription>(KEYS.SUBSCRIPTIONS);
    const idx = subs.findIndex((s) => s.id === id);
    if (idx >= 0) {
      subs[idx] = { ...subs[idx], ...updates };
      await setItems(KEYS.SUBSCRIPTIONS, subs);
    }
  },
};

export const cashbackStorage = {
  getAll: () => getItems<CashbackEntry>(KEYS.CASHBACK),
  add: async (entry: Omit<CashbackEntry, "id">) => {
    const entries = await getItems<CashbackEntry>(KEYS.CASHBACK);
    const newEntry = { ...entry, id: generateId() };
    entries.push(newEntry);
    await setItems(KEYS.CASHBACK, entries);
    return newEntry;
  },
  getTotal: async () => {
    const entries = await getItems<CashbackEntry>(KEYS.CASHBACK);
    return entries.reduce((sum, e) => sum + e.amount, 0);
  },
};

export const spendingStorage = {
  getAll: () => getItems<SpendingLog>(KEYS.SPENDING),
  add: async (log: Omit<SpendingLog, "id">) => {
    const logs = await getItems<SpendingLog>(KEYS.SPENDING);
    const newLog = { ...log, id: generateId() };
    logs.push(newLog);
    await setItems(KEYS.SPENDING, logs);
    return newLog;
  },
};

export interface ExpenseProfile {
  categories: string[];
  monthlyBudget?: number;
  monthlyCategorySpend?: Record<string, number>;
  updatedAt: string;
}

export const expenseProfileStorage = {
  get: async (): Promise<ExpenseProfile | null> => {
    try {
      const data = await AsyncStorage.getItem(KEYS.EXPENSE_PROFILE);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  set: async (profile: ExpenseProfile) => {
    await AsyncStorage.setItem(KEYS.EXPENSE_PROFILE, JSON.stringify(profile));
  },
};

export const setupStorage = {
  isDone: async (): Promise<boolean> => {
    try {
      const val = await AsyncStorage.getItem(KEYS.SETUP_DONE);
      return val === "true";
    } catch {
      return false;
    }
  },
  markDone: async () => {
    await AsyncStorage.setItem(KEYS.SETUP_DONE, "true");
  },
  reset: async () => {
    await AsyncStorage.setItem(KEYS.SETUP_DONE, "false");
  },
};

export const MERCHANT_CATEGORIES = [
  "Groceries",
  "Fuel",
  "Dining",
  "Travel",
  "Shopping",
  "Entertainment",
  "Utilities",
  "Healthcare",
  "Education",
  "Insurance",
  "Electronics",
  "Fashion",
] as const;

export const CARD_COLORS = [
  "#1A1A2E",
  "#16213E",
  "#0F3460",
  "#2C2C54",
  "#474787",
  "#1B1B2F",
  "#3D3D6B",
  "#2D2D44",
];

export interface CardRewardRule {
  bank: string;
  cardName: string;
  category: string;
  rewardPercent: number;
  maxCashback?: number;
}

export const PRELOADED_REWARD_RULES: CardRewardRule[] = [
  { bank: "HDFC", cardName: "Regalia", category: "Dining", rewardPercent: 5 },
  { bank: "HDFC", cardName: "Regalia", category: "Travel", rewardPercent: 4 },
  { bank: "HDFC", cardName: "Regalia", category: "Shopping", rewardPercent: 2 },
  { bank: "SBI", cardName: "SimplyCLICK", category: "Shopping", rewardPercent: 5, maxCashback: 500 },
  { bank: "SBI", cardName: "SimplyCLICK", category: "Entertainment", rewardPercent: 10, maxCashback: 250 },
  { bank: "ICICI", cardName: "Amazon Pay", category: "Shopping", rewardPercent: 5 },
  { bank: "ICICI", cardName: "Amazon Pay", category: "Groceries", rewardPercent: 2 },
  { bank: "Axis", cardName: "Flipkart", category: "Shopping", rewardPercent: 5 },
  { bank: "Axis", cardName: "Flipkart", category: "Groceries", rewardPercent: 4 },
  { bank: "Axis", cardName: "Flipkart", category: "Travel", rewardPercent: 4 },
  { bank: "Kotak", cardName: "811", category: "Dining", rewardPercent: 3 },
  { bank: "Kotak", cardName: "811", category: "Fuel", rewardPercent: 2 },
  { bank: "HDFC", cardName: "Millennia", category: "Shopping", rewardPercent: 5, maxCashback: 750 },
  { bank: "HDFC", cardName: "Millennia", category: "Dining", rewardPercent: 5, maxCashback: 750 },
  { bank: "Citi", cardName: "Cashback", category: "Fuel", rewardPercent: 5, maxCashback: 500 },
  { bank: "Citi", cardName: "Cashback", category: "Utilities", rewardPercent: 5, maxCashback: 500 },
];

export function getBestCard(cards: Card[], category: string): Card | null {
  if (cards.length === 0) return null;
  const matching = cards
    .filter((c) => c.categories.includes(category))
    .sort((a, b) => b.rewardPercent - a.rewardPercent);
  return matching[0] || cards.sort((a, b) => b.rewardPercent - a.rewardPercent)[0] || null;
}

export function getCardRanking(cards: Card[], category: string): Array<{ card: Card; effectiveDiscount: number }> {
  return cards
    .map((card) => ({
      card,
      effectiveDiscount: card.categories.includes(category) ? card.rewardPercent : card.rewardPercent * 0.5,
    }))
    .sort((a, b) => b.effectiveDiscount - a.effectiveDiscount);
}
