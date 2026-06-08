import GoldDivider from "@/components/GoldDivider";
import RecipeCard from "@/components/RecipeCard";
import { colors, spacing } from "@/utils/theme";
import { useRecipes } from "@/utils/useRecipes";
import { useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Index() {
  const router = useRouter();
  const { recipes, loading, deleteRecipe } = useRecipes();

  function confirmDelete(id: number, name: string) {
    Alert.alert("Remove Recipe", `Remove "${name}" from your collection?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteRecipe(id);
          } catch (e: any) {
            Alert.alert("Error", e.message || "Failed to delete recipe");
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.espresso} />
      <FlatList
        data={recipes}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.eyebrow}>Artisan Collection</Text>
              <Text style={styles.title}>
                Maison <Text style={styles.titleItalic}>Brew</Text>
              </Text>
              <Text style={styles.subtitle}>
                Your private compendium of exceptional coffee
              </Text>
              <GoldDivider style={styles.headerDivider} />
            </View>

            {/* Add button */}
            <View style={styles.addRow}>
              <TouchableOpacity
                style={styles.addBtn}
                activeOpacity={0.8}
                onPress={() => router.push("/recipe/new")}
              >
                <Text style={styles.addBtnText}>+ Add New Recipe</Text>
              </TouchableOpacity>
            </View>

            {recipes.length === 0 && (
              <View style={styles.empty}>
                <Text style={styles.emptyCup}>☕</Text>
                <Text style={styles.emptyText}>
                  Your collection awaits its first creation.
                </Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() =>
              router.push({ pathname: "/recipe/[id]", params: { id: item.id } })
            }
            onEdit={() =>
              router.push({
                pathname: "/recipe/[id]/edit",
                params: { id: item.id },
              })
            }
            onDelete={() => confirmDelete(item.id, item.name)}
          />
        )}
        contentContainerStyle={styles.list}
      />

      {/* Chat FAB */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => router.push("/(tabs)/chat")}
      >
        <Text style={styles.fabIcon}>☕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  headerDivider: { marginTop: spacing.xl },
  loader: {
    flex: 1,
    backgroundColor: colors.espresso,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { paddingBottom: 100 },

  header: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 10,
    letterSpacing: 4,
    textTransform: "uppercase",
    fontFamily: "sans-serif",
    marginBottom: spacing.md,
  },
  title: {
    color: colors.cream,
    fontSize: 42,
    fontFamily: "serif",
    lineHeight: 48,
    fontWeight: "500",
  },
  titleItalic: { color: colors.goldLight, fontStyle: "italic" },
  subtitle: {
    color: colors.textLight,
    fontSize: 15,
    marginTop: spacing.sm,
    letterSpacing: 1,
  },

  addRow: {
    paddingHorizontal: spacing.lg,
    alignItems: "flex-end",
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  addBtn: {
    backgroundColor: colors.gold,
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
  },
  addBtnText: {
    color: colors.espresso,
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    fontFamily: "sans-serif",
    fontWeight: "600",
  },

  empty: { alignItems: "center", paddingVertical: 80 },
  emptyCup: { fontSize: 48, opacity: 0.4, marginBottom: spacing.lg },
  emptyText: {
    color: colors.textLight,
    fontStyle: "italic",
    fontSize: 18,
    fontFamily: "serif",
  },

  fab: {
    position: "absolute",
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: { fontSize: 22 },
});
