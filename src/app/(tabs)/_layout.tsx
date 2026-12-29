import { Tabs, router } from "expo-router";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { SymbolView } from "expo-symbols";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useProfile } from "@/store/profile";

const INK = "#292929";
const MUTED = "#c0c1c7";
const ITEMS = [
  { name: "dashboard", label: "Início", icon: "house.fill", android: "home" },
  { name: "projects", label: "Projetos", icon: "square.grid.2x2.fill", android: "dashboard" },
  { name: "agenda", label: "Agenda", icon: "calendar", android: "calendar_month" },
  { name: "profile", label: "Ajustes", icon: "person.crop.circle.fill", android: "account_circle" },
] as const;

type TabItemProps = {
  item: (typeof ITEMS)[number];
  focused: boolean;
  onPress: () => void;
  photoUri: string | null;
};

function TabItem({ item, focused, onPress, photoUri }: TabItemProps) {
  const scale = useSharedValue(focused ? 1.06 : 1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  // Reanimated shared values are intentionally mutable inside input handlers.
  // eslint-disable-next-line react-hooks/immutability
  const pressIn = () => { scale.value = withSpring(0.9, { damping: 14, stiffness: 240 }); };
  // eslint-disable-next-line react-hooks/immutability
  const pressOut = () => { scale.value = withSpring(focused ? 1.06 : 1, { damping: 13, stiffness: 190 }); };

  return (
    <Pressable
      key={item.name}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={item.label}
      onPress={onPress}
      onPressIn={pressIn}
      onPressOut={pressOut}
      style={s.navItem}
    >
      <Animated.View style={[s.iconWrap, animatedStyle]}>
        {item.name === "profile" && photoUri ? (
          <Image source={{ uri: photoUri }} style={[s.tabAvatar, focused && s.tabAvatarActive]} />
        ) : (
          <SymbolView
            name={{ ios: item.icon, android: item.android, web: item.android }}
            tintColor={focused ? INK : MUTED}
            size={20}
          />
        )}
      </Animated.View>
      {focused && <View style={s.activeDot} />}
    </Pressable>
  );
}

function FloatingNavigation({ state, navigateToTab }: {
  state: { routes: { name: string; key: string }[]; index: number };
  navigateToTab: (routeKey: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const { photoUri } = useProfile();
  const plusScale = useSharedValue(1);
  const plusStyle = useAnimatedStyle(() => ({ transform: [{ scale: plusScale.value }] }));
  // Reanimated shared values are intentionally mutable inside input handlers.
  // eslint-disable-next-line react-hooks/immutability
  const plusPressIn = () => { plusScale.value = withSpring(0.9, { damping: 13, stiffness: 240 }); };
  // eslint-disable-next-line react-hooks/immutability
  const plusPressOut = () => { plusScale.value = withSpring(1, { damping: 12, stiffness: 190 }); };

  return (
    <View pointerEvents="box-none" style={[s.navPosition, { bottom: Math.max(insets.bottom, 11) }]}>
      <View style={s.navBar}>
        {ITEMS.slice(0, 2).map((item) => {
          const route = state.routes.find((candidate) => candidate.name === item.name);
          if (!route) return null;
          return <TabItem key={item.name} item={item} focused={state.routes[state.index]?.name === item.name} photoUri={photoUri} onPress={() => navigateToTab(route.key)} />;
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Criar tarefa"
          onPress={() => router.push("/new-task")}
          onPressIn={plusPressIn}
          onPressOut={plusPressOut}
          style={s.plusOuter}
        >
          <Animated.View style={[s.plusButton, plusStyle]}>
            <SymbolView name={{ ios: "plus", android: "add", web: "add" }} tintColor="#fff" size={22} />
          </Animated.View>
        </Pressable>
        {ITEMS.slice(2).map((item) => {
          const route = state.routes.find((candidate) => candidate.name === item.name);
          if (!route) return null;
          return <TabItem key={item.name} item={item} focused={state.routes[state.index]?.name === item.name} photoUri={photoUri} onPress={() => navigateToTab(route.key)} />;
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return <Tabs tabBar={(props) => <FloatingNavigation {...props} />} screenOptions={{ headerShown: false, tabBarHideOnKeyboard: true }}>
    <Tabs.Screen name="dashboard" options={{ title: "Início" }} />
    <Tabs.Screen name="projects" options={{ title: "Projetos" }} />
    <Tabs.Screen name="agenda" options={{ title: "Agenda" }} />
    <Tabs.Screen name="profile" options={{ title: "Ajustes" }} />
  </Tabs>;
}

const s = StyleSheet.create({
  navPosition: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  navBar: { width: "92%", maxWidth: 410, height: 66, borderRadius: 34, backgroundColor: "rgba(255,255,255,0.96)", borderWidth: 1, borderColor: "#e8e9ed", flexDirection: "row", alignItems: "center", justifyContent: "space-around", paddingHorizontal: 7, shadowColor: "#42444b", shadowOpacity: 0.14, shadowRadius: 18, shadowOffset: { width: 0, height: 5 }, elevation: 8 },
  navItem: { width: "20%", height: 53, alignItems: "center", justifyContent: "center", gap: 4 },
  iconWrap: { width: 28, height: 28, alignItems: "center", justifyContent: "center" },
  tabAvatar: { width: 25, height: 25, borderRadius: 13, borderWidth: 1.5, borderColor: "#d5d6dc" },
  tabAvatarActive: { borderColor: INK },
  activeDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: INK },
  plusOuter: { width: "20%", height: 58, alignItems: "center", justifyContent: "center" },
  plusButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: INK, borderWidth: 3, borderColor: "#aebdc3", alignItems: "center", justifyContent: "center" },
});
