import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProjects } from "@/store/projects";
import Animated, { FadeInUp, LinearTransition } from "react-native-reanimated";

const C = { bg: "#f2f3f8", white: "#fff", ink: "#292929", muted: "#96979e", line: "#e6e7ec", green: "#648b76" };
const dateOnly = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const TODAY = dateOnly(new Date());
const parseDateKey = (value?: string) => {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return undefined;
  const parsed = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return dateKey(parsed) === value ? parsed : undefined;
};
const getWeekOffset = (date: Date) => {
  const currentMonday = dateOnly(TODAY);
  currentMonday.setDate(currentMonday.getDate() - ((currentMonday.getDay() + 6) % 7));
  const requestedMonday = dateOnly(date);
  requestedMonday.setDate(requestedMonday.getDate() - ((requestedMonday.getDay() + 6) % 7));
  return Math.round((requestedMonday.getTime() - currentMonday.getTime()) / (7 * 86400000));
};

type TaskCardProps = { title: string; project: string; done: boolean; onToggle: () => void; onOpen: () => void };
function TaskCard({ title, project, done, onToggle, onOpen }: TaskCardProps) {
  return <View style={s.itemCard}>
    <View style={s.itemTop}>
      <Pressable style={s.itemTitleTap} onPress={onOpen}><Text style={[s.itemTitle, done && s.completedTitle]}>{title}</Text></Pressable>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={`Marcar ${title} como ${done ? "não concluída" : "concluída"}`} style={[s.checkbox, done && s.checkboxDone]} onPress={onToggle}>{done && <SymbolView name={{ ios: "checkmark", android: "check", web: "check" }} tintColor="#fff" size={13} />}</Pressable>
    </View>
    <View style={s.itemBottom}><Text style={s.projectLabel}>{project}</Text><Text style={[s.status, done && s.statusDone]}>{done ? "Concluída" : "Não concluída"}</Text></View>
  </View>;
}

type ScheduledCardProps = { title: string; details?: string; project: string; done: boolean; onToggle: () => void; onOpen: () => void };
function ScheduledCard({ title, details, project, done, onToggle, onOpen }: ScheduledCardProps) {
  return <View style={[s.itemCard, s.scheduledCard]}>
    <View style={s.itemTop}>
      <Pressable style={s.itemTitleTap} onPress={onOpen}><Text style={[s.itemTitle, done && s.completedTitle]}>{title}</Text></Pressable>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={`Marcar ${title} como ${done ? "não concluída" : "concluída"}`} style={[s.checkbox, done && s.checkboxDone]} onPress={onToggle}>{done && <SymbolView name={{ ios: "checkmark", android: "check", web: "check" }} tintColor="#fff" size={13} />}</Pressable>
    </View>
    {details ? <Text style={s.details} numberOfLines={2}>{details}</Text> : null}
    <View style={s.itemBottom}><Text style={s.projectLabel}>{project}</Text><Text style={[s.status, done && s.statusDone]}>{done ? "Concluída" : "Não concluída"}</Text></View>
  </View>;
}

export default function AgendaRoute() {
  const { date: requestedDate } = useLocalSearchParams<{ date?: string }>();
  const initialDate = parseDateKey(requestedDate) ?? TODAY;
  return <AgendaScreen key={requestedDate ?? "today"} initialDate={initialDate} />;
}

