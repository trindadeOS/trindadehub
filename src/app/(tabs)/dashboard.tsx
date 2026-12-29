import { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeInUp, LinearTransition } from "react-native-reanimated";
import { useProfile } from "@/store/profile";
import { useProjects } from "@/store/projects";

const C = { bg: "#f2f3f8", card: "#fff", ink: "#272727", muted: "#96979e", pale: "#edf0fb", line: "#e9eaf0", lavender: "#dfe4fb" };

export default function Dashboard() {
  const { name, photoUri } = useProfile();
  const { projects, toggleTask } = useProjects();
  const [search, setSearch] = useState("");
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 5 ? "Boa madrugada" : hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const dateLabel = now.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });
  const active = projects.filter((project) => project.status !== "done" && project.title.toLowerCase().includes(search.toLowerCase()));
  const tasks = useMemo(() => projects.flatMap((project) => project.tasks.map((task) => ({ ...task, projectId: project.id, projectTitle: project.title.replace("\n", " ") }))).filter((task) => task.label.toLowerCase().includes(search.toLowerCase())).slice(0, 5), [projects, search]);

  return <SafeAreaView edges={["top"]} style={s.safeArea}>
    <ScrollView style={s.container} contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <Animated.View entering={FadeInDown.springify().damping(17).stiffness(155)} style={s.hero}>
        <View style={s.heroTop}><View style={s.hello}><Text style={s.eyebrow}>{dateLabel.toLocaleUpperCase("pt-BR")}</Text><Text style={s.heroTitle}>{greeting},{`\n`}{name.trim() || "Trindade"}.</Text></View><Pressable accessibilityLabel="Abrir perfil e configurações" onPress={() => router.push("/(tabs)/profile")} style={s.avatarWrap}>{photoUri ? <Image source={{ uri: photoUri }} style={s.avatarImage} /> : <View style={s.avatarFallback}><Text style={s.avatarLetter}>{(name.trim()[0] || "T").toUpperCase()}</Text></View>}<View style={s.avatarStatus} /></Pressable></View>
        <View style={s.searchBar}><SymbolView name={{ ios: "magnifyingglass", android: "search", web: "search" }} tintColor="#9b9ba2" size={17} /><TextInput value={search} onChangeText={setSearch} placeholder="Buscar projeto ou tarefa" placeholderTextColor="#a0a0a6" style={s.searchInput} returnKeyType="search" /><Pressable accessibilityLabel="Abrir agenda" onPress={() => router.push("/(tabs)/agenda")} style={s.filterButton}><SymbolView name={{ ios: "slider.horizontal.3", android: "tune", web: "tune" }} tintColor="#fff" size={17} /></Pressable></View>
      </Animated.View>

      <View style={s.sectionHeader}><Text style={s.sectionTitle}>Projetos</Text><Pressable style={s.link} onPress={() => router.push("/(tabs)/projects")}><Text style={s.linkText}>Ver todos</Text><SymbolView name={{ ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" }} tintColor={C.ink} size={12} /></Pressable></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.projectStrip}>
        {active.map((project, index) => {
          const done = project.tasks.filter((task) => task.done).length;
          const featured = index % 2 === 0;
          const iconNames = ["gamecontroller.fill", "chart.pie.fill", "iphone", "sparkles"] as const;
          const materialNames = ["sports_esports", "pie_chart", "smartphone", "auto_awesome"] as const;
          return <Animated.View key={project.id} entering={FadeInDown.springify().damping(18).delay(index * 45)} layout={LinearTransition.springify().damping(18)}><Pressable onPress={() => router.push({ pathname: "/project/[id]", params: { id: project.id } })} style={[s.projectCard, featured ? s.projectDark : s.projectLight]}>
            <View style={[s.projectIcon, featured ? s.projectIconDark : s.projectIconLight]}><SymbolView name={{ ios: iconNames[index % iconNames.length], android: materialNames[index % materialNames.length], web: materialNames[index % materialNames.length] }} tintColor={featured ? "#fff" : C.ink} size={18} /></View>
            <Text style={[s.projectName, !featured && s.darkText]} numberOfLines={2}>{project.title.replace("\n", " ")}</Text>
            <Text style={[s.projectSummary, !featured && s.lightSub]} numberOfLines={3}>{project.tasks.length ? `${done} de ${project.tasks.length} tarefas concluídas` : "Adicione tarefas e organize as próximas etapas"}</Text>
            <View style={s.projectBottom}><Text style={[s.projectProgress, !featured && s.lightSub]}>{project.tasks.length ? `${Math.round((done / project.tasks.length) * 100)}% concluído` : "Em andamento"}</Text><View style={[s.roundArrow, !featured && s.arrowLight]}><SymbolView name={{ ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" }} tintColor={featured ? C.ink : "#fff"} size={14} /></View></View>
          </Pressable></Animated.View>;
        })}
        <Pressable style={[s.projectCard, s.newProjectCard]} onPress={() => router.push("/new-project")}><View style={s.newProjectIcon}><SymbolView name={{ ios: "plus", android: "add", web: "add" }} tintColor={C.ink} size={18} /></View><Text style={[s.projectName, s.darkText]}>Novo projeto</Text><Text style={[s.projectSummary, s.lightSub]}>Comece uma ideia do zero.</Text></Pressable>
      </ScrollView>

      <View style={s.sectionHeader}><View><Text style={s.sectionTitle}>Tarefas</Text><Text style={s.sectionCaption}>Pequenos passos, grandes avanços.</Text></View><Pressable style={s.link} onPress={() => router.push("/(tabs)/agenda")}><Text style={s.linkText}>Ver agenda</Text><SymbolView name={{ ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" }} tintColor={C.ink} size={12} /></Pressable></View>
      <View style={s.taskList}>
        {tasks.length ? tasks.map((task, index) => <Animated.View key={`${task.projectId}-${task.id}`} entering={FadeInUp.springify().damping(18).delay(Math.min(index * 35, 140))} layout={LinearTransition.springify().damping(18)} style={[s.taskRow, index === tasks.length - 1 && s.lastTask]}><Pressable accessibilityRole="checkbox" accessibilityState={{ checked: task.done }} accessibilityLabel={`Marcar ${task.label}`} onPress={() => toggleTask(task.projectId, task.id)} style={[s.checkbox, task.done && s.checked]}>{task.done && <SymbolView name={{ ios: "checkmark", android: "check", web: "check" }} tintColor="#fff" size={13} />}</Pressable><Pressable style={s.taskLabel} onPress={() => router.push({ pathname: "/project/[id]", params: { id: task.projectId } })}><Text style={[s.taskText, task.done && s.taskDone]} numberOfLines={2}>{task.label}</Text><Text style={s.taskProject}>{task.projectTitle}</Text></Pressable><View style={[s.taskDot, task.done && s.taskDotDone]} /></Animated.View>) : <View style={s.emptyTasks}><Text style={s.emptyTitle}>Nenhuma tarefa encontrada</Text><Text style={s.emptySub}>Crie uma tarefa e ela aparece aqui.</Text></View>}
      </View>
      <Pressable style={s.addTask} onPress={() => router.push("/new-task")}><SymbolView name={{ ios: "plus.circle.fill", android: "add_circle", web: "add_circle" }} tintColor="#fff" size={18} /><Text style={s.addTaskText}>Adicionar tarefa</Text></Pressable>
      <View style={{ height: 25 }} />
    </ScrollView>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg }, container: { flex: 1, backgroundColor: C.bg }, content: { paddingHorizontal: 19, paddingTop: 13, paddingBottom: 102 },
  hero: { minHeight: 166, backgroundColor: C.ink, borderRadius: 24, paddingHorizontal: 16, paddingTop: 15, paddingBottom: 11, overflow: "hidden" }, heroTop: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 92 }, hello: { flex: 1, minWidth: 0 }, eyebrow: { color: "#c9c9cd", fontSize: 8, letterSpacing: 1.35, fontWeight: "700" }, heroTitle: { color: "#fff", fontSize: 20, lineHeight: 23, fontWeight: "700", letterSpacing: -0.5, marginTop: 8 }, avatarWrap: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: "#73757b", padding: 2, position: "relative" }, avatarImage: { width: 48, height: 48, borderRadius: 24 }, avatarFallback: { flex: 1, borderRadius: 24, backgroundColor: "#4c4c52", alignItems: "center", justifyContent: "center" }, avatarLetter: { color: "#fff", fontSize: 21, fontWeight: "700" }, avatarStatus: { position: "absolute", right: 0, bottom: 0, width: 11, height: 11, borderRadius: 6, backgroundColor: "#c2c6cd", borderWidth: 2, borderColor: C.ink }, searchBar: { minHeight: 43, borderRadius: 14, backgroundColor: "#fff", flexDirection: "row", alignItems: "center", gap: 9, paddingLeft: 12, paddingRight: 5 }, searchInput: { flex: 1, color: C.ink, fontSize: 11, paddingVertical: 8 }, filterButton: { width: 33, height: 33, borderRadius: 10, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 10 }, sectionTitle: { color: C.ink, fontSize: 17, fontWeight: "700", letterSpacing: -0.3 }, sectionCaption: { color: C.muted, fontSize: 9, marginTop: 3 }, link: { flexDirection: "row", alignItems: "center", gap: 5, padding: 4 }, linkText: { color: C.ink, fontSize: 9, fontWeight: "600" }, projectStrip: { gap: 10, paddingRight: 19 }, projectCard: { width: 162, height: 182, borderRadius: 24, padding: 14, justifyContent: "flex-start" }, projectDark: { backgroundColor: C.ink }, projectLight: { backgroundColor: C.lavender }, newProjectCard: { backgroundColor: "#e7e8ee", borderWidth: 1, borderColor: "#d9dae2" }, projectIcon: { width: 33, height: 33, borderRadius: 17, alignItems: "center", justifyContent: "center", marginBottom: 12 }, projectIconDark: { backgroundColor: "#fff" }, projectIconLight: { backgroundColor: "#fff" }, projectName: { color: "#fff", fontSize: 13, fontWeight: "700", lineHeight: 16 }, darkText: { color: C.ink }, projectSummary: { color: "#d1d1d4", fontSize: 10, lineHeight: 14, marginTop: 8, flex: 1 }, lightSub: { color: "#81838b" }, projectBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, projectProgress: { color: "#c5c5c9", fontSize: 8, fontWeight: "600" }, roundArrow: { width: 29, height: 29, borderRadius: 15, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" }, arrowLight: { backgroundColor: C.ink }, newProjectIcon: { width: 33, height: 33, borderRadius: 17, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  taskList: { backgroundColor: C.card, borderRadius: 16, paddingHorizontal: 10, borderWidth: 1, borderColor: C.line }, taskRow: { minHeight: 61, flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 8 }, lastTask: { borderBottomWidth: 0 }, checkbox: { width: 19, height: 19, borderRadius: 6, borderWidth: 1.4, borderColor: "#777980", alignItems: "center", justifyContent: "center" }, checked: { backgroundColor: C.ink, borderColor: C.ink }, taskLabel: { flex: 1 }, taskText: { color: C.ink, fontSize: 10, lineHeight: 13, fontWeight: "500" }, taskDone: { color: C.muted, textDecorationLine: "line-through" }, taskProject: { color: C.muted, fontSize: 8, marginTop: 3 }, taskDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.ink, marginHorizontal: 3 }, taskDotDone: { backgroundColor: "#b8b9c0" }, emptyTasks: { paddingVertical: 20, alignItems: "center" }, emptyTitle: { color: C.ink, fontSize: 11, fontWeight: "600" }, emptySub: { color: C.muted, fontSize: 9, marginTop: 4 }, addTask: { minHeight: 40, backgroundColor: C.ink, borderRadius: 13, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, marginTop: 9 }, addTaskText: { color: "#fff", fontSize: 10, fontWeight: "600" },
});
