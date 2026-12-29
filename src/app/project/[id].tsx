import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useProjects } from "@/store/projects";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInUp, LinearTransition } from "react-native-reanimated";

const C = { bg: "#f2f3f8", panel: "#fff", line: "#e5e6ec", white: "#292929", muted: "#96979e", purple: "#292929", red: "#c9515a" };

export default function ProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProject, toggleTask, addTask, deleteTask, deleteProject, setProjectDone } = useProjects();
  const [taskLabel, setTaskLabel] = useState("");
  const project = getProject(id);

  if (!project) return <View style={s.container}><Text style={s.title}>Projeto não encontrado</Text><Pressable onPress={() => router.back()} style={s.back}><Text style={s.backText}>Voltar</Text></Pressable></View>;
  const done = project.tasks.filter((task) => task.done).length;
  const progress = project.tasks.length ? done / project.tasks.length : 0;
  const submitTask = () => { if (!taskLabel.trim()) return; addTask(project.id, taskLabel.trim()); setTaskLabel(""); };
  const confirmDelete = () => Alert.alert("Excluir projeto?", `“${project.title.replace("\n", " ")}” e suas tarefas serão removidos.`, [
    { text: "Cancelar", style: "cancel" },
    { text: "Excluir projeto", style: "destructive", onPress: () => { deleteProject(project.id); router.replace("/(tabs)/projects"); } },
  ]);

  return (
    <SafeAreaView style={s.container} edges={["top"]}><KeyboardAvoidingView style={s.keyboard} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={s.topBar}>
          <Pressable accessibilityLabel="Voltar" onPress={() => router.back()} style={s.back}><SymbolView name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }} tintColor={C.white} size={17} /></Pressable>
          <View style={s.actions}>
            <Pressable accessibilityLabel="Editar projeto" onPress={() => router.push({ pathname: "/new-project", params: { projectId: project.id } })} style={s.iconButton}><SymbolView name={{ ios: "slider.horizontal.3", android: "edit", web: "edit" }} tintColor={C.white} size={17} /></Pressable>
            <Pressable accessibilityLabel="Excluir projeto" onPress={confirmDelete} style={[s.iconButton, s.deleteButton]}><SymbolView name={{ ios: "trash", android: "delete", web: "delete" }} tintColor={C.red} size={17} /></Pressable>
          </View>
        </View>

        <View style={s.heroIcon}><SymbolView name={{ ios: project.status === "done" ? "checkmark" : "square.stack.3d.up.fill", android: project.status === "done" ? "check" : "layers", web: project.status === "done" ? "check" : "layers" }} tintColor={C.purple} size={25} /></View>
        <Text style={s.eyebrow}>PROJETO</Text>
        <Text style={s.title}>{project.title.replace("\n", " ")}</Text>
        <View style={s.metaRow}>
          <Pressable onPress={() => setProjectDone(project.id, project.status !== "done")} style={[s.statusPill, project.status === "done" && s.donePill]}><View style={[s.statusDot, project.status === "done" && s.doneDot]} /><Text style={s.statusText}>{project.status === "done" ? "Concluído · toque para reabrir" : "Em andamento · toque para concluir"}</Text></Pressable>
          {project.date ? <View style={s.datePill}><SymbolView name={{ ios: "calendar", android: "calendar_month", web: "calendar_month" }} tintColor={C.muted} size={12} /><Text style={s.dateText}>{project.date}</Text></View> : null}
        </View>

        <View style={s.progressCard}>
          <View style={s.progressHead}><Text style={s.progressTitle}>Progresso</Text><Text style={s.progressCount}>{done} de {project.tasks.length} tarefas</Text></View>
          <View style={s.progressTrack}><View style={[s.progressFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
        </View>

        <View style={s.sectionHead}>
          <View><Text style={s.sectionTitle}>Agenda do projeto</Text><Text style={s.sectionSub}>Reuniões, revisões e próximos passos</Text></View>
          <Pressable accessibilityLabel="Agendar um item" style={s.scheduleButton} onPress={() => router.push({ pathname: "/new-event", params: { projectId: project.id } })}><SymbolView name={{ ios: "plus", android: "add", web: "add" }} tintColor="#fff" size={15} /><Text style={s.scheduleText}>Agendar</Text></Pressable>
        </View>
        {(project.agendaItems ?? []).length ? <View style={s.agendaList}>{[...(project.agendaItems ?? [])].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map((item, index) => <Pressable key={item.id} onPress={() => router.push({ pathname: "/(tabs)/agenda", params: { date: item.date } })} style={[s.agendaItem, index === (project.agendaItems?.length ?? 0) - 1 && s.lastAgendaItem]}>
          <View style={[s.agendaMark, item.done && s.agendaMarkDone]}><SymbolView name={{ ios: item.done ? "checkmark" : "calendar", android: item.done ? "check" : "calendar_month", web: item.done ? "check" : "calendar_month" }} tintColor={item.done ? "#fff" : C.white} size={14} /></View>
          <View style={s.agendaText}><Text style={[s.agendaTitle, item.done && s.taskDone]} numberOfLines={1}>{item.title}</Text><Text style={s.agendaMeta}>{item.date.split("-").reverse().join(".")} · {item.time}</Text></View>
          <Text style={item.done ? s.agendaDoneLabel : s.agendaPendingLabel}>{item.done ? "Concluída" : "Não concluída"}</Text>
        </Pressable>)}</View> : <View style={s.agendaEmpty}><SymbolView name={{ ios: "calendar", android: "calendar_month", web: "calendar_month" }} tintColor={C.muted} size={17} /><Text style={s.agendaEmptyText}>Nenhum compromisso agendado ainda.</Text></View>}

        <View style={s.sectionHead}><View><Text style={s.sectionTitle}>Tarefas</Text><Text style={s.sectionSub}>Toque no círculo para atualizar</Text></View><Text style={s.sectionCount}>{project.tasks.length.toString().padStart(2, "0")}</Text></View>
        <View style={s.taskList}>
          {project.tasks.length ? project.tasks.map((task, index) => <Animated.View key={task.id} entering={FadeInUp.springify().damping(19).delay(Math.min(index * 35, 140))} layout={LinearTransition.springify().damping(19)} style={[s.taskRow, index === project.tasks.length - 1 && s.lastTask]}>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: task.done }} accessibilityLabel={`Marcar ${task.label}`} onPress={() => toggleTask(project.id, task.id)} style={[s.checkbox, task.done && s.checkboxDone]}>{task.done && <SymbolView name={{ ios: "checkmark", android: "check", web: "check" }} tintColor="#fff" size={12} />}</Pressable>
            <Text style={[s.taskText, task.done && s.taskDone]}>{task.label}</Text>
            <Pressable accessibilityLabel={`Excluir tarefa ${task.label}`} style={s.removeTask} onPress={() => Alert.alert("Remover tarefa?", task.label, [{ text: "Cancelar", style: "cancel" }, { text: "Remover", style: "destructive", onPress: () => deleteTask(project.id, task.id) }])}><SymbolView name={{ ios: "trash", android: "delete", web: "delete" }} tintColor="#777680" size={14} /></Pressable>
          </Animated.View>) : <View style={s.noTasks}><SymbolView name={{ ios: "checklist", android: "checklist", web: "checklist" }} tintColor={C.muted} size={22} /><Text style={s.noTasksTitle}>Ainda sem tarefas</Text><Text style={s.noTasksSub}>Adicione o primeiro passo abaixo.</Text></View>}
          <View style={s.addTaskRow}><TextInput style={s.taskInput} value={taskLabel} onChangeText={setTaskLabel} placeholder="Adicionar uma tarefa..." placeholderTextColor="#777680" returnKeyType="done" onSubmitEditing={submitTask} maxLength={100} /><Pressable accessibilityLabel="Adicionar tarefa" disabled={!taskLabel.trim()} style={[s.addTaskButton, !taskLabel.trim() && s.addTaskDisabled]} onPress={submitTask}><SymbolView name={{ ios: "plus", android: "add", web: "add" }} tintColor="#fff" size={19} /></Pressable></View>
        </View>
        <View style={{ height: 25 }} />
      </ScrollView>
    </KeyboardAvoidingView></SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg }, keyboard: { flex: 1 }, content: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 35 }, topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, back: { width: 39, height: 39, borderRadius: 20, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" }, actions: { flexDirection: "row", gap: 8 }, iconButton: { width: 39, height: 39, borderRadius: 20, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" }, deleteButton: { backgroundColor: "#fff4f4", borderColor: "#f1dadd" },
  heroIcon: { width: 56, height: 56, borderRadius: 19, backgroundColor: "#e6e7ef", alignItems: "center", justifyContent: "center", marginTop: 25 }, eyebrow: { color: C.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.7, marginTop: 19 }, title: { color: C.white, fontSize: 29, lineHeight: 34, fontWeight: "700", letterSpacing: -0.8, marginTop: 5 }, metaRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 14 }, statusPill: { flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: "#e9e9ef", paddingHorizontal: 10, minHeight: 30, borderRadius: 15 }, donePill: { backgroundColor: "#eaf4ef" }, statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.purple }, doneDot: { backgroundColor: "#46866c" }, statusText: { color: C.white, fontSize: 9, fontWeight: "600" }, datePill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: C.panel, paddingHorizontal: 10, minHeight: 30, borderRadius: 15 }, dateText: { color: C.muted, fontSize: 10 },
  progressCard: { backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 17, padding: 14, marginTop: 22 }, progressHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, progressTitle: { color: C.white, fontSize: 12, fontWeight: "600" }, progressCount: { color: C.muted, fontSize: 10 }, progressTrack: { height: 5, borderRadius: 3, backgroundColor: C.line, marginTop: 12, overflow: "hidden" }, progressFill: { height: "100%", borderRadius: 3, backgroundColor: C.purple },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 27, marginBottom: 11 }, sectionTitle: { color: C.white, fontSize: 18, fontWeight: "700" }, sectionSub: { color: C.muted, fontSize: 10, marginTop: 3 }, sectionCount: { color: C.purple, fontSize: 12, fontWeight: "700" }, scheduleButton: { backgroundColor: C.white, borderRadius: 11, minHeight: 33, paddingHorizontal: 11, flexDirection: "row", alignItems: "center", gap: 5 }, scheduleText: { color: "#fff", fontSize: 9, fontWeight: "700" }, agendaList: { backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 16, paddingHorizontal: 12 }, agendaItem: { minHeight: 58, flexDirection: "row", alignItems: "center", gap: 9, borderBottomWidth: 1, borderBottomColor: C.line }, lastAgendaItem: { borderBottomWidth: 0 }, agendaMark: { width: 29, height: 29, borderRadius: 10, backgroundColor: "#eef0f5", alignItems: "center", justifyContent: "center" }, agendaMarkDone: { backgroundColor: C.white }, agendaText: { flex: 1 }, agendaTitle: { color: C.white, fontSize: 11, fontWeight: "600" }, agendaMeta: { color: C.muted, fontSize: 9, marginTop: 3 }, agendaDoneLabel: { color: "#718f7f", fontSize: 8, fontWeight: "600" }, agendaPendingLabel: { color: C.muted, fontSize: 8, fontWeight: "600" }, agendaEmpty: { minHeight: 48, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 14, flexDirection: "row", alignItems: "center", paddingHorizontal: 13, gap: 8 }, agendaEmptyText: { color: C.muted, fontSize: 10 }, taskList: { backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 17, overflow: "hidden" }, taskRow: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 13, borderBottomWidth: 1, borderBottomColor: C.line }, lastTask: { borderBottomWidth: 0 }, checkbox: { width: 21, height: 21, borderRadius: 7, borderWidth: 1.5, borderColor: "#b5b6bc", alignItems: "center", justifyContent: "center" }, checkboxDone: { backgroundColor: "#292929", borderColor: "#292929" }, taskText: { color: C.white, fontSize: 12, flex: 1 }, taskDone: { color: C.muted, textDecorationLine: "line-through" }, removeTask: { width: 32, height: 34, alignItems: "center", justifyContent: "center" }, noTasks: { minHeight: 122, alignItems: "center", justifyContent: "center", gap: 5, padding: 15 }, noTasksTitle: { color: C.white, fontSize: 12, fontWeight: "600" }, noTasksSub: { color: C.muted, fontSize: 10 }, addTaskRow: { minHeight: 56, borderTopWidth: 1, borderTopColor: C.line, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 8 }, taskInput: { color: C.white, flex: 1, fontSize: 12, minHeight: 44 }, addTaskButton: { width: 34, height: 34, borderRadius: 12, backgroundColor: "#292929", alignItems: "center", justifyContent: "center" }, addTaskDisabled: { opacity: 0.5 },
  backText: { color: C.purple, marginTop: 15 },
});
