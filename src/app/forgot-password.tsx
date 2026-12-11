import { router } from "expo-router";
import { useState } from "react";

import { AuthScreen } from "@/components/auth/auth-screen";
import { Button } from "@/components/auth/button";
import { TextField } from "@/components/auth/text-field";
import { isValidEmail } from "@/constants/auth";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  function onSubmit() {
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setEmailError("Enter a valid email.");
      return;
    }

    setEmailError("");
    router.push({
      pathname: "/check-email",
      params: { email: trimmed },
    });
  }

  return (
    <AuthScreen title="Reset password">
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
        onSubmitEditing={onSubmit}
      />
      <Button label="Send reset link" onPress={onSubmit} />
    </AuthScreen>
  );
}
