import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import ProgressBar from "@/components/ProgressBar";
import { Colors, Shadows, Typography } from "@/constants/theme";
import type { ShoppingListSummary } from "@/lib/foodData";

type Props = {
  lists: ShoppingListSummary[];
  onPressList?: (list: ShoppingListSummary) => void;
  onAddList?: () => void;
};

export default function ShoppingListCard({ lists, onPressList, onAddList }: Props) {
  return (
    <View style={styles.card}>
      {lists.map((list) => (
        <Pressable
          key={list.id}
          onPress={() => onPressList?.(list)}
          style={({ pressed }) => [styles.list, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${list.name}, ${list.bought} of ${list.total} bought`}
        >
          <Text style={styles.name}>{list.name}</Text>
          <View style={styles.progressRow}>
            <View style={styles.progress}>
              <ProgressBar value={list.bought} max={list.total} color={Colors.brandButton} trackColor={Colors.progressTrackBrand} />
            </View>
            <Text style={styles.count}>
              {list.bought}/{list.total} bought
            </Text>
          </View>
        </Pressable>
      ))}

      <Pressable onPress={onAddList} style={styles.add} accessibilityRole="button" hitSlop={8}>
        <Feather name="plus" size={18} color={Colors.brandText} />
        <Text style={styles.addText}>Add new list</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.card,
  },
  list: {
    paddingVertical: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSecondary,
  },
  pressed: {
    opacity: 0.6,
  },
  name: {
    ...Typography.bodyMdBold,
    color: Colors.textPrimary,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  progress: {
    flex: 1,
  },
  count: {
    ...Typography.bodySm,
    color: Colors.textSecondary,
  },
  add: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 14,
  },
  addText: {
    ...Typography.bodyMdBold,
    color: Colors.brandText,
  },
});
