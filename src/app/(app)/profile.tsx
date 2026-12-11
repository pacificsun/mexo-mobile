import { router } from "expo-router";
import { StyleSheet, Text } from "react-native";

import { AppScreen } from "@/components/app-screen";
import { Button } from "@/components/auth/button";
import { Brand } from "@/constants/theme";

export default function ProfileScreen() {
  return (
    <AppScreen title="Profile">
      <Text style={styles.body}>Signed in</Text>
      <Button label="Log out" onPress={() => router.replace("/login")} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  body: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
});
