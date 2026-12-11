import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AuthScreen } from "@/components/auth/auth-screen";
import { Button } from "@/components/auth/button";
import { OrDivider } from "@/components/auth/or-divider";
import { SocialAuthButton } from "@/components/auth/social-auth-button";
import { TextField } from "@/components/auth/text-field";
import { DEMO_EMAIL, DEMO_PASSWORD, isValidEmail } from "@/constants/auth";
import { Brand, Spacing } from "@/constants/theme";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [formError, setFormError] = useState("");

  function enterHome() {
    router.replace("/home");
  }

  function onSubmit() {
    if (!isValidEmail(email)) {
      setEmailError("Enter a valid email.");
      setFormError("");
      return;
    }

    setEmailError("");

    if (
      email.trim().toLowerCase() !== DEMO_EMAIL ||
      password !== DEMO_PASSWORD
    ) {
      setFormError("Email or password is incorrect.");
      return;
    }

    setFormError("");
    enterHome();
  }

  return (
    <AuthScreen title="Log in">
      <TextField
        label="Email"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          setEmailError("");
          setFormError("");
        }}
        error={emailError}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          setFormError("");
        }}
        secureTextEntry
        autoComplete="password"
        textContentType="password"
        onSubmitEditing={onSubmit}
      />
      {formError ? (
        <Text accessibilityLiveRegion="polite" style={styles.formError}>
          {formError}
        </Text>
      ) : null}
      <Button label="Log in" onPress={onSubmit} />
      <OrDivider />
      <SocialAuthButton provider="google" onPress={enterHome} />
      <SocialAuthButton provider="apple" onPress={enterHome} />
      <View style={styles.links}>
        <Pressable
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => router.push("/signup")}
        >
          <Text style={styles.link}>Create an account</Text>
        </Pressable>
        <Pressable
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => router.push("/forgot-password")}
        >
          <Text style={styles.link}>Reset password</Text>
        </Pressable>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  formError: {
    color: Brand.error,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  links: {
    alignItems: "center",
    gap: Spacing.two,
  },
  link: {
    color: Brand.textSecondary,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: 600,
    textAlign: "center",
  },
});
