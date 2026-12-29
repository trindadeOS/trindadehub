import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useProjects } from "@/store/projects";
import { SafeAreaView } from "react-native-safe-area-context";

const C = { bg: "#f2f3f8", panel: "#fff", line: "#e5e6ec", white: "#292929", muted: "#96979e", purple: "#292929" };

export default function NewProject() {
  const { projectId } = useLocalSearchParams<{ projectId?: string }>();
  const { addProject, updateProject, getProject } = useProjects();
  const current = projectId ? getProject(projectId) : undefined;
  const editing = Boolean(current);
  const [title, setTitle] = useState(current?.title.replace("\n", " ") ?? "");
  const [date, setDate] = useState(current?.date ?? "");
  const [taskText, setTaskText] = useState("");
  const [error, setError] = useState("");

  const save = () => {
    if (!title.trim()) { setError("Dê um nome ao projeto para continuar."); return; }
    if (editing && projectId) updateProject(projectId, title.trim(), date.trim() || undefined);
    else addProject(title.trim(), date.trim() || undefined, taskText.split("\n").map((task) => task.trim()).filter(Boolean));
    router.back();
  };

  return (
    <SafeAreaView style={s.container} edges={["top"]}><KeyboardAvoidingView style={s.keyboard} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} style={s.back}><SymbolView name={{ ios: "xmark", android: "close", web: "close" }} tintColor={C.white} size={17} /></Pressable>
        <View style={s.badge}><SymbolView name={{ ios: editing ? "slider.horizontal.3" : "square.stack.3d.up.fill", android: editing ? "tune" : "layers", web: editing ? "tune" : "layers" }} tintColor={C.purple} size={21} /></View>
        <Text style={s.eyebrow}>{editing ? "AJUSTE OS DETALHES" : "UM NOVO COMEÇO"}</Text>
        <Text style={s.title}>{editing ? "Editar projeto" : "Novo projeto"}</Text>
        <Text style={s.subtitle}>{editing ? "Atualize o nome e o prazo." : "Dê forma à próxima ideia."}</Text>

        <Text style={s.label}>NOME DO PROJETO</Text>
        <TextInput autoFocus={!editing} style={s.input} placeholder="Ex.: Lançamento do site" placeholderTextColor="#777680" value={title} onChangeText={(value) => { setTitle(value); setError(""); }} returnKeyType="next" maxLength={60} />
        <Text style={s.label}>PRAZO <Text style={s.optional}>· opcional</Text></Text>
        <TextInput style={s.input} placeholder="DD.MM.AAAA" placeholderTextColor="#777680" value={date} onChangeText={setDate} keyboardType="numbers-and-punctuation" maxLength={10} />
        {!editing && <><Text style={s.label}>PRIMEIRAS TAREFAS <Text style={s.optional}>· uma por linha</Text></Text><TextInput style={[s.input, s.multiline]} placeholder={"Escrever o briefing\nAlinhar com o time"} placeholderTextColor="#777680" value={taskText} onChangeText={setTaskText} multiline textAlignVertical="top" /></>}
        {error ? <Text style={s.error}>{error}</Text> : null}
        <Pressable accessibilityRole="button" style={[s.button, !title.trim() && s.disabled]} onPress={save}>
          <Text style={s.buttonText}>{editing ? "Salvar alterações" : "Criar projeto"}</Text>
          <SymbolView name={{ ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" }} tintColor="#fff" size={17} />
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView></SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg }, content: { paddingHorizontal: 23, paddingTop: 20, paddingBottom: 34 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center", alignSelf: "flex-end" },
  badge: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#e6e7ef", alignItems: "center", justifyContent: "center", marginTop: 19 },
  eyebrow: { color: C.purple, fontSize: 9, fontWeight: "700", letterSpacing: 1.5, marginTop: 22 }, title: { color: C.white, fontSize: 31, fontWeight: "700", letterSpacing: -1, marginTop: 7 }, subtitle: { color: C.muted, fontSize: 13, marginTop: 5, marginBottom: 29 },
  label: { color: C.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.2, marginBottom: 8, marginTop: 14 }, optional: { color: "#777680", fontWeight: "400", letterSpacing: 0 }, input: { backgroundColor: C.panel, borderRadius: 14, minHeight: 51, borderWidth: 1, borderColor: C.line, color: C.white, paddingHorizontal: 14, fontSize: 14 }, multiline: { minHeight: 100, paddingTop: 13 }, error: { color: "#ff858c", fontSize: 12, marginTop: 11 },
  keyboard: { flex: 1 }, button: { minHeight: 54, borderRadius: 16, backgroundColor: "#292929", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 11, marginTop: 26 }, buttonText: { color: "#fff", fontWeight: "700", fontSize: 14 }, disabled: { opacity: 0.55 },
});
