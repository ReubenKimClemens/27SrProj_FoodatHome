import { Feather, MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { router, Stack, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors, Fonts, Typography } from "@/constants/theme";
import { errorMessage, getShoppingLists, type ShoppingListSummary } from "@/lib/foodData";

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}


function openList(list?: ShoppingListSummary) {
  router.push({
    pathname: "/lists/[id]",
    params: list ? { id: list.id, name: list.name } : { id: "new" },
  });
}

function ListRows({
  lists,
  onTogglePin,
}: {
  lists: ShoppingListSummary[];
  onTogglePin: (id: string) => void;
}) {
  return (
    <View style={styles.card}>
      {lists.map((list, index) => (
        <Pressable
          key={list.id}
          accessibilityRole="button"
          accessibilityLabel={`Open ${list.name}`}
          onPress={() => openList(list)}
          onLongPress={() => onTogglePin(list.id)}
          style={({ pressed }) => [styles.row, index > 0 && styles.rowDivider, pressed && styles.pressed]}
        >
          <View>
            <Text style={styles.rowTitle}>{list.name}</Text>
            <Text style={styles.rowSub}>
              {list.total} {list.total === 1 ? "item" : "items"}
            </Text>
          </View>
          <Feather name="chevron-right" size={20} color={Colors.textPrimary} />
        </Pressable>
      ))}
    </View>
  );
}

export default function AllLists() {
  const [lists, setLists] = useState<ShoppingListSummary[]>([]);
  const [error, setError] = useState("");
  const [sortAZ, setSortAZ] = useState(false);
  // Needs supabase implementation
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      getShoppingLists()
        .then((data) => {
          setLists(data);
          setError("");
        })
        .catch((e) => setError(errorMessage(e)));
    }, []),
  );

  function togglePin(id: string) {
    setPinnedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  const sorted = sortAZ ? [...lists].sort((a, b) => a.name.localeCompare(b.name)) : lists;
  const pinned = sorted.filter((l) => pinnedIds.includes(l.id));
  const others = sorted.filter((l) => !pinnedIds.includes(l.id));

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} hitSlop={8}>
          <Feather name="chevron-left" size={26} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          Shopping Lists
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={sortAZ ? "Sort by newest" : "Sort A to Z"}
          onPress={() => setSortAZ((v) => !v)}
          hitSlop={8}
        >
          <MaterialIcons name="swap-vert" size={26} color={Colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        {pinned.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="pin-outline" size={16} color={Colors.textPrimary} />
              <Text style={styles.sectionTitle}>Pinned</Text>
            </View>
            <ListRows lists={pinned} onTogglePin={togglePin} />
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lists</Text>
          {others.length > 0 ? (
            <ListRows lists={others} onTogglePin={togglePin} />
          ) : (
            <Text style={styles.hint}>
              {lists.length > 0 ? "All your lists are pinned." : "No lists yet. Tap New list to start one."}
            </Text>
          )}
        </View>
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Create a new list"
        onPress={() => openList()}
        style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
      >
        <Feather name="list" size={18} color="#FFFFFF" />
        <Text style={styles.fabText}>New list</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bgPagePrimary },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { ...Typography.bodyMdBold, fontFamily: Fonts.nunitoBold, fontSize: 18, color: Colors.textPrimary },
  content: { paddingHorizontal: 16, paddingBottom: 120, gap: 24 },
  section: { gap: 8 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  sectionTitle: { ...Typography.bodyMdBold, color: Colors.textPrimary },
  card: { backgroundColor: Colors.bgPageSecondary, borderRadius: 16, paddingHorizontal: 16 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  rowDivider: { borderTopWidth: 1, borderTopColor: Colors.borderSecondary },
  rowTitle: { ...Typography.bodyMdBold, color: Colors.textPrimary },
  rowSub: { ...Typography.bodySm, color: Colors.textSecondary },
  hint: { ...Typography.bodySm, color: Colors.textSecondary },
  error: { ...Typography.bodySm, color: Colors.textDanger },
  pressed: { opacity: 0.6 },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.brandButton,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
  },
  fabText: { ...Typography.bodyMdBold, color: "#FFFFFF" },
});