import { StyleSheet, Text, View } from "react-native";

import { Brand, Spacing } from "@/constants/theme";

type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
};

export function MetricCard({ label, value, detail }: MetricCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.detail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.surface,
    borderRadius: Spacing.three,
    borderWidth: 1,
    borderColor: Brand.border,
    padding: Spacing.three,
    gap: Spacing.one,
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.28)",
  },
  label: {
    color: Brand.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 600,
  },
  value: {
    color: Brand.textPrimary,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: 700,
  },
  detail: {
    color: Brand.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});
