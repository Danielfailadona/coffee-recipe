import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing } from '../utils/theme';

export default function RecipeCard({ recipe, onPress, onEdit, onDelete }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Gold top line accent */}
      <View style={styles.topAccent} />

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={onEdit} style={styles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.editIcon}>✎</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} style={styles.actionBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.deleteIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.tag}>{recipe.category}</Text>
      <Text style={styles.title}>{recipe.name}</Text>
      <Text style={styles.desc} numberOfLines={2}>{recipe.description}</Text>

      <View style={styles.meta}>
        {[['Brew Time', recipe.time], ['Serves', recipe.serves], ['Level', recipe.difficulty]].map(([label, val]) => (
          <View key={label}>
            <Text style={styles.metaLabel}>{label}</Text>
            <Text style={styles.metaValue}>{val}</Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.roast,
    borderWidth: 1, borderColor: 'rgba(212,168,67,0.1)',
    marginHorizontal: spacing.lg, marginBottom: 2,
    padding: spacing.xl, paddingTop: spacing.xl + 4,
    position: 'relative',
  },
  topAccent: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 1,
    backgroundColor: colors.gold, opacity: 0.3,
  },
  actions: {
    position: 'absolute', top: spacing.md, right: spacing.md,
    flexDirection: 'row', gap: spacing.md,
  },
  actionBtn: { padding: 2 },
  editIcon:   { color: 'rgba(212,168,67,0.5)', fontSize: 15 },
  deleteIcon: { color: 'rgba(154,115,85,0.5)', fontSize: 14 },

  tag: {
    color: colors.gold, fontSize: 9, letterSpacing: 3,
    textTransform: 'uppercase', marginBottom: spacing.sm,
  },
  title: {
    color: colors.cream, fontFamily: 'serif', fontSize: 24,
    lineHeight: 28, marginBottom: spacing.sm,
  },
  desc: { color: colors.textLight, fontSize: 14, lineHeight: 22, marginBottom: spacing.lg },

  meta: {
    flexDirection: 'row', gap: spacing.lg,
    borderTopWidth: 1, borderTopColor: colors.divider,
    paddingTop: spacing.md,
  },
  metaLabel: { color: colors.textLight, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase' },
  metaValue: { color: colors.cream, fontFamily: 'serif', fontSize: 14, marginTop: 4 },
});
