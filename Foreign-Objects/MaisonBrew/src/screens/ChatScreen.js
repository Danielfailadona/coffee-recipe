import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Modal,
  ActivityIndicator,
} from 'react-native';
import { colors, spacing } from '../utils/theme';
import { useChat } from '../utils/useChat';

const SUGGESTIONS = [
  'Suggest a recipe',
  'Espresso vs ristretto?',
  'Milk alternatives',
  'Cold brew tips',
];

export default function ChatScreen({ navigation }) {
  const { messages, typing, apiKey, loadKey, saveKey, sendMessage } = useChat();
  const [input,      setInput]      = useState('');
  const [keyModal,   setKeyModal]   = useState(false);
  const [keyInput,   setKeyInput]   = useState('');
  const [showSugg,   setShowSugg]   = useState(true);
  const listRef = useRef(null);

  useEffect(() => { loadKey(); }, []);

  function handleSend(text) {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput('');
    setShowSugg(false);
    sendMessage(msg);
  }

  function handleSaveKey() {
    if (keyInput.trim()) {
      saveKey(keyInput.trim());
      setKeyInput('');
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
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Nav bar */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.navBtn}>
          <Text style={styles.navBtnText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.navCenter}>
          <View style={styles.avatar}><Text style={styles.avatarIcon}>☕</Text></View>
          <View>
            <Text style={styles.navTitle}>Barista</Text>
            <Text style={styles.navSub}>Coffee AI Assistant</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => setKeyModal(true)} style={styles.navBtn}>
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
          <View style={[styles.msgWrap, item.role === 'user' ? styles.msgWrapUser : styles.msgWrapBot]}>
            <Text style={styles.msgName}>{item.role === 'user' ? 'You' : 'Barista'}</Text>
            <View style={[styles.bubble, item.role === 'user' ? styles.bubbleUser : styles.bubbleBot]}>
              <Text style={[styles.bubbleText, item.role === 'user' ? styles.bubbleTextUser : styles.bubbleTextBot]}>
                {item.text}
              </Text>
            </View>
          </View>
        )}
        ListFooterComponent={
          typing ? (
            <View style={[styles.msgWrap, styles.msgWrapBot]}>
              <Text style={styles.msgName}>Barista</Text>
              <View style={[styles.bubble, styles.bubbleBot, styles.typingBubble]}>
                <ActivityIndicator color={colors.gold} size="small" />
              </View>
            </View>
          ) : null
        }
      />

      {/* Suggestion pills */}
      {showSugg && (
        <View style={styles.suggestions}>
          {SUGGESTIONS.map(s => (
            <TouchableOpacity key={s} style={styles.pill} onPress={() => handleSend(s)}>
              <Text style={styles.pillText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Input row */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Ask about coffee…"
          placeholderTextColor={colors.textLight}
          multiline
          maxHeight={100}
          onSubmitEditing={() => handleSend()}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || typing) && styles.sendBtnDisabled]}
          onPress={() => handleSend()}
          disabled={!input.trim() || typing}
        >
          <Text style={styles.sendBtnText}>➤</Text>
        </TouchableOpacity>
      </View>

      {/* API Key Modal */}
      <Modal visible={keyModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalEyebrow}>Gemini API Key</Text>
            <Text style={styles.modalTitle}>Connect Your AI</Text>
            <Text style={styles.modalDesc}>
              Get a free key at aistudio.google.com then paste it below. It is stored only on your device.
            </Text>
            <TextInput
              style={styles.keyInput}
              value={keyInput}
              onChangeText={setKeyInput}
              placeholder={apiKey ? '••••••••  (key saved)' : 'Paste API key…'}
              placeholderTextColor={colors.textLight}
              secureTextEntry
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.modalSaveBtn} onPress={handleSaveKey}>
              <Text style={styles.modalSaveBtnText}>Save Key</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setKeyModal(false)} style={{ marginTop: spacing.md, alignItems: 'center' }}>
              <Text style={{ color: colors.textLight, fontSize: 13 }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.lg, paddingTop: 56, paddingBottom: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.divider,
  },
  navBtn: { paddingVertical: 4, minWidth: 48 },
  navBtnText: { color: colors.gold, fontSize: 13 },
  navCenter: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center',
  },
  avatarIcon: { fontSize: 14 },
  navTitle: { color: colors.cream, fontFamily: 'serif', fontSize: 16 },
  navSub: { color: colors.gold, fontSize: 8, letterSpacing: 2, textTransform: 'uppercase' },

  messageList: { padding: spacing.md, paddingBottom: spacing.lg, flexGrow: 1 },

  msgWrap: { maxWidth: '82%', marginBottom: spacing.md },
  msgWrapUser: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  msgWrapBot:  { alignSelf: 'flex-start', alignItems: 'flex-start' },
  msgName: { color: colors.textLight, fontSize: 8, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4, paddingHorizontal: 4 },

  bubble: { padding: spacing.md, maxWidth: '100%' },
  bubbleUser: { backgroundColor: colors.gold },
  bubbleBot:  { backgroundColor: 'rgba(26,15,7,0.7)', borderWidth: 1, borderColor: 'rgba(212,168,67,0.15)' },
  typingBubble: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  bubbleText: { fontSize: 15, lineHeight: 22, fontFamily: 'serif' },
  bubbleTextUser: { color: colors.espresso },
  bubbleTextBot:  { color: colors.cream },

  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  pill: { borderWidth: 1, borderColor: 'rgba(212,168,67,0.35)', paddingHorizontal: spacing.md, paddingVertical: 6 },
  pillText: { color: colors.gold, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase' },

  inputRow: {
    flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end',
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.divider,
  },
  input: {
    flex: 1, backgroundColor: 'rgba(26,15,7,0.6)',
    borderWidth: 1, borderColor: 'rgba(212,168,67,0.2)',
    color: colors.cream, padding: spacing.md,
    fontSize: 15, fontFamily: 'serif', lineHeight: 22,
  },
  sendBtn: {
    backgroundColor: colors.gold, width: 44, height: 44,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: colors.espresso, fontSize: 16, fontWeight: '600' },

  modalOverlay: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  modalBox: { backgroundColor: colors.roast, borderWidth: 1, borderColor: 'rgba(212,168,67,0.2)', padding: spacing.xl, width: '100%' },
  modalEyebrow: { color: colors.gold, fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', marginBottom: spacing.sm },
  modalTitle: { color: colors.cream, fontFamily: 'serif', fontSize: 24, marginBottom: spacing.sm },
  modalDesc: { color: colors.textLight, fontSize: 13, lineHeight: 20, marginBottom: spacing.lg },
  keyInput: {
    backgroundColor: 'rgba(26,15,7,0.6)', borderWidth: 1, borderColor: 'rgba(212,168,67,0.2)',
    color: colors.cream, padding: spacing.md, fontSize: 14, marginBottom: spacing.md,
  },
  modalSaveBtn: { backgroundColor: colors.gold, paddingVertical: 14, alignItems: 'center' },
  modalSaveBtnText: { color: colors.espresso, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', fontWeight: '600' },
});
