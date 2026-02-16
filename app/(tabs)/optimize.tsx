import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Modal,
  Platform,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { cardStorage, Card, expenseProfileStorage, ExpenseProfile } from "@/lib/storage";
import { formatINR } from "@/lib/calculators";
import {
  BANKS,
  BankInfo,
  PreloadedCard,
  EXPENSE_CATEGORIES,
  suggestCardsForExpenses,
  simulateReward,
} from "@/lib/preloaded-data";

type FlowStep = "initial" | "select_bank" | "select_card" | "suggest";
type SpendCategory = "Fuel" | "Groceries" | "Dining" | "Travel" | "Shopping" | "Utilities" | "Entertainment";

const SPEND_AMOUNTS: Record<string, number> = {
  Fuel: 5000,
  Groceries: 8000,
  Dining: 4000,
  Travel: 6000,
  Shopping: 10000,
  Utilities: 3000,
  Entertainment: 2000,
};

const REWARD_CATEGORY_MAP: Record<string, string> = {
  Groceries: "Groceries",
  Fuel: "Fuel",
  Dining: "Dining",
  Travel: "Travel",
  Shopping: "Shopping",
  Entertainment: "Entertainment",
  Utilities: "Utilities",
};

function getCategorySpendAmount(category: SpendCategory, expenseProfile: ExpenseProfile | null): number {
  const profileAmount = expenseProfile?.monthlyCategorySpend?.[category];
  if (typeof profileAmount === "number" && profileAmount > 0) {
    return profileAmount;
  }
  return SPEND_AMOUNTS[category] || 5000;
}

