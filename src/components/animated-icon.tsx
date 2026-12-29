import * as SplashScreen from "expo-splash-screen";
import { useRef, useState } from "react";
import { Platform, StyleSheet, Text } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeOut, StretchInX, ZoomIn } from "react-native-reanimated";
import { RabbitIcon } from "@/components/rabbit-icon";

const HOLD_DURATION = 1_150;

export function AnimatedSplashOverlay() {
  const [visible, setVisible] = useState(true);
  const started = useRef(false);

  const startOpening = () => {
    if (started.current) return;
    started.current = true;
    if (Platform.OS !== "web") void SplashScreen.hideAsync().catch(() => undefined);
    setTimeout(() => setVisible(false), HOLD_DURATION);
  };

  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(420)}
      onLayout={startOpening}
      style={styles.overlay}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View entering={FadeIn.duration(700)} style={styles.glow} />
      <Animated.View entering={ZoomIn.duration(620)} style={styles.logo}>
        <RabbitIcon size={104} />
      </Animated.View>
      <Animated.View entering={FadeInDown.duration(480).delay(140)} style={styles.wordmark}>
        <Text style={styles.title}>TrindadeHub</Text>
        <Text style={styles.tagline}>SEU TEMPO, SUAS IDEIAS</Text>
      </Animated.View>
      <Animated.View entering={FadeIn.duration(800).delay(300)} style={styles.progressTrack}>
        <Animated.View entering={StretchInX.duration(780).delay(260)} style={styles.progressFill} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    backgroundColor: "#100e15",
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#6d3fc0",
    opacity: 0.13,
  },
  logo: {
    width: 126,
    height: 126,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 36,
    borderWidth: 1,
    borderColor: "rgba(211,190,255,0.2)",
    backgroundColor: "rgba(255,255,255,0.035)",
    shadowColor: "#9c69ff",
    shadowOpacity: 0.24,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  wordmark: { alignItems: "center", marginTop: 27 },
  title: { color: "#fff", fontSize: 24, fontWeight: "700", letterSpacing: -0.6 },
  tagline: { color: "#aaa3b7", fontSize: 9, fontWeight: "600", letterSpacing: 2, marginTop: 7 },
  progressTrack: { width: 82, height: 2, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden", marginTop: 32 },
  progressFill: { width: "65%", height: "100%", borderRadius: 2, backgroundColor: "#b997ff" },
});
