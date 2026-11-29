import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import BottomSheet from "@/components/BottomSheet";
import FilterChip from "@/components/FilterChip";
import PillButton from "@/components/PillButton";
import { Colors, Typography } from "@/constants/theme";
import { CATEGORIES, getCategoryColor, getCategoryIcon } from "@/lib/categories";
import type { Storage } from "@/lib/foodData";

export type SortBy = "Expiring soon" | "Newest added" | "Oldest added" | "Name A-Z";
export const SORTS: SortBy[] = ["Expiring soon", "Newest added", "Oldest added", "Name A-Z"];

// "Other" is for items with no storage spot
export type Location = Storage | "Other";
export const LOCATIONS: Location[] = ["Fridge", "Freezer", "Pantry", "Other"];

export type InventoryFilters = {
  sortBy: SortBy;
  locations: Location[];
  categories: string[];
};

export const DEFAULT_FILTERS: InventoryFilters = { sortBy: "Expiring soon", locations: [], categories: [] };

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

type Props = {
  visible: boolean;
  filters: InventoryFilters;
  onClose: () => void;
  onApply: (filters: InventoryFilters) => void;
};

export default function SortFilterSheet({ visible, filters, onClose, onApply }: Props) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <SortFilterForm
        initial={filters}
        onApply={(next) => {
          onApply(next);
          onClose();
        }}
      />
    </BottomSheet>
  );
}

// Choices only take effect on "Show items"
function SortFilterForm({ initial, onApply }: { initial: InventoryFilters; onApply: (f: InventoryFilters) => void }) {
  const [draft, setDraft] = useState(initial);

  return (
    <>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          Sort & filter
        </Text>

        <View style={styles.group}>
          <Text style={styles.label}>Sort by</Text>
          <View style={styles.chips}>
            {SORTS.map((sortBy) => (
              <FilterChip
                key={sortBy}
                label={sortBy}
                look="solid"
                selected={draft.sortBy === sortBy}
                onPress={() => setDraft({ ...draft, sortBy })}
              />
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Location</Text>
          <View style={styles.chips}>
            {LOCATIONS.map((location) => (
              <FilterChip
                key={location}
                label={location}
                selected={draft.locations.includes(location)}
                onPress={() => setDraft({ ...draft, locations: toggle(draft.locations, location) })}
              />
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.chips}>
            {CATEGORIES.map((category) => {
              const selected = draft.categories.includes(category);
              return (
                <FilterChip
                  key={category}
                  label={category}
                  icon={getCategoryIcon(category)}
                  iconColor={selected ? undefined : getCategoryColor(category).dark}
                  selected={selected}
                  onPress={() => setDraft({ ...draft, categories: toggle(draft.categories, category) })}
                />
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PillButton label="Reset" variant="secondary" onPress={() => setDraft(DEFAULT_FILTERS)} />
        <PillButton label="Show items" onPress={() => onApply(draft)} style={styles.primary} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  content: {
    gap: 20,
    paddingBottom: 16,
  },
  title: {
    ...Typography.titleLg,
    color: Colors.textPrimary,
  },
  group: {
    gap: 10,
  },
  label: {
    ...Typography.bodyMdBold,
    color: Colors.textPrimary,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  footer: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.borderSecondary,
  },
  primary: {
    flex: 1,
  },
});
