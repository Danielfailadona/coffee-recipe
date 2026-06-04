import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { colors, spacing } from '../utils/theme';
import { useRecipes } from '../utils/useRecipes';
import { CATEGORIES, DIFFICULTIES } from '../data/recipes';

export default function RecipeFormScreen({ route, navigation }) {
  const { recipe } = route.params || {};
  const isEditing = !!recipe;
  const { addRecipe, updateRecipe } = useRecipes();

  const [name,        setName]        = useState(recipe?.name        || '');
  const [category,    setCategory]    = useState(recipe?.category    || 'Espresso');
  const [description, setDescription] = useState(recipe?.description || '');
  const [time,        setTime]        = useState(recipe?.time        || '');
  const [serves,      setServes]      = useState(recipe?.serves      || '');
  const [difficulty,  setDifficulty]  = useState(recipe?.difficulty  || 'Beginner');
  const [ingredients, setIngredients] = useState(recipe?.ingredients?.join('\n') || '');
  const [steps,       setSteps]       = useState(recipe?.steps?.join('\n')       || '');
  const [saving,      setSaving]      = useState(false);

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Required', 'Please enter a recipe name.'); return; }
    setSaving(true);
    const data = {
      name: name.trim(),
      category,
      description: description.trim() || 'A carefully crafted specialty coffee.',
      time: time.trim() || '—',
      serves: serves.trim() || '—',
      difficulty,
      ingredients: ingredients.split('\n').map(s => s.trim()).filter(Boolean),
      steps: steps.split('\n').map(s => s.trim()).filter(Boolean),
    };
    try {
      if (isEditing) {
        await updateRecipe(recipe.id, data);
      } else {
        await addRecipe(data);
      }
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.espresso }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Nav bar */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.navBtn}>
          <Text style={styles.navBtnText}>← Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>{isEditing ? 'Edit Recipe' : 'New Recipe'}</Text>
        <TouchableOpacity onPress={handleSave} style={styles.navBtn} disabled={saving}>
          <Text style={[styles.navBtnText, { color: colors.gold }]}>
            {saving ? 'Saving…' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>{isEditing ? 'Edit Creation' : 'New Creation'}</Text>

        {/* Name */}
        <View style={styles.field}>
          <Text style={styles.label}>Recipe Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Rose Cardamom Latte"
            placeholderTextColor={colors.textLight}
          />
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={styles.label}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillScroll}>
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.pill, category === cat && styles.pillActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.pillText, category === cat && styles.pillTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="A brief, poetic description…"
            placeholderTextColor={colors.textLight}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Time + Serves */}
        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Brew Time</Text>
            <TextInput
              style={styles.input}
              value={time}
              onChangeText={setTime}
              placeholder="e.g. 4 min"
              placeholderTextColor={colors.textLight}
            />
          </View>
          <View style={{ width: spacing.md }} />
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Serves</Text>
            <TextInput
              style={styles.input}
              value={serves}
              onChangeText={setServes}
              placeholder="e.g. 1 cup"
              placeholderTextColor={colors.textLight}
            />
          </View>
        </View>

        {/* Difficulty */}
        <View style={styles.field}>
          <Text style={styles.label}>Difficulty</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillScroll}>
            {DIFFICULTIES.map(d => (
              <TouchableOpacity
                key={d}
                style={[styles.pill, difficulty === d && styles.pillActive]}
                onPress={() => setDifficulty(d)}
              >
                <Text style={[styles.pillText, difficulty === d && styles.pillTextActive]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Ingredients */}
        <View style={styles.field}>
          <Text style={styles.label}>Ingredients (one per line)</Text>
          <TextInput
            style={[styles.input, styles.textArea, { minHeight: 100 }]}
            value={ingredients}
            onChangeText={setIngredients}
            placeholder={'18g espresso\n120ml oat milk\n2 tsp rose syrup'}
            placeholderTextColor={colors.textLight}
            multiline
          />
        </View>

        {/* Steps */}
        <View style={styles.field}>
          <Text style={styles.label}>Steps (one per line)</Text>
          <TextInput
            style={[styles.input, styles.textArea, { minHeight: 120 }]}
            value={steps}
            onChangeText={setSteps}
            placeholder={'Pull a double espresso shot\nSteam oat milk to 65°C\nPour milk over espresso'}
            placeholderTextColor={colors.textLight}
            multiline
          />
        </View>

        {/* Save button */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving} activeOpacity={0.85}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving…' : isEditing ? 'Update Recipe' : 'Save Recipe'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingTop: 56, paddingBottom: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.divider,
  },
  navBtn: { paddingVertical: 4, minWidth: 64 },
  navBtnText: { color: colors.textLight, fontSize: 13 },
  navTitle: { color: colors.cream, fontFamily: 'serif', fontSize: 17 },

  content: { padding: spacing.lg, paddingBottom: 60 },
  eyebrow: { color: colors.gold, fontSize: 9, letterSpacing: 4, textTransform: 'uppercase', marginBottom: spacing.xl },

  field: { marginBottom: spacing.lg },
  row: { flexDirection: 'row', marginBottom: spacing.lg },
  label: { color: colors.gold, fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', marginBottom: spacing.sm },

  input: {
    backgroundColor: 'rgba(26,15,7,0.6)',
    borderWidth: 1, borderColor: 'rgba(212,168,67,0.2)',
    color: colors.cream, padding: spacing.md,
    fontSize: 15, fontFamily: 'serif',
  },
  textArea: { textAlignVertical: 'top', minHeight: 80 },

  pillScroll: { flexDirection: 'row' },
  pill: {
    borderWidth: 1, borderColor: 'rgba(212,168,67,0.3)',
    paddingHorizontal: spacing.md, paddingVertical: 8,
    marginRight: spacing.sm,
  },
  pillActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  pillText: { color: colors.textLight, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase' },
  pillTextActive: { color: colors.espresso, fontWeight: '600' },

  saveBtn: {
    backgroundColor: colors.gold, paddingVertical: 16,
    alignItems: 'center', marginTop: spacing.md,
  },
  saveBtnText: { color: colors.espresso, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', fontWeight: '600' },
});
