import { Recipe } from "@/data/recipes";
import { colors, spacing } from "@/utils/theme";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function RecipeCard({
  recipe,
  onPress,
  onEdit,
  onDelete,
}: RecipeCardProps) {
  return (
    <TouchableOpacity
      style={styles.card} className="card" data-testid="card"
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* Gold top line accent */}
      <View style={styles.topAccent} className="topAccent" data-testid="topAccent" />

      {/* Actions */}
      <View style={styles.actions} className="actions" data-testid="actions">
        <TouchableOpacity
          onPress={onEdit}
          style={styles.actionButton} className="actionButton" data-testid="actionButton"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.editIcon} className="editIcon" data-testid="editIcon">✎</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onDelete}
          style={styles.actionButton} className="actionButton" data-testid="actionButton"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.deleteIcon} className="deleteIcon" data-testid="deleteIcon">✕</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.tag} className="tag" data-testid="tag">{recipe.category}</Text>
      <Text style={styles.title} className="title" data-testid="title">{recipe.name}</Text>
      <Text style={styles.desc} className="desc" data-testid="desc" numberOfLines={2}>
        {recipe.description}
      </Text>

      <View style={styles.meta} className="meta" data-testid="meta">
        {[
          ["Brew Time", recipe.time],
          ["Serves", recipe.serves],
          ["Level", recipe.difficulty],
        ].map(([label, val]) => (
          <View key={label}>
            <Text style={styles.metaLabel} className="metaLabel" data-testid="metaLabel">{label}</Text>
            <Text style={styles.metaValue} className="metaValue" data-testid="metaValue">{val}</Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.roast,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.1)",
    marginHorizontal: spacing.lg,
    marginBottom: 2,
    padding: spacing.xl,
    paddingTop: spacing.xl + 4,
    position: "relative",
  },
  topAccent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.gold,
    opacity: 0.3,
  },
  actions: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    flexDirection: "row",
    gap: spacing.sm,
  },
  actionButton: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  editIcon: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: "500",
  },
  deleteIcon: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: "600",
  },
  tag: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 4,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
    fontFamily: "sans-serif",
  },
  title: {
    color: colors.cream,
    fontSize: 18,
    fontFamily: "serif",
    lineHeight: 24,
    marginBottom: spacing.sm,
    fontWeight: "500",
  },
  desc: {
    color: colors.textLight,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: spacing.md,
    fontStyle: "italic",
  },
  meta: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(212,168,67,0.15)",
  },
  metaLabel: {
    color: colors.textLight,
    fontSize: 8,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  metaValue: {
    color: colors.cream,
    fontSize: 12,
    fontFamily: "serif",
    fontWeight: "500",
  },
});
