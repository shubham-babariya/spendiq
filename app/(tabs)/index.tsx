import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useRouter, useFocusEffect } from "expo-router";
import Colors from "@/constants/colors";
import { cardStorage, subscriptionStorage, cashbackStorage, Card, Subscription, expenseProfileStorage } from "@/lib/storage";
import { formatINR } from "@/lib/calculators";
import { generateSmartAlerts, calculateDynamicIQ, SmartAlert } from "@/lib/preloaded-data";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [cards, setCards] = useState<Card[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [totalCashback, setTotalCashback] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  const loadData = useCallback(async () => {
    const [c, s, cb, ep] = await Promise.all([
      cardStorage.getAll(),
      subscriptionStorage.getAll(),
      cashbackStorage.getTotal(),
      expenseProfileStorage.get(),
    ]);
    setCards(c);
    setSubscriptions(s);
    setTotalCashback(cb);
    setHasProfile(!!ep);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const activeSubs = subscriptions.filter((s) => s.active);
  const monthlySubCost = activeSubs.reduce((sum, s) => sum + (s.frequency === "yearly" ? s.amount / 12 : s.amount), 0);

  const iqResult = useMemo(() => {
    const streamingSubs = activeSubs.filter((s) => s.category === "Streaming");
    const monthlySubs = activeSubs.filter((s) => s.frequency === "monthly");
    const subWaste = activeSubs.length > 0 ? (streamingSubs.length > 2 ? 30 : monthlySubs.length > 3 ? 20 : 10) : 0;
    const optimized = cards.length > 0 ? Math.min(100, cards.length * 25 + (cards.some((c) => c.categories.length > 2) ? 20 : 0)) : 0;
    const missed = cards.length === 0 ? 25 : totalCashback < 100 ? 15 : 5;
    const diversification = Math.min(5, new Set(cards.map((c) => c.bank)).size + new Set(activeSubs.map((s) => s.category)).size);

    return calculateDynamicIQ({
      cardCount: cards.length,
      optimizedSpendPercent: optimized,
      subscriptionWastePercent: subWaste,
      missedCashback: missed,
      diversificationScore: diversification,
      hasExpenseProfile: hasProfile,
    });
  }, [cards, activeSubs, totalCashback, hasProfile]);

  const alerts = useMemo(() => {
    return generateSmartAlerts(
      cards.map((c) => ({ name: c.name, bank: c.bank, categories: c.categories })),
      activeSubs.map((s) => ({ name: s.name, frequency: s.frequency, amount: s.amount, category: s.category })),
      totalCashback
    );
  }, [cards, activeSubs, totalCashback]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return Colors.dark.accentGreen;
    if (score >= 60) return Colors.dark.accentOrange;
    return Colors.dark.accentRed;
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.accent} />}
      >
        <Animated.View entering={FadeInDown.duration(500).delay(0)}>
          <Text style={styles.greeting}>SPENDIQ</Text>
          <Text style={styles.subtitle}>Your financial command center</Text>
        </Animated.View>

        {alerts.length > 0 && (
          <Animated.View entering={FadeInDown.duration(500).delay(50)} style={styles.alertsContainer}>
            {alerts.slice(0, 3).map((alert, i) => (
              <AlertBanner key={alert.id} alert={alert} index={i} />
            ))}
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.duration(500).delay(100)} style={styles.scoreCard}>
          <View style={styles.scoreRow}>
            <View>
              <Text style={styles.scoreLabel}>Financial IQ</Text>
              <Text style={[styles.scoreValue, { color: getScoreColor(iqResult.score) }]}>
                {iqResult.score}
              </Text>
            </View>
            <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(iqResult.score) + "20" }]}>
              <Ionicons name="shield-checkmark" size={20} color={getScoreColor(iqResult.score)} />
              <Text style={[styles.scoreBadgeText, { color: getScoreColor(iqResult.score) }]}>
                {iqResult.score >= 80 ? "Excellent" : iqResult.score >= 60 ? "Good" : "Needs Work"}
              </Text>
            </View>
          </View>
          <View style={styles.scoreBar}>
            <View style={[styles.scoreBarFill, { width: `${iqResult.score}%`, backgroundColor: getScoreColor(iqResult.score) }]} />
          </View>

          <View style={styles.breakdownContainer}>
            {iqResult.breakdown.map((item, i) => (
              <View key={i} style={styles.breakdownItem}>
                <View style={styles.breakdownLabelRow}>
                  <Text style={styles.breakdownLabel}>{item.label}</Text>
                  <Text style={styles.breakdownScore}>{item.score}/{item.max}</Text>
                </View>
                <View style={styles.breakdownBar}>
                  <View style={[styles.breakdownBarFill, { width: `${(item.score / item.max) * 100}%`, backgroundColor: getScoreColor((item.score / item.max) * 100) }]} />
                </View>
              </View>
            ))}
          </View>
        </Animated.View>

        <View style={styles.metricsRow}>
          <Animated.View entering={FadeInDown.duration(500).delay(200)} style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: Colors.dark.accentGreen + "15" }]}>
              <Ionicons name="wallet" size={18} color={Colors.dark.accentGreen} />
            </View>
            <Text style={styles.metricValue}>{formatINR(totalCashback)}</Text>
            <Text style={styles.metricLabel}>Cashback</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(500).delay(300)} style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: Colors.dark.accentBlue + "15" }]}>
              <Ionicons name="card" size={18} color={Colors.dark.accentBlue} />
            </View>
            <Text style={styles.metricValue}>{cards.length}</Text>
            <Text style={styles.metricLabel}>Cards</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(500).delay(400)} style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: Colors.dark.accentPurple + "15" }]}>
              <Ionicons name="repeat" size={18} color={Colors.dark.accentPurple} />
            </View>
            <Text style={styles.metricValue}>{activeSubs.length}</Text>
            <Text style={styles.metricLabel}>Active Subs</Text>
          </Animated.View>
        </View>

        <Animated.View entering={FadeInDown.duration(500).delay(500)} style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Monthly Overview</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Subscription Cost</Text>
              <Text style={styles.summaryValue}>{formatINR(Math.round(monthlySubCost))}/mo</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Yearly Estimate</Text>
              <Text style={[styles.summaryValue, { color: Colors.dark.accentOrange }]}>
                {formatINR(Math.round(monthlySubCost * 12))}/yr
              </Text>
            </View>
          </View>
        </Animated.View>

        {totalCashback >= 5000 && (
          <Animated.View entering={FadeInDown.duration(500).delay(600)} style={styles.allocationCard}>
            <View style={styles.allocationHeader}>
              <Ionicons name="bulb" size={20} color={Colors.dark.accentGold} />
              <Text style={styles.allocationTitle}>Smart Allocation</Text>
            </View>
            <Text style={styles.allocationSubtitle}>
              Your cashback has crossed {formatINR(5000)}. Consider these options:
            </Text>
            <AllocationSuggestion
              icon="shield-checkmark"
              title="Emergency Fund"
              description={`Allocate ${formatINR(Math.round(totalCashback * 0.4))} to your emergency reserves`}
              color={Colors.dark.accentGreen}
            />
            <AllocationSuggestion
              icon="trending-up"
              title="SIP Investment"
              description={`${formatINR(Math.round(totalCashback * 0.3))}/mo SIP could grow to ${formatINR(Math.round(totalCashback * 0.3 * 12 * 3 * 1.12))} in 3 years`}
              color={Colors.dark.accentBlue}
            />
            <AllocationSuggestion
              icon="water"
              title="Liquid Fund"
              description={`Park ${formatINR(Math.round(totalCashback * 0.3))} in liquid funds for ~6% returns`}
              color={Colors.dark.accentPurple}
            />
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.duration(500).delay(700)} style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <QuickAction icon="add-circle" label="Add Card" color={Colors.dark.accentBlue} onPress={() => router.push("/(tabs)/optimize")} />
            <QuickAction icon="repeat" label="Add Sub" color={Colors.dark.accentGreen} onPress={() => router.push("/(tabs)/subscriptions")} />
            <QuickAction icon="calculator" label="EMI Calc" color={Colors.dark.accentOrange} onPress={() => router.push("/(tabs)/calculators")} />
            <QuickAction icon="trending-up" label="View IPO" color={Colors.dark.accentPurple} onPress={() => router.push("/(tabs)/ipo")} />
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function AlertBanner({ alert, index }: { alert: SmartAlert; index: number }) {
  return (
    <Animated.View entering={FadeInDown.duration(300).delay(index * 80)} style={[styles.alertBanner, { borderLeftColor: alert.color }]}>
      <Ionicons name={alert.icon as any} size={18} color={alert.color} />
      <Text style={styles.alertBannerText}>{alert.message}</Text>
    </Animated.View>
  );
}

function AllocationSuggestion({ icon, title, description, color }: { icon: string; title: string; description: string; color: string }) {
  return (
    <View style={styles.suggestion}>
      <View style={[styles.suggestionIcon, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon as any} size={16} color={color} />
      </View>
      <View style={styles.suggestionText}>
        <Text style={styles.suggestionTitle}>{title}</Text>
        <Text style={styles.suggestionDesc}>{description}</Text>
      </View>
    </View>
  );
}

function QuickAction({ icon, label, color, onPress }: { icon: string; label: string; color: string; onPress?: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.actionItem, pressed && styles.pressed]} onPress={onPress}>
      <View style={[styles.actionIcon, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16 },
  greeting: { fontFamily: "Inter_700Bold", fontSize: 28, color: Colors.dark.text, letterSpacing: 3 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted, marginTop: 4, marginBottom: 20 },
  alertsContainer: { marginBottom: 16 },
  alertBanner: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: Colors.dark.card, borderRadius: 12, padding: 14, marginBottom: 8, borderLeftWidth: 3, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  alertBannerText: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textSecondary, flex: 1, lineHeight: 18 },
  scoreCard: { backgroundColor: Colors.dark.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  scoreRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  scoreLabel: { fontFamily: "Inter_500Medium", fontSize: 14, color: Colors.dark.textSecondary },
  scoreValue: { fontFamily: "Inter_700Bold", fontSize: 42, marginTop: 4 },
  scoreBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6 },
  scoreBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  scoreBar: { height: 6, backgroundColor: Colors.dark.surfaceElevated, borderRadius: 3, overflow: "hidden", marginBottom: 16 },
  scoreBarFill: { height: "100%", borderRadius: 3 },
  breakdownContainer: { gap: 10 },
  breakdownItem: {},
  breakdownLabelRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  breakdownLabel: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted },
  breakdownScore: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: Colors.dark.textSecondary },
  breakdownBar: { height: 4, backgroundColor: Colors.dark.surfaceElevated, borderRadius: 2, overflow: "hidden" },
  breakdownBarFill: { height: "100%", borderRadius: 2 },
  metricsRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  metricCard: { flex: 1, backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, alignItems: "center", borderWidth: 1, borderColor: Colors.dark.cardBorder },
  metricIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: "center", alignItems: "center", marginBottom: 10 },
  metricValue: { fontFamily: "Inter_700Bold", fontSize: 18, color: Colors.dark.text },
  metricLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: Colors.dark.textMuted, marginTop: 4 },
  summaryCard: { backgroundColor: Colors.dark.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.text, marginBottom: 16 },
  summaryRow: { flexDirection: "row", alignItems: "center" },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryLabel: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginBottom: 6 },
  summaryValue: { fontFamily: "Inter_600SemiBold", fontSize: 18, color: Colors.dark.text },
  summaryDivider: { width: 1, height: 40, backgroundColor: Colors.dark.border },
  allocationCard: { backgroundColor: Colors.dark.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: Colors.dark.accentGold + "30" },
  allocationHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  allocationTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.accentGold },
  allocationSubtitle: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textSecondary, marginBottom: 16 },
  suggestion: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  suggestionIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  suggestionText: { flex: 1 },
  suggestionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: Colors.dark.text },
  suggestionDesc: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  quickActions: { marginBottom: 16 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  actionItem: { width: "48%", backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, alignItems: "center", borderWidth: 1, borderColor: Colors.dark.cardBorder, flexGrow: 1, flexBasis: "45%" },
  actionIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: "center", alignItems: "center", marginBottom: 8 },
  actionLabel: { fontFamily: "Inter_500Medium", fontSize: 13, color: Colors.dark.textSecondary },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
});
