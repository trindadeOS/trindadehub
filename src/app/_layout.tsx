import { Stack } from "expo-router";
import { Platform } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { ProjectsProvider } from "@/store/projects";
import { ProfileProvider } from "@/store/profile";
import { AnimatedSplashOverlay } from "@/components/animated-icon";

if (Platform.OS !== "web") {
  SplashScreen.preventAutoHideAsync().catch(() => undefined);
  SplashScreen.setOptions({ duration: 320, fade: true });
}

export default function RootLayout() {
  return (
    <ProfileProvider>
    <ProjectsProvider>
      <>
      <Stack screenOptions={{ headerShown: false, animation: "fade_from_bottom" }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="project/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="new-project" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen name="new-task" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen name="new-event" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      </Stack>
      <AnimatedSplashOverlay />
      </>
    </ProjectsProvider>
    </ProfileProvider>
  );
}
