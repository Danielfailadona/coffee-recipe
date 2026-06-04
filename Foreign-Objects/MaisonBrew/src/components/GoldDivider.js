import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '../utils/theme';

export default function GoldDivider({ style }) {
  return <View style={[styles.divider, style]} />;
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.lg,
  },
});
