import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { Colors, Shadows, Typography } from "@/constants/theme";
import { getCategoryColor, getCategoryIcon } from "@/lib/categories";
import { amountText, expiryOf, type InventoryItem } from "@/lib/inventory";

const ACTION_WIDTH = 74;
const OPEN_OFFSET = -ACTION_WIDTH * 2;

type Props = {
  item: InventoryItem;
  onPress: () => void;
  onChomp: () => void;
  onSpoiled: () => void;
  // In select mode the row toggles selection on tap and can't be swiped
  selecting?: boolean;
  selected?: boolean;
};

export default function InventoryRow({ item, onPress, onChomp, onSpoiled, selecting = false, selected = false }: Props) {
  const offset = useSharedValue(0);
  const start = useSharedValue(0);
  const color = getCategoryColor(item.category);
  const expiry = expiryOf(item);

  const close = () => {
    offset.value = withTiming(0);
  };

  // Swipe left to show Spoiled and Chomp
  const pan = Gesture.Pan()
    .enabled(!selecting)
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .onBegin(() => {
      start.value = offset.value;
    })
    .onUpdate((e) => {
      offset.value = Math.max(OPEN_OFFSET, Math.min(0, start.value + e.translationX));
    })
    .onEnd(() => {
      offset.value = withTiming(offset.value < OPEN_OFFSET / 2 ? OPEN_OFFSET : 0);
    });

  const tap = Gesture.Tap().onEnd(() => {
    if (offset.value !== 0) offset.value = withTiming(0);
    else scheduleOnRN(onPress);
  });

  const cardStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));
  // Hidden while closed so the action colors don't show around the card's rounded corners
  const actionsStyle = useAnimatedStyle(() => ({ opacity: offset.value < 0 ? 1 : 0 }));

  return (
    <View style={styles.clip}>
      <Animated.View style={[styles.actions, actionsStyle]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Mark ${item.itemName} as spoiled`}
          onPress={() => {
            close();
            onSpoiled();
          }}
          style={[styles.action, styles.spoiled]}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={22} color={Colors.textSecondary} />
          <Text style={[styles.actionText, { color: Colors.textSecondary }]}>Spoiled</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Chomp ${item.itemName}`}
          onPress={() => {
            close();
            onChomp();
          }}
          style={[styles.action, styles.chomp]}
        >
          <MaterialCommunityIcons name="cookie-outline" size={22} color={Colors.textOnAction} />
          <Text style={[styles.actionText, { color: Colors.textOnAction }]}>Chomp</Text>
        </Pressable>
      </Animated.View>

      <GestureDetector gesture={Gesture.Race(pan, tap)}>
        <Animated.View
          style={[styles.card, cardStyle]}
          accessible
          accessibilityRole="button"
          accessibilityState={selecting ? { selected } : undefined}
          accessibilityLabel={`${item.itemName}, ${amountText(item)}${expiry ? `, ${expiry.label}` : ""}`}
          accessibilityActions={selecting ? undefined : [{ name: "chomp", label: "Chomp" }, { name: "spoiled", label: "Spoiled" }]}
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === "chomp") onChomp();
            if (e.nativeEvent.actionName === "spoiled") onSpoiled();
          }}
        >
          {selecting ? (
            <View style={[styles.selectCircle, selected && styles.selectCircleOn]}>
              {selected ? <Feather name="check" size={14} color={Colors.textOnAction} /> : null}
            </View>
          ) : null}
          <View style={[styles.iconCircle, { backgroundColor: color.light }]}>
            <MaterialCommunityIcons name={getCategoryIcon(item.category)} size={22} color={color.dark} />
          </View>
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>
              {item.itemName}
            </Text>
            <Text style={styles.meta}>{amountText(item)}</Text>
          </View>
          {expiry ? <ExpiryBadge label={expiry.label} status={expiry.status} /> : null}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

function ExpiryBadge({ label, status }: { label: string; status: "expired" | "soon" | "ok" }) {
  if (status === "ok") return <Text style={styles.expiryPlain}>{label}</Text>;
  const expired = status === "expired";
  const color = expired ? Colors.errorText : Colors.warningText;
  return (
    <View style={[styles.badge, { backgroundColor: expired ? Colors.errorBg : Colors.warningBg }]}>
      <Feather name={expired ? "clock" : "alert-triangle"} size={12} color={color} />
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.card,
  },
  actions: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 0,
    flexDirection: "row",
  },
  action: {
    width: ACTION_WIDTH,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  spoiled: {
    backgroundColor: Colors.chipBg,
  },
  chomp: {
    backgroundColor: Colors.brandButton,
  },
  actionText: {
    ...Typography.bodyXsm,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: Colors.bgPageSecondary,
    borderRadius: 16,
  },
  selectCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: Colors.borderSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  selectCircleOn: {
    backgroundColor: Colors.brandButton,
    borderColor: Colors.brandButton,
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
    gap: 4,
  },
  name: {
    ...Typography.bodyMdBold,
    color: Colors.textPrimary,
  },
  meta: {
    ...Typography.bodySm,
    color: Colors.textSecondary,
  },
  expiryPlain: {
    ...Typography.bodyXsmBold,
    color: Colors.textSecondary,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  badgeText: {
    ...Typography.bodyXsmBold,
  },
});
