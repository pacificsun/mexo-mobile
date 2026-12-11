import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Brand, MaxContentWidth, Spacing } from "@/constants/theme";

type AuthScreenProps = {
  title: string;
  children: ReactNode;
};

export function AuthScreen({ title, children }: AuthScreenProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scroll}
          style={styles.flex}
        >
          <View style={styles.content}>
            <View style={styles.brand}>
              <View
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={styles.glow}
              />
              <Text style={styles.wordmark}>MeXO</Text>
            </View>
            <Text style={styles.title}>{title}</Text>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingVertical: Spacing.five,
  },
  content: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  brand: {
    height: 88,
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 180,
    height: 72,
    borderRadius: 36,
    backgroundColor: Brand.primary,
    opacity: 0.28,
  },
  wordmark: {
    color: Brand.textPrimary,
    fontSize: 44,
    lineHeight: 52,
    fontWeight: 900,
    textAlign: "center",
    textShadowColor: Brand.accent,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  title: {
    color: Brand.textPrimary,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: 600,
    textAlign: "center",
  },
});
