import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { SAMPLE_IPOS, calculateListingProbability, IPOData } from "@/lib/ipo-data";
import { formatINR } from "@/lib/calculators";

type FilterType = "all" | "Open" | "Upcoming" | "Listed" | "Closed";

export default function IPOScreen() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterType>("all");
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const filtered = filter === "all" ? SAMPLE_IPOS : SAMPLE_IPOS.filter((ipo) => ipo.status === filter);

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
      >
        <Text style={styles.title}>IPO Dashboard</Text>
        <Text style={styles.subtitle}>Educational metrics only - not investment advice</Text>

        <View style={styles.disclaimer}>
          <Ionicons name="information-circle" size={16} color={Colors.dark.accentBlue} />
          <Text style={styles.disclaimerText}>
            Data shown is for educational purposes. Do your own research before investing.
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {(["all", "Open", "Upcoming", "Listed", "Closed"] as FilterType[]).map((f) => (
            <Pressable
              key={f}
              onPress={() => {
                setFilter(f);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, filter === f && styles.filterChipTextActive]}>
                {f === "all" ? "All" : f}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {filtered.map((ipo, i) => (
          <Animated.View key={ipo.id} entering={FadeInDown.duration(400).delay(i * 80)}>
            <IPOCard ipo={ipo} />
          </Animated.View>
        ))}

        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color={Colors.dark.textMuted} />
            <Text style={styles.emptyText}>No IPOs in this category</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function IPOCard({ ipo }: { ipo: IPOData }) {
  const probability = calculateListingProbability(ipo.gmp, ipo.subscriptionRatio, ipo.priceRange);
  const statusColor = getStatusColor(ipo.status);
  const gmpColor = ipo.gmp > 0 ? Colors.dark.accentGreen : ipo.gmp < 0 ? Colors.dark.accentRed : Colors.dark.textMuted;

  return (
    <View style={styles.ipoCard}>
      <View style={styles.ipoHeader}>
        <View style={styles.ipoNameRow}>
          <Text style={styles.ipoName}>{ipo.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + "20" }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{ipo.status}</Text>
          </View>
        </View>
        <View style={styles.ipoCategoryRow}>
          <Text style={styles.ipoCategory}>{ipo.category}</Text>
          <Text style={styles.ipoIssueSize}>{ipo.issueSize}</Text>
        </View>
      </View>

      <View style={styles.ipoMetrics}>
        <View style={styles.ipoMetric}>
          <Text style={styles.metricLabel}>Price Range</Text>
          <Text style={styles.metricValue}>{ipo.priceRange}</Text>
        </View>
        <View style={styles.ipoMetric}>
          <Text style={styles.metricLabel}>Lot Size</Text>
          <Text style={styles.metricValue}>{ipo.lotSize}</Text>
        </View>
        <View style={styles.ipoMetric}>
          <Text style={styles.metricLabel}>GMP</Text>
          <Text style={[styles.metricValue, { color: gmpColor }]}>
            {ipo.gmp > 0 ? "+" : ""}{ipo.gmp}
          </Text>
        </View>
        <View style={styles.ipoMetric}>
          <Text style={styles.metricLabel}>Sub. Ratio</Text>
          <Text style={styles.metricValue}>{ipo.subscriptionRatio > 0 ? `${ipo.subscriptionRatio}x` : "N/A"}</Text>
        </View>
      </View>

      <View style={styles.probabilitySection}>
        <View style={styles.probabilityHeader}>
          <Text style={styles.probabilityLabel}>Listing Probability</Text>
          <Text style={[styles.probabilityValue, { color: getProbColor(probability) }]}>{probability}%</Text>
        </View>
        <View style={styles.probabilityBar}>
          <View style={[styles.probabilityFill, { width: `${probability}%`, backgroundColor: getProbColor(probability) }]} />
        </View>
      </View>

      <View style={styles.dateRow}>
        <View style={styles.dateItem}>
          <Ionicons name="calendar-outline" size={14} color={Colors.dark.textMuted} />
          <Text style={styles.dateText}>Open: {formatDate(ipo.openDate)}</Text>
        </View>
        <View style={styles.dateItem}>
          <Ionicons name="calendar" size={14} color={Colors.dark.textMuted} />
          <Text style={styles.dateText}>List: {formatDate(ipo.listingDate)}</Text>
        </View>
      </View>
    </View>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case "Open": return Colors.dark.accentGreen;
    case "Upcoming": return Colors.dark.accentBlue;
    case "Listed": return Colors.dark.accentPurple;
    case "Closed": return Colors.dark.textMuted;
    default: return Colors.dark.textMuted;
  }
}

function getProbColor(prob: number): string {
  if (prob >= 70) return Colors.dark.accentGreen;
  if (prob >= 40) return Colors.dark.accentOrange;
  return Colors.dark.accentRed;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16 },
  title: { fontFamily: "Inter_700Bold", fontSize: 28, color: Colors.dark.text, letterSpacing: 1 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted, marginTop: 4, marginBottom: 16 },
  disclaimer: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: Colors.dark.accentBlue + "10", padding: 12, borderRadius: 10, marginBottom: 16 },
  disclaimerText: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.accentBlue, flex: 1 },
  filterRow: { gap: 8, marginBottom: 20 },
  filterChip: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  filterChipActive: { backgroundColor: Colors.dark.text, borderColor: Colors.dark.text },
  filterChipText: { fontFamily: "Inter_500Medium", fontSize: 13, color: Colors.dark.textSecondary },
  filterChipTextActive: { color: Colors.dark.background },
  ipoCard: { backgroundColor: Colors.dark.card, borderRadius: 16, padding: 20, marginBottom: 12, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  ipoHeader: { marginBottom: 16 },
  ipoNameRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  ipoName: { fontFamily: "Inter_700Bold", fontSize: 17, color: Colors.dark.text, flex: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  ipoCategoryRow: { flexDirection: "row", justifyContent: "space-between" },
  ipoCategory: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted },
  ipoIssueSize: { fontFamily: "Inter_500Medium", fontSize: 12, color: Colors.dark.textSecondary },
  ipoMetrics: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  ipoMetric: { alignItems: "center" },
  metricLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: Colors.dark.textMuted, marginBottom: 4 },
  metricValue: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.text },
  probabilitySection: { marginBottom: 14 },
  probabilityHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  probabilityLabel: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textSecondary },
  probabilityValue: { fontFamily: "Inter_700Bold", fontSize: 16 },
  probabilityBar: { height: 6, backgroundColor: Colors.dark.surfaceElevated, borderRadius: 3, overflow: "hidden" },
  probabilityFill: { height: "100%", borderRadius: 3 },
  dateRow: { flexDirection: "row", justifyContent: "space-between" },
  dateItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  dateText: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted },
  emptyState: { alignItems: "center", paddingVertical: 48, gap: 12 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted },
});
