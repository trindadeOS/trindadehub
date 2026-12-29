import { useState } from "react";
import {
  Text,
  TextInput,
  Pressable,
  Animated,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import * as LocalAuthentication from "expo-local-authentication";
import { useProfile } from "@/store/profile";

const dark = {
  bg: "#0A0A0F",
  surface: "#15151D",
  border: "#2A2A38",
  primary: "#8B5CF6",
  text: "#F5F5F7",
  textMuted: "#9494A6",
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { biometricEnabled } = useProfile();
  const buttonScale = useState(() => new Animated.Value(1))[0];

  const handlePressIn = () =>
    Animated.spring(buttonScale, { toValue: 0.96, useNativeDriver: true }).start();
  const handlePressOut = () =>
    Animated.spring(buttonScale, { toValue: 1, useNativeDriver: true, friction: 4 }).start();

  const handleLogin = async () => {
    if (biometricEnabled) {
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: "Entre no TrindadeHub", cancelLabel: "Cancelar" });
      if (!result.success) return;
    }
    router.replace("/(tabs)/dashboard");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>Bem-vindo de volta</Text>
      <Text style={styles.subtitle}>Entre para continuar no TrindadeHub</Text>

      <TextInput
        style={styles.input}
        placeholder="E-mail"
        placeholderTextColor={dark.textMuted}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Senha"
        placeholderTextColor={dark.textMuted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
        <Pressable
          style={styles.button}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handleLogin}
        >
          <Text style={styles.buttonText}>{biometricEnabled ? "Entrar com Face ID" : "Entrar"}</Text>
        </Pressable>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: dark.bg, justifyContent: "center", paddingHorizontal: 24 },
  title: { color: dark.text, fontSize: 28, fontWeight: "700", marginBottom: 8 },
  subtitle: { color: dark.textMuted, fontSize: 15, marginBottom: 32 },
  input: {
    backgroundColor: dark.surface,
    borderRadius: 14,
    padding: 16,
    color: dark.text,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: dark.border,
  },
  button: {
    backgroundColor: dark.primary,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
