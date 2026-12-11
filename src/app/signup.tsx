import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { AuthScreen } from "@/components/auth/auth-screen";
import { Button } from "@/components/auth/button";
import { OrDivider } from "@/components/auth/or-divider";
import { SocialAuthButton } from "@/components/auth/social-auth-button";
import { TextField } from "@/components/auth/text-field";
import { isValidEmail, MIN_SIGNUP_PASSWORD_LENGTH } from "@/constants/auth";
import { Brand } from "@/constants/theme";

export default function SignUpScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");

  function enterHome() {
    router.replace("/home");
  }

  function onSubmit() {
    const nextEmailError = isValidEmail(email) ? "" : "Enter a valid email.";
    const nextPasswordError =
      password.length < MIN_SIGNUP_PASSWORD_LENGTH
        ? `Password must be at least ${MIN_SIGNUP_PASSWORD_LENGTH} characters.`
        : "";
    const nextConfirmError =
      password === confirmPassword ? "" : "Passwords do not match.";

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);

    if (nextEmailError || nextPasswordError || nextConfirmError) {
      return;
    }

    enterHome();
  }

  return (
    <AuthScreen title="Create your account">
      <TextField
        label="Email"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          setEmailError("");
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
          setPasswordError("");
        }}
        secureTextEntry
        error={passwordError}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <TextField
        label="Confirm password"
        value={confirmPassword}
        onChangeText={(value) => {
          setConfirmPassword(value);
          setConfirmError("");
        }}
        secureTextEntry
        error={confirmError}
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={onSubmit}
      />
      <Button label="Create account" onPress={onSubmit} />
      <OrDivider />
      <SocialAuthButton provider="google" onPress={enterHome} />
      <SocialAuthButton provider="apple" onPress={enterHome} />
      <Pressable
        accessibilityRole="link"
        hitSlop={8}
        onPress={() => router.push("/login")}
        style={styles.linkPressable}
      >
        <Text style={styles.link}>Log in</Text>
      </Pressable>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  linkPressable: {
    alignSelf: "center",
  },
  link: {
    color: Brand.textSecondary,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: 600,
    textAlign: "center",
  },
});
