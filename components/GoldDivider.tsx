import { colors, spacing } from "@/utils/theme";
import React from "react";
import { StyleSheet, View } from "react-native";

export default function GoldDivider({ style, ...rest }: { style?: any; [key: string]: any }) {
  return <View style={[styles.divider, style]} className="divider" data-testid="divider" {...rest} />;
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.lg,
  },
});
