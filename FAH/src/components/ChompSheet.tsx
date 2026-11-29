import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, Switch, Text, View, type GestureResponderEvent } from "react-native";

import BottomSheet from "@/components/BottomSheet";
import FilterChip from "@/components/FilterChip";
import PillButton from "@/components/PillButton";
import { Colors, Typography } from "@/constants/theme";
import { getCategoryColor, getCategoryIcon } from "@/lib/categories";
import type { InventoryItem } from "@/lib/inventory";

const AMOUNTS = [
  { label: "A little", fraction: 0.25 },
  { label: "Half", fraction: 0.5 },
  { label: "Most", fraction: 0.75 },
  { label: "All", fraction: 1 },
];

export type ChompResult = { fraction: number; addToShoppingList: boolean };

type Props = {
  item: InventoryItem | null;
  onClose: () => void;
  onChomp: (item: InventoryItem, result: ChompResult) => void;
};

export default function ChompSheet({ item, onClose, onChomp }: Props) {
  return (
    <BottomSheet visible={item !== null} onClose={onClose}>
      {item ? (
        <ChompForm
          item={item}
          onChomp={(result) => {
            onChomp(item, result);
            onClose();
          }}
        />
      ) : null}
    </BottomSheet>
  );
}

function ChompForm({ item, onChomp }: { item: InventoryItem; onChomp: (result: ChompResult) => void }) {
  const [fraction, setFraction] = useState(0);
  const [addToShoppingList, setAddToShoppingList] = useState(false);
  const color = getCategoryColor(item.category);
  const chosen = AMOUNTS.find((a) => a.fraction === fraction);

  return (
    <View style={styles.content}>
      <Text style={styles.title} accessibilityRole="header">
        Chomp {item.itemName}?
      </Text>
      <View style={[styles.iconCircle, { backgroundColor: color.light }]}>
        <MaterialCommunityIcons name={getCategoryIcon(item.category)} size={30} color={color.dark} />
      </View>

      <View style={styles.group}>
        <View style={styles.row}>
          <Text style={styles.label}>Amount used</Text>
          <Text style={styles.percent}>{Math.round(fraction * 100)}%</Text>
        </View>
        <AmountSlider fraction={fraction} onChange={setFraction} />
        <View style={styles.amounts}>
          {AMOUNTS.map((amount) => (
            <View key={amount.label} style={styles.amount}>
              <FilterChip
                label={amount.label}
                selected={fraction === amount.fraction}
                onPress={() => setFraction(amount.fraction)}
                small
              />
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.row, styles.divided]}>
        <Text style={styles.label}>Add to shopping list?</Text>
        {/* TODO: save to a shopping list once the shopping list screen exists */}
        <Switch
          value={addToShoppingList}
          onValueChange={setAddToShoppingList}
          trackColor={{ true: Colors.brandButton, false: Colors.borderSecondary }}
          accessibilityLabel="Add to shopping list"
        />
      </View>

      <View style={styles.footer}>
        <PillButton label="Reset" variant="secondary" onPress={() => setFraction(0)} />
        <PillButton
          label={chosen ? `Chomp ${chosen.label.toLowerCase()}` : "Chomp"}
          disabled={!chosen}
          onPress={() => onChomp({ fraction, addToShoppingList })}
          style={styles.primary}
        />
      </View>
    </View>
  );
}

// Drag or tap along the track; it snaps to a little / half / most / all
function AmountSlider({ fraction, onChange }: { fraction: number; onChange: (fraction: number) => void }) {
  const [width, setWidth] = useState(0);

  function handleTouch(e: GestureResponderEvent) {
    if (width === 0) return;
    const raw = e.nativeEvent.locationX / width;
    const nearest = AMOUNTS.reduce((best, a) => (Math.abs(a.fraction - raw) < Math.abs(best.fraction - raw) ? a : best));
    if (nearest.fraction !== fraction) onChange(nearest.fraction);
  }

  return (
    <View
      style={styles.slider}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={handleTouch}
      onResponderMove={handleTouch}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Amount used"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        const step = e.nativeEvent.actionName === "increment" ? 0.25 : -0.25;
        onChange(Math.min(1, Math.max(0, fraction + step)));
      }}
    >
      {/* Children ignore touches so locationX is always measured on the track */}
      <View style={styles.track} pointerEvents="none">
        <View style={[styles.fill, { width: `${fraction * 100}%` }]} />
      </View>
      {AMOUNTS.slice(0, -1).map((a) => (
        <View key={a.label} pointerEvents="none" style={[styles.dot, { left: `${a.fraction * 100}%` }]} />
      ))}
      <View pointerEvents="none" style={[styles.thumb, { left: `${fraction * 100}%` }]} />
    </View>
  );
}

const THUMB = 22;

const styles = StyleSheet.create({
  content: {
    gap: 20,
  },
  title: {
    ...Typography.titleLg,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  iconCircle: {
    alignSelf: "center",
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  group: {
    gap: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  divided: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.borderSecondary,
  },
  label: {
    ...Typography.bodyMdBold,
    color: Colors.textPrimary,
  },
  percent: {
    ...Typography.bodySm,
    color: Colors.textSecondary,
  },
  slider: {
    height: 32,
    justifyContent: "center",
    marginHorizontal: THUMB / 2,
  },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.chipBg,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: Colors.brandButton,
  },
  dot: {
    position: "absolute",
    top: 24,
    width: 4,
    height: 4,
    marginLeft: -2,
    borderRadius: 2,
    backgroundColor: Colors.textSecondary,
  },
  thumb: {
    position: "absolute",
    width: THUMB,
    height: THUMB,
    marginLeft: -THUMB / 2,
    borderRadius: THUMB / 2,
    backgroundColor: Colors.bgPageSecondary,
    borderWidth: 1,
    borderColor: Colors.borderSecondary,
    boxShadow: "0px 1px 3px rgba(0, 0, 0, 0.2)",
  },
  amounts: {
    flexDirection: "row",
    gap: 8,
  },
  amount: {
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    gap: 8,
  },
  primary: {
    flex: 1,
  },
});
