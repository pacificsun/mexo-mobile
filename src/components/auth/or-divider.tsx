import { StyleSheet, Text, View } from "react-native";

import { Brand, Spacing } from "@/constants/theme";

export function OrDivider() {
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <Text style={styles.label}>or</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Brand.border,
  },
  label: {
    color: Brand.textMuted,
    fontSize: 14,
    fontWeight: 600,
  },
});