export default function OptimizeScreen() {
  const insets = useSafeAreaInsets();
  const [cards, setCards] = useState<Card[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddFlow, setShowAddFlow] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<SpendCategory>("Shopping");
  const [expenseProfile, setExpenseProfile] = useState<ExpenseProfile | null>(null);

  const loadCards = useCallback(async () => {
    const [c, ep] = await Promise.all([cardStorage.getAll(), expenseProfileStorage.get()]);
    setCards(c);
    setExpenseProfile(ep);
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadCards();
    setRefreshing(false);
  }, [loadCards]);

  const handleDeleteCard = async (id: string) => {
    await cardStorage.remove(id);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    loadCards();
  };

  const simulations = useMemo(() => {
    if (cards.length === 0) return [];
    const amount = getCategorySpendAmount(selectedCategory, expenseProfile);
    return cards
      .map((card) => {
        const allBankCards = BANKS.flatMap((b) => b.cards);
        const preloaded = allBankCards.find((pc) => pc.name === card.name);
        let cashback = 0;
        if (preloaded) {
          cashback = simulateReward(preloaded, REWARD_CATEGORY_MAP[selectedCategory] || selectedCategory, amount);
        } else {
          const matchesCategory = card.categories.includes(selectedCategory);
          cashback = (amount * (matchesCategory ? card.rewardPercent : card.rewardPercent * 0.5)) / 100;
        }
        return { card, cashback: Math.round(cashback), amount };
      })
      .sort((a, b) => b.cashback - a.cashback);
  }, [cards, selectedCategory, expenseProfile]);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.accent} />}
      >
        <Text style={styles.title}>Card Optimizer</Text>
        <Text style={styles.subtitle}>Find the best card for every spend</Text>

        {cards.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Select Spend Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
              {(Object.keys(SPEND_AMOUNTS) as SpendCategory[]).map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => {
                    setSelectedCategory(cat);
                    if (Platform.OS !== "web") Haptics.selectionAsync();
                  }}
                  style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
                >
                  <Text style={[styles.categoryChipText, selectedCategory === cat && styles.categoryChipTextActive]}>{cat}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Animated.View entering={FadeInDown.duration(400)} style={styles.simCard}>
              <View style={styles.simHeader}>
                <Ionicons name="flash" size={18} color={Colors.dark.accentGold} />
                <Text style={styles.simTitle}>Best Card For This Spend</Text>
              </View>
              <Text style={styles.simSubtitle}>
                Based on estimated {formatINR(getCategorySpendAmount(selectedCategory, expenseProfile))}/mo on {selectedCategory}
              </Text>
              {simulations.map((sim, i) => (
                <Animated.View key={sim.card.id} entering={FadeInDown.duration(300).delay(i * 60)}>
                  <View style={[styles.simItem, i === 0 && styles.simItemBest]}>
                    <View style={styles.simItemLeft}>
                      <View style={[styles.simRank, i === 0 && { backgroundColor: Colors.dark.accentGold + "20" }]}>
                        <Text style={[styles.simRankText, i === 0 && { color: Colors.dark.accentGold }]}>
                          {i === 0 ? "1st" : i === 1 ? "2nd" : `${i + 1}th`}
                        </Text>
                      </View>
                      <View>
                        <Text style={styles.simCardName}>{sim.card.bank} {sim.card.name}</Text>
                        <Text style={styles.simCardReward}>{sim.card.rewardPercent}% rewards</Text>
                      </View>
                    </View>
                    <View style={styles.simItemRight}>
                      <Text style={[styles.simCashback, i === 0 && { color: Colors.dark.accentGreen }]}>
                        {formatINR(sim.cashback)}
                      </Text>
                      <Text style={styles.simCashbackLabel}>cashback</Text>
                    </View>
                  </View>
                </Animated.View>
              ))}
            </Animated.View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Cards</Text>
              {cards.map((card, i) => (
                <Animated.View key={card.id} entering={FadeInDown.duration(300).delay(i * 50)}>
                  <View style={styles.cardItem}>
                    <View style={styles.cardItemLeft}>
                      <View style={[styles.cardColor, { backgroundColor: card.color }]} />
                      <View style={styles.cardInfo}>
                        <Text style={styles.cardName}>{card.name}</Text>
                        <Text style={styles.cardBank}>
                          {card.bank} {card.type === "credit" ? "Credit" : "Debit"}
                        </Text>
                        <View style={styles.cardCats}>
                          {card.categories.slice(0, 3).map((cat) => (
                            <View key={cat} style={styles.cardCatChip}>
                              <Text style={styles.cardCatText}>{cat}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    </View>
                    <View style={styles.cardItemRight}>
                      <Text style={styles.discountValue}>{card.rewardPercent}%</Text>
                      <Pressable onPress={() => handleDeleteCard(card.id)} hitSlop={10}>
                        <Ionicons name="trash-outline" size={16} color={Colors.dark.accentRed} />
                      </Pressable>
                    </View>
                  </View>
                </Animated.View>
              ))}
            </View>
          </>
        )}

        {cards.length === 0 && (
          <Animated.View entering={FadeIn.duration(500)} style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="card-outline" size={48} color={Colors.dark.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No cards added yet</Text>
            <Text style={styles.emptyText}>Add your cards or let us suggest the best ones for you</Text>
          </Animated.View>
        )}

        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          onPress={() => {
            setShowAddFlow(true);
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
        >
          <Ionicons name="add" size={20} color={Colors.dark.background} />
          <Text style={styles.addButtonText}>Add Card</Text>
        </Pressable>
      </ScrollView>

      <AddCardFlow
        visible={showAddFlow}
        onClose={() => setShowAddFlow(false)}
        onAdd={async (card) => {
          await cardStorage.add(card);
          setShowAddFlow(false);
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          loadCards();
        }}
        expenseProfile={expenseProfile}
      />
    </View>
  );
}

function AddCardFlow({
  visible,
  onClose,
  onAdd,
  expenseProfile,
}: {
  visible: boolean;
  onClose: () => void;
  onAdd: (card: Omit<Card, "id">) => void;
  expenseProfile: ExpenseProfile | null;
}) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<FlowStep>("initial");
  const [selectedBank, setSelectedBank] = useState<BankInfo | null>(null);
  const [selectedExpenses, setSelectedExpenses] = useState<string[]>([]);
  const suggestedCards = useMemo(() => suggestCardsForExpenses(selectedExpenses), [selectedExpenses]);

  const resetState = () => {
    setStep("initial");
    setSelectedBank(null);
    setSelectedExpenses([]);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleSelectCard = (pc: PreloadedCard, bankName: string) => {
    onAdd({
      name: pc.name,
      bank: bankName,
      type: pc.type,
      lastFour: Math.floor(1000 + Math.random() * 9000).toString(),
      rewardPercent: pc.rewardPercent,
      categories: pc.categories.map((c) => c.category),
      color: pc.color,
    });
    resetState();
  };

  const toggleExpense = (id: string) => {
    setSelectedExpenses((prev) => (prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]));
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  const goBack = () => {
    if (step === "select_card" || step === "suggest") setStep("initial");
    else handleClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.modalHeader}>
            <Pressable onPress={goBack} hitSlop={10}>
              <Ionicons name={step === "initial" ? "close" : "arrow-back"} size={24} color={Colors.dark.text} />
            </Pressable>
            <Text style={styles.modalTitle}>
              {step === "initial" ? "Add Card" : step === "select_bank" ? "Select Bank" : step === "select_card" ? selectedBank?.name || "Select Card" : "Suggested Cards"}
            </Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {step === "initial" && (
              <>
                <Text style={styles.flowQuestion}>Do you have any credit cards?</Text>
                <Pressable
                  style={({ pressed }) => [styles.flowOption, pressed && styles.pressed]}
                  onPress={() => {
                    setStep("select_bank");
                    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Ionicons name="card" size={24} color={Colors.dark.accentBlue} />
                  <View style={styles.flowOptionText}>
                    <Text style={styles.flowOptionTitle}>Yes, I have cards</Text>
                    <Text style={styles.flowOptionDesc}>Select your bank and card</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={Colors.dark.textMuted} />
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.flowOption, pressed && styles.pressed]}
                  onPress={() => {
                    setStep("suggest");
                    if (expenseProfile?.categories) setSelectedExpenses(expenseProfile.categories);
                    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Ionicons name="sparkles" size={24} color={Colors.dark.accentGold} />
                  <View style={styles.flowOptionText}>
                    <Text style={styles.flowOptionTitle}>No, suggest me one</Text>
                    <Text style={styles.flowOptionDesc}>Based on your spending habits</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={Colors.dark.textMuted} />
                </Pressable>
              </>
            )}

            {step === "select_bank" && (
              <>
                <Text style={styles.flowQuestion}>Select Your Bank</Text>
                {BANKS.map((bank) => (
                  <Pressable
                    key={bank.id}
                    style={({ pressed }) => [styles.bankItem, pressed && styles.pressed]}
                    onPress={() => {
                      setSelectedBank(bank);
                      setStep("select_card");
                      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                  >
                    <View style={styles.bankIcon}>
                      <Ionicons name="business" size={22} color={Colors.dark.accentBlue} />
                    </View>
                    <View style={styles.bankInfo}>
                      <Text style={styles.bankName}>{bank.name}</Text>
                      <Text style={styles.bankCardCount}>{bank.cards.length} cards available</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={Colors.dark.textMuted} />
                  </Pressable>
                ))}
              </>
            )}

            {step === "select_card" && selectedBank && (
              <>
                <Text style={styles.flowQuestion}>Select Your Card</Text>
                {selectedBank.cards.map((card) => (
                  <Pressable
                    key={card.id}
                    style={({ pressed }) => [styles.preloadedCardItem, pressed && styles.pressed]}
                    onPress={() => handleSelectCard(card, selectedBank.name)}
                  >
                    <View style={styles.preloadedCardLeft}>
                      <View style={[styles.preloadedCardStrip, { backgroundColor: card.color }]} />
                      <View style={styles.preloadedCardInfo}>
                        <Text style={styles.preloadedCardName}>{card.name}</Text>
                        <Text style={styles.preloadedCardFee}>
                          {card.annualFee > 0 ? `Annual Fee: ${formatINR(card.annualFee)}` : "No Annual Fee"}
                        </Text>
                        <View style={styles.preloadedCardCats}>
                          {card.categories.slice(0, 3).map((c) => (
                            <View key={c.category} style={styles.preloadedCatChip}>
                              <Text style={styles.preloadedCatText}>{c.category} {c.rewardPercent}%</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    </View>
                    <View style={styles.preloadedCardRight}>
                      <Text style={styles.preloadedCardReward}>{card.rewardPercent}%</Text>
                      <Text style={styles.preloadedCardRewardLabel}>max</Text>
                    </View>
                  </Pressable>
                ))}
              </>
            )}

            {step === "suggest" && (
              <>
                <Text style={styles.flowQuestion}>What are your top monthly expenses?</Text>
                <Text style={styles.flowHint}>Select at least 2 categories</Text>
                <View style={styles.expenseChips}>
                  {EXPENSE_CATEGORIES.map((ec) => {
                    const selected = selectedExpenses.includes(ec.id);
                    return (
                      <Pressable
                        key={ec.id}
                        onPress={() => toggleExpense(ec.id)}
                        style={[styles.expenseChip, selected && styles.expenseChipActive]}
                      >
                        <Ionicons name={ec.icon as any} size={18} color={selected ? Colors.dark.accentBlue : Colors.dark.textMuted} />
                        <Text style={[styles.expenseChipText, selected && styles.expenseChipTextActive]}>{ec.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                {selectedExpenses.length >= 2 && (
                  <>
                    <Text style={styles.suggestTitle}>Best Cards For You</Text>
                    <Text style={styles.suggestSubtitle}>Based on your spending profile</Text>
                    {suggestedCards.map((card, i) => {
                      const bankName = BANKS.find((b) => b.cards.some((c) => c.id === card.id))?.name || "";
                      return (
                        <Animated.View key={card.id} entering={FadeInDown.duration(400).delay(i * 100)}>
                          <Pressable
                            style={({ pressed }) => [styles.suggestedCard, i === 0 && styles.suggestedCardBest, pressed && styles.pressed]}
                            onPress={() => handleSelectCard(card, bankName)}
                          >
                            {i === 0 && (
                              <View style={styles.bestLabel}>
                                <Ionicons name="trophy" size={12} color={Colors.dark.accentGold} />
                                <Text style={styles.bestLabelText}>Top Pick</Text>
                              </View>
                            )}
                            <View style={styles.suggestedCardMain}>
                              <View style={[styles.preloadedCardStrip, { backgroundColor: card.color }]} />
                              <View style={styles.preloadedCardInfo}>
                                <Text style={styles.preloadedCardName}>{bankName} {card.name}</Text>
                                <Text style={styles.preloadedCardFee}>
                                  {card.annualFee > 0 ? `Fee: ${formatINR(card.annualFee)}/yr` : "No Annual Fee"}
                                </Text>
                                <View style={styles.preloadedCardCats}>
                                  {card.categories.slice(0, 3).map((c) => (
                                    <View key={c.category} style={styles.preloadedCatChip}>
                                      <Text style={styles.preloadedCatText}>{c.category} {c.rewardPercent}%</Text>
                                    </View>
                                  ))}
                                </View>
                              </View>
                              <Text style={styles.preloadedCardReward}>{card.rewardPercent}%</Text>
                            </View>
                          </Pressable>
                        </Animated.View>
                      );
                    })}
                  </>
                )}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16 },
  title: { fontFamily: "Inter_700Bold", fontSize: 28, color: Colors.dark.text, letterSpacing: 1 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted, marginTop: 4, marginBottom: 20 },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.text, marginBottom: 12 },
  section: { marginBottom: 20 },
  categoryList: { gap: 8, marginBottom: 20 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  categoryChipActive: { backgroundColor: Colors.dark.text, borderColor: Colors.dark.text },
  categoryChipText: { fontFamily: "Inter_500Medium", fontSize: 13, color: Colors.dark.textSecondary },
  categoryChipTextActive: { color: Colors.dark.background },
  simCard: { backgroundColor: Colors.dark.card, borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: Colors.dark.accentGold + "30" },
  simHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  simTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.accentGold },
  simSubtitle: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginBottom: 16 },
  simItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  simItemBest: { borderBottomColor: Colors.dark.accentGold + "30" },
  simItemLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  simRank: { width: 36, height: 28, borderRadius: 8, backgroundColor: Colors.dark.surfaceElevated, justifyContent: "center", alignItems: "center" },
  simRankText: { fontFamily: "Inter_700Bold", fontSize: 11, color: Colors.dark.textMuted },
  simCardName: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: Colors.dark.text },
  simCardReward: { fontFamily: "Inter_400Regular", fontSize: 11, color: Colors.dark.textMuted },
  simItemRight: { alignItems: "flex-end" },
  simCashback: { fontFamily: "Inter_700Bold", fontSize: 18, color: Colors.dark.accent },
  simCashbackLabel: { fontFamily: "Inter_400Regular", fontSize: 10, color: Colors.dark.textMuted },
  cardItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  cardItemLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  cardColor: { width: 8, height: 50, borderRadius: 4 },
  cardInfo: { flex: 1 },
  cardName: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.text },
  cardBank: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  cardCats: { flexDirection: "row", gap: 4, marginTop: 6, flexWrap: "wrap" },
  cardCatChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: Colors.dark.surfaceElevated },
  cardCatText: { fontFamily: "Inter_400Regular", fontSize: 10, color: Colors.dark.textMuted },
  cardItemRight: { alignItems: "flex-end", gap: 8 },
  discountValue: { fontFamily: "Inter_700Bold", fontSize: 18, color: Colors.dark.accent },
  emptyState: { alignItems: "center", paddingVertical: 48 },
  emptyIcon: { width: 80, height: 80, borderRadius: 20, backgroundColor: Colors.dark.card, justifyContent: "center", alignItems: "center", marginBottom: 16 },
  emptyTitle: { fontFamily: "Inter_600SemiBold", fontSize: 18, color: Colors.dark.text, marginBottom: 8 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted, textAlign: "center", paddingHorizontal: 40 },
  addButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: Colors.dark.text, borderRadius: 14, paddingVertical: 16, marginTop: 8 },
  addButtonText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.background },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: "90%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 20, color: Colors.dark.text, flex: 1, textAlign: "center" },
  flowQuestion: { fontFamily: "Inter_600SemiBold", fontSize: 18, color: Colors.dark.text, marginBottom: 16 },
  flowHint: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textMuted, marginBottom: 16 },
  flowOption: { flexDirection: "row", alignItems: "center", gap: 16, backgroundColor: Colors.dark.card, borderRadius: 14, padding: 18, marginBottom: 10, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  flowOptionText: { flex: 1 },
  flowOptionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.text },
  flowOptionDesc: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  bankItem: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  bankIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.dark.accentBlue + "12", justifyContent: "center", alignItems: "center" },
  bankInfo: { flex: 1 },
  bankName: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.text },
  bankCardCount: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  preloadedCardItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  preloadedCardLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  preloadedCardStrip: { width: 6, height: 50, borderRadius: 3 },
  preloadedCardInfo: { flex: 1 },
  preloadedCardName: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.text },
  preloadedCardFee: { fontFamily: "Inter_400Regular", fontSize: 11, color: Colors.dark.textMuted, marginTop: 2 },
  preloadedCardCats: { flexDirection: "row", gap: 4, marginTop: 6, flexWrap: "wrap" },
  preloadedCatChip: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: Colors.dark.accentBlue + "12" },
  preloadedCatText: { fontFamily: "Inter_400Regular", fontSize: 10, color: Colors.dark.accentBlue },
  preloadedCardRight: { alignItems: "flex-end" },
  preloadedCardReward: { fontFamily: "Inter_700Bold", fontSize: 20, color: Colors.dark.accentGreen },
  preloadedCardRewardLabel: { fontFamily: "Inter_400Regular", fontSize: 10, color: Colors.dark.textMuted },
  expenseChips: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 24 },
  expenseChip: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  expenseChipActive: { backgroundColor: Colors.dark.accentBlue + "15", borderColor: Colors.dark.accentBlue },
  expenseChipText: { fontFamily: "Inter_500Medium", fontSize: 13, color: Colors.dark.textMuted },
  expenseChipTextActive: { color: Colors.dark.accentBlue },
  suggestTitle: { fontFamily: "Inter_600SemiBold", fontSize: 18, color: Colors.dark.text, marginBottom: 4 },
  suggestSubtitle: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textMuted, marginBottom: 16 },
  suggestedCard: { backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  suggestedCardBest: { borderColor: Colors.dark.accentGold + "40" },
  bestLabel: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 8 },
  bestLabelText: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: Colors.dark.accentGold },
  suggestedCardMain: { flexDirection: "row", alignItems: "center", gap: 12 },
});
