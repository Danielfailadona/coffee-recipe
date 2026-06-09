import { AuthProvider, useAuth } from "@/src/hooks/useAuth";
import { colors } from "@/utils/theme";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

function RootGate() {
  const { session, profile, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const root = segments[0] as string;
    const inAuth = root === "(auth)";
    const inTabs = root === "(tabs)";
    const inCustomer = root === "(customer)";
    const inStaff = root === "(staff)";

    if (!session) {
      if (!inAuth) router.replace("/(auth)/login" as any);
    } else if (profile?.role === "staff") {
      if (!inStaff) router.replace("/(staff)" as any);
    } else {
      if (!inCustomer && !inTabs) router.replace("/(tabs)" as any);
    }
  }, [session, profile, loading, segments]);

  if (loading) {
    return (
      <View style={styles.loadingContainer} className="loadingContainer">
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(customer)" />
      <Stack.Screen name="(staff)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootGate />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.espresso,
    alignItems: "center",
    justifyContent: "center",
  },
});
