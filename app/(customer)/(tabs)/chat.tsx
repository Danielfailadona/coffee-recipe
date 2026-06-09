import { colors, spacing } from "@/utils/theme";
import { useChat } from "@/utils/useChat";
import { useEffect, useRef, useState } from "react";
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
  "Recommend a drink",
  "Best for cold weather?",
  "Milk alternatives",
  "Most popular item?",
];

export default function ChatScreen() {
  const { messages, typing, apiKey, loadKey, saveKey, sendMessage } =
    useChat();
  const [input, setInput] = useState("");
  const [keyModal, setKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [showSugg, setShowSugg] = useState(true);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    loadKey();
  }, []);

  useEffect(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, typing]);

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

  return (
    <KeyboardAvoidingView
      style={styles.container} className="container" data-testid="container"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header} className="header" data-testid="header">
        <View style={styles.avatar} className="avatar" data-testid="avatar">
          <Text style={styles.avatarIcon} className="avatarIcon" data-testid="avatarIcon">☕</Text>
        </View>
        <View>
          <Text style={styles.headerTitle} className="headerTitle" data-testid="headerTitle">Barista AI</Text>
          <Text style={styles.headerSub} className="headerSub" data-testid="headerSub">Your personal coffee guide</Text>
        </View>
        <TouchableOpacity
          onPress={() => setKeyModal(true)}
          style={styles.keyButton} className="keyButton" data-testid="keyButton"
        >
          <Text style={styles.keyButtonText} className="keyButtonText" data-testid="keyButtonText">🔑</Text>
        </TouchableOpacity>
      </View>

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
                style={[
                  styles.bubble,
                  styles.bubbleBot,
                  { paddingVertical: 14 },
                ]}
              >
                <ActivityIndicator color={colors.gold} size="small" />
              </View>
            </View>
          ) : null
        }
      />

      {showSugg && (
        <View style={styles.suggestions} className="suggestions" data-testid="suggestions">
          {SUGGESTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={styles.suggestionPill} className="suggestionPill" data-testid="suggestionPill"
              onPress={() => handleSend(s)}
            >
              <Text style={styles.suggestionPillText} className="suggestionPillText" data-testid="suggestionPillText">{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.inputRow} className="inputRow" data-testid="inputRow">
        <TextInput
          style={styles.input} className="input" data-testid="input"
          value={input}
          onChangeText={setInput}
          placeholder="Ask about coffee…"
          placeholderTextColor={colors.textLight}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!input.trim() || typing) && { opacity: 0.4 },
          ]}
          onPress={() => handleSend()}
          disabled={!input.trim() || typing}
        >
          <Text style={styles.sendButtonText} className="sendButtonText" data-testid="sendButtonText">➤</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={keyModal} transparent animationType="fade">
        <View style={styles.modalOverlay} className="modalOverlay" data-testid="modalOverlay">
          <View style={styles.modalBox} className="modalBox" data-testid="modalBox">
            <Text style={styles.modalEyebrow} className="modalEyebrow" data-testid="modalEyebrow">Gemini API Key</Text>
            <Text style={styles.modalTitle} className="modalTitle" data-testid="modalTitle">Connect AI</Text>
            <Text style={styles.modalDesc} className="modalDesc" data-testid="modalDesc">
              Get a free key at aistudio.google.com and paste it below.
            </Text>
            <TextInput
              style={styles.keyInput} className="keyInput" data-testid="keyInput"
              value={keyInput}
              onChangeText={setKeyInput}
              placeholder={apiKey ? "•••• (key saved)" : "Paste key…"}
              placeholderTextColor={colors.textLight}
              secureTextEntry
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.modalButton} className="modalButton" data-testid="modalButton" onPress={handleSaveKey}>
              <Text style={styles.modalButtonText} className="modalButtonText" data-testid="modalButtonText">Save Key</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setKeyModal(false)}
              style={styles.cancelButton} className="cancelButton" data-testid="cancelButton"
            >
              <Text style={styles.cancelButtonText} className="cancelButtonText" data-testid="cancelButtonText">Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: 60,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarIcon: { fontSize: 16 },
  headerTitle: { color: colors.cream, fontFamily: "serif", fontSize: 18 },
  headerSub: {
    color: colors.gold,
    fontSize: 8,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  keyButton: { marginLeft: "auto", padding: spacing.sm },
  keyButtonText: { fontSize: 18 },
  messageList: { padding: spacing.md, paddingBottom: spacing.lg, flexGrow: 1 },
  messageWrapper: { maxWidth: "82%", marginBottom: spacing.md },
  messageWrapperUser: { alignSelf: "flex-end", alignItems: "flex-end" },
  messageWrapperBot: { alignSelf: "flex-start", alignItems: "flex-start" },
  messageAuthor: {
    color: colors.textLight,
    fontSize: 8,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  bubble: { padding: spacing.md },
  bubbleUser: { backgroundColor: colors.gold },
  bubbleBot: {
    backgroundColor: "rgba(26,15,7,0.7)",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.15)",
  },
  bubbleText: { fontSize: 15, lineHeight: 22, fontFamily: "serif" },
  bubbleTextUser: { color: colors.espresso },
  bubbleTextBot: { color: colors.cream },
  suggestions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    padding: spacing.md,
  },
  suggestionPill: {
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.35)",
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  suggestionPillText: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  inputRow: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "flex-end",
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  input: {
    flex: 1,
    backgroundColor: "rgba(26,15,7,0.6)",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.2)",
    color: colors.cream,
    padding: spacing.md,
    fontSize: 15,
    fontFamily: "serif",
  },
  sendButton: {
    backgroundColor: colors.gold,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonText: { color: colors.espresso, fontSize: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  modalBox: {
    backgroundColor: colors.roast,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.2)",
    padding: spacing.xl,
    width: "100%",
  },
  modalEyebrow: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  modalTitle: {
    color: colors.cream,
    fontFamily: "serif",
    fontSize: 24,
    marginBottom: spacing.sm,
  },
  modalDesc: {
    color: colors.textLight,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  keyInput: {
    backgroundColor: "rgba(26,15,7,0.6)",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.2)",
    color: colors.cream,
    padding: spacing.md,
    fontSize: 14,
    marginBottom: spacing.md,
  },
  modalButton: {
    backgroundColor: colors.gold,
    paddingVertical: 14,
    alignItems: "center",
  },
  modalButtonText: {
    color: colors.espresso,
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  cancelButton: { marginTop: spacing.md, alignItems: "center" },
  cancelButtonText: { color: colors.textLight },
});
