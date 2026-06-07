import GoldDivider from "@/components/GoldDivider";
import { colors, spacing } from "@/utils/theme";
import { useRecipes } from "@/utils/useRecipes";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function RecipeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recipes, deleteRecipe } = useRecipes();
  const recipe = recipes.find((r) => r.id === parseInt(id));

  if (!recipe) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFound}>Recipe not found</Text>
      </View>
    );
  }

  function confirmDelete() {
    Alert.alert(
      "Remove Recipe",
      `Remove "${recipe.name}" from your collection?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteRecipe(recipe.id);
              router.back();
            } catch (e: any) {
              Alert.alert("Error", e.message || "Failed to delete recipe");
            }
          },
        },
      ],
    );
  }

  return (
    <View style={styles.container}>
      {/* Nav bar */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.navBtn}>
          <Text style={styles.navBtnText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.navActions}>
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/recipe/[id]/edit",
                params: { id: recipe.id },
              })
            }
            style={styles.navBtn}
          >
            <Text style={styles.navBtnText}>✎ Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={confirmDelete} style={styles.navBtn}>
            <Text style={[styles.navBtnText, { color: colors.danger }]}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.tag}>{recipe.category}</Text>
        <Text style={styles.title}>{recipe.name}</Text>
        <Text style={styles.desc}>{recipe.description}</Text>

        {/* Meta row */}
        <View style={styles.metaRow}>
          {[
            ["Brew Time", recipe.time],
            ["Serves", recipe.serves],
            ["Level", recipe.difficulty],
          ].map(([label, val]) => (
            <View key={label} style={styles.metaItem}>
              <Text style={styles.metaLabel}>{label}</Text>
              <Text style={styles.metaValue}>{val}</Text>
            </View>
          ))}
        </View>

        <GoldDivider />

        {/* Ingredients */}
        {recipe.ingredients?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            {recipe.ingredients.map((ing, i) => (
              <View key={i} style={styles.ingRow}>
                <Text style={styles.ingDash}>—</Text>
                <Text style={styles.ingText}>{ing}</Text>
              </View>
            ))}
          </View>
        )}

        <GoldDivider />

        {/* Steps */}
        {recipe.steps?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Method</Text>
            {recipe.steps.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <Text style={styles.stepNum}>
                  {String(i + 1).padStart(2, "0")}
                </Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Edit button */}
        <TouchableOpacity
          style={styles.editBtn}
          activeOpacity={0.8}
          onPress={() =>
            router.push({
              pathname: "/recipe/[id]/edit",
              params: { id: recipe.id },
            })
          }
        >
          <Text style={styles.editBtnText}>✎ Edit This Recipe</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  notFound: {
    color: colors.cream,
    fontSize: 16,
    textAlign: "center",
    marginTop: 60,
  },

  navBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: 56,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  navActions: { flexDirection: "row", gap: spacing.lg },
  navBtn: { paddingVertical: 4, paddingHorizontal: 4 },
  navBtnText: { color: colors.gold, fontSize: 13, letterSpacing: 1 },

  content: { padding: spacing.lg, paddingBottom: 60 },

  tag: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 4,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.cream,
    fontSize: 34,
    fontFamily: "serif",
    lineHeight: 40,
    marginBottom: spacing.sm,
    fontWeight: "500",
  },
  desc: {
    color: colors.textLight,
    fontSize: 15,
    fontStyle: "italic",
    lineHeight: 24,
    marginBottom: spacing.lg,
  },

  metaRow: {
    flexDirection: "row",
    gap: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  metaItem: {},
  metaLabel: {
    color: colors.textLight,
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  metaValue: {
    color: colors.cream,
    fontSize: 15,
    fontFamily: "serif",
    marginTop: 4,
    fontWeight: "500",
  },

  section: { marginVertical: spacing.lg },
  sectionTitle: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: spacing.md,
  },

  ingRow: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(212,168,67,0.08)",
  },
  ingDash: { color: colors.gold, fontSize: 12 },
  ingText: {
    color: colors.cream,
    fontSize: 15,
    flex: 1,
    lineHeight: 22,
  },

  stepRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  stepNum: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: "600",
    minWidth: 24,
  },
  stepText: {
    color: colors.cream,
    fontSize: 15,
    flex: 1,
    lineHeight: 22,
  },

  editBtn: {
    marginTop: spacing.xl,
    paddingVertical: 16,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.gold,
    borderRadius: 8,
    alignItems: "center",
  },
  editBtnText: {
    color: colors.espresso,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 1,
  },
});
