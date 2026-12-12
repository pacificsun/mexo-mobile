import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { Brand, Spacing } from "@/constants/theme";

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  error?: string;
  keyboardType?: TextInputProps["keyboardType"];
  textContentType?: TextInputProps["textContentType"];
  autoComplete?: TextInputProps["autoComplete"];
  autoCapitalize?: TextInputProps["autoCapitalize"];
  onSubmitEditing?: () => void;
};

export function TextField({
  label,
  value,
  onChangeText,
  secureTextEntry = false,
  error,
  keyboardType,
  textContentType,
  autoComplete,
  autoCapitalize = "none",
  onSubmitEditing,
}: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  const hidden = secureTextEntry && !visible;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.surface, error ? styles.surfaceError : null]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={hidden}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          keyboardAppearance="dark"
          keyboardType={keyboardType}
          textContentType={textContentType}
          autoComplete={autoComplete}
          onSubmitEditing={onSubmitEditing}
          accessibilityLabel={label}
          placeholderTextColor={Brand.textMuted}
          selectionColor={Brand.primary}
          style={styles.input}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Hide password" : "Show password"}
            hitSlop={8}
            onPress={() => setVisible((current) => !current)}
            style={styles.toggle}
          >
            <Text style={styles.toggleLabel}>{visible ? "Hide" : "Show"}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.one,
  },
  label: {
    color: Brand.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 600,
  },
  surface: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: Spacing.three,
  },
  surfaceError: {
    borderColor: Brand.error,
  },
  input: {
    flex: 1,
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 22,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  toggle: {
    paddingRight: Spacing.three,
  },
  toggleLabel: {
    color: Brand.textSecondary,
    fontSize: 14,
    fontWeight: 600,
  },
  error: {
    color: Brand.error,
    fontSize: 13,
    lineHeight: 18,
  },
});
