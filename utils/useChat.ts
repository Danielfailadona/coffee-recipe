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
const KEY_STORAGE = "@brewhaus_gemini_key";

const SYSTEM_PROMPT = `You are Barista, a warm and knowledgeable AI assistant for BrewHaus — a luxury artisan coffee shop app.
You help customers with:
- Recommending drinks from the menu based on mood or taste preferences
- Explaining coffee types, brewing methods, and ingredients
- Suggesting food or drink pairings
- Answering questions about caffeine, milk alternatives, and customizations
- Helping customers decide what to order

Keep responses concise, friendly, and elegant. You have the warmth of a great barista who genuinely loves coffee.
If asked about prices or specific availability, mention that the customer can check the live menu in the app.`;

const WELCOME =
  "Welcome to BrewHaus! ☕ I'm Barista, your personal coffee guide. What can I help you find today?";

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: WELCOME },
  ]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [apiKey, setApiKeyState] = useState("");
  const [typing, setTyping] = useState(false);

  const loadKey = useCallback(async () => {
    const saved = await AsyncStorage.getItem(KEY_STORAGE);
    const envKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? "";
    setApiKeyState(saved || envKey);
  }, []);

  const saveKey = useCallback(async (key: string) => {
    const trimmed = key.trim();
    setApiKeyState(trimmed);
    await AsyncStorage.setItem(KEY_STORAGE, trimmed);
    setMessages((prev) => [
      ...prev,
      {
        role: "bot",
        text: "API key saved! Ask me anything about our menu or coffee. ☕",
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
            text: "Please save your Gemini API key first using the 🔑 button.",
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
          "I'm not sure about that — try asking about our menu!";

        setHistory((prev) => [
          ...prev,
          { role: "model", parts: [{ text: reply }] },
        ]);
        setMessages((prev) => [...prev, { role: "bot", text: reply }]);
      } catch (err: any) {
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: `Sorry, something went wrong: ${err.message}`,
          },
        ]);
      } finally {
        setTyping(false);
      }
    },
    [apiKey, history],
  );

  return { messages, typing, apiKey, loadKey, saveKey, sendMessage };
}
