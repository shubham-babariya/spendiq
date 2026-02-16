import React, { useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import Colors from "@/constants/colors";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const STARTER_PROMPTS = [
  "How can I reduce monthly subscription costs?",
  "Which expenses should I pay using credit card?",
  "Create a 50k INR monthly budget plan.",
  "How to improve my Financial IQ score?",
];

function getApiBaseUrl(): string {
  const host = process.env.EXPO_PUBLIC_DOMAIN;
  if (host) {
    if (host.startsWith("http://") || host.startsWith("https://")) {
      return host;
    }
    const isLocalhost = host.startsWith("localhost:") || host.startsWith("127.0.0.1:");
    return `${isLocalhost ? "http" : "https"}://${host}`;
  }

  if (Platform.OS === "web" && typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }

  if (Platform.OS === "web") {
    return "http://localhost:5000";
  }
  return "http://127.0.0.1:5000";
}

function createId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function AIAssistantScreen() {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: createId(),
      role: "assistant",
      text: "Hi, I am your SPENDIQ AI assistant. Ask me anything about subscriptions, cards, budgeting, EMI or SIP.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSend = input.trim().length > 0 && !loading;
  const userMessageCount = useMemo(() => messages.filter((m) => m.role === "user").length, [messages]);

  const sendMessage = async (overrideText?: string) => {
    const messageText = (overrideText ?? input).trim();
    if (!messageText || loading) return;

    const nextUserMessage: ChatMessage = { id: createId(), role: "user", text: messageText };
    const nextMessages = [...messages, nextUserMessage];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageText,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const messageParts = [payload?.message, payload?.details].filter(Boolean);
        throw new Error(messageParts.length > 0 ? messageParts.join(" | ") : "Failed to get AI response");
      }

      const reply = typeof payload?.reply === "string" ? payload.reply.trim() : "";
      if (!reply) {
        throw new Error("AI returned an empty response");
      }

      setMessages((prev) => [...prev, { id: createId(), role: "assistant", text: reply }]);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unknown error";
      setError(message);
      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: "assistant",
          text: "I could not connect right now. Start the backend server and configure GEMINI_API_KEY, then try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}
        >
          <Animated.View entering={FadeInDown.duration(400)}>
            <Text style={styles.title}>AI Assistant</Text>
            <Text style={styles.subtitle}>Ask finance questions and get instant practical guidance</Text>
          </Animated.View>

          {userMessageCount === 0 && (
            <View style={styles.promptWrap}>
              {STARTER_PROMPTS.map((prompt, i) => (
                <Animated.View key={prompt} entering={FadeInDown.duration(350).delay(i * 60)}>
                  <Pressable style={styles.promptChip} onPress={() => sendMessage(prompt)}>
                    <Ionicons name="flash-outline" size={14} color={Colors.dark.accentBlue} />
                    <Text style={styles.promptText}>{prompt}</Text>
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          )}

          <View style={styles.messageList}>
            {messages.map((message, i) => (
              <Animated.View key={message.id} entering={FadeInDown.duration(260).delay(i * 20)}>
                <View style={[styles.messageBubble, message.role === "user" ? styles.userBubble : styles.assistantBubble]}>
                  <Text style={styles.messageRole}>{message.role === "user" ? "You" : "SPENDIQ AI"}</Text>
                  <Text style={styles.messageText}>{message.text}</Text>
                </View>
              </Animated.View>
            ))}
          </View>
        </ScrollView>

        <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Ask anything about spending and savings..."
              placeholderTextColor={Colors.dark.textMuted}
              multiline
              maxLength={600}
              editable={!loading}
            />
            <Pressable style={({ pressed }) => [styles.sendBtn, pressed && styles.pressed, !canSend && styles.sendBtnDisabled]} onPress={() => sendMessage()} disabled={!canSend}>
              <Ionicons name={loading ? "hourglass-outline" : "send"} size={18} color={canSend ? Colors.dark.background : Colors.dark.textMuted} />
            </Pressable>
          </View>
          {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: Colors.dark.background },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16 },
  title: { fontFamily: "Inter_700Bold", fontSize: 28, color: Colors.dark.text, letterSpacing: 1 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.textMuted, marginTop: 4, marginBottom: 18 },
  promptWrap: { gap: 8, marginBottom: 14 },
  promptChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.dark.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  promptText: { fontFamily: "Inter_400Regular", fontSize: 13, color: Colors.dark.textSecondary, flex: 1 },
  messageList: { gap: 10, marginBottom: 8 },
  messageBubble: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  assistantBubble: {
    backgroundColor: Colors.dark.card,
    borderColor: Colors.dark.cardBorder,
  },
  userBubble: {
    backgroundColor: Colors.dark.accentBlue + "15",
    borderColor: Colors.dark.accentBlue + "40",
  },
  messageRole: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: Colors.dark.textMuted, marginBottom: 6 },
  messageText: { fontFamily: "Inter_400Regular", fontSize: 14, color: Colors.dark.text, lineHeight: 20 },
  inputBar: {
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
    backgroundColor: Colors.dark.background,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: Colors.dark.card,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.dark.text,
    paddingVertical: 6,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.dark.text,
    justifyContent: "center",
    alignItems: "center",
  },
  sendBtnDisabled: {
    backgroundColor: Colors.dark.surfaceElevated,
  },
  pressed: { opacity: 0.75, transform: [{ scale: 0.97 }] },
  errorText: { fontFamily: "Inter_400Regular", fontSize: 12, color: Colors.dark.accentRed, marginTop: 8 },
});
