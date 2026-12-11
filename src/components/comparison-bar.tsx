import { StyleSheet, Text, View } from "react-native";

import { accentGradientImage, Brand, Spacing } from "@/constants/theme";

const SCALE = 100;

type ComparisonBarProps = {
  you: number;
  similar: number;
};

type BarProps = {
  label: string;
  value: number;
  color?: string;
  gradient?: boolean;
};

export function ComparisonBar({ you, similar }: ComparisonBarProps) {
  return (
    <View style={styles.card}>
      <Bar label="You" value={you} gradient />
      <Bar label="Similar people" value={similar} color={Brand.textMuted} />
    </View>
  );
}

function Bar({ label, value, color, gradient = false }: BarProps) {
  const width = `${(Math.max(0, Math.min(value, SCALE)) / SCALE) * 100}%`;

  return (
    <View accessibilityLabel={`${label} ${value}`} style={styles.bar}>
      <View style={styles.meta}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width },
            gradient ? styles.youFill : { backgroundColor: color },
          ]}
        />
      </View>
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
    gap: Spacing.three,
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.28)",
  },
  bar: {
    gap: Spacing.one,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  label: {
    color: Brand.textSecondary,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: 600,
  },
  value: {
    color: Brand.textPrimary,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: 600,
  },
  track: {
    height: 10,
    borderRadius: 999,
    backgroundColor: Brand.surfaceElevated,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
  youFill: {
    backgroundImage: accentGradientImage,
  },
});