function AgendaScreen({ initialDate }: { initialDate: Date }) {
  const { projects, toggleTask, toggleAgendaItem } = useProjects();
  const [weekOffset, setWeekOffset] = useState(() => getWeekOffset(initialDate));
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const monday = useMemo(() => {
    const date = dateOnly(TODAY);
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + weekOffset * 7);
    return date;
  }, [weekOffset]);
  const week = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  }), [monday]);
  const selectedKey = dateKey(selectedDate);
  const tasks = projects.flatMap((project) => project.tasks
    .filter((task) => task.dueDate === selectedKey)
    .map((task) => ({ kind: "task" as const, ...task, projectId: project.id, projectTitle: project.title.replace("\n", " ") })));
  const scheduled = projects.flatMap((project) => (project.agendaItems ?? [])
    .filter((item) => item.date === selectedKey)
    .map((item) => ({ kind: "scheduled" as const, ...item, projectId: project.id, projectTitle: project.title.replace("\n", " ") })));
  const entries = [...tasks, ...scheduled].sort((a, b) => {
    const aTime = a.kind === "scheduled" ? a.time : "23:59";
    const bTime = b.kind === "scheduled" ? b.time : "23:59";
    return aTime.localeCompare(bTime);
  });
  const goWeek = (offset: number) => {
    const nextOffset = weekOffset + offset;
    const date = dateOnly(TODAY);
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + nextOffset * 7);
    setWeekOffset(nextOffset);
    setSelectedDate(date);
  };
  const today = () => { setWeekOffset(0); setSelectedDate(TODAY); };
  const labelDate = selectedDate.toLocaleDateString("pt-BR", { month: "long", day: "numeric", year: "numeric" });

  return <SafeAreaView edges={["top"]} style={s.safeArea}>
    <ScrollView style={s.container} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <View style={s.header}>
        <View><Text style={s.eyebrow}>{labelDate}</Text><Text style={s.title}>Agenda</Text></View>
        <View style={s.headerActions}>
          <Pressable accessibilityLabel="Criar tarefa" style={s.smallAction} onPress={() => router.push("/new-task")}><SymbolView name={{ ios: "checkmark", android: "check", web: "check" }} tintColor={C.ink} size={15} /><Text style={s.smallActionText}>Tarefa</Text></Pressable>
          <Pressable accessibilityLabel="Criar item na agenda" style={s.addButton} onPress={() => router.push({ pathname: "/new-event", params: { date: selectedKey } })}><SymbolView name={{ ios: "calendar.badge.plus", android: "event_available", web: "event_available" }} tintColor="#fff" size={18} /></Pressable>
        </View>
      </View>

      <View style={s.weekCard}>
        <View style={s.weekControls}><Text style={s.weekHeading}>Esta semana</Text><View style={s.weekArrows}><Pressable accessibilityLabel="Semana anterior" style={s.arrowButton} onPress={() => goWeek(-1)}><SymbolView name={{ ios: "chevron.left", android: "chevron_left", web: "chevron_left" }} tintColor={C.ink} size={13} /></Pressable><Pressable accessibilityLabel="Próxima semana" style={s.arrowButton} onPress={() => goWeek(1)}><SymbolView name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }} tintColor={C.ink} size={13} /></Pressable></View></View>
        <View style={s.weekRow}>{week.map((date) => {
          const key = dateKey(date);
          const selected = key === selectedKey;
          const hasTask = projects.some((project) => project.tasks.some((task) => task.dueDate === key));
          const hasEvent = projects.some((project) => (project.agendaItems ?? []).some((item) => item.date === key));
          return <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setSelectedDate(date)} style={[s.day, selected && s.daySelected]}><Text style={[s.dayNumber, selected && s.dayNumberSelected]}>{String(date.getDate()).padStart(2, "0")}</Text><Text style={[s.dayName, selected && s.dayNameSelected]}>{date.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}</Text>{(hasEvent || hasTask) && <View style={[s.dayDot, selected && s.dotSelected]} />}</Pressable>;
        })}</View>
      </View>

      <View style={s.timelineHeader}><View><Text style={s.timelineTitle}>{selectedKey === dateKey(TODAY) ? "Hoje" : selectedDate.toLocaleDateString("pt-BR", { weekday: "long" })}</Text><Text style={s.timelineCaption}>{entries.length} {entries.length === 1 ? "item planejado" : "itens planejados"}</Text></View><Pressable style={s.todayButton} onPress={today}><Text style={s.todayText}>Hoje</Text></Pressable></View>

      {entries.length ? <View style={s.timeline}>{entries.map((entry, index) => {
        const eventEntry = entry.kind === "scheduled";
        const time = eventEntry ? entry.time : "Prazo";
        return <Animated.View key={`${entry.kind}-${entry.projectId}-${entry.id}`} entering={FadeInUp.springify().damping(19).delay(Math.min(index * 35, 175))} layout={LinearTransition.springify().damping(19)} style={s.timelineRow}>
          <View style={s.timeRail}><View style={[s.timelineNode, index === 0 && s.nodeActive]} /><View style={s.railLine} /><Text style={s.time}>{time}</Text></View>
          {eventEntry
            ? <ScheduledCard title={entry.title} details={entry.details} project={entry.projectTitle} done={entry.done} onOpen={() => router.push({ pathname: "/project/[id]", params: { id: entry.projectId } })} onToggle={() => toggleAgendaItem(entry.projectId, entry.id)} />
            : <TaskCard title={entry.label} project={entry.projectTitle} done={entry.done} onOpen={() => router.push({ pathname: "/project/[id]", params: { id: entry.projectId } })} onToggle={() => toggleTask(entry.projectId, entry.id)} />}
        </Animated.View>;
      })}</View> : <View style={s.empty}>
        <View style={s.emptyIcon}><SymbolView name={{ ios: "calendar", android: "calendar_month", web: "calendar_month" }} tintColor={C.ink} size={21} /></View>
        <Text style={s.emptyTitle}>Seu dia está livre</Text><Text style={s.emptyText}>Agende um compromisso ou crie uma tarefa com prazo para este dia.</Text>
        <View style={s.emptyActions}><Pressable style={s.emptyButton} onPress={() => router.push("/new-task")}><Text style={s.emptyButtonText}>Criar tarefa</Text></Pressable><Pressable style={s.emptySecondary} onPress={() => router.push({ pathname: "/new-event", params: { date: selectedKey } })}><Text style={s.emptySecondaryText}>Agendar item</Text></Pressable></View>
      </View>}
      <View style={{ height: 26 }} />
    </ScrollView>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg }, container: { flex: 1, backgroundColor: C.bg }, content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 104 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 15 }, eyebrow: { color: C.muted, fontSize: 10, textTransform: "capitalize" }, title: { color: C.ink, fontSize: 29, fontWeight: "700", marginTop: 4, letterSpacing: -0.7 }, headerActions: { flexDirection: "row", alignItems: "center", gap: 7 }, smallAction: { height: 38, paddingHorizontal: 10, borderRadius: 13, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, flexDirection: "row", alignItems: "center", gap: 6 }, smallActionText: { color: C.ink, fontSize: 10, fontWeight: "600" }, addButton: { width: 40, height: 40, borderRadius: 14, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" },
  weekCard: { backgroundColor: C.white, borderRadius: 21, paddingHorizontal: 13, paddingTop: 12, paddingBottom: 13, borderWidth: 1, borderColor: C.line }, weekControls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 11 }, weekHeading: { color: C.ink, fontSize: 12, fontWeight: "700" }, weekArrows: { flexDirection: "row", gap: 5 }, arrowButton: { width: 25, height: 25, borderRadius: 13, backgroundColor: "#f2f3f6", alignItems: "center", justifyContent: "center" }, weekRow: { flexDirection: "row", gap: 4 }, day: { flex: 1, minWidth: 0, height: 64, borderRadius: 17, alignItems: "center", justifyContent: "center", gap: 3 }, daySelected: { backgroundColor: C.ink }, dayNumber: { color: C.ink, fontSize: 12, fontWeight: "600" }, dayNumberSelected: { color: "#fff" }, dayName: { color: C.muted, fontSize: 8, textTransform: "capitalize" }, dayNameSelected: { color: "#dadadd" }, dayDot: { position: "absolute", bottom: 4, width: 3, height: 3, borderRadius: 2, backgroundColor: C.ink }, dotSelected: { backgroundColor: "#fff" },
  timelineHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 21, marginBottom: 11 }, timelineTitle: { color: C.ink, fontSize: 18, fontWeight: "700", textTransform: "capitalize" }, timelineCaption: { color: C.muted, fontSize: 9, marginTop: 3 }, todayButton: { backgroundColor: C.white, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: C.line }, todayText: { color: C.ink, fontSize: 9, fontWeight: "600" },
  timeline: { gap: 3 }, timelineRow: { flexDirection: "row", gap: 8, minHeight: 82 }, timeRail: { width: 45, alignItems: "center", position: "relative" }, timelineNode: { width: 11, height: 11, borderRadius: 6, borderWidth: 1.5, borderColor: "#6a6a70", backgroundColor: C.bg, marginTop: 7, zIndex: 1 }, nodeActive: { backgroundColor: C.ink, borderColor: "#a0a2a8", width: 13, height: 13 }, railLine: { position: "absolute", width: 1, top: 18, bottom: 1, backgroundColor: "#cacbd1" }, time: { color: C.muted, fontSize: 8, marginTop: 8, textAlign: "center" },
  itemCard: { flex: 1, alignSelf: "flex-start", minHeight: 72, backgroundColor: C.white, borderRadius: 17, padding: 11, borderWidth: 1, borderColor: C.line }, scheduledCard: { borderRadius: 19 }, itemTop: { flexDirection: "row", alignItems: "center", gap: 8 }, itemTitleTap: { flex: 1, minHeight: 26, justifyContent: "center" }, itemTitle: { color: C.ink, fontSize: 12, fontWeight: "700" }, completedTitle: { color: C.muted, textDecorationLine: "line-through" }, checkbox: { width: 25, height: 25, borderRadius: 8, borderWidth: 1.5, borderColor: "#c8c9d0", backgroundColor: "#f3f4f7", alignItems: "center", justifyContent: "center" }, checkboxDone: { backgroundColor: C.ink, borderColor: C.ink }, details: { color: C.muted, fontSize: 9, lineHeight: 13, marginTop: 4 }, itemBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 9 }, projectLabel: { color: C.muted, fontSize: 9, flex: 1 }, status: { color: C.muted, fontSize: 9, fontWeight: "600" }, statusDone: { color: C.green },
  empty: { alignItems: "center", padding: 20, backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.line }, emptyIcon: { width: 42, height: 42, borderRadius: 15, backgroundColor: "#eff0f4", alignItems: "center", justifyContent: "center" }, emptyTitle: { color: C.ink, fontSize: 12, fontWeight: "700", marginTop: 10 }, emptyText: { color: C.muted, fontSize: 9, textAlign: "center", lineHeight: 14, marginTop: 4 }, emptyActions: { flexDirection: "row", gap: 8, marginTop: 12 }, emptyButton: { backgroundColor: C.ink, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 9 }, emptyButtonText: { color: "#fff", fontSize: 9, fontWeight: "600" }, emptySecondary: { backgroundColor: "#f0f1f5", borderRadius: 11, paddingHorizontal: 13, paddingVertical: 9 }, emptySecondaryText: { color: C.ink, fontSize: 9, fontWeight: "600" },
});
