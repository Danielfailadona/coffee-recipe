import { colors, spacing } from "@/utils/theme";
import { useChat } from "@/utils/useChat";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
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
  const { messages, typing, apiKey, loadKey, saveKey, sendMessage } = useChat();
  const [input, setInput] = useState("");
  const [keyModal, setKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [showSugg, setShowSugg] = useState(true);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    loadKey();
  }, []);

  function handleSend(text?: string) {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput("");
    setShowSugg(false);
    sendMessage(msg);
  }

  function handleSaveKey() {
    if (keyInput.trim()) {
      saveKey(keyInput.trim());
      setKeyInput("");
    }
    setKeyModal(false);
  }

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, typing]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.espresso }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Nav bar */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.navBtn}>
          <Text style={styles.navBtnText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.navCenter}>
          <View style={styles.avatar}>
            <Text style={styles.avatarIcon}>☕</Text>
          </View>
          <View>
            <Text style={styles.navTitle}>Barista</Text>
            <Text style={styles.navSub}>Coffee AI Assistant</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setKeyModal(true)}
          style={styles.navBtn}
        >
          <Text style={styles.navBtnText}>🔑</Text>
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={styles.messageList}
        renderItem={({ item }) => (
          <View
            style={[
              styles.msgWrap,
              item.role === "user" ? styles.msgWrapUser : styles.msgWrapBot,
            ]}
          >
            <Text style={styles.msgName}>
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
            <View style={[styles.msgWrap, styles.msgWrapBot]}>
              <Text style={styles.msgName}>Barista</Text>
              <View
                style={[styles.bubble, styles.bubbleBot, styles.typingBubble]}
              >
                <ActivityIndicator color={colors.gold} size="small" />
              </View>
            </View>
          ) : null
        }
      />

      {/* Suggestion pills */}
      {showSugg && messages.length === 1 && (
        <View style={styles.suggRow}>
          {SUGGESTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={styles.suggPill}
              onPress={() => handleSend(s)}
              activeOpacity={0.75}
            >
              <Text style={styles.suggText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Input bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.inputField}
          value={input}
          onChangeText={setInput}
          placeholder="Ask Barista anything..."
          placeholderTextColor={colors.textLight}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
          onPress={() => handleSend()}
          disabled={!input.trim()}
          activeOpacity={0.7}
        >
          <Text style={styles.sendIcon}>→</Text>
        </TouchableOpacity>
      </View>

      {/* API Key Modal */}
      <Modal visible={keyModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add Gemini API Key</Text>
            <Text style={styles.modalDesc}>
              Get a free key at aistudio.google.com
            </Text>
            <TextInput
              style={styles.modalInput}
              value={keyInput}
              onChangeText={setKeyInput}
              placeholder="Paste your API key here"
              placeholderTextColor={colors.textLight}
              secureTextEntry
              multiline
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => setKeyModal(false)}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnSave]}
                onPress={handleSaveKey}
              >
                <Text style={[styles.modalBtnText, { color: colors.espresso }]}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
  navBtn: { paddingVertical: 4, minWidth: 40 },
  navBtnText: { color: colors.gold, fontSize: 13 },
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
  msgWrap: { marginBottom: spacing.lg, flexDirection: "row", gap: spacing.sm },
  msgWrapUser: { justifyContent: "flex-end" },
  msgWrapBot: { justifyContent: "flex-start" },
  msgName: {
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

  suggRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  suggPill: {
    backgroundColor: colors.roastLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  suggText: { color: colors.gold, fontSize: 12, fontWeight: "500" },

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
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendIcon: { fontSize: 18, color: colors.espresso, fontWeight: "600" },

  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBox: {
    width: "80%",
    backgroundColor: colors.roast,
    borderRadius: 12,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  modalTitle: {
    color: colors.cream,
    fontSize: 18,
    fontFamily: "serif",
    marginBottom: spacing.sm,
    fontWeight: "500",
  },
  modalDesc: {
    color: colors.textLight,
    fontSize: 13,
    marginBottom: spacing.md,
  },
  modalInput: {
    backgroundColor: colors.roastLight,
    color: colors.cream,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.lg,
    minHeight: 80,
  },
  modalActions: { flexDirection: "row", gap: spacing.md },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  modalBtnCancel: { backgroundColor: colors.divider },
  modalBtnSave: { backgroundColor: colors.gold },
  modalBtnText: { color: colors.cream, fontSize: 14, fontWeight: "600" },
});
