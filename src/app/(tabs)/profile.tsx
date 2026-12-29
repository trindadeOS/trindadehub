import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import * as ImagePicker from "expo-image-picker";
import * as LocalAuthentication from "expo-local-authentication";
import { useProfile } from "@/store/profile";
import { SafeAreaView } from "react-native-safe-area-context";

const C = { bg: "#f2f3f8", panel: "#fff", line: "#e5e6ec", white: "#292929", muted: "#96979e", purple: "#292929", red: "#c9515a" };

export default function Profile() {
  const { name, photoUri, biometricEnabled, setName, setPhotoUri, setBiometricEnabled } = useProfile();
  const [notifications, setNotifications] = useState(true);

  const choosePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permissão necessária", "Permita o acesso às fotos para escolher uma imagem de perfil.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
    if (!result.canceled && result.assets[0]) setPhotoUri(result.assets[0].uri);
  };

  const toggleBiometric = async () => {
    if (biometricEnabled) { setBiometricEnabled(false); return; }
    const hardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!hardware || !enrolled) {
      Alert.alert("Biometria indisponível", "Configure Face ID ou a biometria do aparelho antes de ativar esta opção.");
      return;
    }
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: "Confirme para ativar o acesso biométrico", cancelLabel: "Cancelar", disableDeviceFallback: false });
    if (result.success) setBiometricEnabled(true);
  };

  return (
    <SafeAreaView style={s.safeArea} edges={["top"]}>
    <ScrollView style={s.container} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <Text style={s.eyebrow}>PREFERÊNCIAS</Text>
      <Text style={s.heading}>Configurações</Text>
      <Text style={s.subtitle}>Deixe seu espaço com a sua cara.</Text>

      <View style={s.profileCard}>
        <Pressable onPress={choosePhoto} style={s.avatarWrap} accessibilityLabel="Alterar foto de perfil">
          {photoUri ? <Image source={{ uri: photoUri }} style={s.avatarImage} /> : <View style={s.avatar}><Text style={s.avatarInitial}>{(name.trim()[0] || "T").toUpperCase()}</Text></View>}
          <View style={s.cameraBadge}><SymbolView name={{ ios: "camera.fill", android: "photo_camera", web: "photo_camera" }} tintColor="#fff" size={13} /></View>
        </Pressable>
        <View style={s.nameBlock}><Text style={s.fieldLabel}>SEU NOME</Text><TextInput value={name} onChangeText={setName} placeholder="Como podemos te chamar?" placeholderTextColor="#777680" style={s.nameInput} maxLength={32} returnKeyType="done" /><Text style={s.email}>trindadedev@trindadehub.app</Text></View>
      </View>

      <Text style={s.groupLabel}>CONTA E SEGURANÇA</Text>
      <View style={s.settingsCard}>
        <View style={s.row}>
          <View style={[s.rowIcon, { backgroundColor: "#f0edf5" }]}><SymbolView name={{ ios: "faceid", android: "fingerprint", web: "fingerprint" }} tintColor={C.purple} size={19} /></View>
          <View style={s.rowText}><Text style={s.rowTitle}>Entrar com Face ID</Text><Text style={s.rowSub}>Acesso biométrico neste aparelho</Text></View>
          <Switch value={biometricEnabled} onValueChange={toggleBiometric} trackColor={{ false: "#e2e3e8", true: "#6f4a99" }} thumbColor={biometricEnabled ? "#fff" : "#fff"} />
        </View>
        <View style={s.divider} />
        <View style={s.row}>
          <View style={[s.rowIcon, { backgroundColor: "#edf5f1" }]}><SymbolView name={{ ios: "bell.badge.fill", android: "notifications_active", web: "notifications_active" }} tintColor="#46866c" size={18} /></View>
          <View style={s.rowText}><Text style={s.rowTitle}>Notificações</Text><Text style={s.rowSub}>Lembretes da sua agenda</Text></View>
          <Switch value={notifications} onValueChange={setNotifications} trackColor={{ false: "#e2e3e8", true: "#477c70" }} thumbColor="#fff" />
        </View>
      </View>

      <Text style={s.groupLabel}>SUA CONTA</Text>
      <View style={s.settingsCard}>
        <Pressable style={s.row} onPress={() => router.push("/(tabs)/projects")}>
          <View style={[s.rowIcon, { backgroundColor: "#edf1f5" }]}><SymbolView name={{ ios: "square.grid.2x2.fill", android: "dashboard", web: "dashboard" }} tintColor="#54728d" size={18} /></View>
          <View style={s.rowText}><Text style={s.rowTitle}>Meus projetos</Text><Text style={s.rowSub}>Veja seu espaço de trabalho</Text></View>
          <SymbolView name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }} tintColor="#767580" size={15} />
        </Pressable>
        <View style={s.divider} />
        <Pressable style={s.row} onPress={() => Alert.alert("TrindadeHub", "Seu espaço de trabalho, organizado em um só lugar.")}>
          <View style={[s.rowIcon, { backgroundColor: "#f5eef4" }]}><SymbolView name={{ ios: "info.circle.fill", android: "info", web: "info" }} tintColor="#98638f" size={18} /></View>
          <View style={s.rowText}><Text style={s.rowTitle}>Sobre o TrindadeHub</Text><Text style={s.rowSub}>Versão 1.0.0</Text></View>
          <SymbolView name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }} tintColor="#767580" size={15} />
        </Pressable>
      </View>

      <Pressable style={s.logout} onPress={() => router.replace("/login")}><SymbolView name={{ ios: "rectangle.portrait.and.arrow.right", android: "logout", web: "logout" }} tintColor={C.red} size={17} /><Text style={s.logoutText}>Sair da conta</Text></Pressable>
      <Text style={s.footer}>FEITO PARA ORGANIZAR SUAS IDEIAS</Text>
    </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg }, container: { flex: 1, backgroundColor: C.bg }, content: { paddingHorizontal: 22, paddingTop: 27, paddingBottom: 118 },
  eyebrow: { color: C.muted, fontSize: 10, fontWeight: "700", letterSpacing: 1.8 }, heading: { color: C.white, fontSize: 31, fontWeight: "700", letterSpacing: -1, marginTop: 8 }, subtitle: { color: C.muted, fontSize: 13, marginTop: 5, marginBottom: 23 },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 15, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16 }, avatarWrap: { position: "relative" }, avatar: { width: 61, height: 61, borderRadius: 22, backgroundColor: "#e9e9ef", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#d9dae2" }, avatarImage: { width: 61, height: 61, borderRadius: 22 }, avatarInitial: { color: "#292929", fontSize: 25, fontWeight: "700" }, cameraBadge: { position: "absolute", right: -4, bottom: -4, width: 23, height: 23, borderRadius: 12, backgroundColor: "#292929", borderWidth: 2, borderColor: C.panel, alignItems: "center", justifyContent: "center" }, nameBlock: { flex: 1 }, fieldLabel: { color: C.muted, fontSize: 9, letterSpacing: 1.2, fontWeight: "700" }, nameInput: { color: C.white, fontSize: 17, fontWeight: "600", paddingVertical: 3 }, email: { color: C.muted, fontSize: 10, marginTop: 1 },
  groupLabel: { color: C.muted, fontSize: 9, letterSpacing: 1.5, fontWeight: "700", marginTop: 25, marginBottom: 9 }, settingsCard: { borderRadius: 18, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, paddingHorizontal: 13 }, row: { flexDirection: "row", alignItems: "center", minHeight: 69, gap: 11 }, rowIcon: { width: 37, height: 37, borderRadius: 12, alignItems: "center", justifyContent: "center" }, rowText: { flex: 1 }, rowTitle: { color: C.white, fontSize: 12, fontWeight: "600" }, rowSub: { color: C.muted, fontSize: 10, marginTop: 3 }, divider: { height: StyleSheet.hairlineWidth, backgroundColor: C.line, marginLeft: 48 }, logout: { minHeight: 53, marginTop: 23, borderRadius: 15, backgroundColor: "#fff", flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 9, borderWidth: 1, borderColor: "#f0dadd" }, logoutText: { color: C.red, fontWeight: "600", fontSize: 12 }, footer: { color: "#8b8c93", fontSize: 8, letterSpacing: 1.6, textAlign: "center", marginTop: 19 },
});
