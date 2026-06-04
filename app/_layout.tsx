import { colors } from "@/utils/theme";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.espresso,
        },
        headerTintColor: colors.cream,
        headerTitleStyle: {
          fontFamily: "serif",
          fontSize: 18,
          fontWeight: "500",
        },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="recipe/new"
        options={{
          title: "New Recipe",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="recipe/[id]"
        options={{
          title: "Recipe",
        }}
      />
      <Stack.Screen
        name="recipe/[id]/edit"
        options={{
          title: "Edit Recipe",
          presentation: "modal",
        }}
      />
    </Stack>
  );
}
