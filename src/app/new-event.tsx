import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProjects } from "@/store/projects";

const C = { bg: "#f2f3f8", panel: "#fff", line: "#e5e6ec", ink: "#292929", muted: "#96979e" };
const todayDate = () => {
  const date = new Date();
  return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${date.getFullYear()}`;
};

export default function NewEvent() {
  const { projectId: initialProjectId, date: initialDate } = useLocalSearchParams<{ projectId?: string; date?: string }>();
  const { projects, addAgendaItem } = useProjects();
  const [projectId, setProjectId] = useState(initialProjectId || projects[0]?.id || "");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(() => initialDate?.match(/^\d{4}-\d{2}-\d{2}$/) ? initialDate.split("-").reverse().join(".") : todayDate());
  const [time, setTime] = useState("09:00");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");

  const save = () => {
    if (!projectId) { setError("Crie um projeto primeiro para vincular este item."); return; }
    if (!title.trim()) { setError("Dê um nome ao item da agenda."); return; }
    const dateMatch = date.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
    if (!dateMatch) { setError("Use a data no formato DD.MM.AAAA."); return; }
    const day = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const year = Number(dateMatch[3]);
    const parsed = new Date(year, month - 1, day);
    if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) { setError("Confira a data informada."); return; }
    const timeMatch = time.trim().match(/^([01]\d|2[0-3]):([0-5]\d)$/);
    if (!timeMatch) { setError("Use o horário de 00:00 a 23:59."); return; }
    const normalizedDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    addAgendaItem(projectId, title.trim(), normalizedDate, timeMatch[0], details.trim() || undefined);
    router.back();
  };

  return <SafeAreaView style={s.container} edges={["top"]}>
    <KeyboardAvoidingView style={s.keyboard} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityLabel="Fechar" onPress={() => router.back()} style={s.back}><SymbolView name={{ ios: "xmark", android: "close", web: "close" }} tintColor={C.ink} size={17} /></Pressable>
        <View style={s.badge}><SymbolView name={{ ios: "calendar.badge.plus", android: "event_available", web: "event_available" }} tintColor={C.ink} size={22} /></View>
        <Text style={s.eyebrow}>PLANEJE SEU DIA</Text>
        <Text style={s.title}>Novo item na agenda</Text>
        <Text style={s.subtitle}>Adicione uma reunião, revisão ou próximo passo.</Text>

        <Text style={s.label}>O QUE VAI ACONTECER?</Text>
        <TextInput autoFocus style={s.input} placeholder="Ex.: revisar o protótipo" placeholderTextColor="#96979e" value={title} onChangeText={(value) => { setTitle(value); setError(""); }} maxLength={100} returnKeyType="next" />
        <View style={s.fieldsRow}>
          <View style={s.dateField}><Text style={s.label}>DATA</Text><TextInput style={s.input} placeholder="DD.MM.AAAA" placeholderTextColor="#96979e" value={date} onChangeText={setDate} keyboardType="numbers-and-punctuation" maxLength={10} /></View>
          <View style={s.timeField}><Text style={s.label}>HORÁRIO</Text><TextInput style={s.input} placeholder="09:00" placeholderTextColor="#96979e" value={time} onChangeText={setTime} keyboardType="numbers-and-punctuation" maxLength={5} /></View>
        </View>
        <Text style={s.label}>DETALHES <Text style={s.optional}>· opcional</Text></Text>
        <TextInput style={[s.input, s.multiline]} placeholder="Uma observação para este compromisso" placeholderTextColor="#96979e" value={details} onChangeText={setDetails} multiline textAlignVertical="top" maxLength={240} />

        <Text style={s.label}>VINCULAR AO PROJETO</Text>
        {projects.length ? <View style={s.projectList}>{projects.map((project) => {
          const selected = project.id === projectId;
          return <Pressable key={project.id} onPress={() => { setProjectId(project.id); setError(""); }} style={[s.projectOption, selected && s.projectSelected]}><View style={[s.radio, selected && s.radioSelected]}>{selected && <View style={s.radioDot} />}</View><Text numberOfLines={1} style={s.projectTitle}>{project.title.replace("\n", " ")}</Text></Pressable>;
        })}</View> : <View style={s.empty}><Text style={s.emptyText}>Ainda não há projetos para vincular.</Text><Pressable onPress={() => router.push("/new-project")}><Text style={s.createProject}>Criar projeto</Text></Pressable></View>}
        {error ? <Text style={s.error}>{error}</Text> : null}
        <Pressable accessibilityRole="button" style={[s.button, (!title.trim() || !projectId) && s.disabled]} onPress={save}><Text style={s.buttonText}>Adicionar à agenda</Text><SymbolView name={{ ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" }} tintColor="#fff" size={17} /></Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg }, keyboard: { flex: 1 }, content: { paddingHorizontal: 23, paddingTop: 20, paddingBottom: 36 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center", alignSelf: "flex-end" },
  badge: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#e6e7ef", alignItems: "center", justifyContent: "center", marginTop: 18 },
  eyebrow: { color: C.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.5, marginTop: 20 }, title: { color: C.ink, fontSize: 29, fontWeight: "700", letterSpacing: -0.8, marginTop: 7 }, subtitle: { color: C.muted, fontSize: 12, marginTop: 5, marginBottom: 22 },
  label: { color: C.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.2, marginBottom: 8, marginTop: 14 }, optional: { fontWeight: "400", letterSpacing: 0 }, input: { backgroundColor: C.panel, borderRadius: 14, minHeight: 50, borderWidth: 1, borderColor: C.line, color: C.ink, paddingHorizontal: 14, fontSize: 13 }, fieldsRow: { flexDirection: "row", gap: 10 }, dateField: { flex: 1.35 }, timeField: { flex: 1 }, multiline: { minHeight: 84, paddingTop: 12 },
  projectList: { gap: 7 }, projectOption: { minHeight: 48, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 13, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 10 }, projectSelected: { borderColor: "#aebdc3", backgroundColor: "#f2f3f8" }, radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: "#b5b6bc", alignItems: "center", justifyContent: "center" }, radioSelected: { borderColor: C.ink }, radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.ink }, projectTitle: { color: C.ink, fontSize: 12, fontWeight: "600", flex: 1 }, empty: { backgroundColor: C.panel, padding: 14, borderRadius: 13 }, emptyText: { color: C.muted, fontSize: 12 }, createProject: { color: C.ink, fontWeight: "700", fontSize: 12, marginTop: 9 },
  error: { color: "#c9515a", fontSize: 12, marginTop: 11 }, button: { minHeight: 54, borderRadius: 16, backgroundColor: C.ink, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 11, marginTop: 23 }, buttonText: { color: "#fff", fontWeight: "700", fontSize: 14 }, disabled: { opacity: 0.55 },
});
