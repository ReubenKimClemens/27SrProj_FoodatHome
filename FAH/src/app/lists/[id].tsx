import { Feather } from "@expo/vector-icons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState, type ComponentProps } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors, Fonts, Typography } from "@/constants/theme";



type Item = { id: string; name: string; bought: boolean };

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/lists");
}

function todayName() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }); 
}

type MenuItemProps = {
  icon: ComponentProps<typeof Feather>["name"];
  label: string;
  onPress: () => void;
  danger?: boolean;
};

function MenuItem({ icon, label, onPress, danger }: MenuItemProps) {
  const color = danger ? Colors.textDanger : Colors.textPrimary;
  return (
    <Pressable accessibilityRole="menuitem" onPress={onPress} style={styles.menuItem}>
      <Feather name={icon} size={16} color={color} />
      <Text style={[styles.menuText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export default function ListDetail() {

  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();

 
  const [title, setTitle] = useState(name || todayName());
  const [items, setItems] = useState<Item[]>([]);

  const [text, setText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState("");

  function submitItem() {
    const itemName = text.trim();
    if (!itemName) return;
    // TODO(supabase): insert into shopping_list_items
    setItems((prev) => [...prev, { id: `${Date.now()}-${prev.length}`, name: itemName, bought: false }]);
    setText("");
  }

  function toggleItem(itemId: string) {
    // TODO(supabase): update is_checked
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, bought: !i.bought } : i)));
  }

  function closeMenuThen(action: () => void) {
    setMenuOpen(false);
    action();
  }

  function startRename() {
    setDraftName(title);
    setRenaming(true);
  }

  function saveRename() {
    const next = draftName.trim();

    if (next) setTitle(next);
    setRenaming(false);
  }

  function shopAgain() {

    setItems((prev) => prev.map((i) => ({ ...i, bought: false })));
  }

  function doneShopping() {
    // TODO(supabase): set is_checked = true on every item, then go back
    setItems((prev) => prev.map((i) => ({ ...i, bought: true })));
    goBack();
  }

  function removeList() {

    router.replace("/lists");
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} hitSlop={8}>
          <Feather name="chevron-left" size={26} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="List options"
          onPress={() => setMenuOpen(true)}
          hitSlop={8}
        >
          <Feather name="more-horizontal" size={26} color={Colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.inputWrap}>
        <Feather name="plus" size={18} color={Colors.brandText} />
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={submitItem}
          submitBehavior="submit"
          returnKeyType="done"
          placeholder="Add an item or paste a recipe link"
          placeholderTextColor={Colors.textSecondary}
          style={styles.input}
        />
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          {/* Swap this icon for the grocery-bag illustration from Figma */}
          <Feather name="shopping-bag" size={72} color={Colors.textSecondary} />
          <Text style={styles.emptyText}>
            Nothing on the list yet. Add something, or paste a recipe link above
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.items} keyboardShouldPersistTaps="handled">
          {items.map((it) => (
            <Pressable
              key={it.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: it.bought }}
              onPress={() => toggleItem(it.id)}
              style={styles.itemRow}
            >
              <View style={[styles.checkbox, it.bought && styles.checkboxOn]}>
                {it.bought ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
              </View>
              <Text style={[styles.itemText, it.bought && styles.itemBought]}>{it.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}


      <Modal transparent visible={menuOpen} animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)}>
          <View style={styles.menu}>
            <MenuItem icon="edit-2" label="Rename list" onPress={() => closeMenuThen(startRename)} />
            {/* TODO(supabase): sharing with the household */}
            <MenuItem icon="users" label="Share with household" onPress={() => setMenuOpen(false)} />
            <MenuItem icon="rotate-ccw" label="Shop this list again" onPress={() => closeMenuThen(shopAgain)} />
            <View style={styles.menuDivider} />
            <MenuItem icon="check" label="Done shopping" onPress={() => closeMenuThen(doneShopping)} />
            <MenuItem icon="trash-2" label="Delete list" danger onPress={() => closeMenuThen(removeList)} />
          </View>
        </Pressable>
      </Modal>


      <Modal transparent visible={renaming} animationType="fade" onRequestClose={() => setRenaming(false)}>
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Rename list</Text>
            <TextInput
              value={draftName}
              onChangeText={setDraftName}
              onSubmitEditing={saveRename}
              autoFocus
              selectTextOnFocus
              returnKeyType="done"
              placeholder="List name"
              placeholderTextColor={Colors.textSecondary}
              style={styles.dialogInput}
            />
            <View style={styles.dialogButtons}>
              <Pressable accessibilityRole="button" onPress={() => setRenaming(false)} hitSlop={8}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={saveRename} hitSlop={8}>
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    gap: 12,
  },
  title: {
    flex: 1,
    textAlign: "center",
    ...Typography.bodyMdBold,
    fontFamily: Fonts.nunitoBold,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    paddingHorizontal: 14,
    backgroundColor: Colors.bgPageSecondary,
    borderRadius: 999,
  },
  input: { flex: 1, paddingVertical: 12, ...Typography.bodyMd, color: Colors.textPrimary },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 48 },
  emptyText: { ...Typography.bodySm, color: Colors.textSecondary, textAlign: "center" },
  items: { paddingHorizontal: 16, paddingVertical: 16, gap: 4 },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.brandButton,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: Colors.brandButton },
  itemText: { ...Typography.bodyMd, color: Colors.textPrimary },
  itemBought: { textDecorationLine: "line-through", color: Colors.textSecondary },
  backdrop: { flex: 1, alignItems: "flex-end", paddingTop: 96, paddingRight: 16 },
  menu: {
    backgroundColor: Colors.bgPageSecondary,
    borderRadius: 12,
    paddingVertical: 6,
    minWidth: 220,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  menuText: { ...Typography.bodyMd },
  menuDivider: { height: 1, backgroundColor: Colors.borderSecondary, marginVertical: 4 },
  dialogBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    paddingHorizontal: 32,
  },
  dialog: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: Colors.bgPageSecondary,
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  dialogTitle: { ...Typography.bodyMdBold, fontFamily: Fonts.nunitoBold, fontSize: 18, color: Colors.textPrimary },
  dialogInput: {
    ...Typography.bodyMd,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.borderSecondary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dialogButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 24 },
  cancelText: { ...Typography.bodyMdBold, color: Colors.textSecondary },
  saveText: { ...Typography.bodyMdBold, color: Colors.brandText },
});