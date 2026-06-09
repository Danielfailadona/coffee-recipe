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
      <View style={styles.loader} className="loader" data-testid="loader">
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container} className="container" data-testid="container">
      <StatusBar barStyle="light-content" backgroundColor={colors.espresso} />
      <FlatList
        data={recipes}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header} className="header" data-testid="header">
              <Text style={styles.eyebrow} className="eyebrow" data-testid="eyebrow">Artisan Collection</Text>
              <Text style={styles.title} className="title" data-testid="title">
                Maison <Text style={styles.titleItalic} className="titleItalic" data-testid="titleItalic">Brew</Text>
              </Text>
              <Text style={styles.subtitle} className="subtitle" data-testid="subtitle">
                Your private compendium of exceptional coffee
              </Text>
              <GoldDivider style={styles.headerDivider} className="headerDivider" data-testid="headerDivider" />
            </View>

            {/* Add button */}
            <View style={styles.addRow} className="addRow" data-testid="addRow">
              <TouchableOpacity
                style={styles.addButton} className="addButton" data-testid="addButton"
                activeOpacity={0.8}
                onPress={() => router.push("/recipe/new")}
              >
                <Text style={styles.addButtonText} className="addButtonText" data-testid="addButtonText">+ Add New Recipe</Text>
              </TouchableOpacity>
            </View>

            {recipes.length === 0 && (
              <View style={styles.empty} className="empty" data-testid="empty">
                <Text style={styles.emptyCup} className="emptyCup" data-testid="emptyCup">☕</Text>
                <Text style={styles.emptyText} className="emptyText" data-testid="emptyText">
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
        contentContainerStyle={styles.list} className="list" data-testid="list"
      />

      {/* Chat FAB */}
      <TouchableOpacity
        style={styles.floatingActionButton} className="floatingActionButton" data-testid="floatingActionButton"
        activeOpacity={0.85}
        onPress={() => router.push("/(tabs)/chat")}
      >
        <Text style={styles.floatingActionButtonIcon} className="floatingActionButtonIcon" data-testid="floatingActionButtonIcon">☕</Text>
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
  addButton: {
    backgroundColor: colors.gold,
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
  },
  addButtonText: {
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

  floatingActionButton: {
    position: "absolute",
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    boxShadow: "0px 4px 8px rgba(0,0,0,0.5)",
  },
  floatingActionButtonIcon: { fontSize: 22 },
});
