import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text } from "react-native";

import { AuthScreen } from "@/components/auth/auth-screen";
import { Button } from "@/components/auth/button";
import { Brand, Spacing } from "@/constants/theme";

export default function CheckEmailScreen() {
  const params = useLocalSearchParams();
  const raw = params.email;
  const email =
    typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] : "";

  return (
    <AuthScreen title="Check your email">
      {email ? <Text style={styles.address}>{email}</Text> : null}
      <Text style={styles.body}>No email is sent.</Text>
      <Button label="Back to log in" onPress={() => router.replace("/login")} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  address: {
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 600,
    textAlign: "center",
  },
  body: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    marginBottom: Spacing.two,
  },
});
