import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/auth/button";
import { Avatar } from "@/components/avatar";
import { displayName, formatBirth, useProfile } from "@/context/profile";
import { Brand, MaxContentWidth, Spacing } from "@/constants/theme";

export default function ProfileScreen() {
  const { profile } = useProfile();
  const name = displayName(profile);
  const birth = formatBirth(profile.birthMonth, profile.birthYear);

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          My Profile
        </Text>
        <View style={styles.hero}>
          <Avatar photoUri={profile.photoUri} />
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{profile.email}</Text>
          <Button
            label="Edit Profile"
            onPress={() => router.push("/edit-profile")}
          />
        </View>
        <View style={styles.card}>
          <DetailRow
            label="Gender"
            value={profile.gender || "Not set"}
            muted={!profile.gender}
          />
          <View style={styles.divider} />
          <DetailRow label="Birth" value={birth || "Not set"} muted={!birth} />
          <View style={styles.divider} />
          <DetailRow
            label="Skin type"
            value={profile.skinType || "Not set"}
            muted={!profile.skinType}
          />
          <View style={styles.divider} />
          <DetailRow
            label="Race or ethnicity"
            value={profile.race || "Not set"}
            muted={!profile.race}
          />
          <View style={styles.divider} />
          <DetailRow label="Member since" value={profile.memberSince} />
        </View>
        <View style={styles.logout}>
          <Button label="Log out" onPress={() => router.replace("/login")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  label,
  value,
  muted = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, muted ? styles.rowMuted : null]}>
        {value}
      </Text>
    </View>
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
    flexGrow: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  title: {
    color: Brand.textPrimary,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: 600,
  },
  hero: {
    alignItems: "center",
    gap: Spacing.two,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: Spacing.four,
    padding: Spacing.four,
  },
  name: {
    color: Brand.textPrimary,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: 700,
    textAlign: "center",
  },
  email: {
    color: Brand.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  card: {
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: Spacing.three,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  rowLabel: {
    color: Brand.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  rowValue: {
    flexShrink: 1,
    color: Brand.textPrimary,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: 600,
    textAlign: "right",
  },
  rowMuted: {
    color: Brand.textMuted,
    fontWeight: 400,
  },
  divider: {
    height: 1,
    backgroundColor: Brand.border,
  },
  logout: {
    marginTop: "auto",
    paddingTop: Spacing.two,
  },
});
