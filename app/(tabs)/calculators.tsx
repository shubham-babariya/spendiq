import React, { useState, useMemo } from "react";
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
import {
  calculateEMI,
  calculateSIP,
  calculateSWP,
  calculateLumpSum,
  calculateCreditCardInterest,
  formatINR,
} from "@/lib/calculators";

type CalcType = "emi" | "sip" | "swp" | "lumpsum" | "ccinterest";

const CALC_OPTIONS: { id: CalcType; label: string; icon: string }[] = [
  { id: "emi", label: "EMI", icon: "home-outline" },
  { id: "sip", label: "SIP", icon: "trending-up-outline" },
  { id: "swp", label: "SWP", icon: "arrow-down-outline" },
  { id: "lumpsum", label: "Lump Sum", icon: "cash-outline" },
  { id: "ccinterest", label: "CC Interest", icon: "card-outline" },
];

export default function CalculatorsScreen() {
  const insets = useSafeAreaInsets();
  const [activeCalc, setActiveCalc] = useState<CalcType>("emi");
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
      >
        <Text style={styles.title}>Calculators</Text>
        <Text style={styles.subtitle}>Plan your finances with precision</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.calcTabs}>
          {CALC_OPTIONS.map((opt) => (
            <Pressable
              key={opt.id}
              onPress={() => {
                setActiveCalc(opt.id);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
              style={[styles.calcTab, activeCalc === opt.id && styles.calcTabActive]}
            >
              <Ionicons name={opt.icon as any} size={18} color={activeCalc === opt.id ? Colors.dark.background : Colors.dark.textSecondary} />
              <Text style={[styles.calcTabText, activeCalc === opt.id && styles.calcTabTextActive]}>{opt.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {activeCalc === "emi" && <EMICalculator />}
        {activeCalc === "sip" && <SIPCalculator />}
        {activeCalc === "swp" && <SWPCalculator />}
        {activeCalc === "lumpsum" && <LumpSumCalculator />}
        {activeCalc === "ccinterest" && <CCInterestCalculator />}
      </ScrollView>
    </View>
  );
}

function SliderControl({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onChange: (val: number) => void;
}) {
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <View style={styles.sliderContainer}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={styles.sliderValue}>
          {suffix === "%" || suffix === "yrs" || suffix === "mo" ? value : formatINR(value)} {suffix}
        </Text>
      </View>
      <View style={styles.sliderTrack}>
        <View style={[styles.sliderFill, { width: `${percent}%` }]} />
      </View>
      <View style={styles.sliderButtons}>
        <Pressable
          onPress={() => {
            if (value > min) onChange(Math.max(min, value - step));
            if (Platform.OS !== "web") Haptics.selectionAsync();
          }}
          style={styles.sliderBtn}
        >
          <Ionicons name="remove" size={18} color={Colors.dark.text} />
        </Pressable>
        <Pressable
          onPress={() => {
            if (value < max) onChange(Math.min(max, value + step));
            if (Platform.OS !== "web") Haptics.selectionAsync();
          }}
          style={styles.sliderBtn}
        >
          <Ionicons name="add" size={18} color={Colors.dark.text} />
        </Pressable>
      </View>
    </View>
  );
}

function ResultCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.resultItem}>
      <Text style={styles.resultLabel}>{label}</Text>
      <Text style={[styles.resultValue, color ? { color } : {}]}>{value}</Text>
    </View>
  );
}

function BarChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const maxVal = Math.max(...data.map((d) => d.value));
  return (
    <View style={styles.chartContainer}>
      {data.map((d, i) => (
        <View key={i} style={styles.chartBar}>
          <View style={styles.chartBarTrack}>
            <Animated.View
              entering={FadeInDown.duration(600).delay(i * 100)}
              style={[styles.chartBarFill, { height: `${(d.value / maxVal) * 100}%`, backgroundColor: d.color }]}
            />
          </View>
          <Text style={styles.chartBarLabel}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}

function EMICalculator() {
  const [principal, setPrincipal] = useState(1000000);
  const [rate, setRate] = useState(9);
  const [tenure, setTenure] = useState(60);
  const result = useMemo(() => calculateEMI(principal, rate, tenure), [principal, rate, tenure]);

  return (
    <Animated.View entering={FadeInDown.duration(400)}>
      <View style={styles.calcCard}>
        <SliderControl label="Loan Amount" value={principal} min={50000} max={10000000} step={50000} suffix="" onChange={setPrincipal} />
        <SliderControl label="Interest Rate" value={rate} min={1} max={30} step={0.5} suffix="%" onChange={setRate} />
        <SliderControl label="Tenure" value={tenure} min={6} max={360} step={6} suffix="mo" onChange={setTenure} />
      </View>
      <View style={styles.resultsCard}>
        <ResultCard label="Monthly EMI" value={formatINR(result.emi)} color={Colors.dark.accentBlue} />
        <ResultCard label="Total Interest" value={formatINR(result.totalInterest)} color={Colors.dark.accentRed} />
        <ResultCard label="Total Payment" value={formatINR(result.totalPayment)} />
      </View>
      <BarChart
        data={[
          { label: "Principal", value: principal, color: Colors.dark.accentBlue },
          { label: "Interest", value: result.totalInterest, color: Colors.dark.accentRed },
        ]}
      />
    </Animated.View>
  );
}

function SIPCalculator() {
  const [monthly, setMonthly] = useState(5000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);
  const result = useMemo(() => calculateSIP(monthly, rate, years), [monthly, rate, years]);

  return (
    <Animated.View entering={FadeInDown.duration(400)}>
      <View style={styles.calcCard}>
        <SliderControl label="Monthly Investment" value={monthly} min={500} max={100000} step={500} suffix="" onChange={setMonthly} />
        <SliderControl label="Expected Return" value={rate} min={1} max={30} step={0.5} suffix="%" onChange={setRate} />
        <SliderControl label="Time Period" value={years} min={1} max={40} step={1} suffix="yrs" onChange={setYears} />
      </View>
      <View style={styles.resultsCard}>
        <ResultCard label="Future Value" value={formatINR(result.futureValue)} color={Colors.dark.accentGreen} />
        <ResultCard label="Total Invested" value={formatINR(result.totalInvested)} color={Colors.dark.accentBlue} />
        <ResultCard label="Wealth Gained" value={formatINR(result.wealthGained)} color={Colors.dark.accentGold} />
      </View>
      <BarChart
        data={[
          { label: "Invested", value: result.totalInvested, color: Colors.dark.accentBlue },
          { label: "Gained", value: result.wealthGained, color: Colors.dark.accentGreen },
        ]}
      />
    </Animated.View>
  );
}

function SWPCalculator() {
  const [corpus, setCorpus] = useState(5000000);
  const [withdrawal, setWithdrawal] = useState(25000);
  const [rate, setRate] = useState(8);
  const result = useMemo(() => calculateSWP(corpus, withdrawal, rate), [corpus, withdrawal, rate]);

  return (
    <Animated.View entering={FadeInDown.duration(400)}>
      <View style={styles.calcCard}>
        <SliderControl label="Total Corpus" value={corpus} min={100000} max={50000000} step={100000} suffix="" onChange={setCorpus} />
        <SliderControl label="Monthly Withdrawal" value={withdrawal} min={1000} max={500000} step={1000} suffix="" onChange={setWithdrawal} />
        <SliderControl label="Expected Return" value={rate} min={1} max={20} step={0.5} suffix="%" onChange={setRate} />
      </View>
      <View style={styles.resultsCard}>
        <ResultCard label="Corpus Lasts" value={`${result.years} years`} color={Colors.dark.accentBlue} />
        <ResultCard label="Total Duration" value={`${result.months} months`} />
        <ResultCard label="Total Withdrawn" value={formatINR(result.totalWithdrawn)} color={Colors.dark.accentGreen} />
      </View>
    </Animated.View>
  );
}

function LumpSumCalculator() {
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);
  const result = useMemo(() => calculateLumpSum(principal, rate, years), [principal, rate, years]);

  return (
    <Animated.View entering={FadeInDown.duration(400)}>
      <View style={styles.calcCard}>
        <SliderControl label="Investment Amount" value={principal} min={10000} max={10000000} step={10000} suffix="" onChange={setPrincipal} />
        <SliderControl label="Expected Return" value={rate} min={1} max={30} step={0.5} suffix="%" onChange={setRate} />
        <SliderControl label="Time Period" value={years} min={1} max={40} step={1} suffix="yrs" onChange={setYears} />
      </View>
      <View style={styles.resultsCard}>
        <ResultCard label="Future Value" value={formatINR(result.futureValue)} color={Colors.dark.accentGreen} />
        <ResultCard label="Total Gain" value={formatINR(result.totalGain)} color={Colors.dark.accentGold} />
      </View>
      <BarChart
        data={[
          { label: "Invested", value: principal, color: Colors.dark.accentBlue },
          { label: "Gain", value: result.totalGain, color: Colors.dark.accentGreen },
        ]}
      />
    </Animated.View>
  );
}

function CCInterestCalculator() {
  const [balance, setBalance] = useState(50000);
  const [rate, setRate] = useState(36);
  const [payment, setPayment] = useState(5000);
  const result = useMemo(() => calculateCreditCardInterest(balance, rate, payment), [balance, rate, payment]);

  return (
    <Animated.View entering={FadeInDown.duration(400)}>
      <View style={styles.calcCard}>
        <SliderControl label="Outstanding Balance" value={balance} min={1000} max={500000} step={1000} suffix="" onChange={setBalance} />
        <SliderControl label="Annual Interest Rate" value={rate} min={12} max={48} step={1} suffix="%" onChange={setRate} />
        <SliderControl label="Monthly Payment" value={payment} min={500} max={100000} step={500} suffix="" onChange={setPayment} />
      </View>
      <View style={styles.resultsCard}>
        {result.months === -1 ? (
          <View style={styles.warningBox}>
            <Ionicons name="warning" size={20} color={Colors.dark.accentRed} />
            <Text style={styles.warningText}>Payment too low to clear balance. Interest exceeds payment each month.</Text>
          </View>
        ) : (
          <>
            <ResultCard label="Payoff Time" value={`${result.months} months`} color={Colors.dark.accentBlue} />
            <ResultCard label="Total Interest" value={formatINR(result.totalInterest)} color={Colors.dark.accentRed} />
            <ResultCard label="Total Paid" value={formatINR(result.totalPaid)} />
          </>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16 },
  title: { fontFamily: "Inter_700Bold", fontSize: 28, color: Colors.dark.text, letterSpacing: 1 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted, marginTop: 4, marginBottom: 20 },
  calcTabs: { gap: 8, marginBottom: 24 },
  calcTab: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  calcTabActive: { backgroundColor: Colors.dark.text, borderColor: Colors.dark.text },
  calcTabText: { fontFamily: "Inter_500Medium", fontSize: 13, color: Colors.dark.textSecondary },
  calcTabTextActive: { color: Colors.dark.background },
  calcCard: { backgroundColor: Colors.dark.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  sliderContainer: { marginBottom: 20 },
  sliderHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sliderLabel: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textSecondary },
  sliderValue: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: Colors.dark.text },
  sliderTrack: { height: 6, backgroundColor: Colors.dark.surfaceElevated, borderRadius: 3, overflow: "hidden", marginBottom: 10 },
  sliderFill: { height: "100%", backgroundColor: Colors.dark.accentBlue, borderRadius: 3 },
  sliderButtons: { flexDirection: "row", justifyContent: "space-between" },
  sliderBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.dark.surfaceElevated, justifyContent: "center", alignItems: "center" },
  resultsCard: { backgroundColor: Colors.dark.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  resultItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  resultLabel: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textSecondary },
  resultValue: { fontFamily: "Inter_700Bold", fontSize: 18, color: Colors.dark.text },
  chartContainer: { flexDirection: "row", justifyContent: "center", alignItems: "flex-end", gap: 20, height: 160, backgroundColor: Colors.dark.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  chartBar: { alignItems: "center", flex: 1 },
  chartBarTrack: { width: 40, height: 100, backgroundColor: Colors.dark.surfaceElevated, borderRadius: 8, overflow: "hidden", justifyContent: "flex-end" },
  chartBarFill: { width: "100%", borderRadius: 8 },
  chartBarLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: Colors.dark.textMuted, marginTop: 8 },
  warningBox: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: Colors.dark.accentRed + "15", borderRadius: 10 },
  warningText: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.accentRed, flex: 1 },
});
