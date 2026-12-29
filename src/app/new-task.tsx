import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useProjects } from "@/store/projects";
import { SafeAreaView } from "react-native-safe-area-context";

const C = { bg: "#f2f3f8", panel: "#fff", line: "#e5e6ec", white: "#292929", muted: "#96979e", purple: "#292929" };

export default function NewTask() {
  const { projectId: initialProjectId } = useLocalSearchParams<{ projectId?: string }>();
  const { projects, addTask } = useProjects();
  const [projectId, setProjectId] = useState(initialProjectId || projects[0]?.id || "");
  const [label, setLabel] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  const save = () => {
    if (!projectId) { setError("Crie um projeto primeiro para vincular esta tarefa."); return; }
    if (!label.trim()) { setError("Escreva o que precisa ser feito."); return; }
    let normalizedDueDate: string | undefined;
    if (dueDate.trim()) {
      const match = dueDate.trim().match(/^(\d{1,2})[./](\d{1,2})(?:[./](\d{4}))?$/);
      if (!match) { setError("Use o formato DD.MM.AAAA para o prazo."); return; }
      const day = Number(match[1]);
      const month = Number(match[2]);
      const year = Number(match[3] || new Date().getFullYear());
      const parsed = new Date(year, month - 1, day);
      if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) { setError("Essa data não parece válida."); return; }
      normalizedDueDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
    addTask(projectId, label.trim(), normalizedDueDate);
    router.back();
  };

  return (
    <SafeAreaView style={s.container} edges={["top", "bottom"]}><KeyboardAvoidingView style={s.keyboard} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} style={s.back}><SymbolView name={{ ios: "xmark", android: "close", web: "close" }} tintColor={C.white} size={17} /></Pressable>
        <View style={s.badge}><SymbolView name={{ ios: "checkmark.circle.fill", android: "task_alt", web: "task_alt" }} tintColor={C.purple} size={22} /></View>
        <Text style={s.eyebrow}>PRÓXIMO PASSO</Text>
        <Text style={s.title}>Nova tarefa</Text>
        <Text style={s.subtitle}>Uma coisa de cada vez. Você consegue.</Text>

        <Text style={s.label}>O QUE PRECISA SER FEITO?</Text>
        <TextInput style={s.input} placeholder="Ex.: finalizar a primeira versão" placeholderTextColor="#777680" value={label} onChangeText={(value) => { setLabel(value); setError(""); }} maxLength={100} returnKeyType="done" onSubmitEditing={save} />
        <Text style={s.label}>PRAZO <Text style={s.optional}>· opcional</Text></Text>
        <TextInput style={s.input} placeholder="DD.MM.AAAA" placeholderTextColor="#777680" value={dueDate} onChangeText={setDueDate} keyboardType="numbers-and-punctuation" maxLength={10} />
        <Text style={s.helper}>A tarefa aparece na agenda no dia escolhido.</Text>
        <Text style={s.label}>VINCULAR A UM PROJETO</Text>
        {projects.length ? <View style={s.projectList}>{projects.map((project) => {
          const selected = project.id === projectId;
          return <Pressable key={project.id} onPress={() => { setProjectId(project.id); setError(""); }} style={[s.projectOption, selected && s.projectSelected]}><View style={[s.radio, selected && s.radioSelected]}>{selected && <View style={s.radioDot} />}</View><Text style={s.projectTitle}>{project.title.replace("\n", " ")}</Text><Text style={s.projectStatus}>{project.tasks.filter((task) => task.done).length}/{project.tasks.length}</Text></Pressable>;
        })}</View> : <View style={s.empty}><Text style={s.emptyText}>Ainda não há projetos. Crie um para começar.</Text><Pressable style={s.createProject} onPress={() => router.push("/new-project")}><Text style={s.createProjectText}>Criar projeto</Text></Pressable></View>}
        {error ? <Text style={s.error}>{error}</Text> : null}
      </ScrollView>
      <View style={s.footer}><Pressable accessibilityRole="button" style={[s.button, (!label.trim() || !projectId) && s.disabled]} onPress={save}><Text style={s.buttonText}>Adicionar tarefa</Text><SymbolView name={{ ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" }} tintColor="#fff" size={17} /></Pressable></View>
    </KeyboardAvoidingView></SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg }, keyboard: { flex: 1 }, content: { paddingHorizontal: 23, paddingTop: 20, paddingBottom: 20 }, footer: { paddingHorizontal: 23, paddingTop: 10, paddingBottom: 8, backgroundColor: C.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line }, back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center", alignSelf: "flex-end" }, badge: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#e6e7ef", alignItems: "center", justifyContent: "center", marginTop: 19 }, eyebrow: { color: C.purple, fontSize: 9, fontWeight: "700", letterSpacing: 1.5, marginTop: 22 }, title: { color: C.white, fontSize: 31, fontWeight: "700", letterSpacing: -1, marginTop: 7 }, subtitle: { color: C.muted, fontSize: 13, marginTop: 5, marginBottom: 29 }, label: { color: C.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.2, marginBottom: 8, marginTop: 14 }, optional: { color: "#777680", fontWeight: "400", letterSpacing: 0 }, input: { backgroundColor: C.panel, borderRadius: 14, minHeight: 51, borderWidth: 1, borderColor: C.line, color: C.white, paddingHorizontal: 14, fontSize: 14 },
  helper: { color: C.muted, fontSize: 10, marginTop: 7 }, projectList: { gap: 7 }, projectOption: { minHeight: 52, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 13, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 10 }, projectSelected: { borderColor: "#aebdc3", backgroundColor: "#f2f3f8" }, radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: "#b5b6bc", alignItems: "center", justifyContent: "center" }, radioSelected: { borderColor: C.purple }, radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.purple }, projectTitle: { color: C.white, fontSize: 12, fontWeight: "600", flex: 1 }, projectStatus: { color: C.muted, fontSize: 10 }, empty: { backgroundColor: C.panel, padding: 14, borderRadius: 13 }, emptyText: { color: C.muted, fontSize: 12 }, createProject: { marginTop: 9, alignSelf: "flex-start" }, createProjectText: { color: C.purple, fontWeight: "700", fontSize: 12 }, error: { color: "#c9515a", fontSize: 12, marginTop: 11 }, button: { minHeight: 54, borderRadius: 16, backgroundColor: "#292929", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 11, marginTop: 23 }, buttonText: { color: "#fff", fontWeight: "700", fontSize: 14 }, disabled: { opacity: 0.55 },
});
