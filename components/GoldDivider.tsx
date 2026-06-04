import { colors, spacing } from "@/utils/theme";
import React from "react";
import { StyleSheet, View } from "react-native";

export default function GoldDivider({ style }: { style?: any }) {
  return <View style={[styles.divider, style]} />;
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.lg,
  },
});
