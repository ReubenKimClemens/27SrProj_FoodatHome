import { Image, type ImageSource } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import PillButton from "@/components/PillButton";
import SetupScreen from "@/components/SetupScreen";
import { Colors, Fonts, Shadows } from "@/constants/theme";
import { addStarterItems, errorMessage, type StarterItem, type Storage } from "@/lib/foodData";
import { setSetupAnswers } from "@/lib/onboarding";

const SECTIONS: { storage: Storage; icon: ImageSource; items: [name: string, category: string][] }[] = [
  {
    storage: "Fridge",
    icon: require("@/assets/icons/setup_fridge.svg"),
    items: [
      ["Milk", "Dairy"],
      ["Eggs", "Protein"],
      ["Butter", "Dairy"],
      ["Cheese", "Dairy"],
      ["Greek yogurt", "Dairy"],
      ["Spinach", "Produce"],
      ["Carrots", "Produce"],
    ],
  },
  {
    storage: "Pantry",
    icon: require("@/assets/icons/setup_pantry.svg"),
    items: [
      ["Bread", "Wheat"],
      ["Rice", "Pantry"],
      ["Pasta", "Wheat"],
      ["Oats", "Pantry"],
      ["Onions", "Produce"],
      ["Potatoes", "Produce"],
      ["Peanut butter", "Pantry"],
    ],
  },
  {
    storage: "Freezer",
    icon: require("@/assets/icons/setup_freezer.svg"),
    items: [
      ["Frozen peas", "Frozen"],
      ["Chicken", "Protein"],
      ["Berries", "Frozen"],
    ],
  },
];

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
    >
      <Image
        source={selected ? require("@/assets/icons/setup_check_small.svg") : require("@/assets/icons/setup_plus_small.svg")}
        style={styles.chipIcon}
      />
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

export default function PantryStep() {
  const [selected, setSelected] = useState<StarterItem[]>([]);
  const [customItems, setCustomItems] = useState<StarterItem[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const query = search.trim().toLowerCase();
  const isSelected = (name: string) => selected.some((item) => item.name === name);

  function toggle(item: StarterItem) {
    setSelected((current) =>
      current.some((i) => i.name === item.name) ? current.filter((i) => i.name !== item.name) : [...current, item],
    );
  }

  // Typing something that isn't listed and pressing return adds it as your own item
  function addOwn() {
    const name = search.trim();
    if (!name) return;
    const known = SECTIONS.some((s) => s.items.some(([n]) => n.toLowerCase() === name.toLowerCase()));
    if (!known && !customItems.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
      const item: StarterItem = { name, category: "Misc", storage: "Pantry" };
      setCustomItems((current) => [...current, item]);
      setSelected((current) => [...current, item]);
    }
    setSearch("");
  }

  function next() {
    router.push("/setup/done");
  }

  async function handleAdd() {
    setError("");
    setBusy(true);
    try {
      await addStarterItems(selected);
      setSetupAnswers({ itemCount: selected.length });
      next();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const count = selected.length;
  const buttonLabel = count === 0 ? "Continue" : `Add ${count} ${count === 1 ? "item" : "items"}`;

  return (
    <SetupScreen
      step={4}
      title="What do you usually buy?"
      subtitle="Pick what’s in your kitchen now"
      onBack={() => router.back()}
      onSkip={next}
      footer={
        <>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PillButton label={buttonLabel} onPress={count === 0 ? next : handleAdd} disabled={busy} />
        </>
      }
    >
      <View style={styles.search}>
        <Image source={require("@/assets/icons/setup_search.svg")} style={styles.searchIcon} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={addOwn}
          placeholder="Search or add your own"
          placeholderTextColor={Colors.textMuted}
          returnKeyType="done"
          style={styles.searchInput}
          accessibilityLabel="Search or add your own"
        />
      </View>

      {customItems.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Your items</Text>
          <View style={styles.chips}>
            {customItems.map((item) => (
              <Chip key={item.name} label={item.name} selected={isSelected(item.name)} onPress={() => toggle(item)} />
            ))}
          </View>
        </View>
      ) : null}

      {SECTIONS.map((section) => {
        const items = section.items.filter(([name]) => !query || name.toLowerCase().includes(query));
        if (items.length === 0) return null;
        return (
          <View key={section.storage} style={styles.section}>
            <View style={styles.legend}>
              <Image source={section.icon} style={styles.legendIcon} />
              <Text style={styles.sectionLabel}>{section.storage}</Text>
            </View>
            <View style={styles.chips}>
              {items.map(([name, category]) => (
                <Chip
                  key={name}
                  label={name}
                  selected={isSelected(name)}
                  onPress={() => toggle({ name, category, storage: section.storage })}
                />
              ))}
            </View>
          </View>
        );
      })}

      {query && SECTIONS.every((s) => !s.items.some(([n]) => n.toLowerCase().includes(query))) ? (
        <Text style={styles.addHint}>Press return to add “{search.trim()}”</Text>
      ) : null}
    </SetupScreen>
  );
}

const styles = StyleSheet.create({
  search: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 16,
    paddingRight: 12,
    borderRadius: 999,
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.tabPlus,
  },
  searchIcon: {
    width: 24,
    height: 24,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  section: {
    gap: 8,
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendIcon: {
    width: 16,
    height: 16,
  },
  sectionLabel: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.borderDefault,
    backgroundColor: Colors.chipRest,
  },
  chipSelected: {
    backgroundColor: Colors.brandTint,
    borderColor: Colors.iconBrand,
  },
  chipIcon: {
    width: 16,
    height: 16,
  },
  chipText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  chipTextSelected: {
    color: Colors.brandTintText,
  },
  addHint: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  error: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.errorText,
    textAlign: "center",
    marginBottom: 8,
  },
});
