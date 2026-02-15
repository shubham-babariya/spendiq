import React, { useState, useEffect, useCallback } from "react";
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
import Colors from "@/constants/colors";
import { cardStorage, subscriptionStorage, cashbackStorage, Card, Subscription } from "@/lib/storage";
import { formatINR } from "@/lib/calculators";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const [cards, setCards] = useState<Card[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [totalCashback, setTotalCashback] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [c, s, cb] = await Promise.all([
      cardStorage.getAll(),
      subscriptionStorage.getAll(),
      cashbackStorage.getTotal(),
    ]);
    setCards(c);
    setSubscriptions(s);
    setTotalCashback(cb);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const activeSubs = subscriptions.filter((s) => s.active);
  const monthlySubCost = activeSubs.reduce((sum, s) => {
    return sum + (s.frequency === "yearly" ? s.amount / 12 : s.amount);
  }, 0);

  const savingsPotential = Math.round(monthlySubCost * 0.15 + totalCashback * 0.1);
  const financialScore = Math.min(
    100,
    Math.round(
      50 +
        (cards.length > 0 ? 15 : 0) +
        (totalCashback > 1000 ? 10 : totalCashback > 0 ? 5 : 0) +
        (activeSubs.length < 5 ? 10 : 0) +
        (savingsPotential > 500 ? 15 : savingsPotential > 0 ? 8 : 0)
    )
  );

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

        <Animated.View entering={FadeInDown.duration(500).delay(100)} style={styles.scoreCard}>
          <View style={styles.scoreRow}>
            <View>
              <Text style={styles.scoreLabel}>Financial IQ</Text>
              <Text style={[styles.scoreValue, { color: getScoreColor(financialScore) }]}>
                {financialScore}
              </Text>
            </View>
            <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(financialScore) + "20" }]}>
              <Ionicons name="shield-checkmark" size={20} color={getScoreColor(financialScore)} />
              <Text style={[styles.scoreBadgeText, { color: getScoreColor(financialScore) }]}>
                {financialScore >= 80 ? "Excellent" : financialScore >= 60 ? "Good" : "Needs Work"}
              </Text>
            </View>
          </View>
          <View style={styles.scoreBar}>
            <View
              style={[
                styles.scoreBarFill,
                { width: `${financialScore}%`, backgroundColor: getScoreColor(financialScore) },
              ]}
            />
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
              <Text style={styles.summaryLabel}>Savings Potential</Text>
              <Text style={[styles.summaryValue, { color: Colors.dark.accentGreen }]}>
                {formatINR(savingsPotential)}/mo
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
              title="SIP Simulation"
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
            <QuickAction icon="add-circle" label="Add Card" color={Colors.dark.accentBlue} />
            <QuickAction icon="receipt" label="Log Cashback" color={Colors.dark.accentGreen} />
            <QuickAction icon="calculator" label="EMI Calc" color={Colors.dark.accentOrange} />
            <QuickAction icon="trending-up" label="View IPO" color={Colors.dark.accentPurple} />
          </View>
        </Animated.View>
      </ScrollView>
    </View>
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

function QuickAction({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <Pressable style={({ pressed }) => [styles.actionItem, pressed && styles.pressed]}>
      <View style={[styles.actionIcon, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  greeting: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.dark.text,
    letterSpacing: 3,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.dark.textMuted,
    marginTop: 4,
    marginBottom: 24,
  },
  scoreCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  scoreLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  scoreValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 42,
    marginTop: 4,
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  scoreBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  scoreBar: {
    height: 6,
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 3,
    overflow: "hidden",
  },
  scoreBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: Colors.dark.card,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  metricValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.dark.text,
  },
  metricLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.dark.textMuted,
    marginTop: 4,
  },
  summaryCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.dark.text,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginBottom: 6,
  },
  summaryValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.dark.text,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.dark.border,
  },
  allocationCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.dark.accentGold + "30",
  },
  allocationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  allocationTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.dark.accentGold,
  },
  allocationSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginBottom: 16,
  },
  suggestion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  suggestionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  suggestionText: {
    flex: 1,
  },
  suggestionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.dark.text,
  },
  suggestionDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginTop: 2,
  },
  quickActions: {
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  actionItem: {
    width: "48%",
    backgroundColor: Colors.dark.card,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    flexGrow: 1,
    flexBasis: "45%",
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
  },
});
