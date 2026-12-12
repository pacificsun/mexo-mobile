import { DarkTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";

import { ProfileProvider } from "@/context/profile";
import { Brand } from "@/constants/theme";

SplashScreen.preventAutoHideAsync();

const brandTheme = {
  ...DarkTheme,
  dark: true,
  colors: {
    ...DarkTheme.colors,
    primary: Brand.primary,
    background: Brand.background,
    card: Brand.surface,
    text: Brand.textPrimary,
    border: Brand.border,
    notification: Brand.accent,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={brandTheme}>
      <ProfileProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Brand.background },
          }}
        />
      </ProfileProvider>
    </ThemeProvider>
  );
}
