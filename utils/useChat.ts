import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useState } from "react";

interface Message {
  role: "user" | "bot";
  text: string;
}

interface HistoryItem {
  role: "user" | "model";
  parts: Array<{ text: string }>;
}

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
const KEY_STORAGE = "@maison_brew_gemini_key";

const SYSTEM_PROMPT = `You are Barista, a warm and knowledgeable coffee assistant for Maison Brew — a luxury coffee recipe app.
You help users with:
- Coffee brewing techniques and tips
- Explaining coffee terminology (espresso, ristretto, bloom, extraction, etc.)
- Suggesting recipes based on preferences
- Ingredient substitutions (milk alternatives, sweeteners, etc.)
- Helping write ingredients and steps for new recipes
- Pairing coffee with food
Keep responses concise, elegant, and conversational. You have a refined but approachable tone — like a world-class barista who genuinely loves coffee.`;

const WELCOME =
  "Good day! I'm Barista, your personal coffee guide. Ask me anything about brewing, techniques, or what to make next. ☕";

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: WELCOME },
  ]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [apiKey, setApiKeyState] = useState("");
  const [typing, setTyping] = useState(false);
  const [keyLoaded, setKeyLoaded] = useState(false);

  const loadKey = useCallback(async () => {
    if (keyLoaded) return;
    const saved = await AsyncStorage.getItem(KEY_STORAGE);
    if (saved) setApiKeyState(saved);
    setKeyLoaded(true);
  }, [keyLoaded]);

  const saveKey = useCallback(async (key: string) => {
    const trimmed = key.trim();
    setApiKeyState(trimmed);
    await AsyncStorage.setItem(KEY_STORAGE, trimmed);
    setMessages((prev) => [
      ...prev,
      {
        role: "bot",
        text: "API key saved! I'm ready to help you craft the perfect cup.",
      },
    ]);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      if (!apiKey) {
        setMessages((prev) => [
          ...prev,
          { role: "user", text },
          {
            role: "bot",
            text: "Please save your Gemini API key first using the key icon above.",
          },
        ]);
        return;
      }

      const newHistory: HistoryItem[] = [
        ...history,
        { role: "user", parts: [{ text }] },
      ];
      setHistory(newHistory);
      setMessages((prev) => [...prev, { role: "user", text }]);
      setTyping(true);

      try {
        const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: newHistory,
            generationConfig: { maxOutputTokens: 400, temperature: 0.8 },
          }),
        });

        const data = await res.json();

        if (data.error) {
          throw new Error(data.error.message || "API error");
        }

        const reply =
          data.candidates?.[0]?.content?.parts?.[0]?.text ||
          "I'm not sure about that. Try asking about a coffee technique or recipe!";

        setHistory((prev) => [
          ...prev,
          { role: "model", parts: [{ text: reply }] },
        ]);
        setMessages((prev) => [...prev, { role: "bot", text: reply }]);
      } catch (err: any) {
        setMessages((prev) => [
          ...prev,
          { role: "bot", text: `Sorry, something went wrong: ${err.message}` },
        ]);
      } finally {
        setTyping(false);
      }
    },
    [apiKey, history],
  );

  return { messages, typing, apiKey, loadKey, saveKey, sendMessage };
}
