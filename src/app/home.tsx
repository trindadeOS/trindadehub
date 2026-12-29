import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { colors } from "@/theme";
import { Spark } from "@/components/spark";

type Project = {
  title: string;
  status: "in progress" | "done";
  date?: string;
  tasks?: string[];
};

const projects: Project[] = [
  {
    title: "Website\nRedesign",
    status: "in progress",
    date: "27.02",
    tasks: ["create wireframes", "develop UI components", "prepare design files"],
  },
  {
    title: "Mobile App\nDevelopment",
    status: "in progress",
    date: "12.03",
    tasks: ["create wireframes", "develop UI components", "..."],
  },
  {
    title: "AI-powered\nChatbot",
    status: "in progress",
    date: "12.03",
  },
  {
    title: "E-commerce\nPlatform",
    status: "done",
  },
];

export default function Home() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 40 }}>
      <Text style={styles.heading}>Manage{"\n"}projects</Text>

      <View style={styles.gridWrap}>
        <View style={styles.grid}>
          {projects.map((p) => (
            <View key={p.title} style={styles.card}>
              <Text style={styles.cardTitle}>{p.title}</Text>

              <View style={styles.pill}>
                <Text style={styles.pillText}>{p.status}</Text>
              </View>
              {p.date && (
                <View style={styles.pill}>
                  <Text style={styles.pillText}>{p.date}</Text>
                </View>
              )}

              {p.tasks && (
                <View style={styles.taskList}>
                  {p.tasks.map((t) => (
                    <View key={t} style={styles.taskRow}>
                      <Text style={styles.bullet}>{"\u2022"}</Text>
                      <Text style={styles.taskText}>{t}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>

        <View pointerEvents="none" style={styles.sparkWrap}>
          <Spark size={110} />
        </View>
      </View>

      <Pressable style={styles.addButton}>
        <Text style={styles.addButtonText}>add new project</Text>
      </Pressable>

      <View style={styles.eventCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eventTitle}>DesignConf{"\n"}2025</Text>
          <View style={styles.eventPill}>
            <Text style={styles.pillText}>for designers</Text>
          </View>
        </View>
        <View style={{ alignItems: "flex-end", gap: 8 }}>
          <Text style={styles.eventDate}>28.03</Text>
          <View style={styles.warnBadge}>
            <Text style={styles.warnIcon}>{"\u26A0"}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  heading: {
    color: colors.black,
    fontSize: 56,
    fontWeight: "900",
    marginBottom: 12,
    lineHeight: 54,
    letterSpacing: -2,
  },
  gridWrap: { position: "relative" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 16 },
  sparkWrap: {
    position: "absolute",
    top: "48%",
    left: "50%",
    transform: [{ translateX: -55 }, { translateY: -55 }],
  },
  card: {
    width: "47%",
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    minHeight: 150,
  },
  cardTitle: { color: colors.text, fontSize: 17, fontWeight: "700", marginBottom: 10, lineHeight: 21 },
  pill: {
    backgroundColor: colors.pill,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  pillText: { color: colors.text, fontSize: 13, fontWeight: "600" },
  taskList: { gap: 5, marginTop: 2 },
  taskRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  bullet: { color: colors.textMuted, fontSize: 13, lineHeight: 17 },
  taskText: { color: colors.textMuted, fontSize: 13, flex: 1, lineHeight: 17 },
  addButton: {
    backgroundColor: colors.black,
    borderRadius: 30,
    paddingVertical: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  addButtonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  eventCard: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 18,
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  eventTitle: { color: colors.text, fontSize: 22, fontWeight: "800", marginBottom: 8, lineHeight: 24 },
  eventPill: {
    backgroundColor: colors.pill,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    alignSelf: "flex-start",
  },
  eventDate: { color: colors.black, fontSize: 46, fontWeight: "900", letterSpacing: -2 },
  warnBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  warnIcon: { fontSize: 14 },
});
