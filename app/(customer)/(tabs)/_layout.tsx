import { colors } from "@/utils/theme";
import { Tabs } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ICONS: Record<string, string> = {
  index: "\u2302",
  menu: "\u2615",
  chat: "\u2726",
};

export default function CustomerTabLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.roast,
          borderTopColor: colors.divider,
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingBottom: Math.max(10, insets.bottom),
        },
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.textLight,
        tabBarLabelStyle: {
          fontSize: 9,
          letterSpacing: 2,
          textTransform: "uppercase",
          marginTop: 2,
        },
        tabBarIcon: ({ color }) => (
          <Text style={[styles.tabIcon, { color }]} className="tabIcon">{ICONS[route.name] || "?"}</Text>
        ),
      })}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
        }}
      />
      <Tabs.Screen
        name="menu"
        options={{
          title: "Menu",
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: "Barista",
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: { fontSize: 18 },
});
