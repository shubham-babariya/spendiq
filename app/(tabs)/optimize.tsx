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
import {
  cardStorage,
  Card,
  MERCHANT_CATEGORIES,
  CARD_COLORS,
  getBestCard,
  getCardRanking,
  cashbackStorage,
} from "@/lib/storage";
import { formatINR } from "@/lib/calculators";

export default function OptimizeScreen() {
  const insets = useSafeAreaInsets();
  const [cards, setCards] = useState<Card[]>([]);
  const [showAddCard, setShowAddCard] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Shopping");
  const [refreshing, setRefreshing] = useState(false);
  const [showCashbackModal, setShowCashbackModal] = useState(false);

  const loadCards = useCallback(async () => {
    const c = await cardStorage.getAll();
    setCards(c);
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadCards();
    setRefreshing(false);
  }, [loadCards]);

  const bestCard = getBestCard(cards, selectedCategory);
  const ranking = getCardRanking(cards, selectedCategory);

  const handleDeleteCard = async (id: string) => {
    await cardStorage.remove(id);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    loadCards();
  };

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

        <View style={styles.categoryScroll}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
            {MERCHANT_CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => {
                  setSelectedCategory(cat);
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                }}
                style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
              >
                <Text style={[styles.categoryChipText, selectedCategory === cat && styles.categoryChipTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {bestCard && (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.bestCardContainer}>
            <View style={styles.bestBadge}>
              <Ionicons name="trophy" size={14} color={Colors.dark.accentGold} />
              <Text style={styles.bestBadgeText}>Best for {selectedCategory}</Text>
            </View>
            <CardItem card={bestCard} isBest effectiveDiscount={bestCard.rewardPercent} />
          </Animated.View>
        )}

        {ranking.length > 0 && (
          <Animated.View entering={FadeInDown.duration(400).delay(100)} style={styles.section}>
            <Text style={styles.sectionTitle}>All Cards Ranked</Text>
            {ranking.map((item, i) => (
              <CardItem
                key={item.card.id}
                card={item.card}
                effectiveDiscount={item.effectiveDiscount}
                rank={i + 1}
                onDelete={() => handleDeleteCard(item.card.id)}
              />
            ))}
          </Animated.View>
        )}

        {cards.length === 0 && (
          <Animated.View entering={FadeIn.duration(500)} style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="card-outline" size={48} color={Colors.dark.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No cards added yet</Text>
            <Text style={styles.emptyText}>Add your cards to start optimizing your rewards</Text>
          </Animated.View>
        )}

        <View style={styles.actionButtons}>
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            onPress={() => {
              setShowAddCard(true);
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Ionicons name="add" size={20} color={Colors.dark.background} />
            <Text style={styles.addButtonText}>Add Card</Text>
          </Pressable>

          {cards.length > 0 && (
            <Pressable
              style={({ pressed }) => [styles.cashbackButton, pressed && styles.pressed]}
              onPress={() => {
                setShowCashbackModal(true);
                if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <Ionicons name="wallet" size={20} color={Colors.dark.accentGreen} />
              <Text style={styles.cashbackButtonText}>Log Cashback</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      <AddCardModal
        visible={showAddCard}
        onClose={() => setShowAddCard(false)}
        onAdd={async (card) => {
          await cardStorage.add(card);
          setShowAddCard(false);
          loadCards();
        }}
      />

      <CashbackModal
        visible={showCashbackModal}
        onClose={() => setShowCashbackModal(false)}
        cards={cards}
        onAdd={async (entry) => {
          await cashbackStorage.add(entry);
          setShowCashbackModal(false);
        }}
      />
    </View>
  );
}

function CardItem({
  card,
  isBest,
  effectiveDiscount,
  rank,
  onDelete,
}: {
  card: Card;
  isBest?: boolean;
  effectiveDiscount: number;
  rank?: number;
  onDelete?: () => void;
}) {
  return (
    <View style={[styles.cardItem, isBest && styles.cardItemBest]}>
      <View style={styles.cardItemLeft}>
        {rank !== undefined && <Text style={styles.rank}>#{rank}</Text>}
        <View style={[styles.cardColor, { backgroundColor: card.color }]} />
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{card.name}</Text>
          <Text style={styles.cardBank}>
            {card.bank} {card.type === "credit" ? "Credit" : card.type === "debit" ? "Debit" : "Wallet"} ****{card.lastFour}
          </Text>
        </View>
      </View>
      <View style={styles.cardItemRight}>
        <Text style={[styles.discountValue, isBest && { color: Colors.dark.accentGreen }]}>
          {effectiveDiscount.toFixed(1)}%
        </Text>
        {onDelete && (
          <Pressable onPress={onDelete} hitSlop={10}>
            <Ionicons name="trash-outline" size={16} color={Colors.dark.accentRed} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

function AddCardModal({
  visible,
  onClose,
  onAdd,
}: {
  visible: boolean;
  onClose: () => void;
  onAdd: (card: Omit<Card, "id">) => void;
}) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [bank, setBank] = useState("");
  const [lastFour, setLastFour] = useState("");
  const [rewardPercent, setRewardPercent] = useState("");
  const [type, setType] = useState<"credit" | "debit" | "wallet">("credit");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [colorIdx, setColorIdx] = useState(0);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  };

  const handleAdd = () => {
    if (!name || !bank || !lastFour) {
      Alert.alert("Missing Info", "Please fill in all required fields");
      return;
    }
    onAdd({
      name,
      bank,
      lastFour,
      rewardPercent: parseFloat(rewardPercent) || 1,
      type,
      categories: selectedCategories,
      color: CARD_COLORS[colorIdx],
    });
    setName("");
    setBank("");
    setLastFour("");
    setRewardPercent("");
    setSelectedCategories([]);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Card</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={Colors.dark.text} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.typeRow}>
              {(["credit", "debit", "wallet"] as const).map((t) => (
                <Pressable key={t} onPress={() => setType(t)} style={[styles.typeChip, type === t && styles.typeChipActive]}>
                  <Text style={[styles.typeChipText, type === t && styles.typeChipTextActive]}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextInput style={styles.input} placeholder="Card Name" placeholderTextColor={Colors.dark.textMuted} value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="Bank" placeholderTextColor={Colors.dark.textMuted} value={bank} onChangeText={setBank} />
            <TextInput style={styles.input} placeholder="Last 4 Digits" placeholderTextColor={Colors.dark.textMuted} value={lastFour} onChangeText={setLastFour} keyboardType="number-pad" maxLength={4} />
            <TextInput style={styles.input} placeholder="Reward %" placeholderTextColor={Colors.dark.textMuted} value={rewardPercent} onChangeText={setRewardPercent} keyboardType="decimal-pad" />

            <Text style={styles.inputLabel}>Card Color</Text>
            <View style={styles.colorRow}>
              {CARD_COLORS.map((c, i) => (
                <Pressable key={c} onPress={() => setColorIdx(i)} style={[styles.colorOption, { backgroundColor: c }, colorIdx === i && styles.colorOptionActive]} />
              ))}
            </View>

            <Text style={styles.inputLabel}>Reward Categories</Text>
            <View style={styles.categoriesWrap}>
              {MERCHANT_CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => toggleCategory(cat)}
                  style={[styles.catChip, selectedCategories.includes(cat) && styles.catChipActive]}
                >
                  <Text style={[styles.catChipText, selectedCategories.includes(cat) && styles.catChipTextActive]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]} onPress={handleAdd}>
              <Text style={styles.submitBtnText}>Add Card</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function CashbackModal({
  visible,
  onClose,
  cards,
  onAdd,
}: {
  visible: boolean;
  onClose: () => void;
  cards: Card[];
  onAdd: (entry: { amount: number; source: string; cardId: string; date: string; category: string }) => void;
}) {
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState("");
  const [selectedCard, setSelectedCard] = useState(cards[0]?.id || "");
  const [category, setCategory] = useState("Shopping");

  useEffect(() => {
    if (cards.length > 0 && !selectedCard) setSelectedCard(cards[0].id);
  }, [cards, selectedCard]);

  const handleAdd = () => {
    if (!amount || !source) {
      Alert.alert("Missing Info", "Please fill in amount and source");
      return;
    }
    onAdd({
      amount: parseFloat(amount),
      source,
      cardId: selectedCard,
      date: new Date().toISOString(),
      category,
    });
    setAmount("");
    setSource("");
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Log Cashback</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={Colors.dark.text} />
            </Pressable>
          </View>

          <TextInput style={styles.input} placeholder="Amount" placeholderTextColor={Colors.dark.textMuted} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
          <TextInput style={styles.input} placeholder="Source (e.g. Amazon)" placeholderTextColor={Colors.dark.textMuted} value={source} onChangeText={setSource} />

          <Text style={styles.inputLabel}>Card Used</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cardSelectRow}>
            {cards.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => setSelectedCard(c.id)}
                style={[styles.cardSelectChip, selectedCard === c.id && styles.cardSelectActive]}
              >
                <Text style={[styles.cardSelectText, selectedCard === c.id && styles.cardSelectTextActive]}>
                  {c.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <Pressable style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]} onPress={handleAdd}>
            <Text style={styles.submitBtnText}>Log Cashback</Text>
          </Pressable>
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
  categoryScroll: { marginBottom: 20 },
  categoryList: { gap: 8 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  categoryChipActive: { backgroundColor: Colors.dark.text, borderColor: Colors.dark.text },
  categoryChipText: { fontFamily: "Inter_500Medium", fontSize: 13, color: Colors.dark.textSecondary },
  categoryChipTextActive: { color: Colors.dark.background },
  bestCardContainer: { marginBottom: 20 },
  bestBadge: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  bestBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: Colors.dark.accentGold },
  section: { marginBottom: 20 },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.text, marginBottom: 12 },
  cardItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: Colors.dark.card, borderRadius: 14, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  cardItemBest: { borderColor: Colors.dark.accentGold + "40" },
  cardItemLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  rank: { fontFamily: "Inter_700Bold", fontSize: 14, color: Colors.dark.textMuted, width: 28 },
  cardColor: { width: 8, height: 40, borderRadius: 4 },
  cardInfo: { flex: 1 },
  cardName: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.text },
  cardBank: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  cardItemRight: { alignItems: "flex-end", gap: 8 },
  discountValue: { fontFamily: "Inter_700Bold", fontSize: 18, color: Colors.dark.accent },
  emptyState: { alignItems: "center", paddingVertical: 48 },
  emptyIcon: { width: 80, height: 80, borderRadius: 20, backgroundColor: Colors.dark.card, justifyContent: "center", alignItems: "center", marginBottom: 16 },
  emptyTitle: { fontFamily: "Inter_600SemiBold", fontSize: 18, color: Colors.dark.text, marginBottom: 8 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted, textAlign: "center", paddingHorizontal: 40 },
  actionButtons: { flexDirection: "row", gap: 12, marginTop: 8 },
  addButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: Colors.dark.text, borderRadius: 14, paddingVertical: 16 },
  addButtonText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.background },
  cashbackButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: Colors.dark.card, borderRadius: 14, paddingVertical: 16, borderWidth: 1, borderColor: Colors.dark.accentGreen + "30" },
  cashbackButtonText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: Colors.dark.accentGreen },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: "90%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 22, color: Colors.dark.text },
  typeRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  typeChip: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: Colors.dark.card, alignItems: "center", borderWidth: 1, borderColor: Colors.dark.cardBorder },
  typeChipActive: { backgroundColor: Colors.dark.text, borderColor: Colors.dark.text },
  typeChipText: { fontFamily: "Inter_500Medium", fontSize: 14, color: Colors.dark.textSecondary },
  typeChipTextActive: { color: Colors.dark.background },
  input: { fontFamily: "Inter_400Regular", fontSize: 16, color: Colors.dark.text, backgroundColor: Colors.dark.card, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  inputLabel: { fontFamily: "Inter_500Medium", fontSize: 14, color: Colors.dark.textSecondary, marginBottom: 8, marginTop: 4 },
  colorRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  colorOption: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: "transparent" },
  colorOptionActive: { borderColor: Colors.dark.text },
  categoriesWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  catChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  catChipActive: { backgroundColor: Colors.dark.accentBlue + "20", borderColor: Colors.dark.accentBlue },
  catChipText: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textMuted },
  catChipTextActive: { color: Colors.dark.accentBlue },
  submitBtn: { backgroundColor: Colors.dark.text, borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  submitBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.background },
  cardSelectRow: { marginBottom: 16 },
  cardSelectChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder, marginRight: 8 },
  cardSelectActive: { backgroundColor: Colors.dark.accentBlue + "20", borderColor: Colors.dark.accentBlue },
  cardSelectText: { fontFamily: "Inter_500Medium", fontSize: 13, color: Colors.dark.textMuted },
  cardSelectTextActive: { color: Colors.dark.accentBlue },
});
