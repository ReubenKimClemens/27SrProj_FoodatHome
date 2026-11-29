import { Nunito_500Medium, Nunito_700Bold } from "@expo-google-fonts/nunito";
import { Quicksand_700Bold } from "@expo-google-fonts/quicksand";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { useAuthLoaded, useAuthUser } from "@/lib/auth";
import { loadOnboardingStatus, resetOnboardingStatus, useOnboardingStatus } from "@/lib/onboarding";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Quicksand_700Bold, Nunito_500Medium, Nunito_700Bold });
  const user = useAuthUser();
  // Wait for the saved login so the login screen doesn't flash first
  const authLoaded = useAuthLoaded();
  const onboarding = useOnboardingStatus();

  // After logging in, check whether this person still needs the setup steps
  useEffect(() => {
    if (user) loadOnboardingStatus();
    else resetOnboardingStatus();
  }, [user]);

  const setupKnown = !user || onboarding !== "unknown";
  const ready = (loaded || !!error) && authLoaded && setupKnown;
  const inApp = !!user && onboarding === "done";
  const inSetup = !!user && onboarding === "needed";

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={inApp} redirectTo={user ? "/setup/name" : "/welcome"}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="scan/index" />
          <Stack.Screen name="scan/manual-items" />
          <Stack.Screen name="scan/scanned-items" />
          <Stack.Screen name="scan/scanning-tips" />
        </Stack.Protected>
        {/* Logged in for the first time: name, household, budget, pantry, all set */}
        <Stack.Protected guard={inSetup} redirectTo={user ? "/" : "/welcome"}>
          <Stack.Screen name="setup" />
        </Stack.Protected>
        {/* Logged out: welcome, then phone number, then the texted code */}
        <Stack.Protected guard={!user} redirectTo="/">
          <Stack.Screen name="welcome" />
          <Stack.Screen name="login" />
          <Stack.Screen name="verify" />
        </Stack.Protected>
      </Stack>
    </GestureHandlerRootView>
  );
}
