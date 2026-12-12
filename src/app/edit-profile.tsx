import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/auth/button";
import { TextField } from "@/components/auth/text-field";
import { Avatar } from "@/components/avatar";
import { MonthYearField } from "@/components/month-year-field";
import { SelectField } from "@/components/select-field";
import { isValidEmail } from "@/constants/auth";
import {
  GENDER_OPTIONS,
  RACE_OPTIONS,
  SKIN_TYPE_OPTIONS,
} from "@/constants/profile";
import { Brand, MaxContentWidth, Spacing } from "@/constants/theme";
import { useProfile } from "@/context/profile";

export default function EditProfileScreen() {
  const { profile, updateProfile } = useProfile();
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [gender, setGender] = useState(profile.gender);
  const [birthMonth, setBirthMonth] = useState(profile.birthMonth);
  const [birthYear, setBirthYear] = useState(profile.birthYear);
  const [skinType, setSkinType] = useState(profile.skinType);
  const [race, setRace] = useState(profile.race);
  const [firstNameError, setFirstNameError] = useState("");
  const [lastNameError, setLastNameError] = useState("");
  const [emailError, setEmailError] = useState("");

  function onSave() {
    const nextFirst = firstName.trim();
    const nextLast = lastName.trim();
    const nextEmail = email.trim();
    const nextFirstError = nextFirst ? "" : "Enter your first name.";
    const nextLastError = nextLast ? "" : "Enter your last name.";
    const nextEmailError = isValidEmail(nextEmail)
      ? ""
      : "Enter a valid email.";

    setFirstNameError(nextFirstError);
    setLastNameError(nextLastError);
    setEmailError(nextEmailError);

    if (nextFirstError || nextLastError || nextEmailError) {
      return;
    }

    updateProfile({
      ...profile,
      firstName: nextFirst,
      lastName: nextLast,
      email: nextEmail,
      phone: phone.trim(),
      gender,
      birthMonth,
      birthYear,
      skinType,
      race,
    });

    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/profile");
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <SymbolView
              name={{
                ios: "chevron.left",
                android: "chevron_left",
                web: "chevron_left",
              }}
              size={22}
              tintColor={Brand.textPrimary}
            />
          </Pressable>
          <View pointerEvents="none" style={styles.headerTitleWrap}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Edit Profile
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save"
            hitSlop={8}
            onPress={onSave}
            style={styles.headerButton}
          >
            <SymbolView
              name={{ ios: "checkmark", android: "check", web: "check" }}
              size={22}
              tintColor={Brand.textPrimary}
            />
          </Pressable>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={styles.flex}
          contentContainerStyle={styles.content}
        >
          <Avatar photoUri={profile.photoUri} />
          <Text style={styles.section}>Your Information</Text>
          <TextField
            label="First name"
            value={firstName}
            onChangeText={(value) => {
              setFirstName(value);
              setFirstNameError("");
            }}
            error={firstNameError}
            autoCapitalize="words"
            autoComplete="given-name"
            textContentType="givenName"
          />
          <TextField
            label="Last name"
            value={lastName}
            onChangeText={(value) => {
              setLastName(value);
              setLastNameError("");
            }}
            error={lastNameError}
            autoCapitalize="words"
            autoComplete="family-name"
            textContentType="familyName"
          />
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
            label="Phone"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
          />
          <SelectField
            label="Gender"
            value={gender}
            options={GENDER_OPTIONS}
            onChange={setGender}
          />
          <MonthYearField
            month={birthMonth}
            year={birthYear}
            onChange={(nextMonth, nextYear) => {
              setBirthMonth(nextMonth);
              setBirthYear(nextYear);
            }}
          />
          <SelectField
            label="Skin type"
            value={skinType}
            options={SKIN_TYPE_OPTIONS}
            onChange={setSkinType}
          />
          <SelectField
            label="Race or ethnicity"
            value={race}
            options={RACE_OPTIONS}
            onChange={setRace}
          />
          <Button label="Save" onPress={onSave} />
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
  header: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: Brand.textPrimary,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: 600,
  },
  content: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  section: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 600,
  },
});
