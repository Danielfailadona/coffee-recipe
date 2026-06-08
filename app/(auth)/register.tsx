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
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoWrap}>
          <Text style={styles.logoMain}>
            Brew<Text style={styles.logoAccent}>Haus</Text>
          </Text>
          <View style={styles.goldLine} />
        </View>

        <View style={styles.card}>
          <Text style={styles.eyebrow}>New Account</Text>
          <Text style={styles.title}>Register</Text>

          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Juan dela Cruz"
            placeholderTextColor={colors.textLight}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@email.com"
            placeholderTextColor={colors.textLight}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Min. 6 characters"
            placeholderTextColor={colors.textLight}
            secureTextEntry
          />

          <Text style={styles.label}>Register As</Text>
          <View style={styles.roleRow}>
            {["customer", "staff"].map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleBtn, role === r && styles.roleBtnActive]}
                onPress={() => setRole(r)}
              >
                <Text
                  style={[
                    styles.roleBtnText,
                    role === r && styles.roleBtnTextActive,
                  ]}
                >
                  {r === "customer" ? "☕ Customer" : "👨‍🍳 Staff"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.btn, loading && { opacity: 0.6 }]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>
              {loading ? "Creating Account…" : "Create Account"}
            </Text>
          </TouchableOpacity>

          <Link href={"/(auth)/login" as any} style={styles.link}>
            <Text style={styles.linkText}>
              Already have an account?{" "}
              <Text style={styles.linkAccent}>Sign In</Text>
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
  roleBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.3)",
    padding: spacing.md,
    alignItems: "center",
  },
  roleBtnActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  roleBtnText: { color: colors.textLight, fontSize: 13 },
  roleBtnTextActive: { color: colors.espresso, fontWeight: "700" },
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
  btn: {
    backgroundColor: colors.gold,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  btnText: {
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
