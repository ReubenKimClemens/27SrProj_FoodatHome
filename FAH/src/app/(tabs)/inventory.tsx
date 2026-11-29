import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Fragment, useCallback, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ChompSheet, { type ChompResult } from "@/components/ChompSheet";
import FilterChip from "@/components/FilterChip";
import InventoryRow from "@/components/InventoryRow";
import { ItemModal, type ItemFormData } from "@/components/ItemModal";
import PillButton from "@/components/PillButton";
import SortFilterSheet, { DEFAULT_FILTERS, type InventoryFilters, type SortBy } from "@/components/SortFilterSheet";
import UndoToast from "@/components/UndoToast";
import { Colors, Layout, Typography } from "@/constants/theme";
import { getCategoryIcon } from "@/lib/categories";
import { parseDateString, toDateString } from "@/lib/dates";
import {
  addInventoryItem,
  addToShoppingList,
  deleteInventoryItem,
  errorMessage,
  getInventory,
  updateInventoryItem,
} from "@/lib/foodData";
import { addedGroup, type InventoryItem } from "@/lib/inventory";

// How long Undo is offered before a chomp or removal is saved
const UNDO_MS = 4000;

type Toast = { title: string; subtitle?: string; onUndo: () => void };

// A change already shown on screen that gets saved once its Undo window ends
type PendingSave = { originals: InventoryItem[]; save: () => Promise<unknown> };

// Stand-in id for an item that's still saving
function makeTempId(): string {
  return `temp-${Date.now()}`;
}

function dateInputToIso(value: string): string | null {
  return parseDateString(value)?.toISOString() ?? null;
}

function fieldsFromForm(data: ItemFormData) {
  return {
    itemName: data.itemName,
    quantity: data.quantity,
    unit: data.unit,
    category: data.category,
    price: data.price,
    note: data.note,
  };
}

function compareItems(sortBy: SortBy) {
  return (a: InventoryItem, b: InventoryItem): number => {
    switch (sortBy) {
      case "Expiring soon":
        // Items with no date go last
        if (a.expiresOn !== b.expiresOn) {
          if (!a.expiresOn) return 1;
          if (!b.expiresOn) return -1;
          return a.expiresOn < b.expiresOn ? -1 : 1;
        }
        return a.itemName.localeCompare(b.itemName);
      case "Newest added":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case "Oldest added":
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case "Name A-Z":
        return a.itemName.localeCompare(b.itemName);
    }
  };
}

// The date sorts get "Added today / this week / ..." headings, the others are one list
function toSections(items: InventoryItem[], sortBy: SortBy): { title: string | null; items: InventoryItem[] }[] {
  if (sortBy !== "Newest added" && sortBy !== "Oldest added") return [{ title: null, items }];
  const sections: { title: string; items: InventoryItem[] }[] = [];
  for (const item of items) {
    const title = addedGroup(item.createdAt);
    const last = sections[sections.length - 1];
    if (last?.title === title) last.items.push(item);
    else sections.push({ title, items: [item] });
  }
  return sections;
}

