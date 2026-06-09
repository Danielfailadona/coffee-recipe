import { colors, spacing } from "@/utils/theme";
import { useChat } from "@/utils/useChat";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const SUGGESTIONS = [
  "Suggest a recipe",
  "Espresso vs ristretto?",
  "Milk alternatives",
  "Cold brew tips",
];

export default function ChatScreen() {
  const router = useRouter();
  const { messages, typing, sendMessage } = useChat();
  const [input, setInput] = useState("");
  const [showSugg, setShowSugg] = useState(true);
  const listRef = useRef<FlatList>(null);

  function handleSend(text?: string) {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput("");
    setShowSugg(false);
    sendMessage(msg);
  }

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, typing]);

  return (
    <KeyboardAvoidingView
      style={styles.container} className="container" data-testid="container"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Nav bar */}
      <View style={styles.navBar} className="navBar" data-testid="navBar">
        <TouchableOpacity onPress={() => router.back()} style={styles.navigationButton} className="navigationButton" data-testid="navigationButton">
          <Text style={styles.navigationButtonText} className="navigationButtonText" data-testid="navigationButtonText">← Back</Text>
        </TouchableOpacity>
        <View style={styles.navCenter} className="navCenter" data-testid="navCenter">
          <View style={styles.avatar} className="avatar" data-testid="avatar">
            <Text style={styles.avatarIcon} className="avatarIcon" data-testid="avatarIcon">☕</Text>
          </View>
          <View>
            <Text style={styles.navTitle} className="navTitle" data-testid="navTitle">Barista</Text>
            <Text style={styles.navSub} className="navSub" data-testid="navSub">Coffee AI Assistant</Text>
          </View>
        </View>

      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={styles.messageList} className="messageList" data-testid="messageList"
        renderItem={({ item }) => (
          <View
            style={[
              styles.messageWrapper,
              item.role === "user" ? styles.messageWrapperUser : styles.messageWrapperBot,
            ]}
          >
            <Text style={styles.messageAuthor} className="messageAuthor" data-testid="messageAuthor">
              {item.role === "user" ? "You" : "Barista"}
            </Text>
            <View
              style={[
                styles.bubble,
                item.role === "user" ? styles.bubbleUser : styles.bubbleBot,
              ]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  item.role === "user"
                    ? styles.bubbleTextUser
                    : styles.bubbleTextBot,
                ]}
              >
                {item.text}
              </Text>
            </View>
          </View>
        )}
        ListFooterComponent={
          typing ? (
            <View style={[styles.messageWrapper, styles.messageWrapperBot]} className="messageWrapper" data-testid="messageWrapper">
              <Text style={styles.messageAuthor} className="messageAuthor" data-testid="messageAuthor">Barista</Text>
              <View
                style={[styles.bubble, styles.bubbleBot, styles.typingBubble]} className="bubble" data-testid="bubble"
              >
                <ActivityIndicator color={colors.gold} size="small" />
              </View>
            </View>
          ) : null
        }
      />

      {/* Suggestion pills */}
      {showSugg && messages.length === 1 && (
        <View style={styles.suggestionsRow} className="suggestionsRow" data-testid="suggestionsRow">
          {SUGGESTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={styles.suggestionPill} className="suggestionPill" data-testid="suggestionPill"
              onPress={() => handleSend(s)}
              activeOpacity={0.75}
            >
              <Text style={styles.suggestionText} className="suggestionText" data-testid="suggestionText">{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Input bar */}
      <View style={styles.inputBar} className="inputBar" data-testid="inputBar">
        <TextInput
          style={styles.inputField} className="inputField" data-testid="inputField"
          value={input}
          onChangeText={setInput}
          placeholder="Ask Barista anything..."
          placeholderTextColor={colors.textLight}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]} className="sendButton" data-testid="sendButton"
          onPress={() => handleSend()}
          disabled={!input.trim()}
          activeOpacity={0.7}
        >
          <Text style={styles.sendIcon} className="sendIcon" data-testid="sendIcon">→</Text>
        </TouchableOpacity>
      </View>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  navBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: 56,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  navigationButton: { paddingVertical: 4, minWidth: 40 },
  navigationButtonText: { color: colors.gold, fontSize: 13 },
  navCenter: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarIcon: { fontSize: 20 },
  navTitle: {
    color: colors.cream,
    fontFamily: "serif",
    fontSize: 14,
    fontWeight: "500",
  },
  navSub: { color: colors.textLight, fontSize: 11, marginTop: 2 },

  messageList: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  messageWrapper: { marginBottom: spacing.lg, flexDirection: "row", gap: spacing.sm },
  messageWrapperUser: { justifyContent: "flex-end" },
  messageWrapperBot: { justifyContent: "flex-start" },
  messageAuthor: {
    color: colors.textLight,
    fontSize: 11,
    marginBottom: 4,
    letterSpacing: 1,
  },
  bubble: {
    maxWidth: "80%",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  bubbleUser: { backgroundColor: colors.gold },
  bubbleBot: { backgroundColor: colors.roastLight },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  bubbleTextUser: { color: colors.espresso },
  bubbleTextBot: { color: colors.cream },
  typingBubble: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
  },

  suggestionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  suggestionPill: {
    backgroundColor: colors.roastLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  suggestionText: { color: colors.gold, fontSize: 12, fontWeight: "500" },

  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  inputField: {
    flex: 1,
    backgroundColor: colors.roastLight,
    color: colors.cream,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: 8,
    maxHeight: 100,
    fontSize: 14,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabled: { opacity: 0.4 },
  sendIcon: { fontSize: 18, color: colors.espresso, fontWeight: "600" },
});
