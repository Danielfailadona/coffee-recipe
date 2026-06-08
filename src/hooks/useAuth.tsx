import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase, checkConnection } from "../lib/supabase";

interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: "customer" | "staff" | "admin";
}

interface AuthContextValue {
  session: any;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  signUp: (email: string, password: string, fullName: string, role?: string) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  testConnection: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue>({} as AuthContextValue);

function mapAuthError(message: string): string {
  if (message.includes("Invalid login credentials")) return "Incorrect email or password.";
  if (message.includes("Email not confirmed")) return "Please check your email and confirm your account before signing in.";
  if (message.includes("User already registered")) return "An account with this email already exists.";
  if (message.includes("Password should be at least")) return "Password must be at least 6 characters.";
  if (message.includes("rate_limit")) return "Too many attempts. Please wait a moment and try again.";
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else { setProfile(null); setLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (error) console.error("Failed to fetch profile:", error.message);
    setProfile(data);
    setLoading(false);
  }

  async function testConnection() {
    try {
      return await checkConnection();
    } catch (e: any) {
      console.error("Supabase connection test failed:", e.message);
      return false;
    }
  }

  async function signUp(email: string, password: string, fullName: string, role = "customer") {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role },
      },
    });

    console.log("[signUp] raw Supabase response:", JSON.stringify({ data, error }, null, 2));

    if (error) {
      console.error("[signUp] Supabase error object:", error);
      throw new Error(mapAuthError(error.message));
    }

    if (!data.user) {
      console.error("[signUp] no user returned — data was:", JSON.stringify(data, null, 2));
      console.error("[signUp] this usually means email confirmation is required and Supabase didn't create the user yet, or the request was blocked.");
      throw new Error("Account creation failed. No user returned. Check your Supabase auth settings (Email confirmations, etc.).");
    }

    console.log("[signUp] user created successfully, ID:", data.user.id);
    console.log("[signUp] user email:", data.user.email);
    console.log("[signUp] user created_at:", data.user.created_at);
    console.log("[signUp] user identities:", JSON.stringify(data.user.identities, null, 2));
    console.log("[signUp] session present?", !!data.session);
    console.log("[signUp] profile should be auto-created by DB trigger — make sure you ran SUPABASE_SETUP.sql in your Supabase SQL editor");
    return data;
  }

  async function signIn(email: string, password: string) {
    console.log("[signIn] attempting login for:", email);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error("[signIn] Supabase error:", error);
      throw new Error(mapAuthError(error.message));
    }
    console.log("[signIn] success — user:", data.user?.id, "| confirmed?", !!data.user?.email_confirmed_at);
    console.log("[signIn] full response:", JSON.stringify({ user: { id: data.user?.id, email: data.user?.email, confirmed: data.user?.email_confirmed_at } }));
    return data;
  }

  async function signOut() {
    setError(null);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setError(error.message);
      throw error;
    }
  }

  return (
    <AuthContext.Provider value={{ session, profile, loading, error, signUp, signIn, signOut, testConnection }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
