import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Brand, MaxContentWidth, Spacing } from "@/constants/theme";

type AppScreenProps = {
  title: string;
  caption?: string;
  children?: ReactNode;
};

export function AppScreen({ title, caption, children }: AppScreenProps) {
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          Platform.OS === "web" ? styles.webContent : null,
        ]}
      >
        <Text style={styles.title}>{title}</Text>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  webContent: {
    paddingTop: Spacing.six + Spacing.three,
  },
  title: {
    color: Brand.textPrimary,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: 600,
  },
  caption: {
    color: Brand.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
});
