import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

function createStorage() {
  if (Platform.OS === "web") {
    return {
      getItem: (key: string) => {
        try {
          return Promise.resolve(localStorage.getItem(key));
        } catch {
          return Promise.resolve(null);
        }
      },
      setItem: (key: string, value: string) => {
        try {
          return Promise.resolve(localStorage.setItem(key, value));
        } catch {
          return Promise.resolve();
        }
      },
      removeItem: (key: string) => {
        try {
          return Promise.resolve(localStorage.removeItem(key));
        } catch {
          return Promise.resolve();
        }
      },
    };
  }
  // Native — import AsyncStorage at runtime to avoid SSR crash
  try {
    const AsyncStorage = require("@react-native-async-storage/async-storage")
      .default;
    return AsyncStorage;
  } catch {
    return undefined;
  }
}

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON = process.env.EXPO_PUBLIC_SUPABASE_ANON ?? "";

if (!SUPABASE_URL || !SUPABASE_ANON) {
  console.error(
    "[BrewHaus] Missing Supabase env vars — check .env file and restart dev server",
    { urlSet: !!SUPABASE_URL, anonSet: !!SUPABASE_ANON },
  );
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    storage: createStorage(),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export async function checkConnection() {
  const { error } = await supabase.auth.getSession();
  if (error) throw new Error(`Supabase connection failed: ${error.message}`);
  return true;
}
