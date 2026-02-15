import React, { useState, useEffect, useCallback } from "react";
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
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { subscriptionStorage, Subscription } from "@/lib/storage";
import { formatINR } from "@/lib/calculators";

const SUB_CATEGORIES = ["Streaming", "Music", "Cloud", "Productivity", "Fitness", "News", "Gaming", "Telecom", "Finance", "Other"] as const;

const SUB_ICONS: Record<string, string> = {
  Streaming: "tv-outline",
  Music: "musical-notes-outline",
  Cloud: "cloud-outline",
  Productivity: "briefcase-outline",
  Fitness: "barbell-outline",
  News: "newspaper-outline",
  Gaming: "game-controller-outline",
  Telecom: "phone-portrait-outline",
  Finance: "cash-outline",
  Other: "ellipsis-horizontal-outline",
};

export default function SubscriptionsScreen() {
  const insets = useSafeAreaInsets();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [showAddSub, setShowAddSub] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadSubs = useCallback(async () => {
    const s = await subscriptionStorage.getAll();
    setSubscriptions(s);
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

  const duplicates = findDuplicates(activeSubs);
  const yearlyVsMonthly = activeSubs.filter((s) => s.frequency === "monthly" && s.amount > 99);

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
              You have similar subscriptions in the same category: {duplicates.join(", ")}. Consider consolidating.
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
              {yearlyVsMonthly.length} subscription{yearlyVsMonthly.length > 1 ? "s" : ""} could save up to 20% by switching to yearly billing.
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
            <Text style={styles.emptyText}>Add your subscriptions to start saving</Text>
          </Animated.View>
        )}

        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          onPress={() => {
            setShowAddSub(true);
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
        >
          <Ionicons name="add" size={20} color={Colors.dark.background} />
          <Text style={styles.addButtonText}>Add Subscription</Text>
        </Pressable>
      </ScrollView>

      <AddSubModal
        visible={showAddSub}
        onClose={() => setShowAddSub(false)}
        onAdd={async (sub) => {
          await subscriptionStorage.add(sub);
          setShowAddSub(false);
          loadSubs();
        }}
      />
    </View>
  );
}

function SubscriptionItem({ sub, onDelete, onToggle }: { sub: Subscription; onDelete: () => void; onToggle: () => void }) {
  const iconName = SUB_ICONS[sub.category] || "ellipsis-horizontal-outline";
  return (
    <View style={[styles.subItem, !sub.active && styles.subItemInactive]}>
      <View style={styles.subItemLeft}>
        <View style={[styles.subIcon, { backgroundColor: sub.active ? Colors.dark.accentBlue + "15" : Colors.dark.surfaceElevated }]}>
          <Ionicons name={iconName as any} size={20} color={sub.active ? Colors.dark.accentBlue : Colors.dark.textMuted} />
        </View>
        <View style={styles.subInfo}>
          <Text style={[styles.subName, !sub.active && styles.subNameInactive]}>{sub.name}</Text>
          <Text style={styles.subMeta}>{sub.category} - {sub.frequency}</Text>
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

function AddSubModal({ visible, onClose, onAdd }: { visible: boolean; onClose: () => void; onAdd: (sub: Omit<Subscription, "id">) => void }) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState<"monthly" | "yearly">("monthly");
  const [category, setCategory] = useState("Streaming");

  const handleAdd = () => {
    if (!name || !amount) {
      Alert.alert("Missing Info", "Please fill in name and amount");
      return;
    }
    onAdd({ name, amount: parseFloat(amount), frequency, category, nextBilling: new Date().toISOString(), active: true });
    setName("");
    setAmount("");
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Subscription</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={Colors.dark.text} />
            </Pressable>
          </View>

          <TextInput style={styles.input} placeholder="Subscription Name" placeholderTextColor={Colors.dark.textMuted} value={name} onChangeText={setName} />
          <TextInput style={styles.input} placeholder="Amount" placeholderTextColor={Colors.dark.textMuted} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />

          <Text style={styles.inputLabel}>Billing Frequency</Text>
          <View style={styles.freqRow}>
            {(["monthly", "yearly"] as const).map((f) => (
              <Pressable key={f} onPress={() => setFrequency(f)} style={[styles.freqChip, frequency === f && styles.freqChipActive]}>
                <Text style={[styles.freqChipText, frequency === f && styles.freqChipTextActive]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.inputLabel}>Category</Text>
          <View style={styles.categoriesWrap}>
            {SUB_CATEGORIES.map((cat) => (
              <Pressable key={cat} onPress={() => setCategory(cat)} style={[styles.catChip, category === cat && styles.catChipActive]}>
                <Text style={[styles.catChipText, category === cat && styles.catChipTextActive]}>{cat}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]} onPress={handleAdd}>
            <Text style={styles.submitBtnText}>Add Subscription</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function findDuplicates(subs: Subscription[]): string[] {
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
  modalContent: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 22, color: Colors.dark.text },
  input: { fontFamily: "Inter_400Regular", fontSize: 16, color: Colors.dark.text, backgroundColor: Colors.dark.card, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  inputLabel: { fontFamily: "Inter_500Medium", fontSize: 14, color: Colors.dark.textSecondary, marginBottom: 8, marginTop: 4 },
  freqRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  freqChip: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: Colors.dark.card, alignItems: "center", borderWidth: 1, borderColor: Colors.dark.cardBorder },
  freqChipActive: { backgroundColor: Colors.dark.text, borderColor: Colors.dark.text },
  freqChipText: { fontFamily: "Inter_500Medium", fontSize: 14, color: Colors.dark.textSecondary },
  freqChipTextActive: { color: Colors.dark.background },
  categoriesWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  catChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  catChipActive: { backgroundColor: Colors.dark.accentBlue + "20", borderColor: Colors.dark.accentBlue },
  catChipText: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textMuted },
  catChipTextActive: { color: Colors.dark.accentBlue },
  submitBtn: { backgroundColor: Colors.dark.text, borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  submitBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.background },
});
