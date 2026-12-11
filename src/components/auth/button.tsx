import { Pressable, StyleSheet, Text, View } from "react-native";

import { accentGradientImage, Brand, Spacing } from "@/constants/theme";

type ButtonProps = {
  label: string;
  onPress: () => void;
};

export function Button({ label, onPress }: ButtonProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.glow}>
      {({ pressed }) => (
        <View style={styles.button}>
          {pressed ? <View pointerEvents="none" style={styles.shade} /> : null}
          <Text style={styles.label}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  glow: {
    alignSelf: "stretch",
    borderRadius: 999,
    shadowColor: Brand.accentGradient[0],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    paddingVertical: Spacing.three,
    overflow: "hidden",
    backgroundImage: accentGradientImage,
  },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Brand.background,
    opacity: 0.28,
  },
  label: {
    color: Brand.textPrimary,
    fontSize: 17,
    fontWeight: 600,
  },
});
