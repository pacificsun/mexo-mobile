import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Brand, MaxContentWidth, Spacing } from "@/constants/theme";

type SelectFieldProps = {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
};

export function SelectField({
  label,
  value,
  options,
  onChange,
}: SelectFieldProps) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  function close() {
    setOpen(false);
  }

  function choose(option: string) {
    onChange(option);
    setOpen(false);
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? `${label}, ${value}` : `${label}, Select`}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        style={({ pressed }) => [styles.surface, pressed && styles.pressed]}
      >
        <Text style={[styles.value, value ? null : styles.placeholder]}>
          {value || "Select"}
        </Text>
        <SymbolView
          name={{
            ios: "chevron.down",
            android: "expand_more",
            web: "expand_more",
          }}
          size={18}
          tintColor={Brand.textMuted}
        />
      </Pressable>
      <Modal
        animationType="slide"
        transparent
        visible={open}
        statusBarTranslucent
        onRequestClose={close}
      >
        <View style={styles.backdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={close}
            style={styles.backdropPress}
          />
          <View
            style={[
              styles.sheet,
              { paddingBottom: Spacing.three + insets.bottom },
            ]}
          >
            <View style={styles.toolbar}>
              <View pointerEvents="none" style={styles.toolbarTitleWrap}>
                <Text accessibilityRole="header" style={styles.toolbarTitle}>
                  {label}
                </Text>
              </View>
              <View style={styles.toolbarSpacer} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                hitSlop={8}
                onPress={close}
                style={styles.toolbarButton}
              >
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
            </View>
            {options.map((option) => {
              const selected = option === value;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => choose(option)}
                  style={({ pressed }) => [
                    styles.option,
                    pressed ? styles.optionPressed : null,
                  ]}
                >
                  <Text style={styles.optionLabel}>{option}</Text>
                  {selected ? (
                    <SymbolView
                      name={{
                        ios: "checkmark",
                        android: "check",
                        web: "check",
                      }}
                      size={18}
                      tintColor={Brand.primary}
                    />
                  ) : (
                    <View style={styles.checkSpacer} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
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
    gap: Spacing.two,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  pressed: {
    opacity: 0.85,
  },
  value: {
    flex: 1,
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 22,
  },
  placeholder: {
    color: Brand.textMuted,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(8, 6, 14, 0.72)",
  },
  backdropPress: {
    flex: 1,
  },
  sheet: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    backgroundColor: Brand.background,
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    borderTopWidth: 1,
    borderColor: Brand.border,
    overflow: "hidden",
  },
  toolbar: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
  },
  toolbarTitleWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  toolbarTitle: {
    color: Brand.textPrimary,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: 600,
  },
  toolbarSpacer: {
    width: 64,
  },
  toolbarButton: {
    minWidth: 64,
    height: 44,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  cancel: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 600,
  },
  option: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderTopWidth: 1,
    borderTopColor: Brand.border,
  },
  optionPressed: {
    backgroundColor: Brand.surface,
  },
  optionLabel: {
    flex: 1,
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 22,
  },
  checkSpacer: {
    width: 18,
    height: 18,
  },
});
