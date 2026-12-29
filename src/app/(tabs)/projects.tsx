import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useProjects } from "@/store/projects";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

const colors = { bg: "#f2f3f8", card: "#fff", pill: "#eeeff3", border: "#e5e6ec", text: "#292929", textMuted: "#96979e", purple: "#292929" };

export default function Projects() {
  const { projects } = useProjects();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.kicker}>SEU ESPAÇO DE TRABALHO</Text>
      <Text style={styles.heading}>Projetos</Text>
      <FlatList
        data={projects}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110, gap: 10 }}
        ListFooterComponent={<Pressable style={styles.create} onPress={() => router.push("/new-project")}><SymbolView name={{ ios: "plus", android: "add", web: "add" }} tintColor={colors.purple} size={18} /><Text style={styles.createText}>Criar projeto</Text></Pressable>}
        renderItem={({ item }) => {
          const done = item.tasks.filter((t) => t.done).length;
          return (
            <Pressable style={styles.row} onPress={() => router.push({ pathname: "/project/[id]", params: { id: item.id } })}>
              <View style={styles.mark}><SymbolView name={{ ios: item.status === "done" ? "checkmark" : "square.stack.3d.up.fill", android: item.status === "done" ? "check" : "layers", web: item.status === "done" ? "check" : "layers" }} tintColor={colors.purple} size={18} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.title.replace("\n", " ")}</Text>
                <Text style={styles.sub}>
                  {item.tasks.length > 0 ? `${done}/${item.tasks.length} tarefas concluídas` : item.status === "done" ? "Concluído" : "Sem tarefas ainda"}
                </Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>{item.status === "done" ? "Concluído" : "Em andamento"}</Text>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  kicker: { color: colors.textMuted, fontSize: 9, fontWeight: "700", letterSpacing: 1.6, paddingHorizontal: 20, paddingTop: 27 },
  heading: { color: colors.text, fontSize: 30, fontWeight: "700", paddingHorizontal: 20, paddingTop: 7, paddingBottom: 18 },
  row: {
    backgroundColor: colors.card, borderRadius: 18, padding: 14, flexDirection: "row",
    alignItems: "center", borderWidth: 1, borderColor: colors.border, gap: 12,
  },
  mark: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.pill, alignItems: "center", justifyContent: "center" },
  create: { minHeight: 52, marginTop: 5, borderRadius: 15, backgroundColor: "#e6e8f2", borderWidth: 1, borderColor: "#dfe1ea", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9 },
  createText: { color: colors.purple, fontSize: 12, fontWeight: "700" },
  title: { color: colors.text, fontSize: 16, fontWeight: "700", marginBottom: 4 },
  sub: { color: colors.textMuted, fontSize: 13 },
  pill: { backgroundColor: colors.pill, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12 },
  pillText: { color: colors.text, fontSize: 12, fontWeight: "600" },
});
