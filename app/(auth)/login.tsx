import { useAuth } from "@/src/hooks/useAuth";
import { colors, spacing } from "@/utils/theme";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, testConnection } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);

  async function handleTestConnection() {
    setTesting(true);
    try {
      const ok = await testConnection();
      Alert.alert(
        ok ? "Connected ✅" : "Failed ❌",
        ok
          ? "Supabase is reachable and table exists."
          : "Could not connect. Check your .env URL and anon key.",
      );
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setTesting(false);
    }
  }

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("Required", "Please enter email and password.");
      return;
    }
    setLoading(true);
    try {
      const result = await signIn(email.trim(), password);
      console.log("[Login] signIn succeeded, user:", result.user?.email, "session:", !!result.session);
      router.replace("/(customer)" as any);
    } catch (e: any) {
      console.error("[Login] signIn failed:", e.message, e);
      Alert.alert("Login Failed", e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container} className="container" data-testid="container"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll} className="scroll" data-testid="scroll"
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoWrap} className="logoWrap" data-testid="logoWrap">
          <Text style={styles.logoMain} className="logoMain" data-testid="logoMain">
            Brew<Text style={styles.logoAccent} className="logoAccent" data-testid="logoAccent">Haus</Text>
          </Text>
          <Text style={styles.logoSub} className="logoSub" data-testid="logoSub">Artisan Coffee Experience</Text>
          <View style={styles.goldLine} className="goldLine" data-testid="goldLine" />
        </View>

        <View style={styles.card} className="card" data-testid="card">
          <Text style={styles.eyebrow} className="eyebrow" data-testid="eyebrow">Welcome Back</Text>
          <Text style={styles.title} className="title" data-testid="title">Sign In</Text>

          <Text style={styles.label} className="label" data-testid="label">Email</Text>
          <TextInput
            style={styles.input} className="input" data-testid="input"
            value={email}
            onChangeText={setEmail}
            placeholder="you@email.com"
            placeholderTextColor={colors.textLight}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label} className="label" data-testid="label">Password</Text>
          <TextInput
            style={styles.input} className="input" data-testid="input"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={colors.textLight}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.button} className="button" data-testid="button"
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText} className="buttonText" data-testid="buttonText">
              {loading ? "Signing in…" : "Sign In"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.testButton} className="testButton" data-testid="testButton"
            onPress={handleTestConnection}
            disabled={testing}
            activeOpacity={0.85}
          >
            {testing ? (
              <ActivityIndicator color={colors.gold} size="small" />
            ) : (
              <Text style={styles.testButtonText} className="testButtonText" data-testid="testButtonText">Test Supabase Connection</Text>
            )}
          </TouchableOpacity>

          <Link href={"/(auth)/register" as any} style={styles.link} className="link" data-testid="link">
            <Text style={styles.linkText} className="linkText" data-testid="linkText">
              Don't have an account?{" "}
              <Text style={styles.linkAccent} className="linkAccent" data-testid="linkAccent">Register</Text>
            </Text>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
    paddingVertical: spacing.xxl,
  },
  logoWrap: { alignItems: "center", marginBottom: spacing.xl },
  logoMain: {
    fontSize: 44,
    fontFamily: "serif",
    color: colors.cream,
    letterSpacing: 2,
  },
  logoAccent: { color: colors.gold },
  logoSub: {
    color: colors.textLight,
    fontSize: 13,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginTop: 6,
  },
  goldLine: {
    width: 60,
    height: 1,
    backgroundColor: colors.gold,
    opacity: 0.5,
    marginTop: spacing.lg,
  },
  card: {
    backgroundColor: colors.roast,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.15)",
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 4,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.cream,
    fontFamily: "serif",
    fontSize: 28,
    marginBottom: spacing.xl,
  },
  label: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: "rgba(26,15,7,0.6)",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.2)",
    color: colors.cream,
    padding: spacing.md,
    fontSize: 15,
    fontFamily: "serif",
    marginBottom: spacing.lg,
  },
  button: {
    backgroundColor: colors.gold,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  buttonText: {
    color: colors.espresso,
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  link: { alignItems: "center", marginTop: spacing.lg },
  linkText: { color: colors.textLight, fontSize: 13 },
  linkAccent: { color: colors.gold },
  testButton: {
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.3)",
    paddingVertical: 10,
    alignItems: "center",
    marginTop: spacing.md,
  },
  testButtonText: {
    color: colors.textLight,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
});
