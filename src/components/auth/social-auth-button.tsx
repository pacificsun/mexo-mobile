import { Pressable, StyleSheet, Text } from "react-native";

import { Brand, Spacing } from "@/constants/theme";

type SocialAuthButtonProps = {
  provider: "google" | "apple";
  onPress: () => void;
};

const LABELS = {
  google: "Continue with Google",
  apple: "Continue with Apple",
} as const;

export function SocialAuthButton({ provider, onPress }: SocialAuthButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed ? styles.pressed : null]}
    >
      <Text style={styles.label}>{LABELS[provider]}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: 999,
    paddingVertical: Spacing.three,
  },
  pressed: {
    backgroundColor: Brand.surfaceElevated,
  },
  label: {
    color: Brand.textPrimary,
    fontSize: 16,
    fontWeight: 600,
  },
});
