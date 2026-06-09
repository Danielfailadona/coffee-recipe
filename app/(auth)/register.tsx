import { useAuth } from "@/src/hooks/useAuth";
import { colors, spacing } from "@/utils/theme";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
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

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister() {
    setError(null);
    if (!fullName || !email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      const result = await signUp(email.trim(), password, fullName.trim(), role);
      console.log("[Register] signUp succeeded, full response:", JSON.stringify(result, null, 2));
      Alert.alert("Account Created!", "Check your email to confirm your account, then sign in.", [
        { text: "OK", onPress: () => router.replace("/(auth)/login" as any) },
      ]);
    } catch (e: any) {
      console.error("[Register] signUp failed:", e.message, e);
      setError(e.message);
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
          <View style={styles.goldLine} className="goldLine" data-testid="goldLine" />
        </View>

        <View style={styles.card} className="card" data-testid="card">
          <Text style={styles.eyebrow} className="eyebrow" data-testid="eyebrow">New Account</Text>
          <Text style={styles.title} className="title" data-testid="title">Register</Text>

          <Text style={styles.label} className="label" data-testid="label">Full Name</Text>
          <TextInput
            style={styles.input} className="input" data-testid="input"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Juan dela Cruz"
            placeholderTextColor={colors.textLight}
          />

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
            placeholder="Min. 6 characters"
            placeholderTextColor={colors.textLight}
            secureTextEntry
          />

          <Text style={styles.label} className="label" data-testid="label">Register As</Text>
          <View style={styles.roleRow} className="roleRow" data-testid="roleRow">
            {["customer", "staff"].map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleButton, role === r && styles.roleButtonActive]} className="roleButton" data-testid="roleButton"
                onPress={() => setRole(r)}
              >
                <Text
                  style={[
                    styles.roleButtonText,
                    role === r && styles.roleButtonTextActive,
                  ]}
                >
                  {r === "customer" ? "☕ Customer" : "👨‍🍳 Staff"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {error && (
            <View style={styles.errorBanner} className="errorBanner" data-testid="errorBanner">
              <Text style={styles.errorText} className="errorText" data-testid="errorText">{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.6 }]} className="button" data-testid="button"
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText} className="buttonText" data-testid="buttonText">
              {loading ? "Creating Account…" : "Create Account"}
            </Text>
          </TouchableOpacity>

          <Link href={"/(auth)/login" as any} style={styles.link} className="link" data-testid="link">
            <Text style={styles.linkText} className="linkText" data-testid="linkText">
              Already have an account?{" "}
              <Text style={styles.linkAccent} className="linkAccent" data-testid="linkAccent">Sign In</Text>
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
  roleRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  roleButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.3)",
    padding: spacing.md,
    alignItems: "center",
  },
  roleButtonActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  roleButtonText: { color: colors.textLight, fontSize: 13 },
  roleButtonTextActive: { color: colors.espresso, fontWeight: "700" },
  errorBanner: {
    backgroundColor: "rgba(192,69,58,0.15)",
    borderWidth: 1,
    borderColor: colors.danger,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    lineHeight: 18,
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
});
