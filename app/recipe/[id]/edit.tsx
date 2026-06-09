import { CATEGORIES, DIFFICULTIES } from "@/data/recipes";
import { colors, spacing } from "@/utils/theme";
import { useRecipes } from "@/utils/useRecipes";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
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

export default function EditRecipeScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recipes, updateRecipe } = useRecipes();
  const recipe = recipes.find((r) => r.id === parseInt(id));

  if (!recipe) {
    return (
      <View style={styles.container} className="container" data-testid="container">
        <Text style={styles.notFound} className="notFound" data-testid="notFound">Recipe not found</Text>
      </View>
    );
  }

  const [name, setName] = useState(recipe.name);
  const [category, setCategory] = useState(recipe.category);
  const [description, setDescription] = useState(recipe.description);
  const [time, setTime] = useState(recipe.time);
  const [serves, setServes] = useState(recipe.serves);
  const [difficulty, setDifficulty] = useState(recipe.difficulty);
  const [ingredients, setIngredients] = useState(
    recipe.ingredients?.join("\n") || "",
  );
  const [steps, setSteps] = useState(recipe.steps?.join("\n") || "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter a recipe name.");
      return;
    }
    setSaving(true);
    const data = {
      name: name.trim(),
      category,
      description:
        description.trim() || "A carefully crafted specialty coffee.",
      time: time.trim() || "—",
      serves: serves.trim() || "—",
      difficulty,
      ingredients: ingredients
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      steps: steps
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      await updateRecipe(recipe.id, data);
      router.back();
    } catch (e: any) {
      Alert.alert("Update Failed", e.message || "Could not update recipe");
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container} className="container" data-testid="container"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Nav bar */}
      <View style={styles.navBar} className="navBar" data-testid="navBar">
        <TouchableOpacity onPress={() => router.back()} style={styles.navigationButton} className="navigationButton" data-testid="navigationButton">
          <Text style={styles.navigationButtonText} className="navigationButtonText" data-testid="navigationButtonText">← Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle} className="navTitle" data-testid="navTitle">Edit Recipe</Text>
        <TouchableOpacity
          onPress={handleSave}
          style={styles.navigationButton} className="navigationButton" data-testid="navigationButton"
          disabled={saving}
        >
          <Text style={[styles.navigationButtonText, { color: colors.gold }]} className="navigationButtonText" data-testid="navigationButtonText">
            {saving ? "Saving…" : "Save"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content} className="content" data-testid="content"
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.eyebrow} className="eyebrow" data-testid="eyebrow">Edit Creation</Text>

        {/* Name */}
        <View style={styles.field} className="field" data-testid="field">
          <Text style={styles.label} className="label" data-testid="label">Recipe Name</Text>
          <TextInput
            style={styles.input} className="input" data-testid="input"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Rose Cardamom Latte"
            placeholderTextColor={colors.textLight}
          />
        </View>

        {/* Category */}
        <View style={styles.field} className="field" data-testid="field">
          <Text style={styles.label} className="label" data-testid="label">Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillScroll} className="pillScroll" data-testid="pillScroll"
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.pill, category === cat && styles.pillActive]} className="pill" data-testid="pill"
                onPress={() => setCategory(cat)}
              >
                <Text
                  style={[
                    styles.pillText,
                    category === cat && styles.pillTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Description */}
        <View style={styles.field} className="field" data-testid="field">
          <Text style={styles.label} className="label" data-testid="label">Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]} className="input" data-testid="input"
            value={description}
            onChangeText={setDescription}
            placeholder="A brief, poetic description…"
            placeholderTextColor={colors.textLight}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Time + Serves */}
        <View style={styles.row} className="row" data-testid="row">
          <View style={[styles.field, { flex: 1 }]} className="field" data-testid="field">
            <Text style={styles.label} className="label" data-testid="label">Brew Time</Text>
            <TextInput
              style={styles.input} className="input" data-testid="input"
              value={time}
              onChangeText={setTime}
              placeholder="e.g. 4 min"
              placeholderTextColor={colors.textLight}
            />
          </View>
          <View style={styles.spacer} className="spacer" data-testid="spacer" />
          <View style={[styles.field, { flex: 1 }]} className="field" data-testid="field">
            <Text style={styles.label} className="label" data-testid="label">Serves</Text>
            <TextInput
              style={styles.input} className="input" data-testid="input"
              value={serves}
              onChangeText={setServes}
              placeholder="e.g. 1 cup"
              placeholderTextColor={colors.textLight}
            />
          </View>
        </View>

        {/* Difficulty */}
        <View style={styles.field} className="field" data-testid="field">
          <Text style={styles.label} className="label" data-testid="label">Difficulty</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillScroll} className="pillScroll" data-testid="pillScroll"
          >
            {DIFFICULTIES.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.pill, difficulty === d && styles.pillActive]} className="pill" data-testid="pill"
                onPress={() => setDifficulty(d)}
              >
                <Text
                  style={[
                    styles.pillText,
                    difficulty === d && styles.pillTextActive,
                  ]}
                >
                  {d}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Ingredients */}
        <View style={styles.field} className="field" data-testid="field">
          <Text style={styles.label} className="label" data-testid="label">Ingredients (one per line)</Text>
          <TextInput
            style={[styles.input, styles.textArea, { minHeight: 100 }]} className="input" data-testid="input"
            value={ingredients}
            onChangeText={setIngredients}
            placeholder={"18g espresso\n120ml oat milk\n2 tsp rose syrup"}
            placeholderTextColor={colors.textLight}
            multiline
          />
        </View>

        {/* Steps */}
        <View style={styles.field} className="field" data-testid="field">
          <Text style={styles.label} className="label" data-testid="label">Steps (one per line)</Text>
          <TextInput
            style={[styles.input, styles.textArea, { minHeight: 120 }]} className="input" data-testid="input"
            value={steps}
            onChangeText={setSteps}
            placeholder={
              "Pull a double espresso shot\nSteam oat milk to 65°C\nPour milk over espresso"
            }
            placeholderTextColor={colors.textLight}
            multiline
          />
        </View>

        {/* Save button */}
        <TouchableOpacity
          style={styles.saveButton} className="saveButton" data-testid="saveButton"
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          <Text style={styles.saveButtonText} className="saveButtonText" data-testid="saveButtonText">
            {saving ? "Saving…" : "Update Recipe"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.espresso },
  spacer: { width: spacing.md },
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
  navigationButton: { paddingVertical: 4, minWidth: 64 },
  navigationButtonText: { color: colors.textLight, fontSize: 13 },
  navTitle: {
    color: colors.cream,
    fontFamily: "serif",
    fontSize: 17,
    fontWeight: "500",
  },

  content: { padding: spacing.lg, paddingBottom: 60 },
  eyebrow: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 4,
    textTransform: "uppercase",
    marginBottom: spacing.xl,
  },

  field: { marginBottom: spacing.lg },
  label: {
    color: colors.gold,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.roastLight,
    color: colors.cream,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 15,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: "top",
  },

  row: { flexDirection: "row" },

  pillScroll: { marginHorizontal: -spacing.lg, paddingHorizontal: spacing.lg },
  pill: {
    backgroundColor: colors.roast,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: spacing.sm,
  },
  pillActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  pillText: { color: colors.textLight, fontSize: 12 },
  pillTextActive: { color: colors.espresso, fontWeight: "600" },

  saveButton: {
    backgroundColor: colors.gold,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: spacing.xl,
  },
  saveButtonText: {
    color: colors.espresso,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 1,
  },
});
