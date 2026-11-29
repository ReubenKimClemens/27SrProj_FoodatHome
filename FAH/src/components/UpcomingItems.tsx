import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import UpcomingItemRow from "@/components/UpcomingItemRow";
import { Colors, Shadows, Typography } from "@/constants/theme";
import { parseDateString } from "@/lib/dates";
import type { UpcomingItem } from "@/lib/foodData";

type Props = {
  items: UpcomingItem[];
  loading?: boolean;
  onPressItem?: (item: UpcomingItem) => void;
  onPressMore?: () => void;
};

// How many days to show before collapsing the rest into "N more later this week"
const DAYS_SHOWN = 2;

function dayLabel(dateString: string) {
  const date = parseDateString(dateString);
  if (!date) return dateString;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysAway = Math.round((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (daysAway === 0) return "Today";
  if (daysAway === 1) return "Tomorrow";
  return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

function groupByDay(items: UpcomingItem[]) {
  const groups = new Map<string, UpcomingItem[]>();
  for (const item of [...items].sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))) {
    groups.set(item.expiresOn, [...(groups.get(item.expiresOn) ?? []), item]);
  }
  return [...groups.entries()];
}

export default function UpcomingItems({ items, loading, onPressItem, onPressMore }: Props) {
  const groups = groupByDay(items);
  const shown = groups.slice(0, DAYS_SHOWN);
  const moreCount = groups.slice(DAYS_SHOWN).reduce((sum, [, group]) => sum + group.length, 0);

  if (items.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.empty}>{loading ? "Loading…" : "Nothing expiring this week."}</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {shown.map(([date, group]) => (
        <View key={date} style={styles.group}>
          <View style={styles.groupHeader}>
            <Text style={styles.groupTitle}>{dayLabel(date)}</Text>
            <Text style={styles.groupCount}>
              {group.length} {group.length === 1 ? "item" : "items"}
            </Text>
          </View>
          {group.map((item, i) => (
            <UpcomingItemRow
              key={item.id}
              item={item}
              isLast={i === group.length - 1}
              onPress={() => onPressItem?.(item)}
            />
          ))}
        </View>
      ))}

      {moreCount > 0 ? (
        <Pressable onPress={onPressMore} style={styles.more} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.moreText}>{moreCount} more later this week</Text>
          <Feather name="chevron-right" size={16} color={Colors.brandText} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.card,
  },
  group: {
    paddingTop: 12,
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSecondary,
  },
  groupTitle: {
    ...Typography.bodyMdBold,
    color: Colors.textPrimary,
  },
  groupCount: {
    ...Typography.bodySm,
    color: Colors.textSecondary,
  },
  more: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderSecondary,
  },
  moreText: {
    ...Typography.bodyMdBold,
    color: Colors.brandText,
  },
  empty: {
    ...Typography.bodyMd,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingVertical: 16,
  },
});
