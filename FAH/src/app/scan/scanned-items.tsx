import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { InputField } from "@/components/InputField";
import { ItemModal } from "@/components/ItemModal";
import PillButton from "@/components/PillButton";
import { Colors, Fonts, Shadows } from "@/constants/theme";
import { defaultStorage, getCategoryColor, getCategoryIcon } from "@/lib/categories";
import { parseDateString, toDateString } from "@/lib/dates";
import { setReceiptDraft, useReceiptDraft } from "@/lib/receiptDraft";
import type { ReceiptItem } from "@/lib/receiptParser";
import { useReceiptItemEditor } from "@/lib/useReceiptItemEditor";

const money = (n: number) => `$${n.toFixed(2)}`;

// A scan with no readable date counts as today, which is also what gets saved
function shortDate(value: string) {
  const date = parseDateString(value) ?? new Date();
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function dateError(value: string) {
  const date = parseDateString(value);
  if (!date) return "Enter a date like 2026-11-24.";
  if (date > new Date()) return "The date can't be in the future.";
  return "";
}

function ItemCard({ item, onPress }: { item: ReceiptItem; onPress: () => void }) {
  const color = getCategoryColor(item.category);
  const amount = item.unit ? `${item.quantity} ${item.unit}` : `Qty ${item.quantity}`;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityHint="Edit or remove this item"
    >
      <View style={[styles.iconCircle, { backgroundColor: color.light }]}>
        <MaterialCommunityIcons name={getCategoryIcon(item.category)} size={22} color={color.dark} />
      </View>
      <View style={styles.cardText}>
        <Text style={styles.itemName} numberOfLines={1}>
          {item.itemName}
        </Text>
        <Text style={styles.itemMeta} numberOfLines={1}>
          {defaultStorage(item.category)} · {amount}
        </Text>
      </View>
      <Text style={styles.itemPrice}>{money(item.price * item.quantity)}</Text>
      <Image source={require("@/assets/icons/review_chevron_right.svg")} style={styles.chevron} />
    </Pressable>
  );
}

// Small sheet for fixing the store name and date the scan read
function StoreModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const draft = useReceiptDraft();
  const [storeName, setStoreName] = useState(draft.storeName);
  const [date, setDate] = useState(draft.date || toDateString(new Date()));
  const [showError, setShowError] = useState(false);
  const error = dateError(date.trim());

  function save() {
    if (error) {
      setShowError(true);
      return;
    }
    setReceiptDraft({ storeName: storeName.trim(), date: date.trim() });
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Store details</Text>
          <InputField label="Store" value={storeName} onChangeText={setStoreName} placeholder="Store name" />
          <InputField
            label="Date"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            error={showError ? error : undefined}
          />
          <PillButton label="Save" onPress={save} />
          <PillButton label="Cancel" variant="secondary" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

export default function ReviewReceiptScreen() {
  const editor = useReceiptItemEditor();
  const { draft, saving, saveError } = editor;
  const [editingStore, setEditingStore] = useState(false);

  const count = draft.items.length;
  const itemsTotal = draft.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = draft.total ?? itemsTotal;

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" hitSlop={8}>
          <Image source={require("@/assets/icons/review_back.svg")} style={styles.headerIcon} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          Review receipt
        </Text>
        {/* Same width as the back button so the title stays centered */}
        <View style={styles.headerIcon} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.details}>
          <View style={styles.detailsRow}>
            <Text style={styles.storeName} numberOfLines={1}>
              {draft.storeName || "Unknown store"}
            </Text>
            <Pressable onPress={() => setEditingStore(true)} accessibilityRole="button" hitSlop={8}>
              <Text style={styles.editLink}>Edit</Text>
            </Pressable>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.meta}>
              {shortDate(draft.date)} · {count} {count === 1 ? "item" : "items"}
            </Text>
            <Text style={styles.total}>
              <Text style={styles.meta}>Total: </Text>
              {money(total)}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {count === 0 ? <Text style={styles.empty}>No items yet. Add the first one below.</Text> : null}
        {draft.items.map((item) => (
          <ItemCard key={item.id} item={item} onPress={() => editor.openEdit(item)} />
        ))}

        <Pressable onPress={editor.openAdd} style={styles.addLink} accessibilityRole="button">
          <Image source={require("@/assets/icons/review_plus.svg")} style={styles.plus} tintColor={Colors.brandText} />
          <Text style={styles.addText}>Add a missed item</Text>
        </Pressable>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={styles.sheet}>
        {saveError ? <Text style={styles.error}>{saveError}</Text> : null}
        <PillButton
          label={saving ? "Adding…" : `Add ${count} ${count === 1 ? "item" : "items"}`}
          onPress={editor.confirm}
          disabled={saving || count === 0}
          style={styles.addButton}
        />
        <Pressable onPress={() => router.back()} disabled={saving} style={styles.rescan} accessibilityRole="button">
          <Text style={styles.rescanText}>Rescan</Text>
        </Pressable>
      </SafeAreaView>

      <ItemModal {...editor.modal} />
      {/* Remounts each time so the fields start from the current draft */}
      {editingStore ? <StoreModal visible onClose={() => setEditingStore(false)} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgPage,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerIcon: {
    width: 36,
    height: 36,
  },
  title: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 24,
    lineHeight: 32,
    color: Colors.textPrimary,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 12,
  },
  details: {
    gap: 4,
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  storeName: {
    flex: 1,
    fontFamily: Fonts.nunitoBold,
    fontSize: 18,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  editLink: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.buttonPrimary,
  },
  meta: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  total: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 18,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderDefault,
  },
  empty: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textMuted,
    textAlign: "center",
    paddingVertical: 16,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.tabPlus,
  },
  pressed: {
    opacity: 0.8,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  itemMeta: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  itemPrice: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textPrimary,
  },
  chevron: {
    width: 24,
    height: 24,
  },
  addLink: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    minHeight: 44,
  },
  plus: {
    width: 16,
    height: 16,
  },
  addText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 22,
    color: Colors.brandText,
  },
  sheet: {
    backgroundColor: Colors.bgPage,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    boxShadow: "4px 0px 40px -2px rgba(0, 0, 0, 0.1)",
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 4,
  },
  addButton: {
    height: 48,
  },
  rescan: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  rescanText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 17,
    lineHeight: 22,
    color: Colors.iconBrand,
  },
  error: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.errorText,
    textAlign: "center",
    paddingBottom: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.scrim,
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: Colors.bgPageSecondary,
    borderRadius: 24,
    padding: 20,
    gap: 12,
  },
  modalTitle: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 20,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
});
