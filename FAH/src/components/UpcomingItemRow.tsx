import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors, Typography } from "@/constants/theme";
import { getCategoryColor } from "@/lib/categories";
import type { Storage, UpcomingItem } from "@/lib/foodData";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

const CATEGORY_ICONS: Record<string, IconName> = {
  Produce: "leaf",
  Protein: "food-drumstick-outline",
  Wheat: "bread-slice-outline",
  Dairy: "cup-outline",
  Drinks: "bottle-soda-outline",
  Snacks: "cookie-outline",
  Pantry: "package-variant",
  Sauces: "bottle-tonic-outline",
  Spices: "shaker-outline",
  Leftover: "food-takeout-box-outline",
  Frozen: "snowflake",
  Misc: "basket-outline",
};

const STORAGE_ICONS: Record<Storage, IconName> = {
  Fridge: "fridge-outline",
  Freezer: "snowflake",
  Pantry: "cupboard-outline",
};

type Props = {
  item: UpcomingItem;
  isLast?: boolean;
  onPress?: () => void;
};

export default function UpcomingItemRow({ item, isLast, onPress }: Props) {
  const color = getCategoryColor(item.category);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, !isLast && styles.divider, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${item.amount}, ${item.storage}`}
    >
      <View style={[styles.iconCircle, { backgroundColor: color.light }]}>
        <MaterialCommunityIcons name={CATEGORY_ICONS[item.category] ?? "basket-outline"} size={22} color={color.dark} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText}>{item.amount}</Text>
          <MaterialCommunityIcons name={STORAGE_ICONS[item.storage]} size={14} color={Colors.textSecondary} />
          <Text style={styles.metaText}>{item.storage}</Text>
        </View>
      </View>
      <Feather name="chevron-right" size={20} color={Colors.textPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSecondary,
  },
  pressed: {
    opacity: 0.6,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...Typography.bodyMdBold,
    color: Colors.textPrimary,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    ...Typography.bodySm,
    color: Colors.textSecondary,
  },
});