export default function InventoryScreen() {
  const [allItems, setAllItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<InventoryFilters>(DEFAULT_FILTERS);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [chompingItem, setChompingItem] = useState<InventoryItem | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSave = useRef<PendingSave | null>(null);
  const lastSave = useRef<Promise<unknown>>(Promise.resolve());
  // "Add item" in the quick actions menu opens this screen with ?add=1
  const { add } = useLocalSearchParams<{ add?: string }>();
  const showAddModal = addModalOpen || add === "1";

  function closeAddModal() {
    setAddModalOpen(false);
    if (add) router.setParams({ add: undefined });
  }

  const query = searchQuery.trim().toLowerCase();
  const visibleItems = allItems
    .filter((item) => !query || item.itemName.toLowerCase().includes(query) || item.category.toLowerCase().includes(query))
    .filter((item) => filters.locations.length === 0 || filters.locations.includes(item.storage ?? "Other"))
    .filter((item) => filters.categories.length === 0 || filters.categories.includes(item.category))
    .sort(compareItems(filters.sortBy));
  const sections = toSections(visibleItems, filters.sortBy);
  const filterCount = filters.locations.length + filters.categories.length;
  const filtersChanged = filterCount > 0 || filters.sortBy !== DEFAULT_FILTERS.sortBy;

  // Put items back on screen after an Undo or a failed save
  function restore(originals: InventoryItem[]) {
    const ids = new Set(originals.map((item) => item.id));
    setAllItems((current) => [...current.filter((item) => !ids.has(item.id)), ...originals]);
  }

  function commitPendingSave() {
    const pending = pendingSave.current;
    if (!pending) return;
    pendingSave.current = null;
    lastSave.current = pending.save().catch((e) => {
      restore(pending.originals);
      setError(errorMessage(e));
    });
  }

  function hideToast() {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(null);
  }

  // Saves whatever the previous toast was holding, then shows the new one
  function showToast(next: Toast, pending: PendingSave | null = null) {
    commitPendingSave();
    pendingSave.current = pending;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(next);
    toastTimer.current = setTimeout(() => {
      setToast(null);
      commitPendingSave();
    }, UNDO_MS);
  }

  // Shows the change right away and only saves it if Undo isn't tapped
  function changeWithUndo(
    originals: InventoryItem[],
    apply: (items: InventoryItem[]) => InventoryItem[],
    save: () => Promise<unknown>,
    message: { title: string; subtitle?: string },
  ) {
    setAllItems(apply);
    setError("");
    showToast(
      {
        ...message,
        onUndo: () => {
          pendingSave.current = null;
          restore(originals);
          hideToast();
        },
      },
      { originals, save },
    );
  }

  // Reload every time the tab opens so items saved from Scan show up.
  // Leaving the tab saves anything still waiting on Undo.
  useFocusEffect(
    useCallback(() => {
      lastSave.current
        .then(() => getInventory())
        .then((items) => {
          setAllItems(items);
          setError("");
        })
        .catch((e) => setError(errorMessage(e)))
        .finally(() => setLoading(false));
      return () => {
        hideToast();
        commitPendingSave();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  // Show the change right away, put it back if the save fails
  async function saveOrUndo(nextItems: InventoryItem[], save: () => Promise<void>) {
    const before = allItems;
    setAllItems(nextItems);
    setError("");
    try {
      await save();
    } catch (e) {
      setAllItems(before);
      setError(errorMessage(e));
    }
  }

  function handleDelete(itemId: string) {
    saveOrUndo(
      allItems.filter((item) => item.id !== itemId),
      () => deleteInventoryItem(itemId),
    );
  }

  function handleChomp(item: InventoryItem, { fraction, addToShoppingList: addToList }: ChompResult) {
    const left = Number((item.quantity * (1 - fraction)).toFixed(2));
    const usedValue = item.price * item.quantity * fraction;
    const updated = { ...item, quantity: left };
    changeWithUndo(
      [item],
      (items) => (left > 0 ? items.map((i) => (i.id === item.id ? updated : i)) : items.filter((i) => i.id !== item.id)),
      async () => {
        await (left > 0 ? updateInventoryItem(updated) : deleteInventoryItem(item.id));
        // The chomp is saved by now, so a list problem only shows an error
        if (addToList) await addToShoppingList(item.itemName).catch((e) => setError(errorMessage(e)));
      },
      {
        title: `Chomp chomp ${item.itemName}`,
        subtitle: usedValue > 0 ? `+$${usedValue.toFixed(2)} of food used.` : undefined,
      },
    );
  }

  function handleSpoiled(item: InventoryItem) {
    changeWithUndo(
      [item],
      (items) => items.filter((i) => i.id !== item.id),
      () => deleteInventoryItem(item.id),
      { title: `${item.itemName} marked as spoiled` },
    );
  }

  function handleDeleteSelected() {
    const ids = new Set(selectedIds);
    const removed = allItems.filter((item) => ids.has(item.id));
    changeWithUndo(
      removed,
      (items) => items.filter((item) => !ids.has(item.id)),
      () => Promise.all(removed.map((item) => deleteInventoryItem(item.id))),
      { title: removed.length === 1 ? "Deleted 1 item" : `Deleted ${removed.length} items` },
    );
    setSelecting(false);
    setSelectedIds([]);
  }

  function toggleSelecting() {
    setSelecting(!selecting);
    setSelectedIds([]);
  }

  function toggleSelected(id: string) {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  }

  async function handleAdd(data: ItemFormData) {
    const fields = {
      ...fieldsFromForm(data),
      createdAt: dateInputToIso(data.date) ?? new Date().toISOString(),
    };
    // Show it right away with a temporary id, then swap in the saved row
    const tempId = makeTempId();
    setAllItems((current) => [...current, { id: tempId, ...fields }]);
    setError("");

    try {
      const saved = await addInventoryItem(fields);
      setAllItems((current) => current.map((item) => (item.id === tempId ? saved : item)));
      // Only offer Undo once it has a real id to delete
      showToast({
        title: `${saved.itemName} added`,
        onUndo: () => {
          hideToast();
          handleDelete(saved.id);
        },
      });
    } catch (e) {
      setAllItems((current) => current.filter((item) => item.id !== tempId));
      setError(errorMessage(e));
    }
  }

  function handleEdit(data: ItemFormData) {
    if (!editingItem) return;
    const updated = {
      ...editingItem,
      ...fieldsFromForm(data),
      createdAt: dateInputToIso(data.date) ?? editingItem.createdAt,
    };
    saveOrUndo(
      allItems.map((item) => (item.id === updated.id ? updated : item)),
      () => updateInventoryItem(updated),
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            Inventory
          </Text>
          <Pressable accessibilityRole="button" onPress={toggleSelecting} hitSlop={8}>
            <Text style={styles.headerLink}>{selecting ? "Cancel" : "Select"}</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.searchRow}>
          <View style={styles.search}>
            <Feather name="search" size={18} color={Colors.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search"
              placeholderTextColor={Colors.textSecondary}
              style={styles.searchInput}
              accessibilityLabel="Search inventory"
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={filterCount > 0 ? `Sort and filter, ${filterCount} filters on` : "Sort and filter"}
            onPress={() => setFilterSheetOpen(true)}
            style={[styles.filterBtn, filtersChanged && styles.filterBtnActive]}
          >
            <MaterialCommunityIcons
              name="tune-variant"
              size={20}
              color={filtersChanged ? Colors.iconBrand : Colors.iconPrimary}
            />
            {filterCount > 0 ? (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{filterCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        {filtersChanged ? (
          <View style={styles.activeFilters}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activeChips}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sorted by ${filters.sortBy}. Change sort`}
                onPress={() => setFilterSheetOpen(true)}
                style={styles.sortChip}
              >
                <MaterialCommunityIcons name="swap-vertical" size={16} color={Colors.textPrimary} />
                <Text style={styles.sortChipText}>{filters.sortBy}</Text>
              </Pressable>
              {filters.locations.map((location) => (
                <FilterChip
                  key={location}
                  label={location}
                  selected
                  removable
                  small
                  onPress={() => setFilters({ ...filters, locations: filters.locations.filter((l) => l !== location) })}
                />
              ))}
              {filters.categories.map((category) => (
                <FilterChip
                  key={category}
                  label={category}
                  icon={getCategoryIcon(category)}
                  selected
                  removable
                  small
                  onPress={() => setFilters({ ...filters, categories: filters.categories.filter((c) => c !== category) })}
                />
              ))}
            </ScrollView>
            <View style={styles.countRow}>
              <Text style={styles.count}>{visibleItems.length === 1 ? "1 item" : `${visibleItems.length} items`}</Text>
              <Pressable accessibilityRole="button" onPress={() => setFilters(DEFAULT_FILTERS)} hitSlop={8}>
                <Text style={styles.headerLink}>Clear all</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {sections.map((section) => (
          <Fragment key={section.title ?? "all"}>
            {section.title ? <Text style={styles.sectionTitle}>{section.title}</Text> : null}
            {section.items.map((item) => (
              <InventoryRow
                key={item.id}
                item={item}
                selecting={selecting}
                selected={selectedIds.includes(item.id)}
                onPress={() => (selecting ? toggleSelected(item.id) : setEditingItem(item))}
                onChomp={() => setChompingItem(item)}
                onSpoiled={() => handleSpoiled(item)}
              />
            ))}
          </Fragment>
        ))}

        {visibleItems.length === 0 ? (
          <Text style={styles.empty}>{loading ? "Loading…" : "No items found."}</Text>
        ) : null}
      </ScrollView>

      {selecting ? (
        <View style={styles.selectBar}>
          <PillButton
            label={selectedIds.length === 1 ? "Delete 1 item" : `Delete ${selectedIds.length} items`}
            variant="danger"
            disabled={selectedIds.length === 0}
            onPress={handleDeleteSelected}
          />
        </View>
      ) : toast ? (
        <UndoToast title={toast.title} subtitle={toast.subtitle} onUndo={toast.onUndo} />
      ) : null}

      <SortFilterSheet
        visible={filterSheetOpen}
        filters={filters}
        onClose={() => setFilterSheetOpen(false)}
        onApply={setFilters}
      />

      <ChompSheet item={chompingItem} onClose={() => setChompingItem(null)} onChomp={handleChomp} />

      <ItemModal visible={showAddModal} title="Add New Item" onClose={closeAddModal} onSubmit={handleAdd} />

      <ItemModal
        visible={editingItem !== null}
        title="Edit Item"
        initialData={editingItem && { ...editingItem, date: toDateString(new Date(editingItem.createdAt)) }}
        onClose={() => setEditingItem(null)}
        onSubmit={handleEdit}
        onDelete={() => editingItem && handleDelete(editingItem.id)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgPagePrimary,
  },
  content: {
    paddingHorizontal: Layout.pagePadding,
    paddingBottom: 96,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
  },
  title: {
    ...Typography.titleLg,
    color: Colors.textPrimary,
  },
  headerLink: {
    ...Typography.bodyMdBold,
    color: Colors.brandText,
  },
  error: {
    ...Typography.bodySm,
    color: Colors.textDanger,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  search: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 44,
    paddingHorizontal: 14,
    backgroundColor: Colors.bgPageSecondary,
    borderWidth: 1,
    borderColor: Colors.borderSecondary,
    borderRadius: 999,
  },
  searchInput: {
    ...Typography.bodyMd,
    flex: 1,
    color: Colors.textPrimary,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.chipBg,
    borderWidth: 1,
    borderColor: Colors.chipBg,
  },
  filterBtnActive: {
    backgroundColor: Colors.brandTintBg,
    borderColor: Colors.brandButton,
  },
  filterBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.brandButton,
    borderWidth: 1.5,
    borderColor: Colors.bgPagePrimary,
  },
  filterBadgeText: {
    ...Typography.bodyXsmBold,
    fontSize: 10,
    lineHeight: 12,
    color: Colors.textOnAction,
  },
  activeFilters: {
    gap: 8,
  },
  activeChips: {
    gap: 6,
  },
  sortChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 30,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: Colors.bgPageSecondary,
  },
  sortChipText: {
    ...Typography.bodySmBold,
    color: Colors.textPrimary,
  },
  countRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  count: {
    ...Typography.bodySm,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    ...Typography.bodySmBold,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  empty: {
    ...Typography.bodyMd,
    textAlign: "center",
    color: Colors.textSecondary,
    marginTop: 24,
  },
  selectBar: {
    position: "absolute",
    left: Layout.pagePadding,
    right: Layout.pagePadding,
    bottom: 16,
  },
});
