import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Platform,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { subscriptionStorage, Subscription, cardStorage, Card } from "@/lib/storage";
import { PRELOADED_SUBSCRIPTIONS, PreloadedSubscription, SubscriptionPlan, estimateYearlySubscriptionSavings } from "@/lib/preloaded-data";
import { formatINR } from "@/lib/calculators";

const CATEGORY_ICONS: Record<string, string> = {
  Streaming: "tv-outline",
  Music: "musical-notes-outline",
  Cloud: "cloud-outline",
  Productivity: "briefcase-outline",
  Fitness: "barbell-outline",
  Telecom: "phone-portrait-outline",
  Finance: "cash-outline",
  Other: "ellipsis-horizontal-outline",
};

export default function SubscriptionsScreen() {
  const insets = useSafeAreaInsets();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [showAddFlow, setShowAddFlow] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadSubs = useCallback(async () => {
    const [s, c] = await Promise.all([subscriptionStorage.getAll(), cardStorage.getAll()]);
    setSubscriptions(s);
    setCards(c);
  }, []);

  useEffect(() => {
    loadSubs();
  }, [loadSubs]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadSubs();
    setRefreshing(false);
  }, [loadSubs]);

  const activeSubs = subscriptions.filter((s) => s.active);
  const totalMonthly = activeSubs.reduce((sum, s) => sum + (s.frequency === "yearly" ? s.amount / 12 : s.amount), 0);
  const totalYearly = activeSubs.reduce((sum, s) => sum + (s.frequency === "yearly" ? s.amount : s.amount * 12), 0);

  const duplicates = findDuplicateCategories(activeSubs);
  const yearlyVsMonthly = activeSubs.filter((s) => s.frequency === "monthly" && s.amount >= 149);

  const handleDelete = async (id: string) => {
    await subscriptionStorage.remove(id);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    loadSubs();
  };

  const handleToggle = async (id: string) => {
    const sub = subscriptions.find((s) => s.id === id);
    if (sub) {
      await subscriptionStorage.update(id, { active: !sub.active });
      if (Platform.OS !== "web") Haptics.selectionAsync();
      loadSubs();
    }
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.accent} />}
      >
        <Text style={styles.title}>Subscriptions</Text>
        <Text style={styles.subtitle}>Track and optimize recurring costs</Text>

        <View style={styles.statsRow}>
          <Animated.View entering={FadeInDown.duration(400)} style={styles.statCard}>
            <Text style={styles.statLabel}>Monthly</Text>
            <Text style={styles.statValue}>{formatINR(Math.round(totalMonthly))}</Text>
          </Animated.View>
          <Animated.View entering={FadeInDown.duration(400).delay(100)} style={styles.statCard}>
            <Text style={styles.statLabel}>Yearly</Text>
            <Text style={styles.statValue}>{formatINR(Math.round(totalYearly))}</Text>
          </Animated.View>
          <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.statCard}>
            <Text style={styles.statLabel}>Active</Text>
            <Text style={[styles.statValue, { color: Colors.dark.accentBlue }]}>{activeSubs.length}</Text>
          </Animated.View>
        </View>

        {duplicates.length > 0 && (
          <Animated.View entering={FadeInDown.duration(400).delay(300)} style={styles.alertCard}>
            <View style={styles.alertHeader}>
              <Ionicons name="warning" size={18} color={Colors.dark.accentOrange} />
              <Text style={styles.alertTitle}>Duplicate Detected</Text>
            </View>
            <Text style={styles.alertText}>
              Multiple subscriptions in: {duplicates.join(", ")}. Consider consolidating.
            </Text>
          </Animated.View>
        )}

        {yearlyVsMonthly.length > 0 && (
          <Animated.View entering={FadeInDown.duration(400).delay(400)} style={styles.tipCard}>
            <View style={styles.alertHeader}>
              <Ionicons name="bulb" size={18} color={Colors.dark.accentGold} />
              <Text style={styles.tipTitle}>Savings Tip</Text>
            </View>
            <Text style={styles.alertText}>
              {yearlyVsMonthly.length} subscription{yearlyVsMonthly.length > 1 ? "s" : ""} could save up to 20% with yearly billing.
            </Text>
          </Animated.View>
        )}

        {activeSubs.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Subscriptions</Text>
            {activeSubs.map((sub, i) => (
              <Animated.View key={sub.id} entering={FadeInDown.duration(300).delay(i * 50)}>
                <SubscriptionItem sub={sub} onDelete={() => handleDelete(sub.id)} onToggle={() => handleToggle(sub.id)} />
              </Animated.View>
            ))}
          </View>
        )}

        {activeSubs.length > 0 && (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.optimizationCard}>
            <View style={styles.alertHeader}>
              <Ionicons name="analytics" size={18} color={Colors.dark.accentPurple} />
              <Text style={[styles.alertTitle, { color: Colors.dark.accentPurple }]}>Optimization</Text>
            </View>
            {activeSubs.some((s) => s.frequency === "monthly") && (
              <View style={styles.optItem}>
                <Ionicons name="swap-horizontal" size={16} color={Colors.dark.textSecondary} />
                <Text style={styles.optText}>Compare yearly vs monthly plans to save more</Text>
              </View>
            )}
            {activeSubs.filter((s) => s.category === "Streaming").length >= 2 && (
              <View style={styles.optItem}>
                <Ionicons name="git-merge" size={16} color={Colors.dark.textSecondary} />
                <Text style={styles.optText}>Check bundle alternatives for streaming services</Text>
              </View>
            )}
            <View style={styles.optItem}>
              <Ionicons name="pricetag" size={16} color={Colors.dark.textSecondary} />
              <Text style={styles.optText}>Check cheaper partner offers through credit cards</Text>
            </View>
          </Animated.View>
        )}

        {subscriptions.filter((s) => !s.active).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Paused</Text>
            {subscriptions.filter((s) => !s.active).map((sub) => (
              <SubscriptionItem key={sub.id} sub={sub} onDelete={() => handleDelete(sub.id)} onToggle={() => handleToggle(sub.id)} />
            ))}
          </View>
        )}

        {subscriptions.length === 0 && (
          <Animated.View entering={FadeIn.duration(500)} style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="repeat-outline" size={48} color={Colors.dark.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No subscriptions tracked</Text>
            <Text style={styles.emptyText}>Tap below to add from our preloaded list</Text>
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
          <Text style={styles.addButtonText}>Add Subscription</Text>
        </Pressable>
      </ScrollView>

      <AddSubFlow
        visible={showAddFlow}
        onClose={() => setShowAddFlow(false)}
        existingSubs={subscriptions}
        cards={cards}
        onAdd={async (sub) => {
          await subscriptionStorage.add(sub);
          setShowAddFlow(false);
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          loadSubs();
        }}
      />
    </View>
  );
}

function SubscriptionItem({ sub, onDelete, onToggle }: { sub: Subscription; onDelete: () => void; onToggle: () => void }) {
  const iconName = CATEGORY_ICONS[sub.category] || "ellipsis-horizontal-outline";
  return (
    <View style={[styles.subItem, !sub.active && styles.subItemInactive]}>
      <View style={styles.subItemLeft}>
        <View style={[styles.subIcon, { backgroundColor: sub.active ? Colors.dark.accentBlue + "15" : Colors.dark.surfaceElevated }]}>
          <Ionicons name={iconName as any} size={20} color={sub.active ? Colors.dark.accentBlue : Colors.dark.textMuted} />
        </View>
        <View style={styles.subInfo}>
          <Text style={[styles.subName, !sub.active && styles.subNameInactive]}>{sub.name}</Text>
          <Text style={styles.subMeta}>{sub.category} {sub.frequency === "yearly" ? "/ yearly" : "/ monthly"}</Text>
        </View>
      </View>
      <View style={styles.subItemRight}>
        <Text style={styles.subAmount}>{formatINR(sub.amount)}{sub.frequency === "monthly" ? "/mo" : "/yr"}</Text>
        <View style={styles.subActions}>
          <Pressable onPress={onToggle} hitSlop={10}>
            <Ionicons name={sub.active ? "pause-circle" : "play-circle"} size={22} color={sub.active ? Colors.dark.accentOrange : Colors.dark.accentGreen} />
          </Pressable>
          <Pressable onPress={onDelete} hitSlop={10}>
            <Ionicons name="trash-outline" size={18} color={Colors.dark.accentRed} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function AddSubFlow({
  visible,
  onClose,
  existingSubs,
  cards,
  onAdd,
}: {
  visible: boolean;
  onClose: () => void;
  existingSubs: Subscription[];
  cards: Card[];
  onAdd: (sub: Omit<Subscription, "id">) => void;
}) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<"search" | "plan">("search");
  const [search, setSearch] = useState("");
  const [selectedSub, setSelectedSub] = useState<PreloadedSubscription | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = [...new Set(PRELOADED_SUBSCRIPTIONS.map((s) => s.category))];
    return cats;
  }, []);

  const filtered = useMemo(() => {
    let list = PRELOADED_SUBSCRIPTIONS;
    if (selectedCategory) list = list.filter((s) => s.category === selectedCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q));
    }
    return list;
  }, [search, selectedCategory]);

  const alreadyAdded = useMemo(() => {
    return new Set(existingSubs.map((s) => s.name.toLowerCase()));
  }, [existingSubs]);

  const bestCardHint = useMemo(() => {
    if (!selectedSub || cards.length === 0) return null;
    const mappedCategory = mapSubscriptionToCardCategory(selectedSub.category);
    const ranked = [...cards].sort((a, b) => {
      const aScore = a.categories.includes(mappedCategory) ? a.rewardPercent : a.rewardPercent * 0.4;
      const bScore = b.categories.includes(mappedCategory) ? b.rewardPercent : b.rewardPercent * 0.4;
      return bScore - aScore;
    });
    const best = ranked[0];
    if (!best) return null;

    const cheapestPlan = [...selectedSub.plans].sort((a, b) => {
      const aMonthly = a.frequency === "yearly" ? a.amount / 12 : a.amount;
      const bMonthly = b.frequency === "yearly" ? b.amount / 12 : b.amount;
      return aMonthly - bMonthly;
    })[0];
    const monthlyAmount = cheapestPlan.frequency === "yearly" ? cheapestPlan.amount / 12 : cheapestPlan.amount;
    const effectivePercent = best.categories.includes(mappedCategory) ? best.rewardPercent : best.rewardPercent * 0.4;
    const estimatedReward = Math.round((monthlyAmount * effectivePercent) / 100);

    return {
      card: best,
      mappedCategory,
      estimatedReward,
      effectivePercent: Math.round(effectivePercent * 10) / 10,
    };
  }, [selectedSub, cards]);

  const handleSelectSub = (sub: PreloadedSubscription) => {
    setSelectedSub(sub);
    setStep("plan");
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    if (!selectedSub) return;
    onAdd({
      name: selectedSub.name,
      amount: plan.amount,
      frequency: plan.frequency,
      category: selectedSub.category,
      nextBilling: new Date().toISOString(),
      active: true,
    });
    resetState();
  };

  const resetState = () => {
    setStep("search");
    setSearch("");
    setSelectedSub(null);
    setSelectedCategory(null);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.modalHeader}>
            <Pressable
              onPress={() => {
                if (step === "plan") {
                  setStep("search");
                  setSelectedSub(null);
                } else {
                  handleClose();
                }
              }}
              hitSlop={10}
            >
              <Ionicons name={step === "plan" ? "arrow-back" : "close"} size={24} color={Colors.dark.text} />
            </Pressable>
            <Text style={styles.modalTitle}>
              {step === "search" ? "Add Subscription" : selectedSub?.name || "Select Plan"}
            </Text>
            <View style={{ width: 24 }} />
          </View>

          {step === "search" && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.searchBox}>
                <Ionicons name="search" size={18} color={Colors.dark.textMuted} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search subscription..."
                  placeholderTextColor={Colors.dark.textMuted}
                  value={search}
                  onChangeText={setSearch}
                  autoCorrect={false}
                />
                {search.length > 0 && (
                  <Pressable onPress={() => setSearch("")} hitSlop={10}>
                    <Ionicons name="close-circle" size={18} color={Colors.dark.textMuted} />
                  </Pressable>
                )}
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catFilterRow}>
                <Pressable
                  onPress={() => setSelectedCategory(null)}
                  style={[styles.catFilterChip, !selectedCategory && styles.catFilterChipActive]}
                >
                  <Text style={[styles.catFilterText, !selectedCategory && styles.catFilterTextActive]}>All</Text>
                </Pressable>
                {categories.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                    style={[styles.catFilterChip, selectedCategory === cat && styles.catFilterChipActive]}
                  >
                    <Text style={[styles.catFilterText, selectedCategory === cat && styles.catFilterTextActive]}>{cat}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              {filtered.map((sub) => {
                const added = alreadyAdded.has(sub.name.toLowerCase());
                return (
                  <Pressable
                    key={sub.id}
                    onPress={() => !added && handleSelectSub(sub)}
                    style={({ pressed }) => [styles.subSelectItem, pressed && !added && styles.pressed, added && { opacity: 0.4 }]}
                    disabled={added}
                  >
                    <View style={styles.subSelectLeft}>
                      <View style={styles.subSelectIcon}>
                        <Ionicons name={(sub.icon || "cube-outline") as any} size={22} color={Colors.dark.accentBlue} />
                      </View>
                      <View>
                        <Text style={styles.subSelectName}>{sub.name}</Text>
                        <Text style={styles.subSelectMeta}>
                          {sub.category} {added ? "- Already added" : `- ${sub.plans.length} plans`}
                        </Text>
                      </View>
                    </View>
                    {!added && <Ionicons name="chevron-forward" size={18} color={Colors.dark.textMuted} />}
                    {added && <Ionicons name="checkmark-circle" size={18} color={Colors.dark.accentGreen} />}
                  </Pressable>
                );
              })}

              {filtered.length === 0 && (
                <View style={styles.noResults}>
                  <Ionicons name="search-outline" size={32} color={Colors.dark.textMuted} />
                  <Text style={styles.noResultsText}>No subscriptions found</Text>
                </View>
              )}
            </ScrollView>
          )}

          {step === "plan" && selectedSub && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.planHeader}>
                <View style={styles.planHeaderIcon}>
                  <Ionicons name={(selectedSub.icon || "cube-outline") as any} size={32} color={Colors.dark.accentBlue} />
                </View>
                <Text style={styles.planHeaderName}>{selectedSub.name}</Text>
                <Text style={styles.planHeaderCat}>{selectedSub.category}</Text>
              </View>

              <Text style={styles.planSectionTitle}>Choose a Plan</Text>

              {selectedSub.plans.map((plan) => {
                const isYearly = plan.frequency === "yearly";
                const monthlyEquiv = isYearly ? Math.round(plan.amount / 12) : plan.amount;
                const planInsight = getPlanInsight(selectedSub.name, plan);
                return (
                  <Pressable
                    key={plan.id}
                    onPress={() => handleSelectPlan(plan)}
                    style={({ pressed }) => [styles.planItem, pressed && styles.pressed]}
                  >
                    <View style={styles.planItemLeft}>
                      <Text style={styles.planName}>{plan.name}</Text>
                      {plan.description && <Text style={styles.planDesc}>{plan.description}</Text>}
                      {planInsight && <Text style={[styles.planDesc, { color: Colors.dark.accentGreen }]}>{planInsight}</Text>}
                    </View>
                    <View style={styles.planItemRight}>
                      <Text style={styles.planPrice}>{formatINR(plan.amount)}</Text>
                      <Text style={styles.planFreq}>
                        {isYearly ? `/yr (~${formatINR(monthlyEquiv)}/mo)` : "/mo"}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}

              {selectedSub.plans.some((p) => p.frequency === "monthly") && selectedSub.plans.some((p) => p.frequency === "yearly") && (
                <View style={styles.comparisonCard}>
                  <View style={styles.alertHeader}>
                    <Ionicons name="bulb" size={16} color={Colors.dark.accentGold} />
                    <Text style={[styles.tipTitle, { fontSize: 13 }]}>Yearly vs Monthly</Text>
                  </View>
                  <ComparisonInfo plans={selectedSub.plans} />
                </View>
              )}

              {bestCardHint && (
                <View style={styles.comparisonCard}>
                  <View style={styles.alertHeader}>
                    <Ionicons name="card" size={16} color={Colors.dark.accentBlue} />
                    <Text style={[styles.tipTitle, { fontSize: 13, color: Colors.dark.accentBlue }]}>
                      Payment Optimization
                    </Text>
                  </View>
                  <Text style={styles.alertText}>
                    Use {bestCardHint.card.bank} {bestCardHint.card.name} for {selectedSub.name} payments.
                    Estimated rewards: {formatINR(bestCardHint.estimatedReward)}/mo at ~{bestCardHint.effectivePercent}%.
                  </Text>
                  <Text style={styles.alertText}>
                    Also check app-store, UPI, and wallet partner offers before yearly checkout.
                  </Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

function ComparisonInfo({ plans }: { plans: SubscriptionPlan[] }) {
  const monthlyPlans = plans.filter((p) => p.frequency === "monthly");
  const yearlyPlans = plans.filter((p) => p.frequency === "yearly");
  if (monthlyPlans.length === 0 || yearlyPlans.length === 0) return null;

  const cheapestMonthly = monthlyPlans.sort((a, b) => a.amount - b.amount)[0];
  const cheapestYearly = yearlyPlans.sort((a, b) => a.amount - b.amount)[0];
  const monthlyTotal = cheapestMonthly.amount * 12;
  const savings = monthlyTotal - cheapestYearly.amount;
  const savingsPercent = Math.round((savings / monthlyTotal) * 100);

  if (savings <= 0) return null;

  return (
    <Text style={styles.alertText}>
      Switching from monthly ({formatINR(cheapestMonthly.amount)}/mo = {formatINR(monthlyTotal)}/yr) to yearly ({formatINR(cheapestYearly.amount)}/yr) saves {formatINR(savings)} ({savingsPercent}% off)
    </Text>
  );
}

function mapSubscriptionToCardCategory(category: string): string {
  const categoryMap: Record<string, string> = {
    Streaming: "Entertainment",
    Music: "Entertainment",
    Cloud: "Utilities",
    Productivity: "Shopping",
    Telecom: "Utilities",
    Fitness: "Entertainment",
    Finance: "Shopping",
  };
  return categoryMap[category] || "Shopping";
}

function getPlanInsight(subscriptionName: string, plan: SubscriptionPlan): string | null {
  if (plan.frequency !== "yearly") return null;
  const savings = estimateYearlySubscriptionSavings(subscriptionName);
  if (!savings) return null;
  return `Can save ~${formatINR(savings.savings)}/yr (${savings.savingsPercent}% vs monthly).`;
}

function findDuplicateCategories(subs: Subscription[]): string[] {
  const categoryGroups: Record<string, string[]> = {};
  subs.forEach((s) => {
    if (!categoryGroups[s.category]) categoryGroups[s.category] = [];
    categoryGroups[s.category].push(s.name);
  });
  return Object.entries(categoryGroups)
    .filter(([_, names]) => names.length > 1)
    .map(([cat]) => cat);
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16 },
  title: { fontFamily: "Inter_700Bold", fontSize: 28, color: Colors.dark.text, letterSpacing: 1 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted, marginTop: 4, marginBottom: 20 },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, alignItems: "center", borderWidth: 1, borderColor: Colors.dark.cardBorder },
  statLabel: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginBottom: 6 },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 18, color: Colors.dark.text },
  alertCard: { backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.dark.accentOrange + "30" },
  alertHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  alertTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: Colors.dark.accentOrange },
  alertText: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textSecondary, lineHeight: 20 },
  tipCard: { backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.dark.accentGold + "30" },
  tipTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: Colors.dark.accentGold },
  optimizationCard: { backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.dark.accentPurple + "30" },
  optItem: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  optText: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textSecondary, flex: 1 },
  section: { marginBottom: 20 },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.text, marginBottom: 12 },
  subItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  subItemInactive: { opacity: 0.5 },
  subItemLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  subIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  subInfo: { flex: 1 },
  subName: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.text },
  subNameInactive: { color: Colors.dark.textMuted },
  subMeta: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  subItemRight: { alignItems: "flex-end", gap: 8 },
  subAmount: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.accent },
  subActions: { flexDirection: "row", gap: 12 },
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
  searchBox: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.dark.card, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16, gap: 10, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  searchInput: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 15, color: Colors.dark.text, padding: 0 },
  catFilterRow: { gap: 8, marginBottom: 16 },
  catFilterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  catFilterChipActive: { backgroundColor: Colors.dark.accentBlue + "20", borderColor: Colors.dark.accentBlue },
  catFilterText: { fontFamily: "Inter_500Medium", fontSize: 12, color: Colors.dark.textMuted },
  catFilterTextActive: { color: Colors.dark.accentBlue },
  subSelectItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: Colors.dark.card, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  subSelectLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  subSelectIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.dark.accentBlue + "12", justifyContent: "center", alignItems: "center" },
  subSelectName: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.text },
  subSelectMeta: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  noResults: { alignItems: "center", paddingVertical: 40, gap: 10 },
  noResultsText: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted },
  planHeader: { alignItems: "center", marginBottom: 24 },
  planHeaderIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: Colors.dark.accentBlue + "12", justifyContent: "center", alignItems: "center", marginBottom: 12 },
  planHeaderName: { fontFamily: "Inter_700Bold", fontSize: 22, color: Colors.dark.text },
  planHeaderCat: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted, marginTop: 4 },
  planSectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.text, marginBottom: 12 },
  planItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  planItemLeft: { flex: 1 },
  planName: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.text },
  planDesc: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginTop: 4 },
  planItemRight: { alignItems: "flex-end" },
  planPrice: { fontFamily: "Inter_700Bold", fontSize: 18, color: Colors.dark.accentGreen },
  planFreq: { fontFamily: "Inter_400Regular", fontSize: 11, color: Colors.dark.textMuted, marginTop: 2 },
  comparisonCard: { backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginTop: 8, borderWidth: 1, borderColor: Colors.dark.accentGold + "30" },
});
